// The products. Units are roughly 10 cm. Bars run along z, the cut ends face the camera, y = 0 is the floor.
export const M = { SS: 0, AL: 1, CU: 2, BR: 3, MS: 4 }
const cyl = (x, y, z, r, L, m, ri = 0, bev) => ({ type: 0, c: [x, y, z], s: [r, 0, L, ri], m, bev })
const box = (x, y, z, a, b, c, m, bev = 0.02) => ({ type: 1, c: [x, y, z], s: [a, b, c, 0], m, bev })
const hex = (x, y, z, a, L, m) => ({ type: 2, c: [x, y, z], s: [a, 0, L, 0], m, bev: 0.03 })
const coil = (x, y, z, r, L, ri, m) => ({ type: 3, c: [x, y, z], s: [r, 0, L, ri], m, bev: 0.02 })
const S3 = Math.sqrt(3)
// pyramid of round stock; ends are not perfectly flush, like a real stack
const pyr = (x0, z, r, L, rows, m, ri = 0) => { const o = []; for (let k = 0; k < rows; k++) for (let i = 0; i < rows - k; i++) o.push(cyl(x0 + (i - (rows - 1 - k) / 2) * 2 * r, r + k * r * S3, z + 0.13 * Math.sin(i * 5.1 + k * 3.7), r - 0.002, L, m, ri)); return o }

export const SCENES = [
  { name: 'round-bars', prims: pyr(0, -4.3, 0.5, 4.5, 4, M.SS),
    cam: [[2.9, 1.75, 5.2], [2.0, 1.45, 4.7]], look: [[0, 1.35, 0], [0, 1.3, 0]], focus: [[0.3, 1.2, 0.3], [0.1, 1.2, 0.3]], shift: [0.42, 0], zoom: 1.85, lens: 0.018, sweep: [-4, 3] },
  { name: 'pipes', prims: [cyl(-1.0, 0.72, -4.60, 0.72, 4.6, M.SS, 0.6), cyl(0.46, 0.72, -4.70, 0.72, 4.6, M.SS, 0.6), cyl(-0.27, 1.965, -4.80, 0.72, 4.6, M.SS, 0.6), cyl(1.565, 0.42, -4.50, 0.42, 4.6, M.SS, 0.34), cyl(2.255, 0.28, -4.40, 0.28, 4.6, M.SS, 0.21), cyl(1.47, 1.258, -4.75, 0.42, 4.6, M.SS, 0.34), cyl(2.8, 0.26, -4.55, 0.26, 4.6, M.SS, 0.2)],
    cam: [[-2.6, 1.5, 5.4], [-1.5, 1.8, 5.0]], look: [[0.5, 1.25, 0], [0.5, 1.2, 0]], focus: [[0, 1.2, 0.3], [0, 1.2, 0.3]], shift: [0.42, 0], zoom: 1.85, lens: 0.018, key: 1.35, sweep: [4, -2] },
  { name: 'copper', prims: [...pyr(-1.25, -4.3, 0.42, 4.5, 3, M.CU, 0.33), ...[0, 1, 2].flatMap((k) => [0, 1].map((i) => box(1.0 + i * 0.86, 0.21 + k * 0.425, -4.5 + 0.2 * Math.sin(i * 4 + k * 2.3), 0.395, 0.21, 4.6, M.CU, 0.06)))],
    cam: [[3.1, 1.9, 5.0], [2.2, 1.6, 4.6]], look: [[0.1, 1.0, 0], [0.1, 0.98, 0]], focus: [[0.2, 0.9, 0.2], [0.1, 0.9, 0.2]], shift: [0.36, 0], zoom: 1.85, lens: 0.018, key: 1.15, sweep: [-4, 3] },
  { name: 'brass-hex', prims: [0, 1, 2].flatMap((k) => Array.from({ length: 4 - k }, (_, i) => hex((i - (3 - k) / 2) * 1.152, 0.5 + k * 1.0, -4.3 + 0.13 * Math.sin(i * 5.1 + k * 3.7), 0.497, 4.5, M.BR))),
    cam: [[-2.9, 2.0, 5.0], [-1.9, 1.7, 4.7]], look: [[0, 1.3, 0], [0, 1.25, 0]], focus: [[0, 1.2, 0.2], [0, 1.2, 0.2]], shift: [0.42, 0], zoom: 1.85, lens: 0.018, sweep: [4, -3] },
  { name: 'coils', prims: [coil(-1.0, 1.5, -1.3, 1.5, 0.55, 0.72, M.AL), coil(0.75, 1.32, -1.0, 1.32, 0.5, 0.66, M.AL), coil(2.2, 0.95, -0.55, 0.95, 0.36, 0.5, M.AL)],
    cam: [[5.4, 2.2, 3.6], [4.7, 1.8, 4.3]], look: [[0.6, 1.25, -0.8], [0.6, 1.25, -0.8]], focus: [[1.6, 1.2, -0.3], [1.4, 1.2, -0.3]], shift: [0.42, 0], zoom: 1.95, lens: 0.018, warm: [0.8, 0.6, 0.45], sweep: [-4, 3] },
  { name: 'sheets', prims: [...Array.from({ length: 9 }, (_, k) => box(-0.7 + 0.07 * Math.sin(k * 2.7), 0.075 + k * 0.152, -2.2 + 0.07 * Math.sin(k * 4.1), 1.75, 0.07, 2.4, M.AL, 0.012)), box(2.1, 0.2, -1.7, 0.75, 0.2, 2.2, M.SS, 0.03), box(2.15, 0.605, -1.8, 0.7, 0.2, 2.2, M.SS, 0.03), box(2.08, 1.01, -1.75, 0.66, 0.2, 2.1, M.SS, 0.03)],
    cam: [[-3.0, 2.7, 5.0], [-2.0, 2.3, 4.8]], look: [[0.6, 0.7, -0.6], [0.6, 0.7, -0.6]], focus: [[0.2, 0.9, 0.1], [0.2, 0.9, 0.1]], shift: [0.42, 0], zoom: 2.1, lens: 0.018, sweep: [4, -3] },
  { name: 'full-range', prims: [
      coil(-2.0, 1.35, -3.4, 1.35, 0.5, 0.65, M.AL),
      ...pyr(0.9, -4.6, 0.46, 2.0, 3, M.SS, 0.37),
      ...pyr(-0.55, -1.5, 0.3, 1.5, 3, M.CU, 0.22),
      hex(1.05, 0.3, -1.4, 0.3, 1.4, M.BR), hex(1.75, 0.3, -1.45, 0.3, 1.4, M.BR), hex(1.4, 0.9, -1.5, 0.3, 1.4, M.BR),
      ...[0, 1, 2, 3, 4].map((k) => box(3.3 + 0.04 * Math.sin(k * 3), 0.075 + k * 0.152, -2.2, 0.95, 0.07, 1.8, M.AL, 0.012)),
      cyl(3.0, 1.06, -2.1, 0.3, 1.6, M.SS), cyl(3.62, 1.06, -2.2, 0.3, 1.6, M.SS)],
    cam: [[1.9, 2.2, 6.6], [1.0, 1.9, 6.1]], look: [[0.8, 1.0, -1.5], [0.8, 1.0, -1.5]], focus: [[0.8, 0.8, -0.1], [0.8, 0.8, -0.1]], shift: [0.36, -0.02], zoom: 2.1, lens: 0.018, key: 1.2, sweep: [-4, 4] },
]
