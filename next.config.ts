import type { NextConfig } from 'next'

/**
 * Režim úložiště Keystaticu pro server i prohlížeč (viz keystatic.config.ts).
 * Lze ho vynutit ručně; jinak se odvodí z toho, jestli je nastavená GitHub App.
 */
const keystaticStorage =
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE ||
  (process.env.KEYSTATIC_GITHUB_CLIENT_ID ? 'github' : 'local')

/**
 * Pojistka: produkční build na Vercelu bez GitHub App by tiše přepnul
 * administraci na úložiště `local`, které nemá přihlášení. Na produkci proto
 * build radši selže. Lokální vývoj, lokální build a CI (VERCEL_ENV tam není)
 * i náhledová nasazení (VERCEL_ENV=preview) fungují dál jako dřív.
 */
if (process.env.VERCEL_ENV === 'production' && !process.env.KEYSTATIC_GITHUB_CLIENT_ID) {
  throw new Error(
    'Produkční build (VERCEL_ENV=production) vyžaduje KEYSTATIC_GITHUB_CLIENT_ID. ' +
      'Bez něj by administrace /keystatic běžela v režimu `local` bez přihlášení. ' +
      'Nastavte proměnné GitHub App pro Keystatic v projektu na Vercelu.',
  )
}

/** Bezpečnostní hlavičky pro všechny cesty. Plná CSP schválně chybí (GA, Vercel Analytics, YouTube). */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

/** Administrace a API se nesmí vkládat do rámců vůbec. */
const noFramingHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
]

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_KEYSTATIC_STORAGE: keystaticStorage,
  },
  outputFileTracingRoot: process.cwd(),
  /**
   * Fotosekce se přestěhovala pod /foto, aby hub mohl převzít kanonické adresy.
   * Staré adresy jsou indexované, proto trvalé přesměrování.
   *
   * /o-mne a /kontakt tady nejsou schválně — ty adresy si bere hub a fotografické
   * verze žijí na /foto/o-mne a /foto/kontakt.
   */
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Pozdější pravidlo přepíše X-Frame-Options z obecného pravidla.
      { source: '/keystatic/:path*', headers: noFramingHeaders },
      { source: '/api/:path*', headers: noFramingHeaders },
    ]
  },
  async redirects() {
    return [
      { source: '/portfolio', destination: '/foto/portfolio', permanent: true },
      { source: '/portfolio/:slug', destination: '/foto/portfolio/:slug', permanent: true },
      { source: '/nabidka', destination: '/foto/nabidka', permanent: true },
    ]
  },
  images: {
    // AVIF pro prohlížeče, které ho umí, jinak WebP (rozhoduje hlavička Accept,
    // pořadí v poli určuje přednost). `deviceSizes` zůstávají výchozí.
    formats: ['image/avif', 'image/webp'],
    // Hero fotka se servíruje v kvalitě 90; od Next 16 musí být každá použitá
    // hodnota `quality` vyjmenovaná tady.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'josefpavlovic.cz',
      },
    ],
  },
}

export default nextConfig
