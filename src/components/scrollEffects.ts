import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'

const DONE = 'transform,opacity,transition,willChange'

/**
 * Reveal once, in small groups, so neighbours arrive one after another. Until then an element is only
 * transparent: moving or promoting it early would cost the browser a layer for each one.
 * `line` is how far down the screen (in %) the top of an element must come. Returns a clean-up function.
 */
export function revealOnScroll(ctx: gsap.Context, els: HTMLElement[], from: gsap.TweenVars, to: gsap.TweenVars, each: number, line = 88) {
  if (!els.length) return () => {}
  const io = new IntersectionObserver(
    (entries) => {
      const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)
      if (!batch.length) return
      batch.forEach((el) => io.unobserve(el))
      // CSS hover transitions would smear the movement, so they are off until it has finished
      gsap.set(batch, { transition: 'none', willChange: 'transform,opacity' })
      ctx.add(() => gsap.fromTo(batch, from, { ...to, opacity: 1, stagger: each, overwrite: true, clearProps: DONE }))
    },
    { rootMargin: `0px 0px -${100 - line}% 0px` },
  )
  els.forEach((el) => io.observe(el))
  return () => io.disconnect()
}

/**
 * Scroll effects for one page. Everything is opt-in from the markup:
 *
 *   .rv / .rvl / .rvr / .rvz   rise, from left, from right, zoom
 *   .line                      accent rule that draws itself
 *   [data-split]               heading lines slide up from behind a mask (only for text React never changes)
 *   [data-words]               words light up as you scroll through a paragraph
 *   [data-cards]               the children tilt up into place, one after another
 *   [data-clip]                picture opens from a smaller frame, tied to the scroll position
 *   [data-expand]              a dark section grows from a rounded card to full width
 *   [data-parallax="12"]       moves by that percentage of its own height while its section passes
 *   [data-count]               number counts up
 *   [data-hero]                banner: [data-hero-media] and [data-hero-copy] drift apart on the way out
 *
 * Only transform, opacity and clip-path are animated. Everything below the first screen is prepared when it
 * comes near, not while the page is starting. Call it inside gsap.context() and return its result there.
 */
export function setupScrollEffects(ctx: gsap.Context) {
  const cleanups: (() => void)[] = []
  const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel)

  const reveal = (els: HTMLElement[], from: gsap.TweenVars, to: gsap.TweenVars, each: number, line?: number) => {
    if (els.length) gsap.set(els, { opacity: 0 })
    cleanups.push(revealOnScroll(ctx, els, from, to, each, line))
  }

  /** Prepare an effect at once for the first screen, and for the rest when the visitor comes near. */
  const prepare = new Map<Element, (() => void)[]>()
  const run = (el: Element) => {
    const jobs = prepare.get(el)
    prepare.delete(el)
    jobs?.forEach((job) => job())
  }
  const near = (sel: string, fn: (el: HTMLElement) => void) =>
    all(sel).forEach((el) => prepare.set(el, [...(prepare.get(el) || []), () => fn(el)]))

  reveal(all('.rv:not([data-split])'), { opacity: 0, y: 44 }, { y: 0, duration: 0.95, ease: 'power3.out' }, 0.09)
  reveal(all('.rvl'), { opacity: 0, x: -70 }, { x: 0, duration: 1.1, ease: 'power3.out' }, 0.09, 84)
  reveal(all('.rvr'), { opacity: 0, x: 70 }, { x: 0, duration: 1.1, ease: 'power3.out' }, 0.09, 84)
  reveal(all('.rvz'), { opacity: 0, scale: 0.86, y: 40 }, { scale: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.08)

  all('[data-cards]').forEach((grid) =>
    reveal(
      Array.from(grid.children) as HTMLElement[],
      { opacity: 0, y: 90, rotationX: -22, scale: 0.94, transformPerspective: 1000, transformOrigin: '50% 100%' },
      { y: 0, rotationX: 0, scale: 1, duration: 1.05, ease: 'power3.out' },
      0.1,
      92,
    ),
  )

  near('.line', (el) =>
    gsap.from(el, {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 1.1,
      ease: 'power4.inOut',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    }),
  )

  near('[data-split]', (el) =>
    void SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.15,
          ease: 'power4.out',
          stagger: 0.11,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onComplete: () => self.revert(),
        }),
    }),
  )

  near('[data-words]', (el) =>
    void SplitText.create(el, {
      type: 'words',
      tag: 'span',
      aria: 'none',
      onSplit: (self) =>
        gsap.from(self.words, {
          opacity: 0,
          y: 10,
          ease: 'none',
          stagger: 0.05,
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 55%', scrub: 0.6 },
        }),
    }),
  )

  near('[data-clip]', (el) =>
    gsap.fromTo(
      el,
      { clipPath: 'inset(16% 14% 16% 14% round 28px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 18px)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.8 },
      },
    ),
  )

  near('[data-expand]', (el) =>
    gsap.fromTo(
      el,
      { clipPath: 'inset(0% 5% 0% 5% round 36px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 30%', scrub: 0.6 },
      },
    ),
  )

  near('[data-parallax]', (el) => {
    const d = Number(el.dataset.parallax) || 10
    // The picture is enlarged just enough that its edges never show inside the frame
    gsap.fromTo(
      el,
      { yPercent: -d / 2, scale: 1 + d / 50 },
      {
        yPercent: d / 2,
        scale: 1 + d / 50,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  })

  near('[data-count]', (el) => {
    const end = Number(el.textContent)
    if (!Number.isFinite(end)) return
    const n = { v: end > 1900 ? end - 60 : 0 }
    el.textContent = String(n.v)
    gsap.to(n, {
      v: end,
      duration: 1.6,
      ease: 'power2.out',
      snap: { v: 1 },
      onUpdate: () => { el.textContent = String(n.v) },
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    })
  })

  all('[data-hero]').forEach((hero) => {
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    hero.querySelectorAll<HTMLElement>('[data-hero-media]').forEach((m, i) =>
      gsap.to(m, { y: 70 + i * 45, ease: 'none', scrollTrigger: { ...st } }),
    )
    const copy = hero.querySelector<HTMLElement>('[data-hero-copy]')
    if (copy) gsap.to(copy, { y: 110, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 18%' } })
  })

  // Inner pages: the banner text arrives in steps
  all('[data-hero-in]').forEach((box) =>
    gsap.from(box.children, { y: 40, opacity: 0, duration: 0.95, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity' }),
  )

  // Footer content settles into place from behind the page
  all('footer [data-footer-in]').forEach((el) =>
    gsap.from(el, {
      yPercent: -18,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true },
    }),
  )

  const limit = window.innerHeight
  const first = [...prepare.keys()].filter((el) => {
    const r = el.getBoundingClientRect()
    return r.top < limit && r.bottom > 0
  })
  first.forEach(run)
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        io.unobserve(e.target)
        ctx.add(() => run(e.target))
      }),
    { rootMargin: '70% 0px' },
  )
  prepare.forEach((_, el) => io.observe(el))
  cleanups.push(() => io.disconnect())

  return () => cleanups.forEach((stop) => stop())
}
