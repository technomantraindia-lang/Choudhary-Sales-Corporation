import type { CalcShape } from './types'

export type DimKey = 'thickness' | 'width' | 'length' | 'diameter' | 'side' | 'acrossFlats' | 'outerDiameter' | 'wall'

export const SHAPE_DIMS: Record<CalcShape, { key: DimKey; label: string }[]> = {
  plate: [
    { key: 'thickness', label: 'Thickness' },
    { key: 'width', label: 'Width' },
    { key: 'length', label: 'Length' },
  ],
  round: [
    { key: 'diameter', label: 'Diameter' },
    { key: 'length', label: 'Length' },
  ],
  square: [
    { key: 'side', label: 'Side' },
    { key: 'length', label: 'Length' },
  ],
  hex: [
    { key: 'acrossFlats', label: 'Across flats' },
    { key: 'length', label: 'Length' },
  ],
  tube: [
    { key: 'outerDiameter', label: 'Outer diameter' },
    { key: 'wall', label: 'Wall thickness' },
    { key: 'length', label: 'Length' },
  ],
}

export const SHAPE_TITLE: Record<CalcShape, string> = {
  plate: 'Plate weight calculator',
  round: 'Round bar weight calculator',
  square: 'Square bar weight calculator',
  hex: 'Hex bar weight calculator',
  tube: 'Pipe and tube weight calculator',
}

export type Dims = Partial<Record<DimKey, number>>

/** Volume in mm³ for the shape. Returns null when a dimension is missing or invalid. */
export function volumeMm3(shape: CalcShape, d: Dims): number | null {
  const need = SHAPE_DIMS[shape].map((x) => x.key)
  for (const k of need) {
    const v = d[k]
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) return null
  }
  const L = d.length as number
  switch (shape) {
    case 'plate':
      return (d.thickness as number) * (d.width as number) * L
    case 'round':
      return (Math.PI * (d.diameter as number) ** 2 * L) / 4
    case 'square':
      return (d.side as number) ** 2 * L
    case 'hex':
      return (Math.sqrt(3) / 2) * (d.acrossFlats as number) ** 2 * L
    case 'tube': {
      const od = d.outerDiameter as number
      const t = d.wall as number
      if (t >= od / 2) return null
      return Math.PI * (od - t) * t * L
    }
  }
}

/** Weight in kg = volume (mm³) × density (g/cm³) ÷ 1,000,000 × pieces. */
export function weightKg(shape: CalcShape, d: Dims, density: number, pieces: number): number | null {
  const v = volumeMm3(shape, d)
  if (v === null) return null
  if (!Number.isFinite(pieces) || pieces < 1) return null
  return ((v * density) / 1_000_000) * pieces
}

/** Parse a number typed by the visitor. Empty, text and negative values give null. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/,/g, '')
  if (s === '') return null
  if (!/^\d*\.?\d+$/.test(s) && !/^\d+\.$/.test(s)) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}
