'use client'

import { useEffect } from 'react'

/**
 * Pohyb úvodní stránky řízený scrollem (VariantScroll).
 *
 * Komponenta nic nevykresluje — jen po načtení najde prvky podle `data-fx-*`
 * a při scrollu jim nastavuje styl. Bez JavaScriptu a při zapnutém „omezit
 * pohyb" tak stránka zůstane celá čitelná ve výchozím stavu z CSS.
 *
 *  - `data-fx-hero`  úvod: fotka se roztáhne přes text na celou šířku
 *  - `data-fx-words` odstavec, jehož slova (`data-w`) se postupně rozsvěcují
 *  - `data-fx-rv`    blok, který při příjezdu jemně najede
 *  - `data-fx-par`   fotka, která jede o něco pomaleji než stránka
 *  - `data-fx-bar`   proužek průběhu čtení nahoře
 */
export default function ScrollFx() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const q = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)
    const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel))

    const bar = q('[data-fx-bar]')
    const hero = q('[data-fx-hero]')
    const pin = q('[data-fx-hero-pin]')
    const text = q('[data-fx-hero-text]')
    const frame = q('[data-fx-hero-frame]')
    const img = q('[data-fx-hero-img]')
    const para = q('[data-fx-words]')
    const words = all('[data-fx-words] [data-w]')
    const reveals = all('[data-fx-rv]')
    const parallax = all('[data-fx-par]')

    const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

    let vh = window.innerHeight
    let gutter = 24
    let top0 = 0
    // Na nízkém okně (telefon na šířku) se text a fotka do jedné obrazovky
    // nevejdou — úvod se pak nepřipíná a fotka jde normálně pod text.
    let heroStatic = false
    // `y` je vyhlazená poloha, `sy` skutečná — rozdíl dělá ten plynulý dojezd.
    let y = window.scrollY
    let sy = window.scrollY
    let raf = 0

    const measure = () => {
      vh = window.innerHeight
      if (hero && frame && text && pin && img) {
        hero.style.height = ''
        for (const el of [pin, frame, img, text]) el.removeAttribute('style')
        gutter = parseFloat(getComputedStyle(frame).left) || 0
        heroStatic = text.offsetHeight + 28 > vh * 0.72
        if (heroStatic) {
          hero.style.height = 'auto'
          pin.style.cssText = 'position:static;height:auto'
          frame.style.cssText = `position:relative;inset:auto;height:56vh;margin:40px ${gutter}px 0`
          img.style.transform = 'none'
        } else {
          top0 = text.offsetHeight + 28
        }
      }
    }

    const draw = () => {
      const lag = y - sy
      const doc = document.documentElement.scrollHeight - vh
      if (bar) bar.style.transform = `scaleX(${clamp(y / Math.max(1, doc))})`

      if (!heroStatic && hero && pin && text && frame && img) {
        const start = hero.offsetTop
        const e = ease(clamp((y - start) / Math.max(1, hero.offsetHeight - pin.offsetHeight)))
        frame.style.top = `${top0 * (1 - e)}px`
        frame.style.left = frame.style.right = `${gutter * (1 - e)}px`
        img.style.transform = `scale(${1.12 - 0.12 * e})`
        text.style.opacity = String(1 - clamp(e * 1.6))
        text.style.transform = `translateY(${-40 * e}px)`
      }

      if (para && words.length) {
        const r = para.getBoundingClientRect()
        const s = clamp((vh * 0.82 - (r.top - lag)) / (r.height + vh * 0.3)) * words.length * 1.1
        words.forEach((w, i) => {
          w.style.opacity = String(0.2 + 0.8 * clamp(s - i))
        })
      }

      for (const el of reveals) {
        const t = clamp((vh * 0.98 - (el.getBoundingClientRect().top - lag)) / (vh * 0.22))
        el.style.opacity = String(0.3 + 0.7 * t)
        el.style.transform = `translateY(${26 * (1 - t)}px)`
      }

      for (const el of parallax) {
        const b = (el.parentElement as HTMLElement).getBoundingClientRect()
        const k = clamp((vh - (b.top - lag)) / (vh + b.height))
        el.style.transform = `translateY(${(k - 0.5) * 12}%)`
      }
    }

    const loop = () => {
      y += (sy - y) * 0.14
      if (Math.abs(sy - y) < 0.3) y = sy
      draw()
      raf = y !== sy ? requestAnimationFrame(loop) : 0
    }
    const kick = () => {
      sy = window.scrollY
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const onResize = () => {
      measure()
      kick()
    }

    measure()
    draw()
    document.fonts?.ready.then(() => {
      measure()
      draw()
    })
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('load', onResize)

    return () => {
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onResize)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return null
}
