import type * as Three from 'three'
import { PROFILES, resample, type ProfileName, type Pt } from './industryProfiles'

/** Everything the scroll position decides. GSAP writes these numbers, the scene only draws them. */
export type SceneState = {
  /** 0 to 1: the bar rolls in from the back */
  enter: number
  /** Per industry, 0 to 1: the blade goes through, the piece flies to its place, the next section forms */
  cut: number[]
  fly: number[]
  form: number[]
  /** 0 to 1: the blade is lifted out of the picture */
  lift: number[]
  /** 0 to 1: the rest of the bar leaves, and the four pieces line up */
  exit: number
  row: number
}

export type SceneInput = {
  host: HTMLElement
  state: SceneState
  profiles: ProfileName[]
  images: HTMLImageElement[]
  /** Page elements that say where the bar and the pieces belong */
  anchor: HTMLElement
  docks: HTMLElement[]
  slots: HTMLElement[]
  /** The piece under the pointer or the keyboard focus, or -1 */
  active: () => number
}

const N = 288 // points around the outline
const M = 72 // points around the hole
const T = 0.46 // thickness of a cut piece
const LONG = 26 // length of the bar
const EDGE = 0.035 // polished edge around the face
const RIM = 0.03 // plain steel between that edge and the picture
const BLADE = 2.7 // radius of the saw blade
const PATH: Pt = [0.72, 0.694] // the blade comes from the upper right, clear of the heading
const VIEW = 6 // height of the picture in scene units
const FOV = 26

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * The file the browser chose for this picture, on its own. A picture with a srcset reports the size it is shown at
 * instead of the size of the file, and WebGL then refuses it without an error message.
 */
async function plainPicture(img: HTMLImageElement) {
  await img.decode()
  const own = new Image()
  own.src = img.currentSrc || img.src
  await own.decode()
  return own
}

export async function createIndustryScene(input: SceneInput) {
  const [THREE, images] = await Promise.all([import('three'), Promise.all(input.images.map(plainPicture))])
  const { host, state: S, profiles, anchor, docks, slots } = input

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  const trash: { dispose: () => void }[] = [renderer]
  const keep = <X extends { dispose: () => void }>(x: X) => (trash.push(x), x)
  const dispose = () => {
    trash.reverse().forEach((x) => x.dispose())
    renderer.domElement.remove()
  }

  try {
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12

    const scene = new THREE.Scene()
    const dist = VIEW / 2 / Math.tan((FOV * Math.PI) / 360)
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60)
    camera.position.z = dist

    /* ---- Light: a dark workshop with long lamps, which the steel reflects ---- */
    const room = new THREE.Scene()
    const lamp = (color: number, power: number, w: number, h: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })))
      m.position.set(x, y, z)
      m.lookAt(0, 0, 0)
      room.add(m)
    }
    room.add(new THREE.Mesh(keep(new THREE.SphereGeometry(20, 24, 16)), keep(new THREE.MeshBasicMaterial({ color: 0x2a3548, side: THREE.BackSide }))))
    lamp(0xffffff, 9, 16, 2.4, 0, 11, 2)
    lamp(0xe8f0ff, 7, 2.2, 14, 11, 2, 5)
    lamp(0xbcd0ff, 4, 3, 10, -11, 1, 3)
    lamp(0xffffff, 2.2, 9, 5, 0, 3, 13)
    lamp(0xff3b26, 2.4, 12, 1.4, 5, -9, 3)
    // These two are what the long sides of the bar reflect
    lamp(0xf4f7ff, 4.5, 3, 7, 11, 3.2, -4.5)
    lamp(0xffffff, 5, 12, 1.6, 2, 5.6, -11)
    lamp(0x9db6ea, 1.8, 5, 5, 11, -4, -3)
    const pmrem = keep(new THREE.PMREMGenerator(renderer))
    scene.environment = keep(pmrem.fromScene(room, 0.025)).texture

    const key = new THREE.DirectionalLight(0xffffff, 1.6)
    key.position.set(-3, 6, 8)
    scene.add(key)
    const hot = new THREE.PointLight(0xff7a2a, 0, 9, 1.6)
    scene.add(hot)

    /* ---- Materials ---- */
    // Fine lines, as left by drawing the bar through a die
    const brush = document.createElement('canvas')
    brush.width = brush.height = 256
    const g = brush.getContext('2d')!
    for (let x = 0; x < 256; x++) {
      const v = 150 + Math.random() * 90
      g.fillStyle = `rgb(${v},${v},${v})`
      g.fillRect(x, 0, 1, 256)
    }
    const grain = keep(new THREE.CanvasTexture(brush))
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping
    grain.anisotropy = 8
    const steel = keep(new THREE.MeshStandardMaterial({ color: 0xc6ccd6, metalness: 1, roughness: 0.36, roughnessMap: grain, bumpMap: grain, bumpScale: 0.35 }))
    const face = keep(new THREE.MeshStandardMaterial({ color: 0xd4d9e1, metalness: 1, roughness: 0.42, roughnessMap: grain }))
    const bladeMat = keep(new THREE.MeshStandardMaterial({ color: 0xaab2bf, metalness: 1, roughness: 0.26 }))
    const hubMat = keep(new THREE.MeshStandardMaterial({ color: 0xa82018, metalness: 0.35, roughness: 0.4 }))

    const photo = (i: number) => {
      const tex = keep(new THREE.Texture(images[i]))
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
      tex.matrixAutoUpdate = false
      tex.needsUpdate = true
      renderer.initTexture(tex) // fails here, and not in the middle of the show, if the picture may not be used
      const aspect = images[i].naturalWidth / images[i].naturalHeight
      const mat = keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }))
      return {
        mat,
        /** Keeps the picture upright while the metal around it turns */
        turn: (roll: number) => {
          const c = Math.cos(roll), s = Math.sin(roll), v = 0.47, u = v / aspect
          tex.matrix.set(c * u, -s * u, 0.5, s * v, c * v, 0.5, 0, 0, 1)
        },
      }
    }

    /* ---- Geometry: a bar with any cross-section ---- */
    const outlines = profiles.map((p) => resample(PROFILES[p].outer, N))
    const holes = profiles.map((p) => PROFILES[p].hole)

    const normalsOf = (ring: Pt[]) =>
      ring.map((p, i): Pt => {
        const q = ring[(i + 1) % ring.length]
        const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1
        return [dy / l, -dx / l]
      })
    const inset = (ring: Pt[], normals: Pt[], d: number) =>
      ring.map((p, i): Pt => {
        const a = normals[(i + ring.length - 1) % ring.length], b = normals[i]
        const k = d / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1])
        return [p[0] - (a[0] + b[0]) * k, p[1] - (a[1] + b[1]) * k]
      })

    /** One solid bar: walls, polished edge, front face, picture on the face and (for a piece) the back. */
    const makeSolid = (length: number, withBack: boolean) => {
      const rings = N + M
      const wall = keep(new THREE.BufferGeometry())
      const wp = new Float32Array(rings * 8 * 3), wn = new Float32Array(rings * 8 * 3), wu = new Float32Array(rings * 8 * 2)
      const wi = new Uint16Array(rings * 12)
      for (let i = 0; i < rings * 2; i++) {
        const v = i * 4
        wi.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], i * 6)
      }
      wall.setAttribute('position', new THREE.BufferAttribute(wp, 3))
      wall.setAttribute('normal', new THREE.BufferAttribute(wn, 3))
      wall.setAttribute('uv', new THREE.BufferAttribute(wu, 2))
      wall.setIndex(new THREE.BufferAttribute(wi, 1))

      const cap = (z: number) => {
        const geo = keep(new THREE.BufferGeometry())
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rings * 3), 3))
        geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(rings * 3), 3))
        geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rings * 2), 2))
        geo.setIndex(new THREE.BufferAttribute(new Uint16Array((rings + 4) * 3), 1))
        for (let i = 0; i < rings; i++) geo.attributes.normal.setXYZ(i, 0, 0, z < 0 ? -1 : 1)
        return geo
      }
      const front = cap(0), picture = cap(0), back = withBack ? cap(-1) : null

      const fillCap = (geo: Three.BufferGeometry, outer: Pt[], hole: Pt[] | null, z: number, tris: number[][]) => {
        const pos = geo.attributes.position, uv = geo.attributes.uv
        ;(hole ? [...outer, ...hole] : outer).forEach(([x, y], i) => {
          pos.setXYZ(i, x, y, z)
          uv.setXY(i, x, y)
        })
        const idx = geo.index!
        let n = 0
        for (const [a, b, c] of tris) {
          const area = (pos.getX(b) - pos.getX(a)) * (pos.getY(c) - pos.getY(a)) - (pos.getX(c) - pos.getX(a)) * (pos.getY(b) - pos.getY(a))
          const flip = area < 0 !== geo.attributes.normal.getZ(0) < 0
          idx.setX(n++, a)
          idx.setX(n++, flip ? c : b)
          idx.setX(n++, flip ? b : c)
        }
        geo.setDrawRange(0, n)
        pos.needsUpdate = uv.needsUpdate = idx.needsUpdate = true
      }

      let last = ''
      /** `shape` 1.4 is 40 % of the way from the second outline to the third. `edge` 0 to 1 opens the polished edge. */
      const set = (shape: number, edge: number) => {
        const sig = `${shape.toFixed(4)}|${edge.toFixed(3)}`
        if (sig === last) return
        last = sig
        const a = Math.min(profiles.length - 1, Math.floor(shape)), b = Math.min(profiles.length - 1, a + 1), t = shape - a
        const outer = outlines[a].map((p, i): Pt => [mix(p[0], outlines[b][i][0], t), mix(p[1], outlines[b][i][1], t)])
        const r = mix(holes[a], holes[b], t)
        const hole = r > EDGE * 2.5 ? Array.from({ length: M }, (_, i): Pt => [r * Math.cos((-i / M) * Math.PI * 2), r * Math.sin((-i / M) * Math.PI * 2)]) : null
        const e = Math.max(0.004, EDGE * edge)

        const build = (ring: Pt[], start: number) => {
          const normals = normalsOf(ring), inner = inset(ring, normals, e)
          let along = 0
          ring.forEach((p, i) => {
            const j = (i + 1) % ring.length, q = ring[j]
            const own = normals[i], prev = normals[(i + ring.length - 1) % ring.length], next = normals[j]
            // Corners stay sharp, curves look round
            const soft = (o: Pt): Pt => {
              if (own[0] * o[0] + own[1] * o[1] < 0.9) return own
              const x = own[0] + o[0], y = own[1] + o[1], l = Math.hypot(x, y)
              return [x / l, y / l]
            }
            const n0 = soft(prev), n1 = soft(next)
            const far = along + Math.hypot(q[0] - p[0], q[1] - p[1])
            const put = (k: number, x: number, y: number, z: number, n: Pt, nz: number, u: number) => {
              const s = nz ? Math.SQRT1_2 : 1
              wp.set([x, y, z], k * 3)
              wn.set([n[0] * s, n[1] * s, nz], k * 3)
              wu.set([u * 0.5, z * 0.05], k * 2)
            }
            const w = (start + i) * 8
            put(w, p[0], p[1], -e, n0, 0, along); put(w + 1, q[0], q[1], -e, n1, 0, far)
            put(w + 2, p[0], p[1], -length, n0, 0, along); put(w + 3, q[0], q[1], -length, n1, 0, far)
            put(w + 4, inner[i][0], inner[i][1], 0, n0, Math.SQRT1_2, along); put(w + 5, inner[j][0], inner[j][1], 0, n1, Math.SQRT1_2, far)
            put(w + 6, p[0], p[1], -e, n0, Math.SQRT1_2, along); put(w + 7, q[0], q[1], -e, n1, Math.SQRT1_2, far)
            along = far
          })
          return { inner, rim: inset(ring, normals, e + RIM) }
        }
        const o = build(outer, 0), h = hole ? build(hole, N) : null
        wall.setDrawRange(0, (hole ? rings : N) * 12)
        for (const k of ['position', 'normal', 'uv']) wall.attributes[k].needsUpdate = true

        const v2 = (ring: Pt[]) => ring.map(([x, y]) => new THREE.Vector2(x, y))
        const tris = THREE.ShapeUtils.triangulateShape(v2(o.inner), h ? [v2(h.inner)] : [])
        fillCap(front, o.inner, h && h.inner, 0, tris)
        fillCap(picture, o.rim, h && h.rim, 0.004, tris)
        if (back) fillCap(back, outer, hole, -length, tris)
      }

      const group = new THREE.Group()
      const shot = new THREE.Mesh<Three.BufferGeometry, Three.Material>(picture, face)
      const parts = [new THREE.Mesh(wall, steel), new THREE.Mesh(front, face), shot]
      if (back) parts.push(new THREE.Mesh(back, face))
      parts.forEach((m) => { m.frustumCulled = false })
      group.add(...parts)
      return { group, set, shot }
    }

    /* ---- The bar, the blade and the four pieces ---- */
    const rig = new THREE.Group()
    scene.add(rig)
    const bar = makeSolid(LONG, false)
    rig.add(bar.group)
    const barPhotos = profiles.map((_, i) => photo(i))

    const teeth = 56
    const disc = new THREE.Shape()
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth
      const at = (r: number, k: number) => [Math.cos(a + step * k) * r, Math.sin(a + step * k) * r] as const
      if (i) disc.lineTo(...at(BLADE - 0.11, 0))
      else disc.moveTo(...at(BLADE - 0.11, 0))
      disc.lineTo(...at(BLADE, 0.12))
      disc.lineTo(...at(BLADE - 0.01, 0.42))
      disc.lineTo(...at(BLADE - 0.11, 0.6))
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      disc.holes.push(new THREE.Path().absarc(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.2, 0, Math.PI * 2))
    }
    const blade = new THREE.Group()
    const discMesh = new THREE.Mesh(keep(new THREE.ExtrudeGeometry(disc, { depth: 0.05, bevelEnabled: false, curveSegments: 10 })), bladeMat)
    const hub = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 48)), hubMat)
    hub.rotation.x = Math.PI / 2
    hub.position.z = 0.025
    const nut = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 6)), steel)
    nut.rotation.x = Math.PI / 2
    nut.position.z = 0.025
    blade.add(discMesh, hub, nut)
    rig.add(blade)

    const pieces = profiles.map((_, i) => {
      const solid = makeSolid(T, true)
      solid.set(i, 1)
      const shot = photo(i)
      shot.turn(0)
      solid.shot.material = shot.mat
      solid.group.visible = false
      scene.add(solid.group)
      return { ...solid, photo: shot, hover: 0 }
    })

    /* ---- Sparks ---- */
    // Adds light to the page behind the canvas and never covers it: a spark that has gone out must not leave a dark line
    const light = {
      transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    } as const
    const COUNT = 420
    const sp = new Float32Array(COUNT * 6), sc = new Float32Array(COUNT * 6)
    const sparks = Array.from({ length: COUNT }, () => ({ life: 0, span: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }))
    const sparkGeo = keep(new THREE.BufferGeometry())
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3))
    sparkGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3))
    const sparkMesh = new THREE.LineSegments(sparkGeo, keep(new THREE.LineBasicMaterial({ ...light, blendSrc: THREE.OneFactor, vertexColors: true, depthWrite: false, toneMapped: false })))
    sparkMesh.frustumCulled = false
    scene.add(sparkMesh)
    const dot = document.createElement('canvas')
    dot.width = dot.height = 128
    const dg = dot.getContext('2d')!
    const grad = dg.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(255,244,214,1)')
    grad.addColorStop(0.18, 'rgba(255,176,84,.75)')
    grad.addColorStop(0.5, 'rgba(255,96,30,.2)')
    grad.addColorStop(1, 'rgba(255,60,10,0)')
    dg.fillStyle = grad
    dg.fillRect(0, 0, 128, 128)
    const glow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(new THREE.CanvasTexture(dot)), ...light, depthWrite: false, depthTest: false, toneMapped: false })))
    scene.add(glow)

    /* ---- Where things are on the page ---- */
    type Spot = { x: number; y: number; r: number }
    let home: Spot = { x: 0, y: 0, r: 1 }, dockAt: Spot[] = [], slotAt: Spot[] = []
    const measure = () => {
      const box = host.getBoundingClientRect()
      if (!box.width || !box.height) return
      const unit = VIEW / box.height
      const spot = (el: HTMLElement): Spot => {
        const r = el.getBoundingClientRect()
        return { x: (r.left + r.width / 2 - box.left - box.width / 2) * unit, y: -(r.top + r.height / 2 - box.top - box.height / 2) * unit, r: (Math.min(r.width, r.height) / 2) * unit }
      }
      home = spot(anchor)
      dockAt = docks.map(spot)
      slotAt = slots.map(spot)
      // Sharp on every screen, but never more than about 3.7 million pixels: a 4K monitor would otherwise stutter
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(3.7e6 / (box.width * box.height)))))
      renderer.setSize(box.width, box.height, false)
      camera.aspect = box.width / box.height
      camera.updateProjectionMatrix()
    }

    const from = new THREE.Vector3(), to = new THREE.Vector3(), contact = new THREE.Vector3()
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qr = new THREE.Quaternion(), euler = new THREE.Euler()
    const axisZ = new THREE.Vector3(0, 0, 1)
    const aim = { x: 0, y: 0 }, tilt = { x: 0, y: 0 }

    /** Draws one frame. `time` and `dt` in seconds. */
    const render = (time: number, dt: number) => {
      const ease = 1 - Math.exp(-dt * 5)
      tilt.x += (aim.x - tilt.x) * ease
      tilt.y += (aim.y - tilt.y) * ease

      // Which piece is being made now: every cut that has begun has already left the bar
      const begun = S.cut.filter((c) => c > 0).length
      const next = Math.min(begun, profiles.length - 1)
      const formed = S.form.reduce((a, b) => a + b, 0)
      const enter = smooth(clamp(S.enter))
      const out = S.exit * S.exit

      rig.scale.setScalar(home.r)
      rig.rotation.set(0.2 + tilt.y * 0.07 + Math.sin(time * 0.6) * 0.012, -0.62 + tilt.x * 0.1 + Math.sin(time * 0.45) * 0.018, 0)
      // It travels along its own length
      from.set(0, 0, -1).applyEuler(rig.rotation).multiplyScalar((1 - enter) * 7 + out * 11)
      rig.position.set(home.x, home.y, 0).add(from)

      const roll = Math.PI * formed - (1 - enter) * 4.2
      bar.set(formed, begun === 0 ? 1 : Math.max(clamp(S.cut[begun - 1] * 1.2), formed >= begun ? 1 : 0))
      const newborn = begun === 0 ? 1 : begun < profiles.length ? S.form[begun] : 0
      bar.group.position.z = begun === 0 ? 0 : -T * (1 - newborn)
      bar.group.rotation.z = roll
      const shown = barPhotos[next]
      shown.turn(roll)
      const strength = begun === 0 ? clamp((enter - 0.55) / 0.4) : clamp((newborn - 0.35) / 0.6)
      shown.mat.opacity = strength
      bar.shot.visible = strength > 0.001
      bar.shot.material = shown.mat
      bar.group.visible = S.exit < 0.999
      rig.updateMatrixWorld(true)

      /* Blade */
      const c = begun ? S.cut[begun - 1] : 0
      const lift = begun ? S.lift[begun - 1] : 1
      const working = c > 0.002 && c < 0.998
      blade.visible = lift < 0.999 && c > 0
      const low = mix(1.7, -1.12, c) // how far its foremost tooth is from the middle of the bar
      const away = low + BLADE + lift * 5.5 + (lift === 0 ? (1 - smooth(clamp(c / 0.12))) * 3.5 : 0)
      blade.position.set(PATH[0] * away, PATH[1] * away, -T - 0.05)
      blade.rotation.z -= dt * (working ? 16 : 5)
      const touching = working && c > 0.2 && lift === 0

      /* Pieces */
      const hovered = input.active()
      pieces.forEach((p, i) => {
        p.group.visible = S.cut[i] > 0
        if (!p.group.visible || !dockAt[i]) return
        const fly = S.fly[i], row = S.row
        const over = hovered === i && row > 0.98 ? 1 : 0
        p.hover += (over - p.hover) * (1 - Math.exp(-dt * 7))
        const wave = clamp(row * 1.45 - i * 0.15)
        const w = smooth(wave)

        // On the bar
        from.set(0, 0, 0).applyMatrix4(rig.matrixWorld)
        qa.copy(rig.quaternion).multiply(qr.setFromAxisAngle(axisZ, Math.PI * i))
        // In its place on the page, first small and then large. Turned a little, so that the thickness shows.
        to.set(mix(dockAt[i].x, slotAt[i].x, w), mix(dockAt[i].y, slotAt[i].y, w), Math.sin(w * Math.PI) * 1.6 + p.hover * 0.5)
        const turn = mix(-0.42, -0.34 + (i - 1.5) * 0.05, w)
        qb.setFromEuler(euler.set(
          mix(0.16, 0.13, w) + (w > 0.5 ? tilt.y * 0.12 : 0) - p.hover * 0.1,
          turn + (1 - fly) * Math.PI * 2 + Math.sin(w * Math.PI) * 0.9 + (w > 0.5 ? tilt.x * 0.2 : 0) + p.hover * 0.42 + Math.sin(time * 0.8 + i) * 0.03 * w,
          0,
        ))
        const spin = Math.PI * i + p.hover * (Math.PI / 3)
        qb.multiply(qr.setFromAxisAngle(axisZ, spin))
        const f = fly
        p.group.position.lerpVectors(from, to, f)
        p.group.position.z += Math.sin(f * Math.PI) * 3
        p.group.position.y += Math.sin(f * Math.PI) * 0.5
        if (f < 1) {
          // Slide off the bar first, then one full turn in the air
          euler.setFromQuaternion(rig.quaternion)
          const air = smooth(f)
          p.group.quaternion.setFromEuler(euler.set(mix(euler.x, 0.16, air), mix(euler.y, turn + Math.PI * 2, air), 0)).multiply(qr.setFromAxisAngle(axisZ, spin))
        } else p.group.quaternion.copy(qb)
        const size = mix(dockAt[i].r, slotAt[i].r, w) / 1.05
        p.group.scale.setScalar(mix(home.r, size, f) * (1 + p.hover * 0.07))
        p.photo.turn(spin)
      })

      /* Sparks fly from the side where the teeth leave the metal */
      const y = clamp(low, -1, 1), half = Math.sqrt(Math.max(0, 1.02 - y * y))
      contact.set(PATH[0] * y + PATH[1] * half, PATH[1] * y - PATH[0] * half, -T)
      rig.localToWorld(contact)
      const flicker = 0.75 + Math.random() * 0.5
      hot.position.copy(contact)
      hot.position.z += 0.5
      hot.intensity = touching ? 26 * flicker : 0
      glow.visible = touching
      glow.position.copy(contact)
      glow.scale.setScalar(home.r * 1.5 * flicker)
      let fresh = touching ? Math.min(40, Math.round(dt * 620)) : 0
      sparks.forEach((s, k) => {
        if (s.life <= 0 && fresh > 0) {
          fresh--
          const speed = 2.5 + Math.random() * 7, a = -0.5 + Math.random() * 1.25
          Object.assign(s, { x: contact.x, y: contact.y, z: contact.z, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, vz: (Math.random() - 0.25) * 5 })
          s.life = s.span = 0.35 + Math.random() * 0.75
        }
        const o = k * 6
        if (s.life <= 0) {
          sc.fill(0, o, o + 6)
          return
        }
        s.life -= dt
        s.vy -= 9.5 * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.z += s.vz * dt
        const heat = clamp(s.life / s.span), tail = 0.035
        sp.set([s.x, s.y, s.z, s.x - s.vx * tail, s.y - s.vy * tail, s.z - s.vz * tail], o)
        sc.set([heat * 1.6, heat * heat * 1.1, heat * heat * heat * 0.6, heat * 0.5, heat * heat * 0.12, 0], o)
      })
      sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.color.needsUpdate = true

      renderer.render(scene, camera)
    }

    measure()
    render(0, 0.016)
    host.appendChild(renderer.domElement)

    return {
      render,
      measure,
      /** Pointer position, -1 to 1 in both directions */
      point: (x: number, y: number) => { aim.x = x; aim.y = y },
      onLost: (fn: () => void) => renderer.domElement.addEventListener('webglcontextlost', fn),
      dispose,
    }
  } catch (e) {
    dispose()
    throw e
  }
}
