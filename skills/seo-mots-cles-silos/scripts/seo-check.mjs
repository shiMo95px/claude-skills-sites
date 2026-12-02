#!/usr/bin/env node
// Contrôle SEO d'un site servi (next start, ou en ligne) à partir de son sitemap.xml.
// Usage : node seo-check.mjs <base> [--silos /services,/blog] [--title 30-60] [--desc 120-160] [--min-in 3] [--ignore mentions,confidentialite]
// Vérifie : title (longueur, doublon), description (longueur, doublon), un seul H1, canonical, lang, noindex accidentel,
// données structurées, image de partage, nombre de mots (accueil 500, pilier de silo 800, sous-page 600),
// liens internes vers des pages absentes du sitemap, pages recevant moins de N liens internes (orphelines).
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const BASE = (args.find((a) => /^https?:\/\//.test(a)) ?? process.env.BASE ?? 'http://localhost:3000').replace(/\/$/, '')
const [tMin, tMax] = opt('--title', '30-60').split('-').map(Number)
const [dMin, dMax] = opt('--desc', '120-160').split('-').map(Number)
const silos = opt('--silos', '').split(',').filter(Boolean)
const minIn = Number(opt('--min-in', 3))
const ignore = new RegExp(opt('--ignore', 'mentions|confidentialite|cgv|cgu|legal|privacy') || '^$')

const xml = await (await fetch(`${BASE}/sitemap.xml`)).text()
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1].trim()).pathname.replace(/\/$/, '') || '/')
if (!urls.length) { console.error('sitemap.xml vide ou introuvable'); process.exit(2) }
const incoming = Object.fromEntries(urls.map((u) => [u, 0]))
const seenT = {}, seenD = {}, problems = []
const dec = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')

for (const u of urls) {
  const r = await fetch(BASE + u, { redirect: 'manual' })
  if (r.status !== 200) { problems.push(`${u} : HTTP ${r.status} (une URL du sitemap doit répondre 200)`); continue }
  const html = await r.text()
  const title = dec(html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1]?.trim() ?? '')
  const desc = dec(html.match(/<meta[^>]+name="description"[^>]+content="(.*?)"/)?.[1] ?? '')
  const canon = html.match(/<link[^>]+rel="canonical"[^>]+href="(.*?)"/)?.[1] ?? ''
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length
  const main = strip(html.split(/<main[\s>]/)[1]?.split('</main>')[0] ?? html)
  const words = main.replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length
  if (title.length < tMin || title.length > tMax) problems.push(`${u} : title de ${title.length} caractères (${tMin} à ${tMax}) « ${title} »`)
  if (desc.length < dMin || desc.length > dMax) problems.push(`${u} : description de ${desc.length} caractères (${dMin} à ${dMax})`)
  if (desc && title && desc.toLowerCase().startsWith(title.toLowerCase().slice(0, 30))) problems.push(`${u} : la description répète le title`)
  if (h1 !== 1) problems.push(`${u} : ${h1} H1 (il en faut un seul)`)
  if (!canon) problems.push(`${u} : pas de canonical`)
  if (!/<html[^>]+lang="/.test(html)) problems.push(`${u} : pas d'attribut lang`)
  if (/<meta[^>]+name="robots"[^>]+noindex/.test(html)) problems.push(`${u} : noindex alors que la page est dans le sitemap`)
  if (!/application\/ld\+json/.test(html)) problems.push(`${u} : aucune donnée structurée (JSON-LD)`)
  if (!/property="og:image"/.test(html)) problems.push(`${u} : pas d'image de partage (og:image)`)
  if (seenT[title]) problems.push(`${u} : title en double avec ${seenT[title]}`); seenT[title] = u
  if (desc && seenD[desc]) problems.push(`${u} : description en double avec ${seenD[desc]}`); seenD[desc] = u
  const silo = silos.find((s) => u === s || u.startsWith(s + '/'))
  const min = u === '/' ? 500 : silo ? (u === silo ? 800 : 600) : 0
  if (words < min) problems.push(`${u} : ${words} mots (repère ${min} : couverture du sujet, pas un objectif)`)
  for (const m of main.matchAll(/<a\b[^>]*?href="(\/[^"#?]*)/g)) {
    const t = m[1].replace(/\/$/, '') || '/'
    if (t === u || /^\/(_next|media|images|api|brand|fonts)/.test(t) || /\.\w{2,4}$/.test(t)) continue
    if (t in incoming) incoming[t]++
    else problems.push(`${u} : lien vers ${t}, absent du sitemap`)
  }
  console.log(`${String(words).padStart(5)} mots  title ${String(title.length).padStart(2)}c  desc ${String(desc.length).padStart(3)}c  ${u}`)
}
for (const [u, n] of Object.entries(incoming)) if (u !== '/' && n < minIn && !ignore.test(u)) problems.push(`${u} : ${n} lien(s) interne(s) entrant(s) dans le contenu (au moins ${minIn})`)
const list = [...new Set(problems)]
console.log(list.length ? `\n${list.length} problème(s) :\n- ` + list.join('\n- ') : '\nAucun problème.')
process.exit(list.length ? 1 : 0)
