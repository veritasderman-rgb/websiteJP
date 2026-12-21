import { config, collection, fields, singleton } from '@keystatic/core'

/**
 * Tenhle soubor se načítá na serveru i v prohlížeči (administrace /keystatic),
 * takže se úložiště nesmí rozhodovat přímo podle KEYSTATIC_GITHUB_CLIENT_ID —
 * ta v klientském bundlu není a prohlížeč by zvolil `local`, zatímco server
 * `github`.
 *
 * NEXT_PUBLIC_KEYSTATIC_STORAGE dopočítá next.config.ts při buildu (`github`,
 * pokud je nastavené KEYSTATIC_GITHUB_CLIENT_ID, jinak `local`) a vloží ho do
 * serverového i klientského kódu, takže obě strany dojdou ke stejnému výsledku.
 * Do prohlížeče se dostane jen tahle jedna hodnota, žádný klíč.
 *
 * Produkční build na Vercelu (VERCEL_ENV=production) bez KEYSTATIC_GITHUB_CLIENT_ID
 * next.config.ts zastaví chybou, aby se administrace tiše nepřepnula na `local`.
 */
const useGithub = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github'

export default config({
  storage: useGithub
    ? { kind: 'github', repo: 'veritasderman-rgb/websiteJP' }
    : { kind: 'local' },

  ui: {
    brand: { name: 'Josef Pavlovic' },
    navigation: {
      Galerie: ['galleries'],
      'Ostatní': ['testimonials', 'siteSettings'],
    },
  },

  collections: {
    galleries: collection({
      label: 'Galerie',
      slugField: 'title',
      path: 'content/galleries/*',
      schema: {
        title: fields.slug({ name: { label: 'Název galerie' } }),
        category: fields.select({
          label: 'Kategorie',
          options: [
            { label: 'Svatby', value: 'wedding' },
            { label: 'Boudoir & Akt', value: 'boudoir' },
            { label: 'Portréty', value: 'portrait' },
            { label: 'Architektura', value: 'architecture' },
            { label: 'Interiéry a reality', value: 'interiors' },
            { label: 'Krajina a příroda', value: 'landscape' },
            { label: 'Reportáž a dokument', value: 'reportage' },
            { label: 'Detail a zátiší', value: 'details' },
            { label: 'Ulice & Cestování', value: 'street' },
            { label: 'Ostatní', value: 'other' },
          ],
          defaultValue: 'other',
        }),
        coverImage: fields.image({
          label: 'Titulní foto',
          directory: 'public/media',
          publicPath: '/media/',
        }),
        images: fields.array(
          fields.object({
            image: fields.image({
              label: 'Fotografie',
              directory: 'public/media',
              publicPath: '/media/',
            }),
            caption: fields.text({ label: 'Popisek', multiline: false }),
          }),
          { label: 'Fotografie', itemLabel: (props) => props.fields.caption.value || 'Fotografie' },
        ),
        featured: fields.checkbox({ label: 'Zobrazit na homepage', defaultValue: false }),
        description: fields.text({ label: 'Popis galerie', multiline: true }),
        publishedDate: fields.date({ label: 'Datum' }),
      },
    }),

    testimonials: collection({
      label: 'Reference',
      slugField: 'author',
      path: 'content/testimonials/*',
      schema: {
        author: fields.slug({ name: { label: 'Jméno klienta' } }),
        quote: fields.text({ label: 'Citát', multiline: true }),
        occasion: fields.text({ label: 'Příležitost (např. Svatba 2024)' }),
        featured: fields.checkbox({ label: 'Zobrazit na homepage', defaultValue: false }),
      },
    }),
  },

  singletons: {
    siteSettings: singleton({
      label: 'Nastavení webu',
      path: 'content/site-settings',
      schema: {
        siteName: fields.text({ label: 'Název webu', defaultValue: 'Josef Pavlovic' }),
        tagline: fields.text({ label: 'Tagline', defaultValue: 'Svatební & Fine Art Fotograf' }),
        email: fields.text({ label: 'E-mail' }),
        phone: fields.text({ label: 'Telefon' }),
        instagram: fields.text({ label: 'Instagram (handle bez @)' }),
        facebook: fields.text({ label: 'Facebook URL' }),
        location: fields.text({ label: 'Lokalita', defaultValue: 'Mariánské Lázně, Česká republika' }),
        aboutText: fields.text({
          label: 'O fotografovi',
          multiline: true,
        }),
        heroImage: fields.image({
          label: 'Hero obrázek (homepage)',
          directory: 'public/media',
          publicPath: '/media/',
        }),
        aboutImage: fields.image({
          label: 'Foto pro sekci "O mně"',
          directory: 'public/media',
          publicPath: '/media/',
        }),
        ctaImage: fields.image({
          label: 'Pozadí CTA sekce',
          directory: 'public/media',
          publicPath: '/media/',
        }),
      },
    }),
  },
})
