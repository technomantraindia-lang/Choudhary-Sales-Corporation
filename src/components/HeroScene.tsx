'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { useReducedMotion } from './useReducedMotion'
import styles from './home.module.css'

/**
 * Live 3D background for the home hero: aluminium, stainless, copper and brass pipes and rods travel
 * from the far back of the scene towards the viewer. It is drawn in real time with WebGL, so it stays
 * sharp at any screen size and needs no video file. Decorative only (hidden from screen readers).
 * It pauses when scrolled out of view or when the tab is hidden, shows one still frame for visitors
 * who asked for less motion or turned on data saver, and leaves the still photo underneath if WebGL
 * is not available.
 */

type Kind = 'tube' | 'rod' | 'hex'
type Metal = 'steel' | 'alu' | 'copper' | 'brass' | 'dark'

// One entry per object in the pool. Repeated so the mix of shapes and metals stays even.
const MIX: [Kind, Metal][] = [
  ['tube', 'steel'], ['rod', 'alu'], ['tube', 'copper'], ['hex', 'brass'],
  ['tube', 'alu'], ['rod', 'steel'], ['tube', 'brass'], ['rod', 'dark'],
  ['tube', 'steel'], ['rod', 'copper'], ['tube', 'dark'], ['hex', 'steel'],
]

const FAR = -85 // where objects appear
const SPEED = 6 // scene units per second

export function HeroScene() {
  const box = useRef<HTMLDivElement>(null)
  const control = useRef<{ setPlaying: (on: boolean) => void } | null>(null)
  const reduced = useReducedMotion()
  const [saveData, setSaveData] = useState(false)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [slowDevice, setSlowDevice] = useState(false)
  const calm = reduced || saveData

  useEffect(() => {
    const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection
    setSaveData(Boolean(c?.saveData))
  }, [])

  useEffect(() => {
    const host = box.current
    if (!host) return
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import('three')
      const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
      if (disposed) return

      let renderer: import('three').WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
      } catch {
        return // no WebGL: the still photo underneath stays
      }
      const small = window.innerWidth < 700
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2))
      renderer.setClearColor(0x0a1838, 1)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      renderer.domElement.className = styles.sceneCanvas
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      scene.fog = new THREE.Fog(0x0a1838, 26, 88)
      const pmrem = new THREE.PMREMGenerator(renderer)
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envTex
      scene.environmentIntensity = 0.7

      const key = new THREE.DirectionalLight(0xfff0dc, 2.4)
      key.position.set(8, 12, 6)
      scene.add(key)
      const rim = new THREE.DirectionalLight(0x7aa2ff, 1.4)
      rim.position.set(-10, -4, -8)
      scene.add(rim)

      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)
      camera.position.set(0, 0, 0)

      const mats: Record<Metal, import('three').MeshStandardMaterial> = {
        steel: new THREE.MeshStandardMaterial({ color: 0xb4bbc6, metalness: 1, roughness: 0.3 }),
        alu: new THREE.MeshStandardMaterial({ color: 0xd2d7de, metalness: 1, roughness: 0.4 }),
        copper: new THREE.MeshStandardMaterial({ color: 0xcf7545, metalness: 1, roughness: 0.28 }),
        brass: new THREE.MeshStandardMaterial({ color: 0xd8ac45, metalness: 1, roughness: 0.3 }),
        dark: new THREE.MeshStandardMaterial({ color: 0x6f757d, metalness: 1, roughness: 0.5 }),
      }
      const inner: Record<Metal, import('three').MeshStandardMaterial> = {} as never
      ;(Object.keys(mats) as Metal[]).forEach((k) => {
        const m = mats[k].clone()
        m.color.multiplyScalar(0.5)
        m.side = THREE.BackSide
        inner[k] = m
      })
      const geos: import('three').BufferGeometry[] = []
      const keep = <T extends import('three').BufferGeometry>(g: T) => (geos.push(g), g)

      type Item = {
        pivot: import('three').Group
        roll: import('three').Group
        halfLen: number
        spin: number
        wobble: number
        phase: number
      }
      const items: Item[] = []
      const count = small ? 18 : 32
      for (let i = 0; i < count; i++) {
        const [kind, metal] = MIX[i % MIX.length]
        const len = 8 + Math.random() * 7
        const r = (kind === 'tube' ? 0.65 : 0.5) + Math.random() * 0.8
        const roll = new THREE.Group()
        if (kind === 'tube') {
          const ri = r * 0.84
          roll.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(r, r, len, 56, 1, true)), mats[metal]))
          roll.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(ri, ri, len, 56, 1, true)), inner[metal]))
          const ringTop = new THREE.Mesh(keep(new THREE.RingGeometry(ri, r, 56)), mats[metal])
          ringTop.rotation.x = -Math.PI / 2
          ringTop.position.y = len / 2
          const ringBot = ringTop.clone()
          ringBot.rotation.x = Math.PI / 2
          ringBot.position.y = -len / 2
          roll.add(ringTop, ringBot)
          mats[metal].side = THREE.DoubleSide
        } else {
          roll.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(r, r, len, kind === 'hex' ? 6 : 56, 1, false)), mats[metal]))
        }
        const body = new THREE.Group()
        body.rotation.x = Math.PI / 2 // cylinder axis (Y) now points along Z, towards the viewer
        body.add(roll)
        const pivot = new THREE.Group()
        pivot.add(body)
        scene.add(pivot)
        items.push({ pivot, roll, halfLen: len / 2, spin: (Math.random() - 0.5) * 0.9, wobble: 0.04 + Math.random() * 0.08, phase: Math.random() * 6.28 })
      }

      // Place an object on a lane beside the line of sight, so it flies past the viewer instead of through them
      const place = (it: Item, z: number) => {
        // Mostly the right-hand side, where the hero has room; a few drift down the left edge
        const x = Math.random() < 0.82 ? 1.6 + Math.random() * 11 : -(2.6 + Math.random() * 4)
        const y = (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 6)
        it.pivot.position.set(x, y, z)
        it.pivot.rotation.set((Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.55, 0)
        it.roll.rotation.y = Math.random() * 6.28
      }
      items.forEach((it) => place(it, FAR + Math.random() * -FAR)) // spread over the full depth so the first frame is already full

      const resize = () => {
        const w = host.clientWidth || 1
        const h = host.clientHeight || 1
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        // Move the vanishing point right of centre, where the hero has room (text sits on the left)
        camera.setViewOffset(w, h, -w * (w < 700 ? 0.1 : 0.24), 0, w, h)
        camera.updateProjectionMatrix()
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(host)

      const step = (dt: number) => {
        for (const it of items) {
          const p = it.pivot
          p.position.z += SPEED * dt
          it.roll.rotation.y += it.spin * dt
          p.rotation.z += Math.sin(performance.now() / 1800 + it.phase) * it.wobble * dt
          if (p.position.z - it.halfLen > 2) place(it, FAR)
        }
      }

      let raf = 0
      let last = 0
      let inView = true
      let want = true
      let firstShown = false
      let slow = 0
      let frames = 0
      const frame = (t: number) => {
        raf = 0
        const raw = last ? t - last : 0
        const dt = Math.min(raw / 1000, 0.05)
        last = t
        // Weak graphics (no GPU, very old phones): if frames keep taking over a quarter of a second,
        // stop animating and leave the last picture on screen so the page itself stays responsive.
        if (++frames > 4 && raw > 250) slow++
        else if (raw < 100) slow = 0
        if (slow >= 3) {
          want = false
          setPlaying(false)
          setSlowDevice(true)
          return
        }
        step(dt)
        renderer.render(scene, camera)
        if (!firstShown) {
          firstShown = true
          setReady(true)
        }
        if (want && inView && !document.hidden) raf = requestAnimationFrame(frame)
      }
      const run = () => {
        if (!raf && want && inView && !document.hidden) {
          last = 0
          raf = requestAnimationFrame(frame)
        }
      }
      const stop = () => {
        if (raf) cancelAnimationFrame(raf)
        raf = 0
      }

      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting
        if (inView) run()
        else stop()
      })
      io.observe(host)
      const onVis = () => {
        if (document.hidden) stop()
        else run()
      }
      document.addEventListener('visibilitychange', onVis)

      control.current = {
        setPlaying: (on) => {
          want = on
          if (on) run()
          else stop()
        },
      }
      // First picture straight away (also the only one for visitors who asked for calm)
      renderer.render(scene, camera)
      firstShown = true
      setReady(true)
      if (calm) want = false
      setPlaying(!calm)
      run()

      cleanup = () => {
        stop()
        io.disconnect()
        ro.disconnect()
        document.removeEventListener('visibilitychange', onVis)
        geos.forEach((g) => g.dispose())
        Object.values(mats).forEach((m) => m.dispose())
        Object.values(inner).forEach((m) => m.dispose())
        envTex.dispose()
        pmrem.dispose()
        renderer.dispose()
        renderer.domElement.remove()
        control.current = null
      }
      if (disposed) cleanup()
    })().catch(() => {})

    return () => {
      disposed = true
      cleanup()
    }
  }, [calm])

  function toggle() {
    const next = !playing
    setPlaying(next)
    control.current?.setPlaying(next)
  }

  return (
    <>
      <div ref={box} className={`${styles.scene} ${ready ? styles.sceneOn : ''}`} aria-hidden="true">
        <div className={styles.sceneGlow} />
      </div>
      {ready && !slowDevice ? (
        <button type="button" className={`press ${styles.videoToggle}`} onClick={toggle} aria-label={playing ? 'Pause background animation' : 'Play background animation'}>
          <Icon name={playing ? 'pause' : 'play'} size={16} />
          <span>{playing ? 'Pause animation' : 'Play animation'}</span>
        </button>
      ) : null}
    </>
  )
}
