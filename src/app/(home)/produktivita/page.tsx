import type { Metadata } from 'next'
import HubPage, { Card, Prose } from '@/components/uvod/HubPage'
import { produktivita } from '@/lib/hub-content'

export const metadata: Metadata = {
  title: 'Školení — AI a time management',
  description:
    'Školím zastupitele, úřady a týmy v práci s AI a veřejnými daty. A time management podle Getting Things Done, bez její sektářské verze.',
  alternates: { canonical: '/produktivita' },
}

export const revalidate = false

export default function ProduktivitaPage() {
  return (
    <HubPage title={produktivita.title} activeHref="/produktivita">
      <Prose paragraphs={produktivita.body} />

      <section className="mt-14">
        {produktivita.items.map((item) => (
          <Card key={item.title} {...item} />
        ))}
      </section>
    </HubPage>
  )
}
