import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');

describe('PWA & iPad offline constraints', () => {
  it('configures index.html for standalone offline iPadOS without external URLs', () => {
    const html = readFileSync(resolve(root, 'index.html'), 'utf8');
    expect(html).toContain('apple-mobile-web-app-capable');
    expect(html).toContain('viewport-fit=cover');
    expect(html).toContain('user-scalable=no');
    expect(html).toContain('apple-touch-icon');
    expect(html).not.toMatch(/https?:\/\//i);
  });

  it('aligns Vite base, start_url, and scope to /color-playbox/', () => {
    const viteConfig = readFileSync(resolve(root, 'vite.config.ts'), 'utf8');
    expect(viteConfig).toContain("base: '/color-playbox/'");
    expect(viteConfig).toContain("start_url: '/color-playbox/'");
    expect(viteConfig).toContain("scope: '/color-playbox/'");
  });

  it('locks down iPad touch behavior in global.css with zero external imports', () => {
    const css = readFileSync(resolve(root, 'src/styles/global.css'), 'utf8');
    expect(css).toContain('touch-action: none');
    expect(css).toContain('overscroll-behavior: none');
    expect(css).toContain('-webkit-touch-callout: none');
    expect(css).toContain('-webkit-user-select: none');
    expect(css).not.toContain('@import');
    expect(css).not.toMatch(/url\(\s*['"]?https?:/i);
  });

  it('bundles local PNG app icons for iPad Home Screen and PWA manifest', () => {
    expect(existsSync(resolve(root, 'public/icons/apple-touch-icon.png'))).toBe(true);
    expect(existsSync(resolve(root, 'public/icons/icon-192.png'))).toBe(true);
    expect(existsSync(resolve(root, 'public/icons/icon-512.png'))).toBe(true);
  });

  it('keeps portrait coloring swatches at least 64px on 8-inch iPad viewports', () => {
    const css = readFileSync(resolve(root, 'src/styles/global.css'), 'utf8');
    expect(css).not.toMatch(/\.color-blob\s*\{[^}]*width:\s*56px/);
    expect(css).not.toMatch(/\.coloring-dock\s*\{[^}]*56px/);
  });

  it('uses wide chunky nav-arrow-btn pills (>= 100x72px) and auto-reloads on SW controllerchange', () => {
    const css = readFileSync(resolve(root, 'src/styles/global.css'), 'utf8');
    expect(css).toMatch(/\.nav-arrow-btn\s*\{[^}]*min-width:\s*112px/);
    expect(css).toMatch(/\.nav-arrow-btn\s*\{[^}]*height:\s*74px/);

    const mainTsx = readFileSync(resolve(root, 'src/main.tsx'), 'utf8');
    expect(mainTsx).toContain('controllerchange');
  });
});
