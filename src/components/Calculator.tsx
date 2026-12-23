'use client'

import React, { useMemo, useState } from 'react'
import { SHAPE_DIMS, SHAPE_TITLE, parseNumber, volumeMm3, weightKg, type DimKey } from '@/lib/calc'
import { fmtKg, fmtNum } from '@/lib/format'
import type { CalculatorView, RangeView } from '@/lib/types'
import { RealisticMetalPreview } from './RealisticMetalPreview'
import { Btn } from './Btn'
import styles from './productdetail.module.css'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function niceDefault(r: RangeView) {
  if (r.default !== null && r.default !== undefined) return r.default
  const raw = r.min + (r.max - r.min) * 0.15
  const step = r.max - r.min >= 1000 ? 10 : r.max - r.min >= 50 ? 1 : 0.05
  return clamp(Math.round(raw / step) * step, r.min, r.max)
}

function rangeOf(calc: CalculatorView, key: DimKey): RangeView | null {
  if (key === 'wall') return null
  return (calc.ranges as Record<string, RangeView | undefined>)[key] || null
}

function initial(calc: CalculatorView): Record<string, string> {
  const out: Record<string, string> = {}
  for (const d of SHAPE_DIMS[calc.shape]) {
    const r = rangeOf(calc, d.key)
    if (r) out[d.key] = String(niceDefault(r))
  }
  if (calc.shape === 'tube') {
    const od = Number(out.outerDiameter) || 50
    out.wall = String(Math.max(0.5, Math.min(2, Math.round(od / 10))))
  }
  return out
}

/* ---------- Calculator ---------- */
export function Calculator({
  calc,
  density,
  gradeName,
  enquiryHref,
  categorySlug,
}: {
  calc: CalculatorView
  density: number
  gradeName: string | null
  enquiryHref: string
  categorySlug?: string
}) {
  const dims = SHAPE_DIMS[calc.shape]
  const [vals, setVals] = useState<Record<string, string>>(() => initial(calc))
  const [pieces, setPieces] = useState('1')

  const parsed = useMemo(() => {
    const out: Record<string, number | null> = {}
    for (const d of dims) out[d.key] = parseNumber(vals[d.key] ?? '')
    return out
  }, [vals, dims])
  const piecesN = parseNumber(pieces)
  const piecesOk = piecesN !== null && Number.isInteger(piecesN) && piecesN >= 1

  const errors: Record<string, string> = {}
  for (const d of dims) {
    const v = parsed[d.key]
    if (v === null) errors[d.key] = 'Enter a number'
    else if (v <= 0) errors[d.key] = 'Must be more than zero'
  }
  if (calc.shape === 'tube' && !errors.wall && !errors.outerDiameter && (parsed.wall as number) >= (parsed.outerDiameter as number) / 2) {
    errors.wall = 'Wall must be less than half the outer diameter'
  }
  if (!piecesOk) errors.pieces = 'Enter 1 or more whole pieces'

  const ok = Object.keys(errors).length === 0
  const num = Object.fromEntries(dims.map((d) => [d.key, parsed[d.key] ?? 0])) as Record<string, number>
  const kg = ok ? weightKg(calc.shape, num, density, piecesN as number) : null
  const outside = ok && dims.some((d) => {
    const r = rangeOf(calc, d.key)
    const v = parsed[d.key] as number
    return r ? v < r.min || v > r.max : false
  })
  void volumeMm3

  const label = dims.map((d) => `${fmtNum(num[d.key])}`).join(' × ')

  return (
    <div className={styles.calc}>
      <div className={styles.calcLeft}>
        {ok ? (
          <RealisticMetalPreview
            shape={calc.shape}
            num={num}
            calc={calc}
            pieces={piecesOk ? (piecesN as number) : 1}
            categorySlug={categorySlug}
            darkBg
          />
        ) : (
          <div className={styles.drawEmpty}>Enter valid sizes to see the live 3D preview</div>
        )}
        <p>{ok ? `${label} mm · live proportional preview (${density.toFixed(2)} g/cm³)` : 'Fix the highlighted sizes'}</p>
      </div>
      <form className={styles.calcRight} onSubmit={(e) => e.preventDefault()} noValidate aria-label={SHAPE_TITLE[calc.shape]}>
        {dims.map((d) => {
          const r = rangeOf(calc, d.key)
          const id = `calc-${d.key}`
          const v = parsed[d.key]
          const step = r ? (r.max - r.min >= 1000 ? 10 : r.max - r.min >= 50 ? 1 : 0.05) : 1
          return (
            <div key={d.key} className={styles.calcRow}>
              <div className={styles.calcLine}>
                <label htmlFor={id}>{d.label} mm</label>
                <input id={id} type="text" inputMode="decimal" value={vals[d.key] ?? ''} aria-invalid={Boolean(errors[d.key])} aria-describedby={errors[d.key] ? `${id}-err` : undefined} onChange={(e) => setVals((s) => ({ ...s, [d.key]: e.target.value }))} />
              </div>
              {r ? (
                <input type="range" aria-label={`${d.label} mm slider`} min={r.min} max={r.max} step={step} value={clamp(v ?? r.min, r.min, r.max)} onChange={(e) => setVals((s) => ({ ...s, [d.key]: e.target.value }))} />
              ) : (
                <span className={styles.calcHint}>Type the wall thickness. It must be less than half the outer diameter.</span>
              )}
              {errors[d.key] ? <span id={`${id}-err`} className={styles.calcErr} role="alert">{errors[d.key]}</span> : null}
            </div>
          )
        })}
        <div className={styles.calcRow}>
          <div className={styles.calcLine}>
            <label htmlFor="calc-pieces">Pieces</label>
            <input id="calc-pieces" type="text" inputMode="numeric" value={pieces} aria-invalid={Boolean(errors.pieces)} onChange={(e) => setPieces(e.target.value)} />
          </div>
          <input type="range" aria-label="Pieces slider" min={1} max={50} step={1} value={clamp(piecesOk ? (piecesN as number) : 1, 1, 50)} onChange={(e) => setPieces(e.target.value)} />
          {errors.pieces ? <span className={styles.calcErr} role="alert">{errors.pieces}</span> : null}
        </div>
        <div className={styles.calcResult}>
          <span className={styles.calcResultLabel}>Estimated theoretical weight{gradeName ? ` · grade ${gradeName}` : ''}</span>
          <p aria-live="polite" data-testid="calc-result" className={styles.calcKg}>
            {kg !== null ? <>≈ {fmtKg(kg)} <small>kg</small></> : <>—</>}
          </p>
          <span className={styles.calcNote}>Density used: {density.toFixed(2)} g/cm³. Actual weight varies with tolerance.</span>
          {outside ? (
            <p className={styles.calcWarn} role="status">
              Outside our listed range, please ask us.
            </p>
          ) : null}
        </div>
        <Btn href={enquiryHref} variant="red" small>
          Ask for a quote
        </Btn>
      </form>
    </div>
  )
}
