/**
 * The four metal cross-sections of the "Industries We Serve" section. The same outlines are used twice:
 * as a CSS clip-path for the plain version, and as the steel bar in the 3D version.
 * Every outline runs counter-clockwise, starts on the right-hand side and fits a circle of radius 1.05.
 */
export type Pt = [number, number]
export type Profile = { outer: Pt[]; hole: number }

const polar = (r: number, deg: number): Pt => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)]
const quarter = ([x, y]: Pt, n: number): Pt => (n === 0 ? [x, y] : quarter([-y, x], n - 1))

const hex: Pt[] = [0, 60, 120, 180, 240, 300].map((a) => polar(1.05, a))
const round: Pt[] = Array.from({ length: 72 }, (_, i) => polar(1, i * 5))
const slotSide: Pt[] = [[0.6, 0], [0.6, 0.13], [0.7, 0.27], [0.75, 0.27], [0.75, 0.13], [0.93, 0.13], [0.93, 0.85], [0.85, 0.93], [0.13, 0.93], [0.13, 0.75], [0.27, 0.75], [0.27, 0.7], [0.13, 0.6]]
const slotted: Pt[] = [0, 1, 2, 3].flatMap((n) => slotSide.map((p) => quarter(p, n)))
const gear: Pt[] = Array.from({ length: 12 }, (_, i) => i * 30).flatMap((a) => [polar(1.05, a - 4.5), polar(1.05, a + 4.5), polar(0.84, a + 9), polar(0.84, a + 21)])

export const PROFILES = {
  hex: { outer: hex, hole: 0 },
  ring: { outer: round, hole: 0.3 },
  slotted: { outer: slotted, hole: 0.15 },
  gear: { outer: gear, hole: 0.22 },
} satisfies Record<string, Profile>

export type ProfileName = keyof typeof PROFILES

/** The outline as a clip-path for a square box. A hole is cut out by the even-odd rule. */
export function clipPath(name: ProfileName) {
  const { outer, hole } = PROFILES[name]
  const at = ([x, y]: Pt) => `${(50 + x * 47.5).toFixed(2)}% ${(50 - y * 47.5).toFixed(2)}%`
  const rings = [[...outer, outer[0]]]
  if (hole) rings.push(Array.from({ length: 37 }, (_, i) => polar(hole, i * 10)))
  // Each ring is closed on itself, and the way back to the first point leaves no visible gap
  const pts = rings.flatMap((r) => r.map(at))
  if (hole) pts.push(at(outer[0]))
  return `polygon(evenodd, ${pts.join(', ')})`
}

/** The outline as an SVG path, in a -1.1 to 1.1 square. */
export function svgPath(name: ProfileName) {
  const { outer, hole } = PROFILES[name]
  const line = outer.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(3)} ${(-y).toFixed(3)}`).join('') + 'Z'
  return hole ? `${line}M${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z` : line
}

/** The outline as exactly `n` points that include every corner, so that one shape can flow into another. */
export function resample(poly: Pt[], n: number): Pt[] {
  const len = poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length]
    return Math.hypot(q[0] - p[0], q[1] - p[1])
  })
  const total = len.reduce((a, b) => a + b, 0)
  const parts = len.map((l) => Math.max(1, Math.round((l / total) * n)))
  for (let diff = n - parts.reduce((a, b) => a + b, 0); diff !== 0; diff -= Math.sign(diff)) {
    // The edge whose pieces are longest gains one, the edge whose pieces are shortest loses one
    let pick = -1
    parts.forEach((c, i) => {
      if (diff < 0 && c < 2) return
      const size = len[i] / c
      if (pick < 0 || (diff > 0 ? size > len[pick] / parts[pick] : size < len[pick] / parts[pick])) pick = i
    })
    parts[pick] += Math.sign(diff)
  }
  return poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length]
    return Array.from({ length: parts[i] }, (_, k): Pt => [p[0] + ((q[0] - p[0]) * k) / parts[i], p[1] + ((q[1] - p[1]) * k) / parts[i]])
  })
}
