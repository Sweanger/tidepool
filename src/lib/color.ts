// Tiny hex-colour helpers for blending creature tints.

function clamp255(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)))
}

function parse(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function toHex([r, g, b]: [number, number, number]): string {
  return '#' + [r, g, b].map((n) => clamp255(n).toString(16).padStart(2, '0')).join('')
}

/** Blend from a→b. t=0 → a, t=1 → b. */
export function mixHex(a: string, b: string, t: number): string {
  const ca = parse(a)
  const cb = parse(b)
  return toHex([
    ca[0] + (cb[0] - ca[0]) * t,
    ca[1] + (cb[1] - ca[1]) * t,
    ca[2] + (cb[2] - ca[2]) * t,
  ])
}

export function lighten(hex: string, t: number): string {
  return mixHex(hex, '#ffffff', t)
}

export function darken(hex: string, t: number): string {
  return mixHex(hex, '#000000', t)
}
