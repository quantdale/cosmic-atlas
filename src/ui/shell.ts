/**
 * Cosmic Atlas 2.5D — Minimalist Canvas-First Shell.
 *
 * Pure DOM (zero `innerHTML`).
 * - Top-left: `Up` return button (hidden at root) + breadcrumb trail
 * - Top-right: Wayfinder (`Jump (K)`), Settings, Hide-UI (`H`)
 * - Bottom-center: Quiet contextual caption + expandable About disclosure
 * - Discoverable `Show UI` corner pill when interface-free mode is active
 * - Top-level `#atlas-alerts` (`role="alert"`) mounted OUTSIDE `.atlas-hud`
 */

import type { NavigationSnapshot } from '../navigation/navigator.js';
import type { CosmicScale, UniverseNode } from '../universe/schema.js';
import { createIcon, nextDomId } from './atlas/components.js';

export interface AtlasShellOptions {
  readonly appRoot: HTMLElement;
  readonly onNavigate: (nodeId: string) => void;
  readonly onGoUp: () => void;
  readonly onOpenWayfinder: (trigger: HTMLElement) => void;
  readonly onToggleSettings: (trigger: HTMLElement) => void;
  readonly onRetry: () => void;
  readonly onReturnToChart: () => void;
  readonly onUiHiddenChange?: (hidden: boolean) => void;
}

export interface AtlasShellHandle {
  readonly hudRoot: HTMLElement;
  readonly alertsRoot: HTMLElement;
  readonly wayfinderButton: HTMLButtonElement;
  readonly settingsButton: HTMLButtonElement;
  setSettingsExpanded(expanded: boolean): void;
  setUiHidden(hidden: boolean): void;
  isUiHidden(): boolean;
  sync(
    navSnap: NavigationSnapshot,
    activeNode: UniverseNode,
    breadcrumbs: readonly UniverseNode[]
  ): void;
  dispose(): void;
}

const SCALE_LABELS: Readonly<Record<CosmicScale, string>> = {
  overview: 'Overview',
  region: 'Region',
  destination: 'Destination'
};

export function createAtlasShell(options: AtlasShellOptions): AtlasShellHandle {
  // 1. Primary HUD container
  const hudRoot = document.createElement('div');
  hudRoot.className = 'atlas-hud';

  const chrome = document.createElement('div');
  chrome.className = 'atlas-hud-chrome';

  // Top bar
  const topbar = document.createElement('header');
  topbar.className = 'atlas-topbar';

  // Top-left: Up button + Breadcrumbs
  const navCluster = document.createElement('div');
  navCluster.className = 'atlas-nav-cluster';

  const upButton = document.createElement('button');
  upButton.type = 'button';
  upButton.className = 'atlas-pill';
  upButton.textContent = '← Up';
  upButton.hidden = true;

  const breadcrumbNav = document.createElement('nav');
  breadcrumbNav.className = 'atlas-breadcrumbs';
  breadcrumbNav.setAttribute('aria-label', 'Breadcrumb');

  const breadcrumbList = document.createElement('ol');
  breadcrumbNav.append(breadcrumbList);

  navCluster.append(upButton, breadcrumbNav);

  // Top-right: Wayfinder, Settings, Hide UI
  const actionCluster = document.createElement('div');
  actionCluster.className = 'atlas-action-cluster';

  const wayfinderButton = document.createElement('button');
  wayfinderButton.type = 'button';
  wayfinderButton.className = 'atlas-pill';
  wayfinderButton.setAttribute('aria-haspopup', 'dialog');
  wayfinderButton.setAttribute('aria-label', 'Jump to destination (K)');
  const wfLabel = document.createElement('span');
  wfLabel.textContent = 'Jump';
  const wfKbd = document.createElement('kbd');
  wfKbd.className = 'atlas-kbd';
  wfKbd.textContent = 'K';
  wayfinderButton.append(createIcon('search', 14), wfLabel, wfKbd);

  const settingsButton = document.createElement('button');
  settingsButton.type = 'button';
  settingsButton.className = 'atlas-pill';
  settingsButton.setAttribute('aria-haspopup', 'dialog');
  settingsButton.setAttribute('aria-expanded', 'false');
  settingsButton.textContent = 'Settings';

  const hideUiButton = document.createElement('button');
  hideUiButton.type = 'button';
  hideUiButton.className = 'atlas-pill';
  hideUiButton.setAttribute('aria-label', 'Hide interface (H)');
  hideUiButton.textContent = 'Hide UI';

  actionCluster.append(wayfinderButton, settingsButton, hideUiButton);
  topbar.append(navCluster, actionCluster);

  // Bottom-center contextual caption + About disclosure
  const captionDock = document.createElement('section');
  captionDock.className = 'atlas-caption-dock';
  captionDock.setAttribute('aria-label', 'Current destination');

  const captionHead = document.createElement('div');
  captionHead.className = 'atlas-caption-head';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'atlas-caption-title-group';

  const titleEl = document.createElement('h1');
  titleEl.className = 'atlas-caption-title';

  const scaleBadge = document.createElement('span');
  scaleBadge.className = 'atlas-scale-badge';

  titleGroup.append(titleEl, scaleBadge);

  const aboutPanelId = nextDomId('atlas-about-panel');
  const aboutButton = document.createElement('button');
  aboutButton.type = 'button';
  aboutButton.className = 'atlas-about-btn';
  aboutButton.setAttribute('aria-expanded', 'false');
  aboutButton.setAttribute('aria-controls', aboutPanelId);
  aboutButton.textContent = 'About';

  captionHead.append(titleGroup, aboutButton);

  const captionText = document.createElement('p');
  captionText.className = 'atlas-caption-text';

  const aboutPanel = document.createElement('div');
  aboutPanel.id = aboutPanelId;
  aboutPanel.className = 'atlas-about-panel';
  aboutPanel.hidden = true;

  const disclosureKind = document.createElement('p');
  disclosureKind.className = 'atlas-disclosure-kind';
  disclosureKind.textContent = 'Imagined Cosmic Landmark';

  const disclosureInspiration = document.createElement('p');
  disclosureInspiration.className = 'atlas-disclosure-inspiration';

  aboutPanel.append(disclosureKind, disclosureInspiration);
  captionDock.append(captionHead, captionText, aboutPanel);

  chrome.append(topbar, captionDock);

  // Discoverable Show-UI recovery pill (outside `.atlas-hud-chrome`)
  const showUiButton = document.createElement('button');
  showUiButton.type = 'button';
  showUiButton.className = 'atlas-pill atlas-show-ui-btn';
  showUiButton.setAttribute('aria-label', 'Show interface (H)');
  showUiButton.textContent = 'Show UI';
  showUiButton.hidden = true;

  hudRoot.append(chrome, showUiButton);

  // 2. Top-level #atlas-alerts (direct sibling OUTSIDE `.atlas-hud`)
  const alertsRoot = document.createElement('div');
  alertsRoot.id = 'atlas-alerts';
  alertsRoot.setAttribute('role', 'alert');
  alertsRoot.setAttribute('aria-live', 'assertive');
  alertsRoot.hidden = true;

  const alertTitle = document.createElement('p');
  alertTitle.className = 'atlas-alert-title';

  const alertMessage = document.createElement('p');
  alertMessage.className = 'atlas-alert-message';

  const alertActions = document.createElement('div');
  alertActions.className = 'atlas-alert-actions';

  const retryButton = document.createElement('button');
  retryButton.type = 'button';
  retryButton.className = 'atlas-pill atlas-pill--primary';
  retryButton.textContent = 'Retry';

  const returnChartButton = document.createElement('button');
  returnChartButton.type = 'button';
  returnChartButton.className = 'atlas-pill';
  returnChartButton.textContent = 'Return to Chart';

  alertActions.append(retryButton, returnChartButton);
  alertsRoot.append(alertTitle, alertMessage, alertActions);

  let uiHidden = false;
  let lastBreadcrumbKey = '';
  let lastErrorKey = '';

  const setUiHidden = (hidden: boolean): void => {
    if (uiHidden === hidden) return;
    uiHidden = hidden;
    if (hidden) {
      options.appRoot.dataset['uiHidden'] = 'true';
      options.appRoot.dataset['hudHidden'] = 'true';
    } else {
      delete options.appRoot.dataset['uiHidden'];
      delete options.appRoot.dataset['hudHidden'];
    }
    chrome.hidden = hidden;
    chrome.inert = hidden;
    showUiButton.hidden = !hidden;
    options.onUiHiddenChange?.(hidden);
    if (!hidden && document.activeElement === document.body) {
      hideUiButton.focus();
    }
  };

  const onUpClick = (): void => options.onGoUp();
  const onWayfinderClick = (): void => options.onOpenWayfinder(wayfinderButton);
  const onSettingsClick = (): void => options.onToggleSettings(settingsButton);
  const onHideUiClick = (): void => {
    setUiHidden(true);
    showUiButton.focus();
  };
  const onShowUiClick = (): void => {
    setUiHidden(false);
    hideUiButton.focus();
  };
  const onAboutClick = (): void => {
    const nextExpanded = aboutButton.getAttribute('aria-expanded') !== 'true';
    aboutButton.setAttribute('aria-expanded', String(nextExpanded));
    aboutPanel.hidden = !nextExpanded;
  };
  const onRetryClick = (): void => options.onRetry();
  const onReturnChartClick = (): void => options.onReturnToChart();

  upButton.addEventListener('click', onUpClick);
  wayfinderButton.addEventListener('click', onWayfinderClick);
  settingsButton.addEventListener('click', onSettingsClick);
  hideUiButton.addEventListener('click', onHideUiClick);
  showUiButton.addEventListener('click', onShowUiClick);
  aboutButton.addEventListener('click', onAboutClick);
  retryButton.addEventListener('click', onRetryClick);
  returnChartButton.addEventListener('click', onReturnChartClick);

  const sync = (
    navSnap: NavigationSnapshot,
    activeNode: UniverseNode,
    breadcrumbs: readonly UniverseNode[]
  ): void => {
    // Up button
    const hasParent = activeNode.parentId !== null;
    upButton.hidden = !hasParent;
    if (hasParent) {
      const parentCrumb = breadcrumbs.length >= 2 ? breadcrumbs[breadcrumbs.length - 2] : undefined;
      upButton.setAttribute(
        'aria-label',
        parentCrumb ? `Return to ${parentCrumb.title}` : 'Return up'
      );
    }

    // Breadcrumbs (rebuild only when trail actually changes)
    const crumbKey = breadcrumbs.map((b) => b.id).join('/');
    if (crumbKey !== lastBreadcrumbKey) {
      lastBreadcrumbKey = crumbKey;
      breadcrumbList.replaceChildren();
      breadcrumbs.forEach((crumb, index) => {
        const li = document.createElement('li');
        if (index > 0) {
          const sep = document.createElement('span');
          sep.className = 'atlas-crumb-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '/';
          li.append(sep);
        }
        const isCurrent = index === breadcrumbs.length - 1;
        if (isCurrent) {
          const span = document.createElement('span');
          span.className = 'atlas-crumb-current';
          span.setAttribute('aria-current', 'page');
          span.textContent = crumb.title;
          li.append(span);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'atlas-crumb-btn';
          btn.textContent = crumb.title;
          btn.addEventListener('click', () => options.onNavigate(crumb.id));
          li.append(btn);
        }
        breadcrumbList.append(li);
      });
    }

    // Caption & About disclosure (in-place updates only)
    if (titleEl.textContent !== activeNode.title) {
      titleEl.textContent = activeNode.title;
    }
    const scaleText = SCALE_LABELS[activeNode.scale];
    if (scaleBadge.textContent !== scaleText) {
      scaleBadge.textContent = scaleText;
    }
    if (captionText.textContent !== activeNode.shortCaption) {
      captionText.textContent = activeNode.shortCaption;
    }
    const inspirationText = `Inspired by: ${activeNode.realWorldInspiration}`;
    if (disclosureInspiration.textContent !== inspirationText) {
      disclosureInspiration.textContent = inspirationText;
    }

    // Top-level #atlas-alerts (independent of HUD hide state)
    const err = navSnap.error;
    const errKey = err ? `${err.kind}:${err.targetNodeId}:${err.message}` : '';
    if (errKey !== lastErrorKey) {
      lastErrorKey = errKey;
      if (!err) {
        alertsRoot.hidden = true;
      } else {
        alertsRoot.hidden = false;
        alertTitle.textContent =
          err.kind === 'context-lost'
            ? 'Graphics context interrupted'
            : err.kind === 'asset-load'
              ? 'Scene artwork unavailable'
              : 'Renderer error';
        alertMessage.textContent = err.message;
        retryButton.textContent = err.recoverable ? 'Retry' : 'Reload';
      }
    }
  };

  return {
    hudRoot,
    alertsRoot,
    wayfinderButton,
    settingsButton,
    setSettingsExpanded(expanded: boolean): void {
      settingsButton.setAttribute('aria-expanded', String(expanded));
    },
    setUiHidden,
    isUiHidden(): boolean {
      return uiHidden;
    },
    sync,
    dispose(): void {
      upButton.removeEventListener('click', onUpClick);
      wayfinderButton.removeEventListener('click', onWayfinderClick);
      settingsButton.removeEventListener('click', onSettingsClick);
      hideUiButton.removeEventListener('click', onHideUiClick);
      showUiButton.removeEventListener('click', onShowUiClick);
      aboutButton.removeEventListener('click', onAboutClick);
      retryButton.removeEventListener('click', onRetryClick);
      returnChartButton.removeEventListener('click', onReturnChartClick);
      hudRoot.remove();
      alertsRoot.remove();
    }
  };
}
