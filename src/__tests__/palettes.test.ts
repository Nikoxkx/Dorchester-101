/**
 * The palette and surface systems are promises made in three places at
 * once — the store (`PALETTES`/`SURFACES`), the stylesheet (one block per
 * palette in light and dark, one treatment per surface) and the settings
 * swatches. These tests parse `globals.css` and hold the three together,
 * and re-run the WCAG contrast floor for every palette so a colour tweak
 * cannot quietly make text unreadable.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PALETTES, SURFACES } from '@/stores/appStore';

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

function hexLuminance(hex: string): number {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(foreground: string, background: string): number {
  const [hi, lo] = [hexLuminance(foreground), hexLuminance(background)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

/** Extract `--token: #hex` pairs from the block that starts at `marker`. */
function blockTokens(marker: string): Record<string, string> {
  const start = css.indexOf(marker);
  expect(start, `missing CSS block ${marker}`).toBeGreaterThanOrEqual(0);
  const body = css.slice(start, css.indexOf('}', start));
  const tokens: Record<string, string> = {};
  for (const m of body.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)) tokens[m[1]] = m[2];
  return tokens;
}

const NAMED = PALETTES.filter((p) => p !== 'harbor');

describe('palettes', () => {
  it('the store advertises twelve palettes and five surfaces', () => {
    expect(PALETTES).toHaveLength(12);
    expect(PALETTES[0]).toBe('harbor');
    expect(SURFACES).toEqual(['solid', 'glass', 'frost', 'tinted', 'aurora']);
  });

  it('every named palette restates its tokens in light and dark', () => {
    for (const palette of NAMED) {
      for (const marker of [`html[data-palette="${palette}"] {`, `html[data-palette="${palette}"].dark {`]) {
        const tokens = blockTokens(marker);
        for (const token of [
          '--bg-primary-solid',
          '--bg-secondary-solid',
          '--bg-tertiary-solid',
          '--bg-raised-solid',
          '--color-text-primary',
          '--color-text-secondary',
          '--color-text-muted',
          '--color-accent-primary',
          '--color-accent-secondary',
        ]) {
          expect(tokens[token], `${palette} ${marker} ${token}`).toMatch(/^#[0-9a-fA-F]{6}$/);
        }
      }
    }
  });

  it('text contrast floors hold in every palette, both modes, across all solid surfaces', () => {
    const rootTokens = blockTokens(':root {');
    const darkRootTokens = blockTokens('.dark {');
    const blocks: Array<[string, Record<string, string>, boolean]> = [
      ['harbor :root', rootTokens, false],
      ['harbor dark', { ...rootTokens, ...darkRootTokens }, true],
    ];
    for (const palette of NAMED) {
      blocks.push([`${palette} light`, { ...rootTokens, ...blockTokens(`html[data-palette="${palette}"] {`) }, false]);
      blocks.push([`${palette} dark`, { ...rootTokens, ...darkRootTokens, ...blockTokens(`html[data-palette="${palette}"].dark {`) }, true]);
    }
    const mix = (hexA: string, pctA: number, hexB: string) => {
      const parse = (h: string) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
      const a = parse(hexA);
      const b = parse(hexB);
      const t = pctA / 100;
      return '#' + [0, 1, 2].map((i) => Math.round(a[i] * t + b[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
    };

    for (const [label, tokens, isDark] of blocks) {
      const surfaces = [
        tokens['--bg-primary-solid'],
        tokens['--bg-secondary-solid'],
        tokens['--bg-tertiary-solid'],
        tokens['--bg-raised-solid'],
      ];
      expect(contrast(tokens['--color-text-primary'], surfaces[0]), `${label} text-primary`).toBeGreaterThanOrEqual(12);
      expect(contrast(tokens['--color-text-secondary'], surfaces[0]), `${label} text-secondary`).toBeGreaterThanOrEqual(7);

      for (const bg of surfaces) {
        expect(contrast(tokens['--color-text-muted'], bg), `${label} muted on ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(tokens['--color-accent-primary'], bg), `${label} accent-primary on ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(tokens['--color-accent-secondary'], bg), `${label} accent-secondary on ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(tokens['--color-accent-amber'], bg), `${label} accent-amber on ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(tokens['--color-accent-green'], bg), `${label} accent-green on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }

      if (isDark) {
        const secFill = mix(tokens['--color-accent-secondary'], 45, '#0B1017');
        const greenFill = mix(tokens['--color-accent-green'], 42, '#0B1017');
        expect(contrast('#FFFFFF', secFill), `${label} white on dark secondary fill`).toBeGreaterThanOrEqual(4.5);
        expect(contrast('#FFFFFF', greenFill), `${label} white on dark green fill`).toBeGreaterThanOrEqual(4.5);
      }
    }

    // High-contrast modes meet WCAG AAA (7:1) across all solid surfaces.
    const hcLight = { ...rootTokens, ...blockTokens('html[data-contrast="high"] {') };
    const hcDark = { ...rootTokens, ...darkRootTokens, ...blockTokens('html[data-contrast="high"].dark {') };
    for (const [label, tokens] of [['high-contrast light', hcLight], ['high-contrast dark', hcDark]] as const) {
      for (const bg of [tokens['--bg-primary-solid'], tokens['--bg-secondary-solid'], tokens['--bg-tertiary-solid'], tokens['--bg-raised-solid']]) {
        for (const key of ['--color-text-primary', '--color-text-secondary', '--color-text-muted', '--color-accent-primary', '--color-accent-secondary', '--color-accent-amber', '--color-accent-green']) {
          expect(contrast(tokens[key], bg), `${label} ${key} on ${bg}`).toBeGreaterThanOrEqual(7.0);
        }
      }
    }

    // AMI 60% pill and MBTA Green line shield hold WCAG AA with white text.
    const ami60 = css.match(/\.ami-60\s*\{\s*background-color:\s*(#[0-9a-fA-F]{6})/)?.[1];
    expect(ami60).toBeTruthy();
    expect(contrast('#FFFFFF', ami60!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#FFFFFF', rootTokens['--mbta-green'])).toBeGreaterThanOrEqual(4.5);
  });

  it('no palette block sets --color-bg-* directly (surfaces derive them)', () => {
    for (const palette of NAMED) {
      const tokens = blockTokens(`html[data-palette="${palette}"] {`);
      expect(Object.keys(tokens).some((k) => k.startsWith('--color-bg-')), palette).toBe(false);
    }
  });
});

describe('surfaces', () => {
  it('every non-solid surface has a treatment block', () => {
    for (const surface of SURFACES.filter((s) => s !== 'solid')) {
      expect(css).toContain(`html[data-surface="${surface}"]`);
    }
  });

  it('surfaces derive from the active palette solids via color-mix', () => {
    const surfaceBlock = css.slice(css.indexOf('data-surface="glass"'), css.indexOf('data-surface="glass"') + 4000);
    expect(css).toContain('--bg-primary-solid');
    expect(css).toMatch(/color-mix\(in oklab, var\(--bg-primary-solid\)/);
    expect(surfaceBlock.length).toBeGreaterThan(500);
  });

  it('reduced transparency forces the solid reading', () => {
    expect(css).toContain('prefers-reduced-transparency');
  });
});
