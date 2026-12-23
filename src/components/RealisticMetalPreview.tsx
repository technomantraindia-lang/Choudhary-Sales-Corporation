'use client'

import React, { useId } from 'react'
import type { CalcShape, CalculatorView, RangeView } from '@/lib/types'
import type { DimKey } from '@/lib/calc'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function rangeOf(calc: CalculatorView, key: DimKey): RangeView | null {
  if (key === 'wall') return null
  return (calc.ranges as Record<string, RangeView | undefined>)[key] || null
}

function norm(v: number, r: RangeView | null, lo: number, hi: number) {
  if (!Number.isFinite(v) || v <= 0) return (lo + hi) / 2
  if (!r || r.max === r.min) return (lo + hi) / 2
  return lo + (hi - lo) * clamp((v - r.min) / (r.max - r.min), 0, 1)
}

type MetalPalette = {
  bodyStops: [string, string, string, string, string]
  faceHi: string
  faceMid: string
  faceLo: string
  sideTop: string
  sideBot: string
  stroke: string
  boreDark: string
  boreMid: string
}

function getPalette(categorySlug?: string, label?: string): MetalPalette {
  const key = `${categorySlug || ''} ${label || ''}`.toLowerCase()
  if (/copper/.test(key)) {
    return {
      bodyStops: ['#7a381d', '#d98b66', '#ffd6bf', '#b8623e', '#592410'],
      faceHi: '#ffdfc9',
      faceMid: '#c8724b',
      faceLo: '#7d391c',
      sideTop: '#d4825c',
      sideBot: '#6b2f17',
      stroke: '#4a1d0b',
      boreDark: '#260d04',
      boreMid: '#4f1f0c',
    }
  }
  if (/brass/.test(key)) {
    return {
      bodyStops: ['#6e5618', '#d9bc5b', '#fff0b3', '#b38e2e', '#523e0e'],
      faceHi: '#fff3c4',
      faceMid: '#c9a642',
      faceLo: '#755a16',
      sideTop: '#d4b34e',
      sideBot: '#5c4610',
      stroke: '#3d2d08',
      boreDark: '#241a04',
      boreMid: '#4a370a',
    }
  }
  if (/mild|alloy/.test(key)) {
    return {
      bodyStops: ['#2f3845', '#8793a3', '#d7dfe8', '#5c6675', '#202630'],
      faceHi: '#d4dce6',
      faceMid: '#748091',
      faceLo: '#36404d',
      sideTop: '#7f8b9c',
      sideBot: '#29313d',
      stroke: '#161c24',
      boreDark: '#0b0e12',
      boreMid: '#1f2630',
    }
  }
  // Aluminium / Stainless Steel bright brushed chrome-silver
  return {
    bodyStops: ['#5c6673', '#c8d1dc', '#ffffff', '#8c96a5', '#3e4652'],
    faceHi: '#f4f7fb',
    faceMid: '#b8c3d1',
    faceLo: '#6c7685',
    sideTop: '#cbd4e0',
    sideBot: '#5a6473',
    stroke: '#2b3442',
    boreDark: '#0c1626',
    boreMid: '#24344d',
  }
}

const fmt = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(1)).toLocaleString('en-IN') : '0')

export function RealisticMetalPreview({
  shape,
  num,
  calc,
  pieces = 1,
  categorySlug,
  compact = false,
  darkBg = false,
}: {
  shape: CalcShape
  num: Record<string, number>
  calc: CalculatorView
  pieces?: number
  categorySlug?: string
  compact?: boolean
  darkBg?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const pal = getPalette(categorySlug)
  const R = (k: DimKey) => rangeOf(calc, k)
  const dimTextColor = darkBg ? '#e2e9f7' : '#0d2350'
  const lineCol = darkBg ? 'rgba(214,226,248,0.65)' : 'rgba(13,35,80,0.55)'
  const badgeBg = darkBg ? 'rgba(8,22,48,0.82)' : 'rgba(255,255,255,0.92)'
  const badgeBorder = darkBg ? 'rgba(255,255,255,0.22)' : '#cfd7e6'

  const w = 440
  const h = compact ? 196 : 290
  const viewBox = `0 0 ${w} ${h}`
  const cyBase = compact ? 104 : 152

  const renderShape = () => {
    // 1. PLATE / SHEET / FLAT BAR
    if (shape === 'plate' || shape === 'square') {
      const isSq = shape === 'square'
      const W = isSq ? norm(num.side, R('side'), 28, 76) : norm(num.width, R('width'), 64, 136)
      const T = isSq ? W : norm(num.thickness, R('thickness'), 8, 66)
      const L = norm(num.length, R('length'), 110, 220)

      const ox = w / 2 + (W - L) * 0.36
      const oy = cyBase + (T + (L + W) * 0.42) * 0.38
      const P = (a: number, b: number, c: number): [number, number] => [
        ox + (a - b) * 0.866,
        oy - (a + b) * 0.44 - c,
      ]
      const pts = (arr: [number, number][]) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')

      const pTop = [P(0, 0, T), P(L, 0, T), P(L, W, T), P(0, W, T)]
      const pFrontL = [P(0, 0, 0), P(0, 0, T), P(0, W, T), P(0, W, 0)]
      const pFrontR = [P(0, 0, 0), P(0, 0, T), P(L, 0, T), P(L, 0, 0)]
      const pShadow = [P(0, 0, -10), P(L, 0, -10), P(L, W, -10), P(0, W, -10)]

      return (
        <g style={{ transition: 'all 0.22s ease-out' }}>
          <polygon points={pts(pShadow)} fill={`url(#sh-${uid})`} opacity="0.48" />
          <polygon points={pts(pFrontL)} fill={`url(#sideL-${uid})`} stroke={pal.stroke} strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points={pts(pFrontR)} fill={`url(#sideR-${uid})`} stroke={pal.stroke} strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points={pts(pTop)} fill={`url(#top-${uid})`} stroke={pal.stroke} strokeWidth="1.2" strokeLinejoin="round" />
          {/* Brushed sheen band across top face */}
          <polygon points={pts(pTop)} fill={`url(#sheen-${uid})`} opacity="0.55" pointerEvents="none" />
          {/* Live callouts */}
          <line x1={pFrontL[3][0] - 12} y1={pFrontL[3][1]} x2={pFrontL[2][0] - 12} y2={pFrontL[2][1]} stroke={lineCol} strokeWidth="1.2" />
          <text x={pFrontL[3][0] - 18} y={(pFrontL[3][1] + pFrontL[2][1]) / 2 + 4} textAnchor="end" fontSize="11" fontWeight="700" fill={dimTextColor}>
            {isSq ? `${fmt(num.side)} mm` : `${fmt(num.thickness)} mm`}
          </text>
          <text x={(pFrontR[0][0] + pFrontR[3][0]) / 2 + 8} y={(pFrontR[0][1] + pFrontR[3][1]) / 2 + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">
            L: {fmt(num.length)} mm
          </text>
          {!isSq ? (
            <text x={(pFrontL[0][0] + pFrontL[3][0]) / 2 - 8} y={(pFrontL[0][1] + pFrontL[3][1]) / 2 + 19} textAnchor="middle" fontSize="11" fontWeight="700" fill={dimTextColor}>
              W: {fmt(num.width)} mm
            </text>
          ) : null}
        </g>
      )
    }

    // 2. HEX BAR
    if (shape === 'hex') {
      const L = norm(num.length, R('length'), 130, 250)
      const size = norm(num.acrossFlats, R('acrossFlats'), 36, 98)
      const r = size / 2
      const cx = w / 2 - L * 0.42
      const cy = cyBase + L * 0.14
      const dx = L * 0.88
      const dy = -L * 0.28
      const hexPts = (x: number, y: number): [number, number][] =>
        Array.from({ length: 6 }, (_, i) => [
          x + r * Math.cos((Math.PI / 3) * i + Math.PI / 6),
          y + r * Math.sin((Math.PI / 3) * i + Math.PI / 6),
        ])
      const f = hexPts(cx, cy)
      const b = hexPts(cx + dx, cy + dy)
      const pts = (arr: [number, number][]) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
      const faceGrads = [`url(#sideL-${uid})`, `url(#top-${uid})`, `url(#sideR-${uid})`, `url(#sideL-${uid})`, `url(#sideR-${uid})`, `url(#sideL-${uid})`]

      return (
        <g>
          <ellipse cx={w / 2 + 6} cy={cy + r + 14} rx={L * 0.48} ry="14" fill={`url(#sh-${uid})`} opacity="0.55" />
          <polygon points={pts(b)} fill={pal.sideBot} stroke={pal.stroke} strokeWidth="1.2" />
          {f.map((p, i) => (
            <polygon
              key={i}
              points={pts([p, f[(i + 1) % 6], b[(i + 1) % 6], b[i]])}
              fill={faceGrads[i]}
              stroke={pal.stroke}
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          ))}
          <polygon points={pts(f)} fill={`url(#face-${uid})`} stroke={pal.stroke} strokeWidth="1.4" strokeLinejoin="round" />
          {/* Inner chamfer sheen */}
          <polygon points={pts(hexPts(cx, cy).map(([x, y]) => [cx + (x - cx) * 0.78, cy + (y - cy) * 0.78]))} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
          <text x={cx - r - 10} y={cy + 4} textAnchor="end" fontSize="11.5" fontWeight="700" fill={dimTextColor}>
            AF {fmt(num.acrossFlats)} mm
          </text>
          <text x={cx + dx / 2 + 12} y={cy + dy / 2 + r + 24} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b91c1c">
            L: {fmt(num.length)} mm
          </text>
        </g>
      )
    }

    // 3. ROUND BAR (SOLID ROD) & HOLLOW PIPE (TUBE)
    const isTube = shape === 'tube'
    const L = norm(num.length, R('length'), 130, 265)
    const rawD = isTube ? num.outerDiameter : num.diameter
    const dRange = isTube ? R('outerDiameter') : R('diameter')
    const D = norm(rawD, dRange, 34, 96)
    const r = D / 2

    const cx = w / 2 - L * 0.44
    const cy = cyBase + L * 0.08
    const ex = cx + L * 0.92
    const ey = cy - L * 0.16

    const len = Math.hypot(ex - cx, ey - cy)
    const nx = -(ey - cy) / len
    const ny = (ex - cx) / len

    const bodyPts = [
      [cx + nx * r, cy + ny * r],
      [ex + nx * r, ey + ny * r],
      [ex - nx * r, ey - ny * r],
      [cx - nx * r, cy - ny * r],
    ]
      .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(' ')

    const angleDeg = (Math.atan2(ey - cy, ex - cx) * 180) / Math.PI
    const wallPx = isTube ? clamp((num.wall / (rawD || 1)) * D, 4, r - 5) : 0
    const innerR = Math.max(4, r - wallPx)

    return (
      <g>
        {/* Ground shadow directly under pipe/rod */}
        <ellipse cx={(cx + ex) / 2} cy={cy + r + 18} rx={L * 0.5} ry={Math.max(9, r * 0.24)} fill={`url(#sh-${uid})`} opacity="0.58" />

        {/* Back end rim */}
        <ellipse
          cx={ex}
          cy={ey}
          rx={r * 0.52}
          ry={r}
          fill={pal.bodyStops[4]}
          stroke={pal.stroke}
          strokeWidth="1.2"
          transform={`rotate(${angleDeg.toFixed(1)} ${ex} ${ey})`}
        />

        {/* Cylindrical brushed metal body */}
        <polygon points={bodyPts} fill={`url(#cyl-${uid})`} stroke={pal.stroke} strokeWidth="1.15" strokeLinejoin="round" />

        {/* Subtle brushed longitudinal grain overlay */}
        <polygon points={bodyPts} fill={`url(#sheen-${uid})`} opacity="0.34" pointerEvents="none" />

        {/* Front end cap (solid turned steel face OR hollow pipe wall ring + inner bore) */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 0.52}
          ry={r}
          fill={`url(#face-${uid})`}
          stroke={pal.stroke}
          strokeWidth="1.4"
          transform={`rotate(${angleDeg.toFixed(1)} ${cx} ${cy})`}
        />

        {isTube ? (
          <>
            {/* Dark recessed inner bore */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={innerR * 0.52}
              ry={innerR}
              fill={`url(#bore-${uid})`}
              stroke={pal.stroke}
              strokeWidth="1.1"
              transform={`rotate(${angleDeg.toFixed(1)} ${cx} ${cy})`}
            />
            {/* Highlight lip inside pipe wall */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(innerR + wallPx * 0.5) * 0.52}
              ry={innerR + wallPx * 0.5}
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.9"
              transform={`rotate(${angleDeg.toFixed(1)} ${cx} ${cy})`}
            />
          </>
        ) : (
          /* Turned lathe concentric sheen rings for solid hard rod */
          <>
            <ellipse
              cx={cx}
              cy={cy}
              rx={r * 0.36}
              ry={r * 0.72}
              fill="none"
              stroke="rgba(255,255,255,0.52)"
              strokeWidth="0.9"
              transform={`rotate(${angleDeg.toFixed(1)} ${cx} ${cy})`}
            />
            <ellipse
              cx={cx}
              cy={cy}
              rx={r * 0.2}
              ry={r * 0.4}
              fill="none"
              stroke="rgba(30,42,60,0.28)"
              strokeWidth="0.9"
              transform={`rotate(${angleDeg.toFixed(1)} ${cx} ${cy})`}
            />
          </>
        )}

        {/* Dimension callout lines */}
        <line x1={cx - r * 0.78} y1={cy - r} x2={cx - r * 0.78} y2={cy + r} stroke={lineCol} strokeWidth="1.2" />
        <line x1={cx - r * 0.92} y1={cy - r} x2={cx - r * 0.64} y2={cy - r} stroke={lineCol} strokeWidth="1.2" />
        <line x1={cx - r * 0.92} y1={cy + r} x2={cx - r * 0.64} y2={cy + r} stroke={lineCol} strokeWidth="1.2" />
        <text x={cx - r * 1.04} y={cy + 4} textAnchor="end" fontSize="11.5" fontWeight="700" fill={dimTextColor}>
          {isTube ? `OD ${fmt(rawD)}` : `Ø ${fmt(rawD)}`}
        </text>
        {isTube ? (
          <text x={cx - r * 1.04} y={cy + 18} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#b91c1c">
            Wall {fmt(num.wall)} mm
          </text>
        ) : null}

        {/* Length callout */}
        <line x1={cx + 8} y1={cy + r + 14} x2={ex + 6} y2={ey + r + 14} stroke="#b91c1c" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x={(cx + ex) / 2 + 8} y={(cy + ey) / 2 + r + 29} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b91c1c">
          L: {fmt(num.length)} mm
        </text>
      </g>
    )
  }

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: compact ? 12 : 16,
        overflow: 'hidden',
        background: darkBg
          ? 'radial-gradient(circle at 50% 35%, rgba(36,62,118,0.42) 0%, rgba(8,22,48,0.8) 100%)'
          : 'radial-gradient(circle at 50% 30%, #ffffff 0%, #eef2f8 72%, #e2e8f2 100%)',
        border: darkBg ? '1px solid rgba(255,255,255,0.16)' : '1px solid #d9e1ee',
      }}
    >
      {/* Subtle blueprint grid */}
      <svg
        viewBox={viewBox}
        role="img"
        aria-label={`Live 3D metallic preview of ${shape}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <defs>
          <pattern id={`grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke={darkBg ? 'rgba(255,255,255,0.06)' : 'rgba(13,35,80,0.045)'} strokeWidth="0.7" />
          </pattern>

          <linearGradient id={`cyl-${uid}`} x1="0" y1="0" x2="0.16" y2="1">
            <stop offset="0%" stopColor={pal.bodyStops[0]} />
            <stop offset="22%" stopColor={pal.bodyStops[1]} />
            <stop offset="36%" stopColor={pal.bodyStops[2]} />
            <stop offset="68%" stopColor={pal.bodyStops[3]} />
            <stop offset="100%" stopColor={pal.bodyStops[4]} />
          </linearGradient>

          <linearGradient id={`top-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={pal.faceHi} />
            <stop offset="48%" stopColor={pal.faceMid} />
            <stop offset="100%" stopColor={pal.faceLo} />
          </linearGradient>

          <linearGradient id={`sideL-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.sideTop} />
            <stop offset="100%" stopColor={pal.sideBot} />
          </linearGradient>

          <linearGradient id={`sideR-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={pal.bodyStops[3]} />
            <stop offset="100%" stopColor={pal.bodyStops[4]} />
          </linearGradient>

          <radialGradient id={`face-${uid}`} cx="35%" cy="32%" r="72%">
            <stop offset="0%" stopColor={pal.faceHi} />
            <stop offset="58%" stopColor={pal.faceMid} />
            <stop offset="100%" stopColor={pal.faceLo} />
          </radialGradient>

          <radialGradient id={`bore-${uid}`} cx="35%" cy="40%" r="75%">
            <stop offset="0%" stopColor={pal.boreDark} />
            <stop offset="70%" stopColor={pal.boreMid} />
            <stop offset="100%" stopColor={pal.bodyStops[0]} />
          </radialGradient>

          <linearGradient id={`sheen-${uid}`} x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>

          <radialGradient id={`sh-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(8,20,44,0.45)" />
            <stop offset="100%" stopColor="rgba(8,20,44,0)" />
          </radialGradient>
        </defs>

        <rect width={w} height={h} fill={`url(#grid-${uid})`} />
        {renderShape()}
      </svg>

      {/* Quantity badge */}
      {pieces > 1 ? (
        <span
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            padding: '2px 9px',
            borderRadius: 999,
            background: '#b91c1c',
            color: '#fff',
            fontSize: 11,
            fontWeight: 700,
            boxShadow: '0 4px 10px -2px rgba(185,28,28,0.5)',
          }}
        >
          × {pieces} pcs
        </span>
      ) : null}

      {/* Live scale label */}
      <span
        style={{
          position: 'absolute',
          top: 8,
          left: 8,
          padding: '2px 8px',
          borderRadius: 999,
          background: badgeBg,
          border: `1px solid ${badgeBorder}`,
          color: dimTextColor,
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
        }}
      >
        Live 3D Scale
      </span>
    </div>
  )
}
