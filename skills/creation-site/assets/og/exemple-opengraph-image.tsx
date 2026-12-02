import { PAGES, SILOS, findPage, pathOf } from '@/content/services'
import { OG_SIZE, ogCard, type OgTopic } from '@/lib/og/card'

// Image de partage d'une sous-page : son H1, son silo, le pictogramme du sujet (lib/og/card.tsx).
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Nom de la marque, nom de l’auteur'
export const generateStaticParams = () => PAGES.filter((p) => p.slug).map((p) => ({ silo: p.silo, page: p.slug }))

export default async function Image({ params }: { params: Promise<{ silo: string; page: string }> }) {
  const { silo, page } = await params
  const p = findPage(silo, page)!
  return ogCard({ topic: p.silo as OgTopic, kicker: SILOS.find((s) => s.slug === p.silo)?.name ?? p.kicker, title: p.h1, path: pathOf(p) })
}
