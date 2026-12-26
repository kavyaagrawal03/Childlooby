/**
 * Sanitizes static bundled SVG markup and prefixes all internal `id="..."`,
 * `url(#...)`, and `href="#..."` references so multiple instances of the same
 * SVG artwork can live on the same page without ID collisions or broken clips.
 */
export function sanitizeAndScopeSvg(rawSvg: string, scopePrefix: string): string {
  if (typeof rawSvg !== 'string') return '';
  const cleaned = rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');

  const safePrefix = scopePrefix.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safePrefix) return cleaned;

  return cleaned
    .replace(/\bid="([^"]+)"/g, (_, id: string) => `id="${safePrefix}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${safePrefix}-${id})`)
    .replace(/\b(xlink:href|href)="#([^"]+)"/g, (_, attr: string, id: string) => `${attr}="#${safePrefix}-${id}"`);
}
