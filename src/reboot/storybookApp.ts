import './storybook.css';
import { CelestialSynth } from './celestialSynth.js';
import {
  ATMOSPHERES,
  STORYBOOK_REALMS,
  getRealmById,
  type AtmosphereId,
  type ConstellationStar,
  type RealmId,
  type RealmStampMeta,
  type StorybookRealm,
} from './realms.js';
import { createStarfieldCanvas } from './starfieldCanvas.js';

const STORAGE_KEY = 'starlight-storybook:passport:v1';

interface PassportState {
  visitedRealms: RealmId[];
  stampedRealms: RealmId[];
  discoveredStars: Record<RealmId, string[]>;
  atmosphere: AtmosphereId;
}

function createDefaultPassport(): PassportState {
  return {
    visitedRealms: ['astral-chart'],
    stampedRealms: [],
    discoveredStars: {
      'astral-chart': [],
      'ember-reach': [],
      'aethel-veil': [],
      'void-lighthouse': [],
    },
    atmosphere: 'twilight',
  };
}

function loadPassport(): PassportState {
  const fallback = createDefaultPassport();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PassportState>;
    const validIds = new Set<RealmId>(STORYBOOK_REALMS.map((r) => r.id));
    const visited = Array.isArray(parsed.visitedRealms)
      ? parsed.visitedRealms.filter((id): id is RealmId => validIds.has(id))
      : fallback.visitedRealms;
    if (!visited.includes('astral-chart')) {
      visited.unshift('astral-chart');
    }
    const stamped = Array.isArray(parsed.stampedRealms)
      ? parsed.stampedRealms.filter((id): id is RealmId => validIds.has(id))
      : [];
    const discovered: Record<RealmId, string[]> = { ...fallback.discoveredStars };
    if (parsed.discoveredStars && typeof parsed.discoveredStars === 'object') {
      for (const realm of STORYBOOK_REALMS) {
        const list = parsed.discoveredStars[realm.id];
        if (Array.isArray(list)) {
          const validStars = new Set(realm.stars.map((s) => s.id));
          discovered[realm.id] = list.filter((s): s is string => validStars.has(s));
        }
      }
    }
    const atmosphere: AtmosphereId =
      parsed.atmosphere === 'parchment' ||
      parsed.atmosphere === 'aurora' ||
      parsed.atmosphere === 'twilight'
        ? parsed.atmosphere
        : 'twilight';

    return {
      visitedRealms: Array.from(new Set(visited)),
      stampedRealms: Array.from(new Set(stamped)),
      discoveredStars: discovered,
      atmosphere,
    };
  } catch {
    return fallback;
  }
}

function savePassport(state: PassportState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {}
): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function buildStarIcon(size = 16): SVGSVGElement {
  const svg = createSvgElement('svg', {
    viewBox: '0 0 24 24',
    width: String(size),
    height: String(size),
    fill: 'currentColor',
    'aria-hidden': 'true',
  });
  svg.append(
    createSvgElement('path', {
      d: 'M12 2.2l2.4 7.4 7.4 2.4-7.4 2.4-2.4 7.4-2.4-7.4-7.4-2.4 7.4-2.4z',
    })
  );
  return svg;
}

function buildSealEmblemIcon(emblem: RealmStampMeta['emblem']): SVGSVGElement {
  const svg = createSvgElement('svg', {
    viewBox: '0 0 24 24',
    width: '24',
    height: '24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.8',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });

  if (emblem === 'compass') {
    svg.append(
      createSvgElement('circle', { cx: '12', cy: '12', r: '8.5' }),
      createSvgElement('polygon', {
        points: '12,5.5 14.2,12 12,18.5 9.8,12',
        fill: 'currentColor',
      })
    );
  } else if (emblem === 'lantern') {
    svg.append(
      createSvgElement('path', { d: 'M9 5h6l1.8 4.5v5.5L15 19H9l-1.8-4v-5.5L9 5z' }),
      createSvgElement('path', { d: 'M12 2v3M12 19v3M10 12h4' })
    );
  } else if (emblem === 'harp') {
    svg.append(
      createSvgElement('path', { d: 'M6 19V5c4.5 0 11 2 12 6.5V19H6z' }),
      createSvgElement('path', { d: 'M10 7v12M13.5 8.5V19' })
    );
  } else {
    svg.append(
      createSvgElement('path', { d: 'M9 20l1.2-10h3.6L15 20H9z' }),
      createSvgElement('path', { d: 'M10 7l2-3 2 3M7 20h10M4 9l3 1M20 9l-3 1' })
    );
  }
  return svg;
}

function buildSoundIcon(enabled: boolean): SVGSVGElement {
  const svg = createSvgElement('svg', {
    viewBox: '0 0 24 24',
    width: '16',
    height: '16',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  svg.append(createSvgElement('polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }));
  if (enabled) {
    svg.append(
      createSvgElement('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7' }),
      createSvgElement('path', { d: 'M18.8 5.8a9 9 0 0 1 0 12.4' })
    );
  } else {
    svg.append(
      createSvgElement('line', { x1: '22', y1: '9', x2: '16', y2: '15' }),
      createSvgElement('line', { x1: '16', y1: '9', x2: '22', y2: '15' })
    );
  }
  return svg;
}

function buildMelodyIcon(): SVGSVGElement {
  const svg = createSvgElement('svg', {
    viewBox: '0 0 24 24',
    width: '16',
    height: '16',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  svg.append(
    createSvgElement('path', { d: 'M9 18V5l12-2v13' }),
    createSvgElement('circle', { cx: '6', cy: '18', r: '3' }),
    createSvgElement('circle', { cx: '18', cy: '16', r: '3' })
  );
  return svg;
}

export interface StarlightStorybookHandle {
  destroy(): void;
}

export function mountStarlightStorybook(appRoot: HTMLElement): StarlightStorybookHandle {
  const passport = loadPassport();
  const synth = new CelestialSynth();
  let activeRealmId: RealmId = 'astral-chart';
  let activeStarId: string | null = null;
  let isPassportOpen = false;
  let cancelMelody: (() => void) | null = null;
  let toastTimer: number | null = null;
  let justStampedRealmId: RealmId | null = null;

  appRoot.replaceChildren();

  const root = document.createElement('div');
  root.className = 'storybook-root';
  root.dataset.atmosphere = passport.atmosphere;

  // Background Starfield Canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'storybook-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  root.append(canvas);

  const starfield = createStarfieldCanvas(canvas);

  // ========================================================================
  // Header Bar
  // ========================================================================
  const header = document.createElement('header');
  header.className = 'storybook-header';

  const brand = document.createElement('div');
  brand.className = 'brand-lockup';

  const brandEmblem = document.createElement('div');
  brandEmblem.className = 'brand-emblem';
  brandEmblem.append(buildStarIcon(20));

  const brandText = document.createElement('div');
  brandText.className = 'brand-text';
  const brandTitle = document.createElement('h1');
  brandTitle.className = 'brand-title';
  brandTitle.textContent = 'Starlight Storybook';
  const brandKicker = document.createElement('span');
  brandKicker.className = 'brand-kicker';
  brandKicker.textContent = 'Illustrated Cosmic Toybox';
  brandText.append(brandTitle, brandKicker);
  brand.append(brandEmblem, brandText);

  const controls = document.createElement('div');
  controls.className = 'header-controls';

  // Atmosphere Switcher
  const atmosphereGroup = document.createElement('div');
  atmosphereGroup.className = 'atmosphere-switcher';
  atmosphereGroup.setAttribute('role', 'group');
  atmosphereGroup.setAttribute('aria-label', 'Storybook atmosphere');

  const atmosphereButtons = new Map<AtmosphereId, HTMLButtonElement>();
  for (const atmo of ATMOSPHERES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'atmosphere-btn';
    btn.textContent = atmo.shortLabel;
    btn.title = atmo.label;
    btn.setAttribute('aria-pressed', String(passport.atmosphere === atmo.id));
    btn.addEventListener('click', () => {
      setAtmosphere(atmo.id);
    });
    atmosphereButtons.set(atmo.id, btn);
    atmosphereGroup.append(btn);
  }

  // Play Melody Button
  const melodyBtn = document.createElement('button');
  melodyBtn.type = 'button';
  melodyBtn.className = 'action-btn';
  melodyBtn.append(buildMelodyIcon());
  const melodyLabel = document.createElement('span');
  melodyLabel.textContent = 'Play Melody';
  melodyBtn.append(melodyLabel);
  melodyBtn.addEventListener('click', () => {
    playActiveConstellationMelody();
  });

  // Sound Toggle Button
  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.className = 'action-btn';
  soundBtn.setAttribute('aria-pressed', 'true');
  const soundIconSlot = document.createElement('span');
  soundIconSlot.style.display = 'inline-flex';
  soundIconSlot.append(buildSoundIcon(true));
  const soundLabel = document.createElement('span');
  soundLabel.textContent = 'Sound On';
  soundBtn.append(soundIconSlot, soundLabel);
  soundBtn.addEventListener('click', () => {
    const enabled = synth.toggle();
    soundBtn.setAttribute('aria-pressed', String(enabled));
    soundIconSlot.replaceChildren(buildSoundIcon(enabled));
    soundLabel.textContent = enabled ? 'Sound On' : 'Muted';
    if (enabled) {
      const realm = getRealmById(activeRealmId);
      synth.playStarNote(realm.stars[0].frequency, 0, 0.55);
    }
  });

  // Passport Modal Trigger
  const passportBtn = document.createElement('button');
  passportBtn.type = 'button';
  passportBtn.className = 'action-btn passport-btn';
  const passportLabel = document.createElement('span');
  passportLabel.textContent = 'Passport';
  const passportBadge = document.createElement('span');
  passportBadge.className = 'passport-badge';
  passportBtn.append(passportLabel, passportBadge);
  passportBtn.addEventListener('click', () => {
    openPassportModal();
  });

  controls.append(atmosphereGroup, melodyBtn, soundBtn, passportBtn);
  header.append(brand, controls);
  root.append(header);

  // ========================================================================
  // Center 2.5D Framed Cosmic Diorama Stage
  // ========================================================================
  const stageWrap = document.createElement('main');
  stageWrap.className = 'storybook-stage-wrap';

  const dioramaBezel = document.createElement('section');
  dioramaBezel.className = 'diorama-bezel';
  dioramaBezel.setAttribute('aria-label', 'Interactive cosmic diorama stage');

  const dioramaViewport = document.createElement('div');
  dioramaViewport.className = 'diorama-viewport';

  const artImg = document.createElement('img');
  artImg.className = 'diorama-art-layer';
  artImg.alt = '';
  artImg.draggable = false;

  const vignette = document.createElement('div');
  vignette.className = 'diorama-vignette';
  const filigree = document.createElement('div');
  filigree.className = 'diorama-filigree';

  // Constellation SVG
  const constellationSvg = createSvgElement('svg', {
    class: 'constellation-svg',
    viewBox: '0 0 100 100',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });

  // Interactive Star Hotspots Container
  const starLayer = document.createElement('div');
  starLayer.className = 'star-layer';

  // Top Diorama HUD
  const topBar = document.createElement('div');
  topBar.className = 'diorama-top-bar';

  const chapterPlate = document.createElement('div');
  chapterPlate.className = 'realm-chapter-plate';
  const chapterMeta = document.createElement('div');
  chapterMeta.className = 'realm-chapter-meta';
  const chapterTitle = document.createElement('h2');
  chapterTitle.className = 'realm-chapter-name';
  const chapterSub = document.createElement('p');
  chapterSub.className = 'realm-chapter-sub';
  chapterPlate.append(chapterMeta, chapterTitle, chapterSub);

  const constellationPill = document.createElement('div');
  constellationPill.className = 'constellation-pill';
  const constellationCount = document.createElement('span');
  constellationCount.className = 'constellation-count';
  const constellationTitle = document.createElement('span');
  constellationPill.append(buildStarIcon(13), constellationCount, constellationTitle);

  topBar.append(chapterPlate, constellationPill);

  // Floating Poetic Lore Card
  const loreCard = document.createElement('aside');
  loreCard.className = 'lore-card';
  loreCard.setAttribute('aria-live', 'polite');

  const loreHeader = document.createElement('div');
  loreHeader.className = 'lore-card-header';
  const loreTitleRow = document.createElement('div');
  loreTitleRow.className = 'lore-card-title-row';
  const loreTitle = document.createElement('h3');
  loreTitle.className = 'lore-card-title';
  const loreNoteChip = document.createElement('span');
  loreNoteChip.className = 'lore-note-chip';
  loreTitleRow.append(loreTitle, loreNoteChip);

  const loreResetBtn = document.createElement('button');
  loreResetBtn.type = 'button';
  loreResetBtn.className = 'lore-mini-btn';
  loreResetBtn.textContent = 'Realm Story';
  loreResetBtn.addEventListener('click', () => {
    activeStarId = null;
    renderLoreCard();
  });

  loreHeader.append(loreTitleRow, loreResetBtn);

  const loreBody = document.createElement('p');
  loreBody.className = 'lore-card-body';

  const loreHint = document.createElement('div');
  loreHint.className = 'lore-card-hint';

  loreCard.append(loreHeader, loreBody, loreHint);

  dioramaViewport.append(
    artImg,
    vignette,
    filigree,
    constellationSvg,
    starLayer,
    topBar,
    loreCard
  );
  dioramaBezel.append(dioramaViewport);
  stageWrap.append(dioramaBezel);
  root.append(stageWrap);

  // ========================================================================
  // Bottom Floating Illustrated Realm Carousel Dock
  // ========================================================================
  const dockWrap = document.createElement('nav');
  dockWrap.className = 'carousel-dock-wrap';
  dockWrap.setAttribute('aria-label', 'Cosmic realms');

  const carouselDock = document.createElement('div');
  carouselDock.className = 'carousel-dock';

  const carouselCards = new Map<
    RealmId,
    { btn: HTMLButtonElement; dot: HTMLSpanElement }
  >();

  for (const realm of STORYBOOK_REALMS) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'carousel-card';
    card.style.setProperty('--card-accent', realm.accent);
    card.style.setProperty('--card-glow', realm.accentGlow);

    const thumb = document.createElement('img');
    thumb.className = 'carousel-thumb';
    thumb.src = realm.imageUrl;
    thumb.alt = realm.name;
    thumb.loading = 'eager';

    const meta = document.createElement('span');
    meta.className = 'carousel-meta';
    const chap = document.createElement('span');
    chap.className = 'carousel-chapter';
    chap.textContent = realm.chapter;
    const name = document.createElement('span');
    name.className = 'carousel-name';
    name.textContent = realm.name;
    meta.append(chap, name);

    const dot = document.createElement('span');
    dot.className = 'carousel-status-dot';
    dot.title = 'Realm status';

    card.append(thumb, meta, dot);
    card.addEventListener('click', () => {
      selectRealm(realm.id, true);
    });
    carouselCards.set(realm.id, { btn: card, dot });
    carouselDock.append(card);
  }

  dockWrap.append(carouselDock);
  root.append(dockWrap);

  // ========================================================================
  // Celebratory Toast Banner
  // ========================================================================
  const toast = document.createElement('div');
  toast.className = 'storybook-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  const toastText = document.createElement('span');
  toastText.className = 'toast-text';
  const toastOpenBtn = document.createElement('button');
  toastOpenBtn.type = 'button';
  toastOpenBtn.className = 'lore-mini-btn';
  toastOpenBtn.textContent = 'Open Passport';
  toastOpenBtn.addEventListener('click', () => {
    hideToast();
    openPassportModal();
  });
  toast.append(buildStarIcon(15), toastText, toastOpenBtn);
  root.append(toast);

  // ========================================================================
  // Cosmic Postcard Passport Modal
  // ========================================================================
  const passportBackdrop = document.createElement('div');
  passportBackdrop.className = 'passport-backdrop';
  passportBackdrop.setAttribute('role', 'dialog');
  passportBackdrop.setAttribute('aria-modal', 'true');
  passportBackdrop.setAttribute('aria-labelledby', 'passport-modal-title');
  passportBackdrop.addEventListener('click', (e) => {
    if (e.target === passportBackdrop) {
      closePassportModal();
    }
  });

  const passportModal = document.createElement('div');
  passportModal.className = 'passport-modal';

  const passportHeader = document.createElement('div');
  passportHeader.className = 'passport-header';

  const passportHeadingGroup = document.createElement('div');
  const passportTitle = document.createElement('h2');
  passportTitle.id = 'passport-modal-title';
  passportTitle.className = 'passport-title';
  passportTitle.textContent = 'Cosmic Postcard Passport';

  const passportSubtitle = document.createElement('p');
  passportSubtitle.className = 'passport-subtitle';
  passportSubtitle.textContent =
    'Collect illustrated enamel seals by visiting realms and illuminating all 5 musical stars in each constellation.';

  const passportStats = document.createElement('div');
  passportStats.className = 'passport-stats';

  passportHeadingGroup.append(passportTitle, passportSubtitle, passportStats);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'modal-close-btn';
  closeBtn.setAttribute('aria-label', 'Close passport');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', () => {
    closePassportModal();
  });

  passportHeader.append(passportHeadingGroup, closeBtn);

  const postcardGrid = document.createElement('div');
  postcardGrid.className = 'postcard-grid';

  passportModal.append(passportHeader, postcardGrid);
  passportBackdrop.append(passportModal);
  root.append(passportBackdrop);

  appRoot.append(root);

  // ========================================================================
  // State Helpers & Rendering
  // ========================================================================

  const starButtons = new Map<string, HTMLButtonElement>();

  function isConstellationComplete(realmId: RealmId): boolean {
    const realm = getRealmById(realmId);
    const found = passport.discoveredStars[realmId] ?? [];
    return found.length >= realm.stars.length;
  }

  function getTotalStampCount(): number {
    let count = 0;
    for (const realm of STORYBOOK_REALMS) {
      if (passport.stampedRealms.includes(realm.id) || isConstellationComplete(realm.id)) {
        count += 1;
      }
    }
    return count;
  }

  function showToast(message: string): void {
    toastText.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      hideToast();
    }, 4400);
  }

  function hideToast(): void {
    toast.classList.remove('is-visible');
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function setAtmosphere(next: AtmosphereId): void {
    passport.atmosphere = next;
    root.dataset.atmosphere = next;
    for (const [id, btn] of atmosphereButtons) {
      btn.setAttribute('aria-pressed', String(id === next));
    }
    const realm = getRealmById(activeRealmId);
    starfield.setThemeColors(realm.accent, realm.accentSecondary, next === 'parchment');
    savePassport(passport);
  }

  function updatePassportBadge(): void {
    const stamped = getTotalStampCount();
    const visited = passport.visitedRealms.length;
    passportBadge.textContent = `${stamped}/${STORYBOOK_REALMS.length}`;
    passportBtn.title = `${visited} realms visited · ${stamped} collector seals stamped`;
  }

  function updateCarouselStates(): void {
    for (const realm of STORYBOOK_REALMS) {
      const entry = carouselCards.get(realm.id);
      if (!entry) continue;
      entry.btn.setAttribute('aria-current', String(realm.id === activeRealmId));
      const complete = isConstellationComplete(realm.id);
      const visited = passport.visitedRealms.includes(realm.id);
      entry.dot.classList.toggle('is-complete', complete);
      entry.dot.classList.toggle('is-visited', visited && !complete);
      entry.dot.title = complete
        ? `${realm.constellationName} complete`
        : visited
          ? 'Realm visited'
          : 'Uncharted realm';
    }
  }

  function renderConstellationLines(realm: StorybookRealm): void {
    constellationSvg.replaceChildren();
    const discovered = passport.discoveredStars[realm.id] ?? [];
    const complete = discovered.length >= realm.stars.length;

    // Subtle full constellation guide dashed line
    const guidePoints = realm.stars.map((s) => `${s.x},${s.y}`).join(' ');
    constellationSvg.append(
      createSvgElement('polyline', {
        class: 'constellation-guide',
        points: guidePoints,
      })
    );

    // Glowing ribbons connecting discovered stars in their discovery order
    const litStars = discovered
      .map((id) => realm.stars.find((s) => s.id === id))
      .filter((s): s is ConstellationStar => Boolean(s));

    if (litStars.length >= 2) {
      const points = litStars.map((s) => `${s.x},${s.y}`).join(' ');
      constellationSvg.append(
        createSvgElement('polyline', {
          class: 'constellation-ribbon-glow',
          points,
        }),
        createSvgElement('polyline', {
          class: complete ? 'constellation-ribbon is-complete' : 'constellation-ribbon',
          points,
        })
      );
    }
  }

  function renderLoreCard(): void {
    const realm = getRealmById(activeRealmId);
    const discovered = passport.discoveredStars[realm.id] ?? [];
    const complete = discovered.length >= realm.stars.length;
    const star = activeStarId ? realm.stars.find((s) => s.id === activeStarId) : undefined;

    if (star) {
      loreTitle.textContent = star.name;
      loreNoteChip.textContent = `♪ ${star.noteName}`;
      loreNoteChip.style.display = 'inline-flex';
      loreResetBtn.style.display = 'inline-flex';
      loreBody.textContent = star.lore;
      loreHint.textContent = complete
        ? `★ ${realm.constellationName} illuminated — enamel seal unlocked in Passport`
        : `Constellation progress: ${discovered.length}/${realm.stars.length} stars lit · Press 1–5 or click stars to weave`;
    } else {
      loreTitle.textContent = `${realm.constellationName} · Travelogue`;
      loreNoteChip.style.display = 'none';
      loreResetBtn.style.display = 'none';
      loreBody.textContent = realm.travelogue;
      loreHint.textContent = complete
        ? `★ All 5 stars chiming · Click Play Melody or open your Cosmic Postcard Passport`
        : `Click any glowing star in the sky to chime its pentatonic note (${discovered.length}/${realm.stars.length} lit)`;
    }
  }

  function renderStarHotspots(realm: StorybookRealm): void {
    starLayer.replaceChildren();
    starButtons.clear();
    const discovered = new Set(passport.discoveredStars[realm.id] ?? []);

    realm.stars.forEach((star, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'star-hotspot';
      btn.dataset.magnitude = star.magnitude;
      btn.style.left = `${star.x}%`;
      btn.style.top = `${star.y}%`;
      btn.setAttribute(
        'aria-label',
        `${star.name}, musical note ${star.noteName} (${index + 1} of 5)`
      );
      if (discovered.has(star.id)) {
        btn.classList.add('is-lit');
      }

      const halo = document.createElement('span');
      halo.className = 'star-halo';
      const core = document.createElement('span');
      core.className = 'star-core';
      core.append(buildStarIcon(star.magnitude === 'beacon' ? 18 : 14));
      const tag = document.createElement('span');
      tag.className = 'star-note-tag';
      tag.textContent = `${star.noteName} · ${star.name}`;

      btn.append(halo, core, tag);
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        handleStarClick(realm, star, btn);
      });

      starButtons.set(star.id, btn);
      starLayer.append(btn);
    });
  }

  function handleStarClick(
    realm: StorybookRealm,
    star: ConstellationStar,
    btn: HTMLButtonElement
  ): void {
    const pan = (star.x / 100) * 1.4 - 0.7;
    synth.playStarNote(star.frequency, pan, 1);

    // Visual singing pulse + canvas sparkle burst
    btn.classList.add('is-singing');
    window.setTimeout(() => {
      btn.classList.remove('is-singing');
    }, 520);

    const rect = btn.getBoundingClientRect();
    starfield.spawnSparkleBurst(
      rect.left + rect.width * 0.5,
      rect.top + rect.height * 0.5,
      realm.accent,
      20
    );

    activeStarId = star.id;

    const list = passport.discoveredStars[realm.id] ?? [];
    const wasComplete = list.length >= realm.stars.length;

    if (!list.includes(star.id)) {
      list.push(star.id);
      passport.discoveredStars[realm.id] = list;
      btn.classList.add('is-lit');

      const nowComplete = list.length >= realm.stars.length;
      if (nowComplete && !wasComplete) {
        if (!passport.stampedRealms.includes(realm.id)) {
          passport.stampedRealms.push(realm.id);
        }
        justStampedRealmId = realm.id;
        synth.playStampFanfare();
        starfield.spawnConfetti(realm.accent, realm.accentSecondary);
        showToast(`${realm.constellationName} complete! ${realm.stamp.sealTitle} stamped.`);
      }
      savePassport(passport);
    }

    constellationCount.textContent = `${list.length}/${realm.stars.length}`;
    constellationPill.classList.toggle('is-complete', list.length >= realm.stars.length);
    renderConstellationLines(realm);
    renderLoreCard();
    updateCarouselStates();
    updatePassportBadge();
  }

  function playActiveConstellationMelody(): void {
    const realm = getRealmById(activeRealmId);
    if (cancelMelody) {
      cancelMelody();
      cancelMelody = null;
      melodyBtn.classList.remove('is-playing');
      melodyLabel.textContent = 'Play Melody';
      return;
    }

    melodyBtn.classList.add('is-playing');
    melodyLabel.textContent = 'Playing…';

    cancelMelody = synth.playConstellationMelody(
      realm.stars.map((s) => ({ frequency: s.frequency, x: s.x })),
      (index) => {
        const star = realm.stars[index];
        if (!star) return;
        const btn = starButtons.get(star.id);
        if (btn) {
          btn.classList.add('is-singing');
          const rect = btn.getBoundingClientRect();
          starfield.spawnSparkleBurst(
            rect.left + rect.width * 0.5,
            rect.top + rect.height * 0.5,
            realm.accent,
            12
          );
          window.setTimeout(() => {
            btn.classList.remove('is-singing');
          }, 420);
        }
      },
      () => {
        cancelMelody = null;
        melodyBtn.classList.remove('is-playing');
        melodyLabel.textContent = 'Play Melody';
      }
    );
  }

  function selectRealm(realmId: RealmId, playChime: boolean): void {
    if (cancelMelody) {
      cancelMelody();
      cancelMelody = null;
      melodyBtn.classList.remove('is-playing');
      melodyLabel.textContent = 'Play Melody';
    }

    activeRealmId = realmId;
    activeStarId = null;
    const realm = getRealmById(realmId);

    // Apply realm palette CSS variables
    root.style.setProperty('--realm-accent', realm.accent);
    root.style.setProperty('--realm-secondary', realm.accentSecondary);
    root.style.setProperty('--realm-glow', realm.accentGlow);
    starfield.setThemeColors(
      realm.accent,
      realm.accentSecondary,
      passport.atmosphere === 'parchment'
    );

    // Cinematic bloom crossfade on panorama
    artImg.classList.remove('is-blooming');
    // Force reflow to restart CSS bloom animation cleanly
    void artImg.offsetWidth;
    artImg.src = realm.imageUrl;
    artImg.alt = `${realm.name} — ${realm.subtitle}`;
    artImg.classList.add('is-blooming');

    // Update HUD
    chapterMeta.textContent = `${realm.chapter} · ${realm.coordinates}`;
    chapterTitle.textContent = realm.name;
    chapterSub.textContent = realm.subtitle;

    const discoveredCount = (passport.discoveredStars[realm.id] ?? []).length;
    constellationCount.textContent = `${discoveredCount}/${realm.stars.length}`;
    constellationTitle.textContent = realm.constellationName;
    constellationPill.classList.toggle('is-complete', discoveredCount >= realm.stars.length);

    // Record realm visit in passport
    const isFirstVisit = !passport.visitedRealms.includes(realm.id);
    if (isFirstVisit) {
      passport.visitedRealms.push(realm.id);
      savePassport(passport);
      showToast(`Discovered ${realm.name}! Ready to stamp in Passport.`);
    }

    renderStarHotspots(realm);
    renderConstellationLines(realm);
    renderLoreCard();
    updateCarouselStates();
    updatePassportBadge();

    if (playChime) {
      synth.playRealmChime(realm.stars.map((s) => s.frequency));
      starfield.spawnShootingStar();
    }
  }

  function renderPassportModal(): void {
    const visitedCount = passport.visitedRealms.length;
    const completeCount = STORYBOOK_REALMS.filter((r) => isConstellationComplete(r.id)).length;
    const totalStars = STORYBOOK_REALMS.reduce(
      (sum, r) => sum + (passport.discoveredStars[r.id]?.length ?? 0),
      0
    );

    passportStats.replaceChildren();
    const statItems = [
      `Realms ${visitedCount}/${STORYBOOK_REALMS.length}`,
      `Constellations ${completeCount}/${STORYBOOK_REALMS.length}`,
      `Stars Lit ${totalStars}/${STORYBOOK_REALMS.length * 5}`,
    ];
    for (const label of statItems) {
      const pill = document.createElement('span');
      pill.className = 'passport-stat-pill';
      pill.textContent = label;
      passportStats.append(pill);
    }

    postcardGrid.replaceChildren();

    for (const realm of STORYBOOK_REALMS) {
      const visited = passport.visitedRealms.includes(realm.id);
      const complete = isConstellationComplete(realm.id);
      const stamped = passport.stampedRealms.includes(realm.id) || complete;
      const litCount = passport.discoveredStars[realm.id]?.length ?? 0;

      const card = document.createElement('article');
      card.className = visited ? 'postcard-item is-visited' : 'postcard-item';

      const artWrap = document.createElement('div');
      artWrap.className = 'postcard-art-wrap';

      const img = document.createElement('img');
      img.className = 'postcard-art';
      img.src = realm.imageUrl;
      img.alt = `${realm.name} postcard illustration`;

      const postmark = document.createElement('span');
      postmark.className = 'postcard-postmark';
      postmark.textContent = `${realm.stamp.code} · ${realm.coordinates}`;

      artWrap.append(img, postmark);

      if (stamped) {
        const seal = document.createElement('div');
        seal.className =
          justStampedRealmId === realm.id ? 'enamel-seal is-just-stamped' : 'enamel-seal';
        seal.style.setProperty('--seal-foil', realm.stamp.foilColor);
        seal.style.setProperty('--seal-ink', realm.stamp.inkColor);
        seal.title = `${realm.stamp.sealTitle} — ${realm.stamp.motto}`;
        seal.append(buildSealEmblemIcon(realm.stamp.emblem));

        const code = document.createElement('span');
        code.className = 'enamel-seal-code';
        code.textContent = realm.stamp.code;

        const tier = document.createElement('span');
        tier.className = 'enamel-seal-tier';
        tier.textContent = complete ? 'STARWEAVER' : 'VISITED';

        seal.append(code, tier);
        artWrap.append(seal);
      } else {
        const emptySeal = document.createElement('div');
        emptySeal.className = 'enamel-seal-empty';
        emptySeal.textContent = visited ? 'READY TO STAMP' : 'UNCHARTED';
        artWrap.append(emptySeal);
      }

      const body = document.createElement('div');
      body.className = 'postcard-body';

      const headingRow = document.createElement('div');
      headingRow.className = 'postcard-heading-row';
      const name = document.createElement('h3');
      name.className = 'postcard-name';
      name.textContent = realm.name;
      const progress = document.createElement('span');
      progress.className = 'postcard-stars-progress';
      progress.textContent = `★ ${litCount}/5`;
      headingRow.append(name, progress);

      const excerpt = document.createElement('p');
      excerpt.className = 'postcard-excerpt';
      excerpt.textContent = visited
        ? realm.travelogue
        : 'Sail to this cosmic realm from the carousel dock to reveal its postcard and collector seal.';

      const footer = document.createElement('div');
      footer.className = 'postcard-footer';

      const travelBtn = document.createElement('button');
      travelBtn.type = 'button';
      travelBtn.className = 'stamp-action-btn';
      travelBtn.textContent = realm.id === activeRealmId ? 'Currently Here' : 'Visit Realm';
      travelBtn.addEventListener('click', () => {
        closePassportModal();
        selectRealm(realm.id, true);
      });

      footer.append(travelBtn);

      if (visited) {
        const stampBtn = document.createElement('button');
        stampBtn.type = 'button';
        stampBtn.className = stamped ? 'stamp-action-btn' : 'stamp-action-btn is-primary';
        stampBtn.textContent = stamped ? 'Celebrate Seal ✨' : 'Stamp Postcard';
        stampBtn.addEventListener('click', () => {
          if (!passport.stampedRealms.includes(realm.id)) {
            passport.stampedRealms.push(realm.id);
            savePassport(passport);
          }
          justStampedRealmId = realm.id;
          synth.playStampFanfare();
          starfield.spawnConfetti(realm.accent, realm.accentSecondary);
          updatePassportBadge();
          renderPassportModal();
        });
        footer.append(stampBtn);
      }

      body.append(headingRow, excerpt, footer);
      card.append(artWrap, body);
      postcardGrid.append(card);
    }

    justStampedRealmId = null;
  }

  function openPassportModal(): void {
    isPassportOpen = true;
    renderPassportModal();
    passportBackdrop.classList.add('is-open');
    closeBtn.focus();
  }

  function closePassportModal(): void {
    isPassportOpen = false;
    passportBackdrop.classList.remove('is-open');
    passportBtn.focus();
  }

  // ========================================================================
  // Pointer 2.5D Tilt, Parallax & Click-to-Shoot-Star Interactions
  // ========================================================================
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: PointerEvent): void => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    starfield.setPointer(nx, ny);

    if (!prefersReducedMotion && !isPassportOpen) {
      const rotateY = nx * 4.2;
      const rotateX = -ny * 3.2;
      dioramaBezel.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      artImg.style.transform = `translate3d(${(-nx * 10).toFixed(1)}px, ${(-ny * 8).toFixed(1)}px, 0) scale(1.02)`;
    }
  };

  const handlePointerLeave = (): void => {
    starfield.setPointer(0, 0);
    dioramaBezel.style.transform = 'rotateX(0deg) rotateY(0deg)';
    artImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
  };

  const handleStageClick = (e: MouseEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) return;
    starfield.spawnShootingStar(e.clientX, e.clientY);
  };

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      if (isPassportOpen) {
        closePassportModal();
      } else if (activeStarId) {
        activeStarId = null;
        renderLoreCard();
      }
      return;
    }

    if (isPassportOpen) return;

    const currentIndex = STORYBOOK_REALMS.findIndex((r) => r.id === activeRealmId);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = STORYBOOK_REALMS[(currentIndex + 1) % STORYBOOK_REALMS.length];
      if (next) selectRealm(next.id, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        STORYBOOK_REALMS[(currentIndex - 1 + STORYBOOK_REALMS.length) % STORYBOOK_REALMS.length];
      if (prev) selectRealm(prev.id, true);
    } else if (e.key === 'p' || e.key === 'P') {
      openPassportModal();
    } else if (e.key === ' ') {
      const activeEl = document.activeElement;
      if (activeEl && activeEl.tagName === 'BUTTON') return;
      e.preventDefault();
      playActiveConstellationMelody();
    } else if (e.key >= '1' && e.key <= '5') {
      const idx = Number(e.key) - 1;
      const realm = getRealmById(activeRealmId);
      const star = realm.stars[idx];
      if (star) {
        const btn = starButtons.get(star.id);
        if (btn) handleStarClick(realm, star, btn);
      }
    }
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('pointerleave', handlePointerLeave);
  dioramaViewport.addEventListener('click', handleStageClick);
  window.addEventListener('keydown', handleKeyDown);

  // Initial mount of Chapter I (Astral Chart)
  selectRealm(activeRealmId, false);

  return {
    destroy(): void {
      if (cancelMelody) cancelMelody();
      if (toastTimer !== null) window.clearTimeout(toastTimer);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      dioramaViewport.removeEventListener('click', handleStageClick);
      window.removeEventListener('keydown', handleKeyDown);
      starfield.destroy();
      synth.dispose();
      appRoot.replaceChildren();
    },
  };
}
