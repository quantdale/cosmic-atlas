/**
 * Cosmic Atlas 2.5D — Settings Popover Sheet & Safe Preference Persistence.
 *
 * Pure DOM (zero `innerHTML`). All controls are constructed once and mutated
 * strictly in place on `sync()` so keyboard focus is NEVER lost (F-04 fix).
 */

import type { QualitySnapshot } from '../engine/qualityController.js';
import type { QualityMode } from '../universe/schema.js';
import { createIcon, nextDomId } from './icons.js';

export const ATLAS_PREFS_STORAGE_KEY = 'cosmic-atlas-prefs-v2';

export interface PersistedAtlasPrefs {
  readonly qualityMode?: QualityMode;
  readonly reducedMotion?: boolean;
  readonly ambientDrift?: boolean;
}

export function loadAtlasPrefs(): PersistedAtlasPrefs {
  try {
    const raw = window.localStorage.getItem(ATLAS_PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const record = parsed as Record<string, unknown>;
    const out: {
      qualityMode?: QualityMode;
      reducedMotion?: boolean;
      ambientDrift?: boolean;
    } = {};
    if (
      record['qualityMode'] === 'auto' ||
      record['qualityMode'] === 'economy' ||
      record['qualityMode'] === 'balanced' ||
      record['qualityMode'] === 'high'
    ) {
      out.qualityMode = record['qualityMode'];
    }
    if (typeof record['reducedMotion'] === 'boolean') {
      out.reducedMotion = record['reducedMotion'];
    }
    if (typeof record['ambientDrift'] === 'boolean') {
      out.ambientDrift = record['ambientDrift'];
    }
    return out;
  } catch {
    return {};
  }
}

export function saveAtlasPrefs(prefs: PersistedAtlasPrefs): void {
  try {
    window.localStorage.setItem(ATLAS_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Private browsing / restricted storage quota: silently ignore.
  }
}

export interface SettingsSheetOptions {
  readonly initialSnapshot: QualitySnapshot;
  readonly onQualityModeChange: (mode: QualityMode) => void;
  readonly onReducedMotionChange: (enabled: boolean) => void;
  readonly onAmbientDriftChange: (enabled: boolean) => void;
  readonly onOpenChange?: (open: boolean) => void;
}

export interface SettingsSheetHandle {
  readonly root: HTMLElement;
  open(trigger?: HTMLElement | null): void;
  close(restoreFocus?: boolean): void;
  toggle(trigger?: HTMLElement | null): void;
  isOpen(): boolean;
  sync(snapshot: QualitySnapshot): void;
  dispose(): void;
}

const QUALITY_OPTIONS: readonly { readonly value: QualityMode; readonly label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'economy', label: 'Economy' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'high', label: 'High' }
];

export function createSettingsSheet(options: SettingsSheetOptions): SettingsSheetHandle {
  const sheet = document.createElement('section');
  sheet.className = 'atlas-settings-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'false');
  const titleId = nextDomId('atlas-settings-title');
  sheet.setAttribute('aria-labelledby', titleId);
  sheet.hidden = true;

  const head = document.createElement('div');
  head.className = 'atlas-settings-head';

  const title = document.createElement('h2');
  title.id = titleId;
  title.className = 'atlas-settings-title';
  title.textContent = 'Settings';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'atlas-pill';
  closeBtn.setAttribute('aria-label', 'Close settings');
  closeBtn.append(createIcon('close', 14));

  head.append(title, closeBtn);

  // 1. Quality selector
  const qualityRow = document.createElement('div');
  qualityRow.className = 'atlas-setting-row';

  const qualityId = nextDomId('atlas-quality-select');
  const qualityDescId = nextDomId('atlas-quality-desc');

  const qualityLabel = document.createElement('label');
  qualityLabel.className = 'atlas-setting-label';
  qualityLabel.htmlFor = qualityId;
  qualityLabel.textContent = 'Quality';

  const qualitySelect = document.createElement('select');
  qualitySelect.id = qualityId;
  qualitySelect.className = 'atlas-select';
  qualitySelect.setAttribute('aria-describedby', qualityDescId);
  for (const opt of QUALITY_OPTIONS) {
    const el = document.createElement('option');
    el.value = opt.value;
    el.textContent = opt.label;
    qualitySelect.append(el);
  }

  const qualityDesc = document.createElement('span');
  qualityDesc.id = qualityDescId;
  qualityDesc.className = 'atlas-setting-desc';

  qualityRow.append(qualityLabel, qualitySelect, qualityDesc);

  // 2. Reduced Motion toggle
  const rmRow = document.createElement('div');
  rmRow.className = 'atlas-setting-row atlas-setting-row--toggle';

  const rmId = nextDomId('atlas-reduced-motion');
  const rmDescId = nextDomId('atlas-reduced-motion-desc');

  const rmLabelGroup = document.createElement('div');
  rmLabelGroup.className = 'atlas-setting-label-group';

  const rmLabel = document.createElement('label');
  rmLabel.className = 'atlas-setting-label';
  rmLabel.htmlFor = rmId;
  rmLabel.textContent = 'Reduced motion';

  const rmDesc = document.createElement('span');
  rmDesc.id = rmDescId;
  rmDesc.className = 'atlas-setting-desc';
  rmDesc.textContent = 'Crossfade transitions and still framing';

  rmLabelGroup.append(rmLabel, rmDesc);

  const rmInput = document.createElement('input');
  rmInput.type = 'checkbox';
  rmInput.id = rmId;
  rmInput.className = 'atlas-switch';
  rmInput.setAttribute('role', 'switch');
  rmInput.setAttribute('aria-describedby', rmDescId);

  rmRow.append(rmLabelGroup, rmInput);

  // 3. Ambient Drift toggle
  const driftRow = document.createElement('div');
  driftRow.className = 'atlas-setting-row atlas-setting-row--toggle';

  const driftId = nextDomId('atlas-ambient-drift');
  const driftDescId = nextDomId('atlas-ambient-drift-desc');

  const driftLabelGroup = document.createElement('div');
  driftLabelGroup.className = 'atlas-setting-label-group';

  const driftLabel = document.createElement('label');
  driftLabel.className = 'atlas-setting-label';
  driftLabel.htmlFor = driftId;
  driftLabel.textContent = 'Ambient drift';

  const driftDesc = document.createElement('span');
  driftDesc.id = driftDescId;
  driftDesc.className = 'atlas-setting-desc';
  driftDesc.textContent = 'Gentle idle parallax motion';

  driftLabelGroup.append(driftLabel, driftDesc);

  const driftInput = document.createElement('input');
  driftInput.type = 'checkbox';
  driftInput.id = driftId;
  driftInput.className = 'atlas-switch';
  driftInput.setAttribute('role', 'switch');
  driftInput.setAttribute('aria-describedby', driftDescId);

  driftRow.append(driftLabelGroup, driftInput);

  sheet.append(head, qualityRow, rmRow, driftRow);

  let triggerEl: HTMLElement | null = null;

  const syncInPlace = (snap: QualitySnapshot): void => {
    if (qualitySelect.value !== snap.mode) {
      qualitySelect.value = snap.mode;
    }
    const activeText = `Active tier: ${snap.activeTier}`;
    if (qualityDesc.textContent !== activeText) {
      qualityDesc.textContent = activeText;
    }
    if (rmInput.checked !== snap.reducedMotion) {
      rmInput.checked = snap.reducedMotion;
    }
    rmInput.setAttribute('aria-checked', String(snap.reducedMotion));

    if (driftInput.checked !== snap.ambientDrift) {
      driftInput.checked = snap.ambientDrift;
    }
    driftInput.setAttribute('aria-checked', String(snap.ambientDrift));
    driftInput.disabled = snap.reducedMotion;
  };

  syncInPlace(options.initialSnapshot);

  const closeSheet = (restoreFocus = true): void => {
    if (sheet.hidden) return;
    const active = document.activeElement;
    const focusWasInside = sheet.contains(active) || active === document.body || active === null;
    sheet.hidden = true;
    options.onOpenChange?.(false);
    if (restoreFocus && focusWasInside && triggerEl && triggerEl.isConnected) {
      triggerEl.focus();
    }
  };

  const openSheet = (trigger?: HTMLElement | null): void => {
    if (!sheet.hidden) return;
    triggerEl =
      trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    sheet.hidden = false;
    options.onOpenChange?.(true);
    qualitySelect.focus();
  };

  const onQualityChange = (): void => {
    const val = qualitySelect.value;
    if (val === 'auto' || val === 'economy' || val === 'balanced' || val === 'high') {
      options.onQualityModeChange(val);
    }
  };

  const onRmChange = (): void => {
    options.onReducedMotionChange(rmInput.checked);
  };

  const onDriftChange = (): void => {
    options.onAmbientDriftChange(driftInput.checked);
  };

  const onCloseClick = (): void => closeSheet(true);

  const onSheetKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    closeSheet(true);
  };

  const onDocPointerDown = (event: PointerEvent): void => {
    if (sheet.hidden) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (sheet.contains(target)) return;
    if (triggerEl && triggerEl.contains(target)) return;
    closeSheet(false);
  };

  qualitySelect.addEventListener('change', onQualityChange);
  rmInput.addEventListener('change', onRmChange);
  driftInput.addEventListener('change', onDriftChange);
  closeBtn.addEventListener('click', onCloseClick);
  sheet.addEventListener('keydown', onSheetKeyDown);
  document.addEventListener('pointerdown', onDocPointerDown);

  return {
    root: sheet,
    open: openSheet,
    close: closeSheet,
    toggle(trigger?: HTMLElement | null): void {
      if (sheet.hidden) openSheet(trigger);
      else closeSheet(true);
    },
    isOpen(): boolean {
      return !sheet.hidden;
    },
    sync: syncInPlace,
    dispose(): void {
      qualitySelect.removeEventListener('change', onQualityChange);
      rmInput.removeEventListener('change', onRmChange);
      driftInput.removeEventListener('change', onDriftChange);
      closeBtn.removeEventListener('click', onCloseClick);
      sheet.removeEventListener('keydown', onSheetKeyDown);
      document.removeEventListener('pointerdown', onDocPointerDown);
      sheet.remove();
    }
  };
}
