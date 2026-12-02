// Vérificateur des guides : tout ce qui se compte est contrôlé ici, jamais par le modèle qui écrit.
// Usage : node scripts/check-guide.mjs content/guides/articles/<slug>.json [--offline]
// Sortie : liste des erreurs ; code 1 si l'article ne doit pas être publié.
import { readFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const file = process.argv[2]
const offline = process.argv.includes('--offline')
if (!file) { console.error('Usage : node scripts/check-guide.mjs <fichier.json>'); process.exit(2) }
const cfg = JSON.parse(readFileSync(join(ROOT, '.claude/skills/guide/config.json'), 'utf8'))
const L = cfg.limits
const g = JSON.parse(readFileSync(file, 'utf8'))
const errors = [], notes = []
const err = (m) => errors.push(m)

// --- Outils de texte (mêmes règles que scripts/keyword-check.mjs) ---
const norm = (s) => s.toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[’']/g, ' ').replace(/-/g, ' ').replace(/[,.;:!?()«»"/]/g, ' ').replace(/\s+/g, ' ').trim()
const STOP = '(?:(?:de|d|du|des|la|le|les|l|pour|sur|en|votre|vos|un|une|à|au|aux|et|avec|par|ses|son|sa)\\s+)*'
const stem = (w) => (w.endsWith('s') && w.length > 3 ? w.slice(0, -1) : w)
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pattern = (k) => new RegExp('\\b' + norm(k).split(' ').map((w) => esc(stem(w))).join('s?\\s+' + STOP) + 's?\\b', 'g')
const words = (s) => norm(s).split(' ').filter(Boolean)
const count = (k, t) => (norm(t).match(pattern(k)) || []).length

// --- Structure ---
for (const k of ['slug', 'title', 'description', 'keyword', 'cluster', 'service', 'kicker', 'h1', 'answer', 'sections', 'faq', 'sources', 'published', 'updated']) if (g[k] === undefined) err(`champ manquant : ${k}`)
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug ?? '')) err(`slug invalide : ${g.slug}`)
if (basename(file, '.json') !== g.slug) err('le nom du fichier doit être <slug>.json')
for (const d of ['published', 'updated']) if (!/^\d{4}-\d{2}-\d{2}$/.test(g[d] ?? '')) err(`date ${d} invalide`)

const paras = [g.answer, ...g.sections.flatMap((s) => [...s.p, ...(s.list ?? [])]), ...g.faq.flatMap((f) => [f.q, f.a])]
const bodyText = [g.h1, ...g.sections.map((s) => s.h2), ...paras].join(' \n ')
const total = words(bodyText).length

// --- Balises et longueurs ---
if (g.title.length > L.title_max) err(`title ${g.title.length} caractères (max ${L.title_max})`)
if (g.description.length < L.description_min || g.description.length > L.description_max) err(`description ${g.description.length} caractères (${L.description_min} à ${L.description_max})`)
const aw = words(g.answer).length
if (aw < L.answer_words_min || aw > L.answer_words_max) err(`réponse directe ${aw} mots (${L.answer_words_min} à ${L.answer_words_max})`)
if (total < L.words_min || total > L.words_max) err(`${total} mots (${L.words_min} à ${L.words_max})`)
if (g.sections.length < L.h2_min || g.sections.length > L.h2_max) err(`${g.sections.length} intertitres H2 (${L.h2_min} à ${L.h2_max})`)
if (g.faq.length < L.faq_min || g.faq.length > L.faq_max) err(`${g.faq.length} questions de FAQ (${L.faq_min} à ${L.faq_max})`)
if (new Set(g.sections.map((s) => s.h2)).size !== g.sections.length) err('deux intertitres identiques')

// --- Mot-clé principal ---
if (!count(g.keyword, g.title)) err('mot-clé principal absent du title')
if (!count(g.keyword, g.h1)) err('mot-clé principal absent du H1')
const first100 = words([g.h1, g.answer, ...(g.sections[0]?.p ?? [])].join(' ')).slice(0, 100).join(' ')
if (!count(g.keyword, first100)) err('mot-clé principal absent des 100 premiers mots')
for (const k of [g.keyword, ...g.cluster]) {
  const n = count(k, bodyText), d = (100 * n * words(k).length) / total
  if (d >= L.density_max_pct) err(`densité de « ${k} » : ${d.toFixed(2)} % (max ${L.density_max_pct} %)`)
  if (k !== g.keyword && !n) notes.push(`secondaire absent : ${k}`)
}

// --- Cannibalisation : mot-clé jamais déjà visé par une page ou un autre guide ---
const csv = readFileSync(join(ROOT, 'docs/mots-cles.csv'), 'utf8').replace(/^﻿/, '').split('\n').slice(1).map((l) => l.split(';'))
const taken = csv.filter((r) => r[2] === 'principal').map((r) => [norm(r[1]), r[0]])
const kn = norm(g.keyword)
for (const [k, page] of taken) if (k === kn) err(`mot-clé déjà principal de ${page}`)
const others = readdirSync(join(ROOT, 'content/guides/articles')).filter((f) => f.endsWith('.json') && f !== basename(file)).map((f) => JSON.parse(readFileSync(join(ROOT, 'content/guides/articles', f), 'utf8')))
for (const o of others) { if (norm(o.keyword) === kn) err(`mot-clé déjà utilisé par le guide ${o.slug}`); if (o.slug === g.slug) err('slug déjà pris') }

// --- Liens ---
const links = paras.flatMap((t) => [...t.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ label: m[1], href: m[2] })))
const internal = links.filter((l) => l.href.startsWith('/')), external = links.filter((l) => /^https:\/\//.test(l.href))
for (const l of links) if (!l.href.startsWith('/') && !/^https:\/\//.test(l.href)) err(`lien non autorisé : ${l.href}`)
const svc = readFileSync(join(ROOT, 'content/services/index.ts'), 'utf8')
const pages = new Set(['/', '/realisations', '/a-propos', '/contact', '/guides'])
for (const f of ['agent-ia', 'automatisation', 'creation-site', 'referencement-local']) {
  const src = readFileSync(join(ROOT, `content/services/${f}.ts`), 'utf8')
  const silo = src.match(/silo: '([a-z-]+)'/)?.[1]
  for (const m of src.matchAll(/^\s{4}slug: '([a-z0-9-]*)'/gm)) pages.add(m[1] ? `/${silo}/${m[1]}` : `/${silo}`)
}
for (const o of others) pages.add(`/guides/${o.slug}`)
void svc
const uniqInternal = new Set(internal.map((l) => l.href.split('#')[0]))
if (uniqInternal.size < L.internal_links_min || uniqInternal.size > L.internal_links_max) err(`${uniqInternal.size} liens internes distincts (${L.internal_links_min} à ${L.internal_links_max})`)
for (const h of uniqInternal) if (!pages.has(h)) err(`lien interne vers une page inexistante : ${h}`)
if (!pages.has(g.service)) err(`page de service inconnue : ${g.service}`)
if (!uniqInternal.has(g.service)) err('le texte doit contenir un lien vers la page de service')
if (external.length < L.external_links_min || external.length > L.external_links_max) err(`${external.length} liens externes (${L.external_links_min} à ${L.external_links_max})`)
const anchors = internal.map((l) => norm(l.label)); if (new Set(anchors).size !== anchors.length) err('deux liens internes avec la même ancre')

// --- Style ---
const low = bodyText.toLowerCase().replace(/’/g, "'")
for (const p of cfg.banned_phrases) if (low.includes(p.toLowerCase().replace(/’/g, "'"))) err(`expression bannie : « ${p} »`)
for (const c of cfg.banned_chars) if (bodyText.includes(c) || g.title.includes(c) || g.description.includes(c)) err(`caractère banni : ${c}`)
if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(bodyText)) err('émoji interdit')

// --- Sources et chiffres : chaque chiffre doit se trouver sur une source citée ---
if (!g.sources.length) err('aucune source')
for (const s of g.sources) if (!/^https:\/\//.test(s.url)) err(`source non https : ${s.url}`)
for (const l of external) if (!g.sources.some((s) => s.url === l.href)) err(`lien externe absent de la liste des sources : ${l.href}`)
// « 1 500 » et « 1.500 » deviennent 1500 ; « 2,5 » devient 2.5.
const numText = (s) => s.replace(/(\d)[\s\u00a0\u202f.](?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2')
const numbers = new Map()
for (const t of paras) {
  const plain = t.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  for (const m of plain.matchAll(/(\d{1,3}(?:[\s\u00a0\u202f.]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)\s*(%|€|euros?)?/g)) {
    const raw = m[1], unit = m[2], n = numText(raw)
    const free = !unit && Number(n) <= L.small_number_free
    if (!free) numbers.set(n, raw + (unit ? ` ${unit}` : ''))
  }
}
if (!offline) {
  const texts = []
  for (const s of g.sources) {
    try {
      const r = await fetch(s.url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36', 'accept-language': 'fr-FR,fr' }, signal: AbortSignal.timeout(20000), redirect: 'follow' })
      if (!r.ok) { err(`source inaccessible (HTTP ${r.status}) : ${s.url}`); continue }
      const html = await r.text()
      texts.push(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;|&#8239;/g, ' '))
    } catch (e) { err(`source inaccessible (${e.name}) : ${s.url}`) }
  }
  const pool = numText(texts.join(' ').replace(/\s+/g, ' '))
  for (const [n, shown] of numbers) {
    const found = new RegExp(`(?<![\\d.])${esc(n)}(?!\\d|\\.\\d)`).test(pool)
    if (!found) err(`chiffre sans source : « ${shown} » introuvable sur les pages citées`)
  }
} else notes.push(`mode hors ligne : ${numbers.size} chiffre(s) non vérifié(s) contre les sources`)

console.log(JSON.stringify({ slug: g.slug, words: total, internal: [...uniqInternal], external: external.length, numbers: [...numbers.values()], ok: errors.length === 0, errors, notes }, null, 2))
process.exit(errors.length ? 1 : 0)
