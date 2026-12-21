import Image from 'next/image'
import Link from 'next/link'
import { uvodContent } from '@/lib/uvod-content'
import { PORTRAIT_SRC } from './Portrait'
import ScrollFx from './ScrollFx'
import { HubFooter, HubHeader, ACCENT, MUTED, PAPER, RULE } from './HubChrome'

/**
 * Úvodní stránka s pohybem řízeným scrollem.
 *
 * Vizuál zůstává „Lázeňský deník" (Source Serif 4 + Inter, akcent #14606B,
 * papír #FAF9F6, hairline linky) — stejný jako na podstránkách rozcestníku.
 * Pohyb obstarává `ScrollFx` přes atributy `data-fx-*`; výchozí stav v CSS je
 * kompletní stránka, takže bez JS ani při „omezit pohyb" nic nechybí.
 *
 * Původní statická verze je ve `VariantA` — stačí ji vrátit v (home)/page.tsx.
 */

const SERIF = 'font-[family-name:var(--font-source-serif)]'
const EYEBROW = 'm-0 text-xs font-semibold uppercase tracking-[0.13em]'
const SPAN_CLASS = ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4']

export default function VariantScroll() {
  const c = uvodContent

  return (
    <div
      className="font-[family-name:var(--font-inter)] text-base leading-[1.65]"
      style={{ background: PAPER, color: '#17191C' }}
    >
      <ScrollFx />
      <div
        data-fx-bar
        aria-hidden
        className="fixed inset-x-0 top-0 z-30 h-0.5 origin-left scale-x-0"
        style={{ background: ACCENT }}
      />

      <HubHeader activeLabel="Úvod" />

      <main>
        {/* Úvod: text nahoře, fotka kolonády pod ním se při scrollu roztáhne. */}
        <section
          data-fx-hero
          className="h-[170svh] motion-reduce:h-auto"
          style={{ borderBottom: `1px solid ${RULE}` }}
        >
          <div
            data-fx-hero-pin
            className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto"
          >
            <div data-fx-hero-text className="px-6 pt-10 md:px-10 md:pt-16">
              <p className={EYEBROW} style={{ color: MUTED }}>
                {c.place}
              </p>
              <h1
                className={`${SERIF} mt-4 mb-0 text-[clamp(46px,8vw,104px)] font-semibold leading-[1.02] tracking-[-0.02em]`}
              >
                {c.name}
              </h1>
              <p
                className={`${SERIF} mt-5 mb-0 max-w-[30em] text-[clamp(18px,1.7vw,22px)] leading-[1.5] text-pretty`}
                style={{ color: '#33363C' }}
              >
                {c.tagline}
              </p>
              <p className="mt-6 mb-0 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
                {c.heroLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="underline-offset-4 hover:underline"
                    style={{ color: ACCENT }}
                  >
                    {link.label}
                  </Link>
                ))}
              </p>
            </div>

            <div
              data-fx-hero-frame
              className="absolute inset-x-6 top-[60%] bottom-0 overflow-hidden md:inset-x-10 motion-reduce:relative motion-reduce:inset-x-0 motion-reduce:top-auto motion-reduce:mt-10 motion-reduce:h-[56vh]"
            >
              <div data-fx-hero-img className="absolute inset-0 scale-[1.12] motion-reduce:scale-100">
                <Image
                  src={c.fotoTeaser.image}
                  alt={c.fotoTeaser.alt}
                  fill
                  priority
                  quality={90}
                  className="object-cover object-[50%_40%]"
                  sizes="100vw"
                />
              </div>
              <p className="absolute right-4 bottom-3 m-0 text-xs tracking-[0.06em] text-white [text-shadow:0_1px_8px_rgba(0,0,0,.6)]">
                {c.heroCaption}
              </p>
            </div>
          </div>
        </section>

        {/* Úvodní odstavec — slova se rozsvěcují, jak projíždí oknem. */}
        <section className="px-6 py-20 md:px-10 md:py-28" style={{ borderBottom: `1px solid ${RULE}` }}>
          <p
            data-fx-words
            className={`${SERIF} m-0 max-w-[26em] text-[clamp(24px,3.1vw,40px)] leading-[1.32] text-pretty`}
          >
            {c.lead.split(' ').map((word, i) => (
              <span key={i} data-w>
                {word}{' '}
              </span>
            ))}
          </p>
        </section>

        {/* Zkráceně: portrét a shrnutí */}
        <section
          className="grid grid-cols-1 items-center gap-10 px-6 py-16 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:px-10 md:py-24"
          style={{ borderBottom: `1px solid ${RULE}` }}
        >
          <div data-fx-rv className="max-w-[440px]">
            <div
              className="relative aspect-[4/5] overflow-hidden"
              style={{ border: `1px solid ${RULE}` }}
            >
              <div data-fx-par className="absolute inset-x-0 top-[-8%] h-[116%]">
                <Image
                  src={PORTRAIT_SRC}
                  alt={`${c.name} — portrét`}
                  fill
                  className="object-cover object-[50%_15%]"
                  sizes="(max-width: 640px) 100vw, 440px"
                />
              </div>
            </div>
            <p className="mt-2.5 mb-0 text-xs" style={{ color: '#8A8D94' }}>
              {c.portraitCredit}
            </p>
          </div>
          <div data-fx-rv>
            <p className={EYEBROW} style={{ color: MUTED }}>
              {c.summaryLabel}
            </p>
            <h2
              className={`${SERIF} mt-4 mb-0 text-[clamp(28px,3.4vw,44px)] font-semibold leading-[1.12] tracking-[-0.01em] text-balance`}
            >
              {c.summaryTitle}
            </h2>
            <p
              className={`${SERIF} mt-5 mb-0 max-w-[34em] text-lg leading-[1.7] text-pretty`}
              style={{ color: '#2A2D33' }}
            >
              {c.summary}
            </p>
            <p className="mt-[18px] mb-0 text-base">
              <Link href={c.cvHref} style={{ color: ACCENT }}>
                {c.cvLabel}
              </Link>
            </p>
          </div>
        </section>

        {/* Oblasti — stejná dlaždicová mřížka jako ve VariantA */}
        <section style={{ borderBottom: `1px solid ${RULE}` }}>
          <p className={`${EYEBROW} px-6 pt-12 pb-5 md:px-10`} style={{ color: MUTED }}>
            {c.areasLabel}
          </p>
          <div
            className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-12"
            style={{ background: RULE, borderTop: `1px solid ${RULE}` }}
          >
            {c.areas.map((area, i) => {
              const lastSpan =
                i === c.areas.length - 1 && c.areas.length % 2 === 1 ? 'sm:col-span-2 ' : ''
              return (
                <Link
                  key={area.title}
                  href={area.href}
                  className={`group block px-[26px] pt-[30px] pb-[26px] transition-colors bg-[#FAF9F6] hover:bg-[#F2F0E9] ${lastSpan}${SPAN_CLASS[i]}`}
                >
                  <div data-fx-rv>
                    <h3 className={`${SERIF} m-0 mb-2.5 text-[19px] font-semibold leading-[1.2]`}>
                      {area.title}
                    </h3>
                    <p className="m-0 text-sm leading-[1.6]" style={{ color: MUTED }}>
                      {area.text}
                    </p>
                    <p
                      className="mt-4 mb-0 text-[13.5px] font-medium transition-transform duration-300 group-hover:translate-x-1.5"
                      style={{ color: ACCENT }}
                    >
                      {area.cta}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Fotografie */}
        <section className="px-6 py-16 md:px-10 md:py-24" style={{ borderBottom: `1px solid ${RULE}` }}>
          <div data-fx-rv className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-10">
            <div>
              <p className={EYEBROW} style={{ color: MUTED }}>
                {c.fotoTeaser.label}
              </p>
              <h2
                className={`${SERIF} mt-4 mb-0 max-w-[16em] text-[clamp(28px,3.4vw,44px)] font-semibold leading-[1.12] tracking-[-0.01em] text-balance`}
              >
                Fotit jsem začal kvůli Mariánským Lázním.
              </h2>
              <p className="mt-3 mb-0 text-sm" style={{ color: MUTED }}>
                {c.fotoTeaser.title}
              </p>
            </div>
            <Link href={c.fotoTeaser.href} className="text-base" style={{ color: ACCENT }}>
              {c.fotoTeaser.cta}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[3fr_2fr] md:gap-5">
            {c.fotoPair.map((photo) => (
              <Link
                key={photo.src}
                href={c.fotoTeaser.href}
                data-fx-rv
                aria-label={`${photo.alt} — ${c.fotoTeaser.cta}`}
                className="relative block h-[clamp(260px,52vh,520px)] overflow-hidden"
              >
                <div data-fx-par className="absolute inset-x-0 top-[-8%] h-[116%]">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 60vw"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Právě teď */}
        <section className="px-6 py-12 md:px-10">
          <p className={`${EYEBROW} mb-3.5`} style={{ color: MUTED }}>
            {c.nowLabel}
          </p>
          <div className="flex flex-col">
            {c.now.map((item, i) => (
              <p
                key={item}
                className={`${SERIF} relative m-0 py-[9px] pl-[22px] text-lg`}
                style={i < c.now.length - 1 ? { borderBottom: `1px dashed ${RULE}` } : undefined}
              >
                <span className="absolute left-0" style={{ color: ACCENT }}>
                  —
                </span>
                {item}
              </p>
            ))}
          </div>
        </section>
      </main>

      <HubFooter />
    </div>
  )
}
