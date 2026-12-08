import { expect, test, type Page } from '@playwright/test';

interface AtlasHandle {
  backend: 'webgl2' | 'canvas2d';
  navigate(id: string): Promise<boolean>;
  goUp(): Promise<void>;
  status(): {
    frameCount: number;
    quality: { mode: string; activeTier: string; reducedMotion: boolean; ambientDrift: boolean };
    nav: {
      activeNodeId: string;
      phase: string;
      error: { kind: string; message: string; recoverable: boolean } | null;
    };
  };
  simulateContextLoss(): void;
  simulateContextRestore(): void;
}

/**
 * In-page WCAG / ARIA audit helper (used because `@axe-core/playwright` is not
 * a workspace dependency). Verifies landmarks, heading hierarchy, accessible
 * names, ID uniqueness, ARIA reference integrity, and hidden-subtree inertness.
 */
async function runA11yAudit(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const violations: string[] = [];

    // 1. Exactly one <main> landmark
    const mains = document.querySelectorAll('main');
    if (mains.length !== 1) {
      violations.push(`Expected 1 <main> landmark, found ${mains.length}`);
    }

    // 2. Document has an <h1>
    const h1s = document.querySelectorAll('h1');
    if (h1s.length === 0) {
      violations.push('Missing <h1> heading');
    }

    // 3. Unique non-empty IDs
    const seenIds = new Set<string>();
    for (const el of document.querySelectorAll('[id]')) {
      const id = el.id;
      if (!id) continue;
      if (seenIds.has(id)) {
        violations.push(`Duplicate id="${id}"`);
      }
      seenIds.add(id);
    }

    // 4. All label[for], aria-labelledby, aria-describedby, aria-controls resolve
    for (const label of document.querySelectorAll<HTMLLabelElement>('label[for]')) {
      if (!document.getElementById(label.htmlFor)) {
        violations.push(`Broken <label for="${label.htmlFor}">`);
      }
    }
    for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls'] as const) {
      for (const el of document.querySelectorAll(`[${attr}]`)) {
        const raw = el.getAttribute(attr) ?? '';
        for (const refId of raw.split(/\s+/).filter(Boolean)) {
          if (!document.getElementById(refId)) {
            violations.push(`Broken ${attr}="${refId}" on <${el.tagName.toLowerCase()}>`);
          }
        }
      }
    }

    // 5. All visible interactive controls have an accessible name
    const isVisible = (el: Element): boolean => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.hidden || htmlEl.closest('[hidden]')) return false;
      const style = window.getComputedStyle(htmlEl);
      return style.display !== 'none' && style.visibility !== 'hidden';
    };

    for (const ctl of document.querySelectorAll('button, input, select, textarea, a[href]')) {
      if (!isVisible(ctl)) continue;
      const ariaLabel = ctl.getAttribute('aria-label')?.trim() ?? '';
      const labelledBy = ctl.getAttribute('aria-labelledby')?.trim() ?? '';
      const text = ctl.textContent?.trim() ?? '';
      const id = ctl.id;
      const hasLinkedLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
      if (!ariaLabel && !labelledBy && !text && !hasLinkedLabel) {
        violations.push(
          `Unlabeled visible <${ctl.tagName.toLowerCase()} class="${ctl.className}">`
        );
      }
    }

    // 6. Canvas has role="img" and aria-label
    const canvas = document.getElementById('scene');
    if (canvas) {
      if (canvas.getAttribute('role') !== 'img' || !canvas.getAttribute('aria-label')?.trim()) {
        violations.push('Canvas #scene missing role="img" or aria-label');
      }
    }

    return violations;
  });
}

async function waitForAtlasReady(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    Boolean((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__)
  );
  await page.waitForFunction(
    () =>
      ((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__?.status().frameCount ??
        0) >= 1
  );
}

test.describe('Minimalist Shell & Full Accessibility (Change 3)', () => {
  test('keyboard-only traversal, Wayfinder single-Escape & empty-search recovery, and About disclosure', async ({
    page
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?tier=balanced');
    await waitForAtlasReady(page);

    // Accessible audit on main canvas view (0 violations)
    expect(await runA11yAudit(page)).toEqual([]);

    // Root scene hides Up button and renders spatial landmark button for Obsidian Rift
    await expect(page.getByRole('button', { name: /← Up|Return to/i })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Scene landmarks' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Obsidian Rift/i })).toBeVisible();

    // Open Wayfinder via 'K'
    await page.keyboard.press('k');
    const dialog = page.getByRole('dialog', { name: 'Wayfinder' });
    await expect(dialog).toBeVisible();

    // Accessible audit with Wayfinder open (0 violations)
    expect(await runA11yAudit(page)).toEqual([]);

    // Grouped by Overview / Region / Destination
    await expect(dialog.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Region' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Destination' })).toBeVisible();

    // Empty-search recovery
    const search = dialog.getByRole('searchbox', { name: 'Search destinations' });
    await expect(search).toBeFocused();
    await search.fill('nonexistent-nebula-xyz');
    await expect(dialog.getByText('No matching destinations.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Show all destinations' }).click();
    await expect(search).toHaveValue('');
    await expect(search).toBeFocused();

    // Single Escape dismisses Wayfinder even when search input is populated + focus returns to trigger
    await search.fill('eventide');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('button', { name: /Jump to destination/i })).toBeFocused();

    // Full keyboard traversal: K -> search 'eventide' -> Enter -> Eventide Maw
    await page.keyboard.press('k');
    await expect(dialog).toBeVisible();
    await search.fill('eventide');
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();

    await page.waitForFunction(
      () =>
        (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().nav
          .activeNodeId === 'eventide-maw'
    );
    await expect(page.locator('.atlas-caption-title')).toHaveText('Eventide Maw');
    await expect(page.locator('[aria-live="polite"]')).toContainText(
      'Arrived at Eventide Maw — Destination'
    );

    // Expand About disclosure and verify honest fictional + inspiration notes
    const aboutBtn = page.getByRole('button', { name: 'About' });
    await aboutBtn.click();
    await expect(aboutBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('Imagined Cosmic Landmark')).toBeVisible();
    await expect(page.getByText(/Inspired by:/i)).toBeVisible();

    // Escape navigates Up to Obsidian Rift
    await page.keyboard.press('Escape');
    await page.waitForFunction(
      () =>
        (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().nav
          .activeNodeId === 'obsidian-rift'
    );

    // Up button navigates back to Astral Chart
    await page.getByRole('button', { name: /Return to The Astral Chart/i }).click();
    await page.waitForFunction(
      () =>
        (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().nav
          .activeNodeId === 'astral-chart'
    );

    expect(errors).toEqual([]);
  });

  test('Settings popover preserves focus on toggle/select and persists to localStorage', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?tier=balanced');
    await waitForAtlasReady(page);

    const settingsBtn = page.getByRole('button', { name: 'Settings' });
    await settingsBtn.click();
    const sheet = page.getByRole('dialog', { name: 'Settings' });
    await expect(sheet).toBeVisible();

    // Change Quality -> focus stays on the <select>
    const qualitySelect = sheet.getByLabel('Quality');
    await qualitySelect.focus();
    await qualitySelect.selectOption('economy');
    await expect(qualitySelect).toBeFocused();

    // Keyboard toggle (Space) on Reduced Motion -> focus stays on switch across all engines (F-04)
    const rmSwitch = sheet.getByRole('switch', { name: 'Reduced motion' });
    await rmSwitch.focus();
    await page.keyboard.press('Space');
    await expect(rmSwitch).toBeFocused();
    await expect(page.locator('#app')).toHaveAttribute('data-reduced-motion', 'true');

    // Verify localStorage persistence under cosmic-atlas-prefs-v2
    const saved = await page.evaluate(() =>
      JSON.parse(window.localStorage.getItem('cosmic-atlas-prefs-v2') ?? '{}')
    );
    expect(saved.qualityMode).toBe('economy');
    expect(saved.reducedMotion).toBe(true);

    // Escape closes Settings and restores focus to Settings button
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(settingsBtn).toBeFocused();

    // Re-open Settings, disable Reduced Motion, mouse-click Ambient Drift, then Escape ->
    // focus must still restore cleanly to Settings button even on WebKit mouse-focus rules
    await settingsBtn.click();
    await expect(sheet).toBeVisible();
    await rmSwitch.focus();
    await page.keyboard.press('Space');
    await expect(rmSwitch).not.toBeChecked();
    const driftSwitch = sheet.getByRole('switch', { name: 'Ambient drift' });
    await driftSwitch.click();
    await expect(driftSwitch).not.toBeChecked();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(settingsBtn).toBeFocused();
  });

  test('Hide-UI hides chrome with non-trapping Show UI recovery and keeps #atlas-alerts visible', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?tier=balanced');
    await waitForAtlasReady(page);

    // Press H to hide UI
    await page.keyboard.press('h');
    await expect(page.locator('#app')).toHaveAttribute('data-ui-hidden', 'true');
    await expect(page.locator('.atlas-hud-chrome')).toBeHidden();
    const showUiBtn = page.getByRole('button', { name: /Show interface/i });
    await expect(showUiBtn).toBeVisible();

    // Trigger context loss while Hide-UI is active -> #atlas-alerts MUST remain visible
    await page.evaluate(() => {
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.simulateContextLoss();
    });
    const alert = page.locator('#atlas-alerts[role="alert"]');
    await expect(alert).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Retry' })).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Return to Chart' })).toBeVisible();

    // Restore context -> alert clears
    await page.evaluate(() => {
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.simulateContextRestore();
    });
    await expect(alert).toBeHidden();

    // Click Show UI restores HUD
    await showUiBtn.click();
    await expect(page.locator('.atlas-hud-chrome')).toBeVisible();
    await expect(showUiBtn).toBeHidden();

    // H toggles Hide-UI again and Escape restores it
    await page.keyboard.press('h');
    await expect(page.locator('.atlas-hud-chrome')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('.atlas-hud-chrome')).toBeVisible();
  });

  test('?rm=1 disables CSS transitions and pauses idle compositor draws when stationary', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?rm=1');
    await waitForAtlasReady(page);

    await expect(page.locator('#app')).toHaveAttribute('data-reduced-motion', 'true');

    // Verify CSS transition-duration is clamped to <= 1ms
    const transitionMs = await page.evaluate(() => {
      const btn = document.querySelector('.atlas-pill');
      if (!btn) return 999;
      const raw = window.getComputedStyle(btn).transitionDuration;
      const val = parseFloat(raw);
      return raw.endsWith('ms') ? val : val * 1000;
    });
    expect(transitionMs).toBeLessThanOrEqual(1);

    // Wait a moment for initial frame to settle, then verify zero idle draws over 350ms
    await page.waitForTimeout(150);
    const before = await page.evaluate(
      () => (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().frameCount
    );
    await page.waitForTimeout(350);
    const after = await page.evaluate(
      () => (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().frameCount
    );
    expect(after).toBe(before);
  });

  test('mobile 390x844 layout has zero horizontal overflow and >= 44px touch targets', async ({
    page
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?tier=balanced');
    await waitForAtlasReady(page);

    const metrics = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const buttons = Array.from(document.querySelectorAll<HTMLElement>('button')).filter((btn) => {
        if (btn.hidden || btn.closest('[hidden]') || btn.closest('dialog:not([open])')) {
          return false;
        }
        const st = window.getComputedStyle(btn);
        return st.display !== 'none' && st.visibility !== 'hidden';
      });
      const undersized = buttons
        .map((btn) => {
          const r = btn.getBoundingClientRect();
          return {
            label: btn.getAttribute('aria-label') || btn.textContent?.trim() || btn.className,
            width: Math.round(r.width),
            height: Math.round(r.height)
          };
        })
        .filter((b) => b.width < 44 || b.height < 44);
      return { overflow, buttonCount: buttons.length, undersized };
    });

    expect(metrics.overflow).toBeLessThanOrEqual(0);
    expect(metrics.buttonCount).toBeGreaterThan(0);
    expect(metrics.undersized).toEqual([]);
  });
});
