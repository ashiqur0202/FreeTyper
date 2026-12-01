/** Near-black or white, whichever reads better on the accent colour in use (any accent, any theme). */
export function inkOnAccent(): string {
  const dark = '#16140f';
  if (typeof document === 'undefined') return dark;
  const m = /^#?([0-9a-f]{6})/i.exec(getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim());
  if (!m) return dark;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  const onDark = (lum + 0.05) / (0.008 + 0.05);
  const onWhite = 1.05 / (lum + 0.05);
  return onDark >= onWhite ? dark : '#ffffff';
}
