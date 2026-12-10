// Kanonická adresa webu. Vercel má jako primární doménu www.josefpavlovic.cz
// a josefpavlovic.cz na ni přesměrovává, proto musí sitemapa, robots.txt
// i <link rel="canonical"> mířit na www. Jinak Search Console hlásí
// „Page with redirect" a „Alternative page with proper canonical tag".
// Proměnná NEXT_PUBLIC_SITE_URL se bere jen tehdy, když míří na www.
const FALLBACK = 'https://www.josefpavlovic.cz'
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '')

export const SITE_URL =
  fromEnv && /^https:\/\/www\./.test(fromEnv) ? fromEnv : FALLBACK
