/**
 * Obsah osobního rozcestníku (design „Lázeňský deník").
 */

export type UvodArea = {
  title: string
  text: string
  cta: string
  /** Cíl dlaždice. Bez něj se dlaždice nerenderuje jako odkaz. */
  href?: string
}

export type UvodNavItem = {
  label: string
  href?: string
}

export const uvodNav: UvodNavItem[] = [
  { label: 'Úvod', href: '/' },
  { label: 'O mně', href: '/o-mne' },
  { label: 'Veřejná služba', href: '/verejna-sluzba' },
  { label: 'Projekty', href: '/projekty' },
  { label: 'Školení', href: '/produktivita' },
  { label: 'Tvorba', href: '/tvorba' },
  { label: 'Foto', href: '/foto' },
  { label: 'Kontakt', href: '/kontakt' },
]

export const uvodContent = {
  name: 'Josef Pavlovic',
  place: 'Mariánské Lázně',

  lead:
    'Narodil jsem se v Mariánských Lázních, tenkrát tu ještě byla nemocnice. Její rušení mě dovedlo ke zdravotnictví — na chvíli až do sněmovny a na ministerstvo. Jinak tu žiju celý život a tohle město miluju.',

  /** Krátká věta v úvodu nad fotkou; dlouhý `lead` jde až pod ni. */
  tagline:
    'Zdravotnictví, veřejná data, školení a fotografie. Narodil jsem se v Mariánských Lázních a žiju tu celý život.',
  heroLinks: [
    { label: 'Celý životopis →', href: '/o-mne' },
    { label: 'Školení →', href: '/produktivita' },
  ],
  heroCaption: 'Ferdinandova kolonáda',

  portraitCaption: 'portrét · Aleš Vopat, album JP',
  portraitCaptionShort: 'portrét · Aleš Vopat',
  portraitCredit: 'Foto Aleš Vopat, 2024',

  /**
   * Foto teaser v hero — třetí sloupec vedle portrétu, odkazuje do fotosekce.
   * Fotka je z portfolia (Ferdinandova kolonáda), aby hero zůstalo u Mariánek.
   */
  fotoTeaser: {
    label: 'Fotografie',
    title: 'Svatby, portréty, architektura',
    text: 'Fotit jsem začal kvůli Mariánským Lázním. Dneska je z toho samostatná sekce s galeriemi, nabídkou a kontaktem.',
    cta: 'Otevřít fotoportfolio →',
    href: '/foto',
    image: '/media/portfolio/images/architektura/169-ferdinandova-kolonada-den-s-kvetinami.webp',
    alt: 'Ferdinandova kolonáda v Mariánských Lázních, den s květinami',
  },

  areas: [
    {
      title: 'Zdravotnictví a veřejná služba',
      text: 'Náměstek ministra zdravotnictví 2022–2024, Správní rada VZP, resortní tým Pirátů. Co jsem kde dělal.',
      cta: 'Podrobně →',
      href: '/verejna-sluzba',
    },
    {
      title: 'Mariánské Lázně',
      text: 'Zastupitel v letech 2018–2026, předseda správní rady symfonického orchestru. Co se ve městě povedlo a co ne.',
      cta: 'Podrobně →',
      href: '/verejna-sluzba',
    },
    {
      title: 'Co stavím',
      text: 'SkoreZdravotnictvi.cz, Naše Mariánky v přehledech, Víme, co dělat. Většinou proto, že to nikdo jiný neudělal.',
      cta: 'Projekty →',
      href: '/projekty',
    },
    {
      title: 'AI a data pro obce',
      text: 'Učím zastupitele, úřady a týmy pracovat s AI a veřejnými daty.',
      cta: 'Školení →',
      href: '/produktivita',
    },
    {
      title: 'Time management a GTD',
      text: 'Školím týmy i jednotlivce. Napsal jsem k tomu příručku.',
      cta: 'Podrobně →',
      href: '/produktivita',
    },
    {
      title: 'Hry pro radost',
      text: 'Vesmírná strategie a taktika plachetnic. Dvě věci bez jakéhokoli účelu.',
      cta: 'Podrobně →',
      href: '/projekty',
    },
    {
      title: 'Tvorba',
      text: 'Česká hlídka, analýzy ke zdravotnictví, fotoaparát.',
      cta: 'Podrobně →',
      href: '/tvorba',
    },
  ] satisfies UvodArea[],

  areasLabel: 'Co dělám',

  /** Dvojice fotek v pásu Fotografie pod dlaždicemi. */
  fotoPair: [
    {
      src: '/media/portfolio/images/architektura/001-21734062084-5da9ac0969-k.webp',
      alt: 'Stojan pramene v bílém dřevěném pavilonu, z kohoutků teče voda',
    },
    {
      src: '/media/portfolio/images/architektura/004-dji-0756-hdr-pano-2.webp',
      alt: 'Letecký pohled na zasněžený zámek s nádvořím a dlouhými stíny stromů',
    },
  ],

  nowLabel: 'Právě teď — prosinec 2026',
  now: [
    'Rozjíždím školení práce s AI a daty pro obce, zastupitele a týmy',
    'Každý týden vydávám nové číslo Naše Mariánky v přehledech',
  ],

  summaryLabel: 'Zkráceně',
  summaryTitle: 'Sněmovna, ministerstvo, pojišťovna. A pořád Mariánky.',
  summary:
    'Začínal jsem ve sněmovně jako asistent poslance, pak jsem vedl resortní tým zdravotnictví u Pirátů a v letech 2022 až 2024 byl náměstkem ministra zdravotnictví. Dneska jsem ve Správní radě VZP. Živí mě marketing v cestovním ruchu, zbytek času stavím weby z veřejných dat, školím práci s AI a time management, píšu a fotím.',
  cvLabel: 'Celý životopis →',
  cvHref: '/o-mne',

  copyright: '© 2026 Josef Pavlovic · Mariánské Lázně',
  email: 'josef@josefpavlovic.cz',
}
