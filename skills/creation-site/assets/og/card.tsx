/**
 * Image de partage (Open Graph, 1200 × 630) propre à chaque page, générée au build par les fichiers opengraph-image.tsx.
 * Exemple d'univers de marque : encre, miel, alvéoles (à remplacer par celui du client : couleurs, motif, pictogrammes, BRAND et FOOTER). Le pictogramme dépend du sujet (silo ou guide) ; le titre est le H1 de la page.
 * Polices : Bricolage Grotesque et Inter Tight (Fontsource, licence OFL), en .woff statiques (Satori ne lit pas le woff2).
 */
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const OG_SIZE = { width: 1200, height: 630 }
export type OgTopic = 'agent-ia' | 'automatisation' | 'creation-site-internet' | 'referencement-local' | 'guide'

const INK = '#0b0b0c'
const HONEY = '#ffc233'
const PAPER = '#f7f5f0'
const BRAND = 'Ma Marque' // nom affiché en haut à gauche
const FOOTER = 'Prénom Nom · exemple.fr' // pied de l'image, court pour tenir sur une ligne

const fonts = async () => {
  const dir = join(process.cwd(), 'lib/og/fonts')
  const [display, text] = await Promise.all([
    readFile(join(dir, 'bricolage-grotesque-latin-700-normal.woff')),
    readFile(join(dir, 'inter-tight-latin-500-normal.woff')),
  ])
  return [
    { name: 'Bricolage', data: display, weight: 700 as const, style: 'normal' as const },
    { name: 'Inter', data: text, weight: 500 as const, style: 'normal' as const },
  ]
}

/** Hexagone à pointe en haut, centré en (cx, cy), de rayon r. */
const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

/** Pictogramme du sujet, dessiné dans une zone de 220 × 220 centrée en (0, 0). */
function glyph(topic: OgTopic) {
  const s = { stroke: INK, strokeWidth: 9, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (topic) {
    case 'agent-ia':
      return (
        <g>
          <path d="M-80,-60 h110 a22,22 0 0 1 22,22 v46 a22,22 0 0 1 -22,22 h-62 l-30,26 v-26 h-18 a22,22 0 0 1 -22,-22 v-46 a22,22 0 0 1 22,-22 z" {...s} />
          <path d="M8,22 h52 a20,20 0 0 1 20,20 v34 a20,20 0 0 1 -20,20 h-6 v22 l-26,-22 h-20 a20,20 0 0 1 -20,-20 v-34 a20,20 0 0 1 20,-20 z" {...s} fill={INK} />
          <circle cx={-56} cy={-15} r={7} fill={INK} /><circle cx={-26} cy={-15} r={7} fill={INK} /><circle cx={4} cy={-15} r={7} fill={INK} />
        </g>
      )
    case 'automatisation':
      return (
        <g>
          <polygon points={hex(-70, -50, 34)} {...s} />
          <polygon points={hex(70, -50, 34)} {...s} fill={INK} />
          <polygon points={hex(0, 70, 34)} {...s} />
          <path d="M-32,-50 h60 M50,-18 l-32,52 M-38,48 l-18,-64" {...s} />
          <path d="M18,-62 l12,12 l-12,12" {...s} />
        </g>
      )
    case 'creation-site-internet':
      return (
        <g>
          <rect x={-100} y={-80} width={160} height={118} rx={14} {...s} />
          <path d="M-100,-52 h160" {...s} />
          <circle cx={-82} cy={-66} r={5} fill={INK} /><circle cx={-66} cy={-66} r={5} fill={INK} />
          <path d="M-80,-24 h80 M-80,0 h52" {...s} strokeWidth={8} />
          <rect x={36} y={-6} width={70} height={116} rx={14} fill={HONEY} stroke={INK} strokeWidth={9} />
          <path d="M60,92 h22" {...s} />
        </g>
      )
    case 'referencement-local':
      return (
        <g>
          <path d="M-100,70 l60,-24 l60,24 l60,-24 v-0" {...s} strokeWidth={7} />
          <path d="M-100,96 l60,-24 l60,24 l60,-24" {...s} strokeWidth={7} />
          <path d="M0,40 c-40,-46 -58,-74 -58,-102 a58,58 0 0 1 116,0 c0,28 -18,56 -58,102 z" {...s} fill={INK} />
          <circle cx={0} cy={-62} r={20} fill={HONEY} />
        </g>
      )
    default:
      return (
        <g>
          <path d="M-70,-96 h96 l44,44 v148 h-140 z" {...s} />
          <path d="M26,-96 v44 h44" {...s} />
          <path d="M-44,-20 h88 M-44,10 h88 M-44,40 h60" {...s} strokeWidth={8} />
          <polygon points={hex(52, 72, 28)} fill={INK} />
        </g>
      )
  }
}

function Comb({ topic }: { topic: OgTopic }) {
  const r = 70
  const w = Math.sqrt(3) * r
  const cells: [number, number][] = []
  for (let row = -2; row <= 3; row++) for (let col = -2; col <= 2; col++) cells.push([col * w + (row % 2 ? w / 2 : 0), row * r * 1.5])
  return (
    <svg width="560" height="630" viewBox="-280 -315 560 630">
      {cells.map(([x, y], i) => <polygon key={i} points={hex(x, y, r - 4)} fill="none" stroke={HONEY} strokeOpacity={0.22} strokeWidth={2} />)}
      <polygon points={hex(0, 0, 150)} fill={HONEY} />
      <polygon points={hex(0, 0, 150)} fill="none" stroke={PAPER} strokeOpacity={0.35} strokeWidth={3} transform="translate(14 14)" />
      {glyph(topic)}
    </svg>
  )
}

export async function ogCard({ topic, kicker, title, path }: { topic: OgTopic; kicker: string; title: string; path: string }) {
  const size = title.length > 70 ? 50 : title.length > 48 ? 58 : 66
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: INK, color: PAPER, fontFamily: 'Inter' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 700, padding: '64px 0 56px 72px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'Bricolage', fontSize: 30 }}>
            <svg width="34" height="38" viewBox="-17 -19 34 38"><polygon points={hex(0, 0, 18)} fill={HONEY} /></svg>
            {BRAND}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', alignSelf: 'flex-start', background: HONEY, color: INK, fontSize: 24, padding: '8px 18px', borderRadius: 999 }}>{kicker}</div>
            <div style={{ display: 'flex', fontFamily: 'Bricolage', fontSize: size, lineHeight: 1.04, letterSpacing: -1.5 }}>{title}</div>
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#b9b4a8' }}>{path.startsWith('/guides') ? `${FOOTER}/guides` : FOOTER}</div>
        </div>
        <div style={{ display: 'flex', width: 500, overflow: 'hidden' }}>
          <Comb topic={topic} />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  )
}
