#!/usr/bin/env node
// Repère les tournures d'IA et les tics d'écriture dans un texte français.
// Usage : node slop-check.mjs <fichier.md|.html|.json|.tsx…> [autres fichiers] | <https://site/page>
//         echo "texte" | node slop-check.mjs -
// Bloquant (sortie 1) : phrases bannies, tiret cadratin, émoji décoratif, point d'exclamation.
// À relire (avertissement) : phrases longues, questions rhétoriques, contrastes « pas X, mais Y », listes de négations,
// séries de trois, tutoiement et vouvoiement mélangés.
import { readFileSync } from 'node:fs'

const BANNED = [
  // ouvertures et transitions creuses
  'imaginez', 'concrètement', 'en conclusion', 'en résumé', 'en somme', 'il est important de noter', 'il convient de', 'force est de constater',
  'dans un monde', "à l'ère du", 'à l’ère du', 'de nos jours', 'plongeons', 'sans plus attendre', 'le saviez-vous', 'dans cet article', 'nous allons voir',
  'découvrez comment', 'découvrez nos', 'que vous soyez', "n'hésitez pas", 'n’hésitez pas', 'par ailleurs, il', 'va plus loin', 'allons plus loin',
  "c'est la vraie question", 'c’est la vraie question', 'dans la pratique', 'un peu comme', 'autre avantage', "et c'est tout", 'et c’est tout',
  'vous l’aurez compris', "vous l'aurez compris", 'en effet,', 'ainsi,', 'qui plus est', 'au final',
  // vocabulaire marketing creux
  'véritable levier', 'véritable atout', 'game changer', 'game-changer', 'booster', 'boostez', 'propulsez', 'révolutionner', 'révolutionnaire',
  'incontournable', 'optimisez votre', 'sublimez', 'clé en main', 'sur mesure et', 'à portée de main', 'en un clin d’œil', "en un clin d'œil",
  'solution innovante', 'expérience unique', 'expérience inoubliable', 'au cœur de', 'le même adn', 'boostez votre', 'faites passer',
  'prêt à', 'prête à', 'et si c’était', "et si c'était", 'rejoignez le mouvement', 'contactez-nous dès', 'ne cherchez plus',
  'éprouvée', 'éprouvé', 'synergie', 'holistique', 'écosystème', 'levier de croissance', 'passer au niveau supérieur',
]
const BANNED_RE = BANNED.map((b) => [b, new RegExp(`(^|[^\\p{L}])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'giu')])

const readAll = async (src) => {
  if (src === '-') return readFileSync(0, 'utf8')
  if (/^https?:\/\//.test(src)) return (await fetch(src)).text()
  return readFileSync(src, 'utf8')
}
const toText = (raw, name) => {
  let t = raw
  if (/\.(html?)$/i.test(name) || /^https?:/.test(name) || /<\/(p|div|h\d|li)>/i.test(raw)) {
    t = t.replace(/<(script|style|svg|nav|button|form|select)[\s\S]*?<\/\1>/gi, ' ')
    const main = t.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? t
    // Seulement la prose : paragraphes, titres, listes, citations, légendes. Un bloc par ligne.
    t = [...main.matchAll(/<(p|h[1-6]|li|blockquote|figcaption|dd|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
      .map((m) => m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n')
  } else if (/\.(tsx?|jsx?|json)$/i.test(name)) {
    // garde seulement les chaînes de caractères visibles (assez longues pour être du texte)
    t = [...raw.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.){12,})\1/g)].map((m) => m[2]).filter((s) => /\s/.test(s) && !/^[\w./:@-]+$/.test(s) && !/className|https?:|\.(png|jpg|webp|svg)/.test(s)).join('\n')
  }
  return t.replace(/&nbsp;|&#160;/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"')
}

const sources = process.argv.slice(2)
if (!sources.length) { console.error('Usage : node slop-check.mjs <fichier|url|->'); process.exit(2) }
let blocking = 0, warnings = 0
for (const src of sources) {
  const text = toText(await readAll(src), src)
  const hits = [], warn = []
  for (const [b, re] of BANNED_RE) { const n = (text.match(re) || []).length; if (n) hits.push(`« ${b} » ×${n}`) }
  const em = (text.match(/—/g) || []).length; if (em) hits.push(`tiret cadratin « — » ×${em} (remplacer par « : », une virgule ou deux phrases)`)
  const excl = (text.match(/[\p{L}\d)] ?!/gu) || []).length; if (excl) hits.push(`point d’exclamation ×${excl}`)
  const emoji = (text.match(/\p{Extended_Pictographic}/gu) || []).length; if (emoji) hits.push(`émoji ×${emoji} (icônes : de vrais logos ou une famille d’icônes)`)
  const sentences = text.split(/\n+/).flatMap((b) => b.replace(/\s+/g, ' ').split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ý«])/u)).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s))
  const long = sentences.filter((s) => s.split(/\s+/).length > 28)
  if (long.length) warn.push(`${long.length} phrase(s) de plus de 28 mots, ex. « ${long[0].slice(0, 90)}… »`)
  const avg = sentences.length ? sentences.reduce((a, s) => a + s.split(/\s+/).length, 0) / sentences.length : 0
  if (avg > 20) warn.push(`longueur moyenne des phrases : ${avg.toFixed(1)} mots (viser 12 à 18)`)
  const rhet = sentences.filter((s) => /\?$/.test(s) && /^(et si|pourquoi ne pas|vous (cherchez|voulez|souhaitez|rêvez)|qui n'a jamais|qui n’a jamais|envie de|marre de|besoin d)/i.test(s))
  if (rhet.length) warn.push(`question(s) rhétorique(s) : « ${rhet[0].slice(0, 80)} »`)
  const contrast = (text.match(/(ce n['’]est pas|il ne s['’]agit pas)[^.]{2,60}(c['’]est|mais)/gi) || []).length + (text.match(/pas seulement[^.]{2,60}mais/gi) || []).length
  if (contrast) warn.push(`contraste « ce n’est pas X, c’est Y » ×${contrast}`)
  const neg = (text.match(/(?:(?:^|[.\n])\s*(?:Pas de|Sans|Aucun|Aucune|Ni) [^.\n]{2,40}\.){3,}/g) || []).length
  if (neg) warn.push(`liste de négations (« Pas de X. Pas de Y. Pas de Z. ») ×${neg}`)
  const triples = (text.match(/\b\p{L}+, \p{L}+ et \p{L}+\b/gu) || []).length
  if (triples > Math.max(3, sentences.length / 8)) warn.push(`${triples} séries de trois mots (« rapide, simple et efficace ») : varier`)
  const tu = (text.match(/\b(tu|ton|ta|tes|toi)\b/gi) || []).length, vous = (text.match(/\b(vous|votre|vos)\b/gi) || []).length
  if (tu > 5 && vous > 5) warn.push(`tutoiement (${tu}) et vouvoiement (${vous}) mélangés`)
  blocking += hits.length; warnings += warn.length
  console.log(`\n== ${src} (${sentences.length} phrases)`)
  for (const h of hits) console.log(`  BLOQUANT  ${h}`)
  for (const w of warn) console.log(`  À RELIRE  ${w}`)
  if (!hits.length && !warn.length) console.log('  Rien à signaler.')
}
process.exit(blocking ? 1 : 0)
