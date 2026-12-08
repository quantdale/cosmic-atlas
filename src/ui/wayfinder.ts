/**
 * Cosmic Atlas 2.5D — Native `<dialog>` Wayfinder Quick-Jump Directory.
 *
 * Pure DOM (zero `innerHTML`). Supports live filtering, Overview/Region/Destination
 * grouping, current-scene marking, empty-search recovery, single-Escape dismissal
 * even when the search input has text, and focus restoration to the opener.
 */

import type { CosmicScale, UniverseNode } from '../universe/schema.js';
import { createIcon, nextDomId } from './atlas/components.js';

export interface WayfinderOptions {
  readonly getNodes: () => readonly UniverseNode[];
  readonly getActiveNodeId: () => string;
  readonly onSelect: (nodeId: string) => void;
}

export interface WayfinderHandle {
  readonly root: HTMLDialogElement;
  open(trigger?: HTMLElement | null): void;
  close(): void;
  isOpen(): boolean;
  dispose(): void;
}

const SCALE_GROUPS: readonly { readonly scale: CosmicScale; readonly label: string }[] = [
  { scale: 'overview', label: 'Overview' },
  { scale: 'region', label: 'Region' },
  { scale: 'destination', label: 'Destination' }
];

export function createWayfinder(options: WayfinderOptions): WayfinderHandle {
  const dialog = document.createElement('dialog');
  dialog.className = 'atlas-wayfinder';
  const titleId = nextDomId('atlas-wayfinder-title');
  dialog.setAttribute('aria-labelledby', titleId);

  const head = document.createElement('div');
  head.className = 'atlas-wayfinder-head';

  const title = document.createElement('h2');
  title.id = titleId;
  title.className = 'atlas-wayfinder-title';
  title.textContent = 'Wayfinder';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'atlas-pill';
  closeBtn.setAttribute('aria-label', 'Close wayfinder');
  closeBtn.append(createIcon('close', 16));

  head.append(title, closeBtn);

  const searchWrap = document.createElement('div');
  searchWrap.className = 'atlas-wayfinder-search-wrap';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'atlas-wayfinder-search';
  searchInput.placeholder = 'Find a place in the atlas…';
  searchInput.setAttribute('aria-label', 'Search destinations');
  searchInput.autocomplete = 'off';

  searchWrap.append(createIcon('search', 16), searchInput);

  const body = document.createElement('div');
  body.className = 'atlas-wayfinder-body';

  const groupsContainer = document.createElement('div');
  groupsContainer.className = 'atlas-wayfinder-groups';

  const emptyState = document.createElement('div');
  emptyState.className = 'atlas-wayfinder-empty';
  emptyState.hidden = true;

  const emptyText = document.createElement('p');
  emptyText.textContent = 'No matching destinations.';

  const resetSearchBtn = document.createElement('button');
  resetSearchBtn.type = 'button';
  resetSearchBtn.className = 'atlas-pill atlas-pill--primary';
  resetSearchBtn.textContent = 'Show all destinations';

  emptyState.append(emptyText, resetSearchBtn);
  body.append(groupsContainer, emptyState);
  dialog.append(head, searchWrap, body);

  let returnFocusTo: HTMLElement | null = null;
  let visibleButtons: HTMLButtonElement[] = [];

  const restoreFocus = (): void => {
    const target = returnFocusTo;
    returnFocusTo = null;
    if (target && target.isConnected && !target.hasAttribute('disabled')) {
      target.focus();
    }
  };

  const closeDialog = (restore = true): void => {
    if (dialog.open) {
      dialog.close();
    }
    if (restore) {
      restoreFocus();
    } else {
      returnFocusTo = null;
    }
  };

  const renderList = (): void => {
    const query = searchInput.value.trim().toLowerCase();
    const activeId = options.getActiveNodeId();
    const nodes = options.getNodes();
    const filtered = query
      ? nodes.filter((node) =>
          `${node.title} ${node.shortCaption} ${node.scale}`.toLowerCase().includes(query)
        )
      : nodes;

    groupsContainer.replaceChildren();
    visibleButtons = [];

    for (const group of SCALE_GROUPS) {
      const items = filtered.filter((n) => n.scale === group.scale);
      if (items.length === 0) continue;

      const section = document.createElement('section');
      section.className = 'atlas-wayfinder-group';
      const headingId = nextDomId(`atlas-wf-${group.scale}`);

      const heading = document.createElement('h3');
      heading.id = headingId;
      heading.className = 'atlas-wayfinder-group-title';
      heading.textContent = group.label;

      const list = document.createElement('ul');
      list.className = 'atlas-wayfinder-list';
      list.setAttribute('aria-labelledby', headingId);

      for (const node of items) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'atlas-wayfinder-item';
        btn.dataset['nodeId'] = node.id;
        if (node.id === activeId) {
          btn.setAttribute('aria-current', 'page');
        }

        const main = document.createElement('span');
        main.className = 'atlas-wayfinder-item-main';

        const nameEl = document.createElement('span');
        nameEl.className = 'atlas-wayfinder-item-title';
        nameEl.textContent = node.title;

        const capEl = document.createElement('span');
        capEl.className = 'atlas-wayfinder-item-caption';
        capEl.textContent = node.shortCaption;

        main.append(nameEl, capEl);
        btn.append(main);

        if (node.id === activeId) {
          const badge = document.createElement('span');
          badge.className = 'atlas-wayfinder-badge';
          badge.textContent = 'Current';
          btn.append(badge);
        }

        btn.addEventListener('click', () => {
          closeDialog(true);
          options.onSelect(node.id);
        });

        li.append(btn);
        list.append(li);
        visibleButtons.push(btn);
      }

      section.append(heading, list);
      groupsContainer.append(section);
    }

    emptyState.hidden = filtered.length > 0;
  };

  const onCloseClick = (): void => closeDialog(true);

  const onResetSearch = (): void => {
    searchInput.value = '';
    renderList();
    searchInput.focus();
  };

  const onSearchInput = (): void => {
    renderList();
  };

  const onSearchKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' && visibleButtons.length > 0) {
      event.preventDefault();
      visibleButtons[0]?.click();
    } else if (event.key === 'ArrowDown' && visibleButtons.length > 0) {
      event.preventDefault();
      visibleButtons[0]?.focus();
    }
  };

  const onDialogKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      // Single Escape must dismiss immediately even when search input has text.
      event.preventDefault();
      event.stopPropagation();
      closeDialog(true);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const idx = visibleButtons.indexOf(document.activeElement as HTMLButtonElement);
      if (idx === -1) return;
      event.preventDefault();
      const nextIdx = event.key === 'ArrowDown' ? idx + 1 : idx - 1;
      if (nextIdx < 0) {
        searchInput.focus();
      } else if (nextIdx < visibleButtons.length) {
        visibleButtons[nextIdx]?.focus();
      }
    }
  };

  const onDialogCancel = (event: Event): void => {
    event.preventDefault();
    closeDialog(true);
  };

  const onDialogBackdropClick = (event: MouseEvent): void => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      closeDialog(true);
    }
  };

  closeBtn.addEventListener('click', onCloseClick);
  resetSearchBtn.addEventListener('click', onResetSearch);
  searchInput.addEventListener('input', onSearchInput);
  searchInput.addEventListener('keydown', onSearchKeyDown);
  dialog.addEventListener('keydown', onDialogKeyDown);
  dialog.addEventListener('cancel', onDialogCancel);
  dialog.addEventListener('click', onDialogBackdropClick);

  return {
    root: dialog,
    open(trigger?: HTMLElement | null): void {
      if (dialog.open) return;
      returnFocusTo =
        trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      searchInput.value = '';
      renderList();
      dialog.showModal();
      searchInput.focus();
    },
    close(): void {
      closeDialog(true);
    },
    isOpen(): boolean {
      return dialog.open;
    },
    dispose(): void {
      closeBtn.removeEventListener('click', onCloseClick);
      resetSearchBtn.removeEventListener('click', onResetSearch);
      searchInput.removeEventListener('input', onSearchInput);
      searchInput.removeEventListener('keydown', onSearchKeyDown);
      dialog.removeEventListener('keydown', onDialogKeyDown);
      dialog.removeEventListener('cancel', onDialogCancel);
      dialog.removeEventListener('click', onDialogBackdropClick);
      if (dialog.open) dialog.close();
      dialog.remove();
    }
  };
}
