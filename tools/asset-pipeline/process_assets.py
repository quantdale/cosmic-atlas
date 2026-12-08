#!/usr/bin/env python3
"""
Cosmic Atlas — Deterministic 2.5D Asset Pipeline (Python 3.13 + Pillow 12.0.0)

Modes:
  1. Ingest (--ingest): Reads raw generated PNGs declared in `rawInputPath`,
     validates dimensions, applies dark-ground alpha matting / radial feathering
     when configured, and writes durable archival masters to
     `assets/masters/<scene>/<layer>.master.webp`.
  2. Rebuild (default): Deterministically regenerates all runtime WebP variants
     (`economy`, `balanced`, `high`) from committed `assets/masters/*.master.webp`
     into `public/assets/scenes/<scene>/<layer>.{tier}.webp`, enforces per-scene
     wire/VRAM budgets and the 30 MB combined repo cap, and emits
     `public/assets/manifest.json`.
  3. Verify (--verify-only): Verifies existing on-disk masters, variants,
     SHA-256 checksums, and budgets against `public/assets/manifest.json`.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import platform
import sys
from pathlib import Path
from typing import Any

import PIL
from PIL import Image, ImageDraw, ImageFilter

TIERS: dict[str, dict[str, Any]] = {
    "economy": {
        "quality": 76,
        "sizes": {"backdrop": (960, 540), "hero": (512, 512), "glow": (256, 256)},
        "max_wire_bytes": 450 * 1024,
        "max_vram_bytes": 14 * 1024 * 1024,
    },
    "balanced": {
        "quality": 80,
        "sizes": {"backdrop": (1280, 720), "hero": (768, 768), "glow": (384, 384)},
        "max_wire_bytes": 950 * 1024,
        "max_vram_bytes": 26 * 1024 * 1024,
    },
    "high": {
        "quality": 84,
        "sizes": {"backdrop": (1920, 1080), "hero": (1024, 1024), "glow": (512, 512)},
        "max_wire_bytes": int(1.8 * 1024 * 1024),
        "max_vram_bytes": 44 * 1024 * 1024,
    },
}

COMBINED_CAP_BYTES = 30 * 1024 * 1024
LOSSLESS_MASTER_MAX_BYTES = 480 * 1024


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def ensure_safe_rel_path(rel_path: str, prefix: str) -> None:
    if (
        not rel_path.startswith(prefix)
        or ".." in rel_path
        or "\\" in rel_path
        or rel_path.startswith("/")
        or ":" in rel_path
    ):
        raise ValueError(f"Unsafe relative asset path: {rel_path!r} (expected prefix {prefix!r})")


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 <= edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def apply_dark_matting(
    img: Image.Image,
    black_floor: int = 14,
    white_ceiling: int = 64,
    feather_radius: float = 1.2,
    radial_fade: list[float] | None = None,
    opaque_core_radius: float | None = None,
) -> Image.Image:
    """Convert dark-ground cosmic artwork into clean feathered RGBA alpha.
    radial_fade uses normalized [inner, outer] in [0, 1] where 1.0 is the exact edge.
    opaque_core_radius (optional, in [0, 1]) keeps a central dark shadow sphere opaque.
    """
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()
    if pixels is None:
        return rgba

    # Build alpha channel using max-channel luminance so saturated amber/violet/cyan stay opaque.
    alpha_img = Image.new("L", (w, h), 255)
    apix = alpha_img.load()
    if apix is None:
        return rgba

    cx = (w - 1) * 0.5
    cy = (h - 1) * 0.5
    rx = max(1.0, w * 0.5)
    ry = max(1.0, h * 0.5)
    min_r = max(1.0, min(rx, ry))

    r_in = radial_fade[0] if radial_fade and len(radial_fade) == 2 else None
    r_out = radial_fade[1] if radial_fade and len(radial_fade) == 2 else None

    for y in range(h):
        dy = (y - cy) / ry
        dy_circ = (y - cy) / min_r
        for x in range(w):
            r, g, b, src_a = pixels[x, y]
            lum = max(r, g, b)
            a_lum = smoothstep(float(black_floor), float(white_ceiling), float(lum))
            if opaque_core_radius is not None:
                dx_circ = (x - cx) / min_r
                dist_circ = math.hypot(dx_circ, dy_circ)
                core_a = 1.0 - smoothstep(opaque_core_radius * 0.92, opaque_core_radius * 1.05, dist_circ)
                a_lum = max(a_lum, core_a)
            a_rad = 1.0
            if r_in is not None and r_out is not None:
                dx = (x - cx) / rx
                dist = max(abs(dx), abs(dy)) if w != h else math.hypot(dx, dy)
                a_rad = 1.0 - smoothstep(r_in, r_out, dist)
            final_a = int(round((src_a / 255.0) * a_lum * a_rad * 255.0))
            apix[x, y] = max(0, min(255, final_a))

    if feather_radius > 0:
        alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=feather_radius))

    rgba.putalpha(alpha_img)
    return rgba


def apply_radial_vignette(img: Image.Image, inner: float = 0.78, outer: float = 0.99) -> Image.Image:
    """Softly fade outer perimeter of screen-additive glows/nebulae to black so seams never appear.
    Uses normalized [0, 1] coordinates where 1.0 is the image edge.
    """
    rgb = img.convert("RGB")
    w, h = rgb.size
    pixels = rgb.load()
    if pixels is None:
        return rgb
    cx = (w - 1) * 0.5
    cy = (h - 1) * 0.5
    rx = max(1.0, w * 0.5)
    ry = max(1.0, h * 0.5)
    for y in range(h):
        dy = (y - cy) / ry
        for x in range(w):
            dx = (x - cx) / rx
            dist = max(abs(dx), abs(dy)) if w != h else math.hypot(dx, dy)
            fade = 1.0 - smoothstep(inner, outer, dist)
            if fade < 1.0:
                r, g, b = pixels[x, y]
                pixels[x, y] = (int(r * fade), int(g * fade), int(b * fade))
    return rgb


def check_edge_hygiene(img: Image.Image, alpha_mode: str) -> float:
    """Return mean border alpha (0-255) for alpha layers."""
    if alpha_mode not in ("dark-matting", "straight-feathered"):
        return 0.0
    rgba = img.convert("RGBA")
    w, h = rgba.size
    alpha = rgba.getchannel("A")
    apix = alpha.load()
    if apix is None:
        return 0.0
    samples: list[int] = []
    for x in range(w):
        samples.append(apix[x, 0])
        samples.append(apix[x, h - 1])
    for y in range(1, h - 1):
        samples.append(apix[0, y])
        samples.append(apix[w - 1, y])
    return sum(samples) / max(1, len(samples))


def fit_cover(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    """Center-crop and Lanczos-resize to exact target dimensions without distortion."""
    sw, sh = img.size
    if sw == target_w and sh == target_h:
        return img
    src_aspect = sw / sh
    dst_aspect = target_w / target_h
    if abs(src_aspect - dst_aspect) > 0.01:
        if src_aspect > dst_aspect:
            new_w = int(round(sh * dst_aspect))
            left = (sw - new_w) // 2
            img = img.crop((left, 0, left + new_w, sh))
        else:
            new_h = int(round(sw / dst_aspect))
            top = (sh - new_h) // 2
            img = img.crop((0, top, sw, top + new_h))
    return img.resize((target_w, target_h), Image.Resampling.LANCZOS)


def save_archival_master(img: Image.Image, out_path: Path, has_alpha: bool) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    w, h = img.size
    if has_alpha:
        if w * h <= 1024 * 1024:
            img.save(out_path, format="WEBP", lossless=True, method=4)
            if out_path.stat().st_size > LOSSLESS_MASTER_MAX_BYTES:
                img.save(out_path, format="WEBP", quality=95, method=4)
        else:
            img.save(out_path, format="WEBP", quality=95, method=4)
    else:
        img.convert("RGB").save(out_path, format="WEBP", quality=92, method=4)


def make_qa_composite(img: Image.Image, out_path: Path, alpha_mode: str) -> None:
    """Emit side-by-side composite over #05060c obsidian void and neutral checkerboard."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    preview = img.copy()
    preview.thumbnail((512, 512), Image.Resampling.LANCZOS)
    pw, ph = preview.size

    sheet = Image.new("RGB", (pw * 2 + 12, ph + 8), (18, 21, 31))
    void_bg = Image.new("RGB", (pw, ph), (5, 6, 12))
    checker = Image.new("RGB", (pw, ph), (64, 68, 78))
    draw = ImageDraw.Draw(checker)
    tile = 16
    for y in range(0, ph, tile):
        for x in range(0, pw, tile):
            if ((x // tile) + (y // tile)) % 2 == 0:
                draw.rectangle([x, y, x + tile - 1, y + tile - 1], fill=(112, 118, 130))

    if preview.mode == "RGBA":
        void_bg.paste(preview, (0, 0), preview.getchannel("A"))
        checker.paste(preview, (0, 0), preview.getchannel("A"))
    elif alpha_mode == "screen-additive":
        # Preview screen blend over obsidian and checker
        void_bg.paste(preview, (0, 0))
        checker_f = checker.convert("RGB")
        prev_rgb = preview.convert("RGB")
        cp = checker_f.load()
        pp = prev_rgb.load()
        if cp is not None and pp is not None:
            for y in range(ph):
                for x in range(pw):
                    cr, cg, cb = cp[x, y]
                    pr, pg, pb = pp[x, y]
                    cp[x, y] = (
                        255 - ((255 - cr) * (255 - pr)) // 255,
                        255 - ((255 - cg) * (255 - pg)) // 255,
                        255 - ((255 - cb) * (255 - pb)) // 255,
                    )
        checker = checker_f
    else:
        void_bg.paste(preview.convert("RGB"), (0, 0))
        checker.paste(preview.convert("RGB"), (0, 0))

    sheet.paste(void_bg, (4, 4))
    sheet.paste(checker, (pw + 8, 4))
    sheet.save(out_path, format="PNG")


def verify_manifest(repo_root: Path, manifest_path: Path) -> int:
    if not manifest_path.exists():
        print(f"[process_assets] FAIL: manifest not found at {manifest_path}", file=sys.stderr)
        return 1
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    total_repo_bytes = 0
    scene_totals: dict[str, dict[str, dict[str, int]]] = {}

    for entry in data.get("assets", []):
        asset_id = entry["assetId"]
        scene_id = entry["sceneId"]
        master_rel = entry["master"]["path"]
        ensure_safe_rel_path(master_rel, "assets/masters/")
        master_path = repo_root / master_rel
        if not master_path.exists():
            print(f"[process_assets] FAIL: missing master {master_rel}", file=sys.stderr)
            return 1
        actual_m_sha = sha256_file(master_path)
        actual_m_bytes = master_path.stat().st_size
        if actual_m_sha != entry["master"]["sha256"] or actual_m_bytes != entry["master"]["bytes"]:
            print(f"[process_assets] FAIL: master checksum/size mismatch for {asset_id}", file=sys.stderr)
            return 1
        total_repo_bytes += actual_m_bytes

        scene_totals.setdefault(
            scene_id,
            {t: {"wire": 0, "vram": 0} for t in TIERS},
        )
        for tier_name, tier_spec in TIERS.items():
            var = entry["variants"][tier_name]
            var_rel = var["path"]
            ensure_safe_rel_path(var_rel, "assets/scenes/")
            var_path = repo_root / "public" / var_rel
            if not var_path.exists():
                print(f"[process_assets] FAIL: missing variant {var_rel}", file=sys.stderr)
                return 1
            actual_v_sha = sha256_file(var_path)
            actual_v_bytes = var_path.stat().st_size
            if actual_v_sha != var["sha256"] or actual_v_bytes != var["wireBytes"]:
                print(f"[process_assets] FAIL: variant checksum/size mismatch for {asset_id}/{tier_name}", file=sys.stderr)
                return 1
            total_repo_bytes += actual_v_bytes
            scene_totals[scene_id][tier_name]["wire"] += actual_v_bytes
            scene_totals[scene_id][tier_name]["vram"] += var["decodedRgbaBytes"]

    if total_repo_bytes > COMBINED_CAP_BYTES:
        print(
            f"[process_assets] FAIL: combined asset size {total_repo_bytes} > {COMBINED_CAP_BYTES}",
            file=sys.stderr,
        )
        return 1

    for scene_id, tiers_map in scene_totals.items():
        for tier_name, totals in tiers_map.items():
            spec = TIERS[tier_name]
            if totals["wire"] > spec["max_wire_bytes"] or totals["vram"] > spec["max_vram_bytes"]:
                print(
                    f"[process_assets] FAIL: scene {scene_id} ({tier_name}) exceeds budget: "
                    f"wire={totals['wire']} (max {spec['max_wire_bytes']}), "
                    f"vram={totals['vram']} (max {spec['max_vram_bytes']})",
                    file=sys.stderr,
                )
                return 1

    print(
        f"[process_assets] VERIFY OK — {len(data.get('assets', []))} assets, "
        f"combined={total_repo_bytes / (1024 * 1024):.2f} MB / 30.00 MB cap."
    )
    return 0


def run_pipeline(args: argparse.Namespace) -> int:
    repo_root = Path(args.repo_root).resolve()
    config_path = (repo_root / args.config).resolve()
    manifest_path = (repo_root / args.manifest).resolve()
    qa_dir = Path(args.qa_dir).resolve() if args.qa_dir else None

    if args.verify_only:
        return verify_manifest(repo_root, manifest_path)

    if not config_path.exists():
        print(f"[process_assets] FAIL: config not found at {config_path}", file=sys.stderr)
        return 1

    config = json.loads(config_path.read_text(encoding="utf-8"))
    entries_cfg: list[dict[str, Any]] = config.get("assets", [])
    manifest_assets: list[dict[str, Any]] = []
    total_repo_bytes = 0
    scene_totals: dict[str, dict[str, dict[str, int]]] = {}

    for item in entries_cfg:
        asset_id: str = item["assetId"]
        scene_id: str = item["sceneId"]
        layer_slug: str = item["layerSlug"]
        size_class: str = item["sizeClass"]
        alpha_mode: str = item["alphaMode"]
        has_alpha = alpha_mode in ("straight-feathered", "dark-matting")

        master_rel = f"assets/masters/{scene_id}/{layer_slug}.master.webp"
        ensure_safe_rel_path(master_rel, "assets/masters/")
        master_path = repo_root / master_rel

        raw_input_rel = item.get("rawInputPath")
        raw_input_path = Path(raw_input_rel) if raw_input_rel else None
        if raw_input_path and not raw_input_path.is_absolute():
            raw_input_path = (repo_root / raw_input_path).resolve()

        high_w, high_h = TIERS["high"]["sizes"][size_class]

        if args.ingest and raw_input_path and raw_input_path.exists():
            with Image.open(raw_input_path) as raw_img:
                raw_img.load()
                if raw_img.width < 512 or raw_img.height < 512:
                    raise ValueError(
                        f"Raw master for {asset_id} too small: {raw_img.width}x{raw_img.height}"
                    )
                processed = fit_cover(raw_img, high_w, high_h)
                if alpha_mode == "dark-matting":
                    processed = apply_dark_matting(
                        processed,
                        black_floor=int(item.get("blackFloor", 14)),
                        white_ceiling=int(item.get("whiteCeiling", 64)),
                        feather_radius=float(item.get("featherRadius", 1.2)),
                        radial_fade=item.get("radialFade"),
                        opaque_core_radius=item.get("opaqueCoreRadius"),
                    )
                elif alpha_mode == "screen-additive" and item.get("radialFade"):
                    rf = item["radialFade"]
                    processed = apply_radial_vignette(processed, float(rf[0]), float(rf[1]))
                elif has_alpha:
                    processed = processed.convert("RGBA")
                else:
                    processed = processed.convert("RGB")

                border_alpha = check_edge_hygiene(processed, alpha_mode)
                if has_alpha and border_alpha > 14.0:
                    print(
                        f"[process_assets] WARN: {asset_id} border mean alpha={border_alpha:.1f} (>14); check for crop seams",
                        file=sys.stderr,
                    )
                save_archival_master(processed, master_path, has_alpha)

        if not master_path.exists():
            print(f"[process_assets] FAIL: archival master missing: {master_rel}", file=sys.stderr)
            return 1

        with Image.open(master_path) as master_img:
            master_img.load()
            mw, mh = master_img.size
            if qa_dir is not None:
                make_qa_composite(master_img, qa_dir / f"{asset_id}.qa.png", alpha_mode)

            variants_out: dict[str, Any] = {}
            scene_totals.setdefault(
                scene_id,
                {t: {"wire": 0, "vram": 0} for t in TIERS},
            )

            for tier_name, tier_spec in TIERS.items():
                tw, th = tier_spec["sizes"][size_class]
                quality = int(tier_spec["quality"])
                var_rel = f"assets/scenes/{scene_id}/{layer_slug}.{tier_name}.webp"
                ensure_safe_rel_path(var_rel, "assets/scenes/")
                var_path = repo_root / "public" / var_rel
                var_path.parent.mkdir(parents=True, exist_ok=True)

                resized = fit_cover(master_img, tw, th)
                if has_alpha:
                    resized = resized.convert("RGBA")
                else:
                    resized = resized.convert("RGB")
                resized.save(var_path, format="WEBP", quality=quality, method=4)

                wire_bytes = var_path.stat().st_size
                decoded_rgba_bytes = tw * th * 4
                total_repo_bytes += wire_bytes
                scene_totals[scene_id][tier_name]["wire"] += wire_bytes
                scene_totals[scene_id][tier_name]["vram"] += decoded_rgba_bytes

                variants_out[tier_name] = {
                    "path": var_rel,
                    "width": tw,
                    "height": th,
                    "quality": quality,
                    "wireBytes": wire_bytes,
                    "decodedRgbaBytes": decoded_rgba_bytes,
                    "sha256": sha256_file(var_path),
                }

        master_bytes = master_path.stat().st_size
        total_repo_bytes += master_bytes

        manifest_assets.append(
            {
                "assetId": asset_id,
                "sceneId": scene_id,
                "role": item["role"],
                "layerIndex": int(item["layerIndex"]),
                "source": {
                    "provider": item.get("provider", "antigravity-image-generator"),
                    "model": item.get("model", "unspecified-by-harness"),
                    "promptRef": item["promptRef"],
                    "promptVersion": int(item.get("promptVersion", 1)),
                    "license": "project-original-mit",
                    "rightsNote": "Original asset generated for Cosmic Atlas under authorized harness entitlement",
                },
                "master": {
                    "path": master_rel,
                    "width": mw,
                    "height": mh,
                    "bytes": master_bytes,
                    "sha256": sha256_file(master_path),
                },
                "hasAlpha": has_alpha,
                "alphaMode": alpha_mode,
                "colorSpace": "srgb",
                "loadPriority": item.get("loadPriority", "critical"),
                "acceptanceStatus": item.get("acceptanceStatus", "pending-visual-qa"),
                "variants": variants_out,
            }
        )

    # Enforce per-scene budgets (including shared-base composition check for non-shared scenes)
    shared_totals = scene_totals.get("shared-base")
    for scene_id, tiers_map in scene_totals.items():
        for tier_name, totals in tiers_map.items():
            spec = TIERS[tier_name]
            eff_wire = totals["wire"] + (
                shared_totals[tier_name]["wire"] if shared_totals and scene_id != "shared-base" else 0
            )
            eff_vram = totals["vram"] + (
                shared_totals[tier_name]["vram"] if shared_totals and scene_id != "shared-base" else 0
            )
            if eff_wire > spec["max_wire_bytes"] or eff_vram > spec["max_vram_bytes"]:
                print(
                    f"[process_assets] FAIL: composed scene {scene_id} ({tier_name}) exceeds budget: "
                    f"wire={eff_wire} (max {spec['max_wire_bytes']}), "
                    f"vram={eff_vram} (max {spec['max_vram_bytes']})",
                    file=sys.stderr,
                )
                return 1

    if total_repo_bytes > COMBINED_CAP_BYTES:
        print(
            f"[process_assets] FAIL: combined masters+variants {total_repo_bytes} > {COMBINED_CAP_BYTES}",
            file=sys.stderr,
        )
        return 1

    manifest_doc = {
        "schemaVersion": 1,
        "generatedAt": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "processor": {
            "script": "tools/asset-pipeline/process_assets.py",
            "pythonVersion": platform.python_version(),
            "pillowVersion": PIL.__version__,
            "command": f"python tools/asset-pipeline/process_assets.py --manifest {args.manifest}",
        },
        "assets": manifest_assets,
    }
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest_doc, indent=2) + "\n", encoding="utf-8")

    print(
        f"[process_assets] OK — {len(manifest_assets)} assets processed; "
        f"combined={total_repo_bytes / (1024 * 1024):.2f} MB / 30.00 MB cap."
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Cosmic Atlas deterministic 2.5D asset pipeline")
    parser.add_argument("--repo-root", default=".", help="Repository root directory")
    parser.add_argument(
        "--config",
        default="docs/design/prompts/assets-config.json",
        help="Path to asset pipeline config JSON relative to repo root",
    )
    parser.add_argument(
        "--manifest",
        default="public/assets/manifest.json",
        help="Output manifest JSON path relative to repo root",
    )
    parser.add_argument(
        "--ingest",
        action="store_true",
        help="Ingest raw generated PNGs into archival assets/masters/*.master.webp",
    )
    parser.add_argument(
        "--qa-dir",
        default=None,
        help="Optional directory to emit standalone #05060c + checkerboard QA sheets",
    )
    parser.add_argument(
        "--verify-only",
        action="store_true",
        help="Verify on-disk checksums and budgets against existing manifest without writing",
    )
    return run_pipeline(parser.parse_args())


if __name__ == "__main__":
    raise SystemExit(main())
