// Rédaction autonome d'un guide, du mot-clé au fichier vérifié. Lancé par .github/workflows/guide-auto.yml (mardi et vendredi).
// Modèle : DeepSeek via OpenRouter (peu cher). Recherche en direct : extension « web » d'OpenRouter.
// Rien n'est inventé : les sources sont téléchargées par ce script, les faits sont des citations retrouvées mot pour mot
// dans ces pages, et scripts/check-guide.mjs bloque tout article dont un chiffre n'apparaît pas sur une source.
//
// Usage : OPENROUTER_API_KEY=… node scripts/guide-auto.mjs [--dry <dossier>] [--force] [--keyword "…"]
//   --dry     écrit le guide dans <dossier> sans toucher au calendrier (essai)
//   --force   ignore la limite de 2 guides par semaine
// Sortie : une ligne RESULT={"status":"published"|"blocked"|"skipped", …}
import { readFileSync, writeFileSync, readdirSync, mkdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = new URL('..', import.meta.url).pathname
const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : undefined }
const DRY = arg('--dry'), FORCE = process.argv.includes('--force'), ONLY = arg('--keyword')
const KEY = process.env.OPENROUTER_API_KEY
const MODEL = process.env.GUIDE_MODEL || 'deepseek/deepseek-v4.1-flash'
const FALLBACK = process.env.GUIDE_FALLBACK_MODEL || 'deepseek/deepseek-v4-flash'
const BUDGET_USD = Number(process.env.GUIDE_BUDGET_USD || 0.6)
if (!KEY) { console.error('OPENROUTER_API_KEY manquante'); process.exit(2) }

const cfg = JSON.parse(readFileSync(join(ROOT, '.claude/skills/guide/config.json'), 'utf8'))
const feedback = readFileSync(join(ROOT, '.claude/skills/guide/feedback.md'), 'utf8')
const calPath = join(ROOT, 'content/guides/calendrier.json')
const calendar = JSON.parse(readFileSync(calPath, 'utf8'))
const artDir = join(ROOT, 'content/guides/articles')
const today = new Date().toISOString().slice(0, 10)
let spent = 0
const log = (...a) => console.error('[guide]', ...a)
const done = (o) => { console.log('RESULT=' + JSON.stringify({ ...o, cost_usd: +spent.toFixed(4) })); process.exit(0) }

// ---------- OpenRouter ----------
async function ask(messages, { json = true, web = 0, model = MODEL, temperature = 0.4 } = {}) {
  if (spent > BUDGET_USD) throw new Error(`budget dépassé (${spent.toFixed(3)} $)`)
  for (const m of [model, FALLBACK]) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json', 'x-title': 'guides automatiques' },
        body: JSON.stringify({
          model: m, messages, temperature, usage: { include: true },
          ...(json ? { response_format: { type: 'json_object' } } : {}),
          ...(web ? { plugins: [{ id: 'web', max_results: web }] } : {}),
        }),
        signal: AbortSignal.timeout(240_000),
      })
      const d = await r.json()
      if (!r.ok || d.error) throw new Error(d.error?.message || `HTTP ${r.status}`)
      spent += Number(d.usage?.cost || 0)
      const msg = d.choices?.[0]?.message ?? {}
      const content = msg.content ?? ''
      const cites = (msg.annotations ?? []).filter((a) => a.type === 'url_citation').map((a) => a.url_citation?.url).filter(Boolean)
      return { data: json ? parseJson(content) : content, cites }
    } catch (e) { log(`modèle ${m} : ${e.message}`) }
  }
  throw new Error('aucun modèle n’a répondu')
}
function parseJson(s) {
  const t = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '')
  const a = t.indexOf('{'), b = t.lastIndexOf('}')
  return JSON.parse(t.slice(a, b + 1))
}

// ---------- Pages web ----------
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'
const decode = (s) => s.replace(/&nbsp;|&#160;|&#8239;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&rsquo;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à')
async function getPage(url) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'fr-FR,fr' }, redirect: 'follow', signal: AbortSignal.timeout(20_000) })
    if (!r.ok || !/html/.test(r.headers.get('content-type') || '')) return null
    const html = await r.text()
    const body = html.replace(/<(script|style|noscript|svg|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ')
    const h2 = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => decode(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()).filter(Boolean)
    const text = decode(body.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    return { url, text, words: text.split(' ').length, h2 }
  } catch { return null }
}
const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim()
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } }
const allowed = (u) => /^https:\/\//.test(u) && cfg.source_domains.some((d) => host(u) === d || host(u).endsWith('.' + d))
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---------- 1. Quel mot-clé ? ----------
const guides = readdirSync(artDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(artDir, f), 'utf8')))
const week = guides.filter((g) => (Date.now() - new Date(g.published).getTime()) / 864e5 < 7).length
if (!FORCE && !DRY && week >= cfg.cadence.per_week_max) done({ status: 'skipped', reason: `${week} guides publiés ces 7 derniers jours` })
const exists = (k) => guides.some((g) => g.slug === slugify(k) || g.keyword === k)
const entry = ONLY ? calendar.find((c) => c.keyword === ONLY) : calendar.find((c) => c.status === 'prévu' && !exists(c.keyword))
if (!entry) done({ status: 'skipped', reason: 'calendrier vide' })
const keyword = entry.keyword
const slug = slugify(keyword)
if (!DRY && exists(keyword)) done({ status: 'skipped', reason: `un guide existe déjà pour « ${keyword} »` })
log(`mot-clé : ${keyword} → ${entry.service}`)

// Pages internes disponibles pour les liens (lues dans le contenu des services).
const linkBank = []
for (const f of ['agent-ia', 'automatisation', 'creation-site', 'referencement-local']) {
  const src = readFileSync(join(ROOT, `content/services/${f}.ts`), 'utf8')
  const silo = src.match(/silo: '([a-z-]+)'/)?.[1]
  for (const m of src.matchAll(/^\s{4}slug: '([a-z0-9-]*)',\s*\n\s*nav: '([^']+)'/gm)) linkBank.push({ path: m[1] ? `/${silo}/${m[1]}` : `/${silo}`, title: m[2] })
}
for (const g of guides) linkBank.push({ path: `/guides/${g.slug}`, title: g.h1 })

async function main() {
  // ---------- 2. Recherche en direct : concurrents et sources officielles ----------
  const serp = await ask([
    { role: 'system', content: 'Tu fais une recherche Google France. Réponds en JSON.' },
    { role: 'user', content: `Recherche « ${keyword} » (Google France). Donne les pages qui se classent le mieux, hors forums et vidéos : {"results":[{"url":"…","title":"…"}]} (8 au plus), et les questions que les internautes posent sur ce sujet : {"questions":["…"]}.` },
  ], { web: 8 })
  const compUrls = [...new Set([...(serp.data.results ?? []).map((r) => r.url), ...serp.cites])].filter((u) => /^https:\/\//.test(u) && !/youtube|reddit|forum|facebook|linkedin/.test(u)).slice(0, 6)
  const comps = (await Promise.all(compUrls.map(getPage))).filter((p) => p && p.words > 300).slice(0, 3)
  const avg = comps.length ? Math.round(comps.reduce((s, p) => s + p.words, 0) / comps.length) : 1500
  const target = Math.max(cfg.limits.words_min + 100, Math.min(cfg.limits.words_max - 200, Math.round(avg * 1.1)))
  log(`concurrents lus : ${comps.length}, longueur moyenne ${avg} mots → cible ${target}`)

  const research = await ask([
    { role: 'system', content: 'Tu cherches des sources primaires et officielles en français. Réponds en JSON.' },
    { role: 'user', content: `Sujet : « ${keyword} ». Trouve les pages officielles qui donnent les règles, chiffres et démarches sur ce sujet en France (administrations, textes officiels, documentation officielle de l’outil concerné). Domaines acceptés : ${cfg.source_domains.join(', ')}. Format : {"sources":[{"url":"…","why":"…"}]} (8 au plus). Uniquement des adresses vues dans tes résultats de recherche.` },
  ], { web: 10 })
  const srcUrls = [...new Set([...(research.data.sources ?? []).map((s) => s.url), ...research.cites])].filter(allowed).slice(0, 10)
  const pages = (await Promise.all(srcUrls.map(getPage))).filter((p) => p && p.words > 250)
  log(`sources officielles lisibles : ${pages.length} / ${srcUrls.length}`)
  if (pages.length < 2) return block('moins de 2 sources officielles lisibles')

  // ---------- 3. Faits vérifiés : citations retrouvées mot pour mot ----------
  const facts = []
  for (const p of pages.slice(0, 6)) {
    const r = await ask([
      { role: 'system', content: 'Tu extrais des faits d’une page officielle. Chaque fait est accompagné d’une citation EXACTE, copiée mot pour mot depuis le texte fourni (sans rien changer). Réponds en JSON.' },
      { role: 'user', content: `Sujet de l’article : « ${keyword} ».\nTexte de ${p.url} :\n"""${p.text.slice(0, 24000)}"""\n\nDonne jusqu’à 10 faits utiles à un artisan ou à une petite entreprise : règles, délais, montants, démarches. Format : {"facts":[{"fact":"reformulation courte","quote":"citation exacte du texte"}]}` },
    ], { temperature: 0.1 })
    const hay = norm(p.text)
    for (const f of r.data.facts ?? []) if (f.quote && f.quote.length > 15 && hay.includes(norm(f.quote))) facts.push({ ...f, url: p.url })
  }
  log(`faits vérifiés : ${facts.length}`)
  if (facts.length < 4) return block('moins de 4 faits vérifiés dans les sources')

  // ---------- 4. Rédaction ----------
  const example = JSON.parse(readFileSync(join(artDir, guides.find((g) => g.slug === 'relance-facture-impayee') ? 'relance-facture-impayee.json' : readdirSync(artDir)[0]), 'utf8'))
  const system = `Tu es ${cfg.voice.person} Tu écris un guide pour ${cfg.voice.audience}
Règles impératives :
${cfg.voice.rules.map((r) => '- ' + r).join('\n')}
- Chiffres : UNIQUEMENT ceux des faits fournis, avec le lien de leur source. Aucun autre chiffre supérieur à ${cfg.limits.small_number_free}, aucune statistique, aucun pourcentage hors faits fournis. Exemples à compléter avec des blancs : « [montant] », « [date] ».
- Expressions interdites : ${cfg.banned_phrases.join(' ; ')}. Pas de tiret long (—).
- Pas de titre racoleur, pas de promesse de résultat.
Retours de l'auteur à respecter :
${feedback}`
  const brief = {
    keyword, cluster_hint: entry.cluster ?? [], service_page: entry.service, intent: entry.intent, target_words: target,
    questions_google: serp.data.questions ?? [], competitor_h2: comps.flatMap((c) => c.h2).slice(0, 30),
    facts: facts.map((f) => ({ fact: f.fact, quote: f.quote, source: f.url })),
    internal_pages: linkBank, today,
  }
  const rules = `Format : un objet JSON identique en structure à l’exemple. Contraintes vérifiées par un script :
- slug "${slug}" ; keyword "${keyword}" ; service "${entry.service}" ; published et updated "${today}" ; kicker « Guide · … ».
- title : ${cfg.limits.title_max} caractères maximum, contient le mot-clé ; description : ${cfg.limits.description_min} à ${cfg.limits.description_max} caractères.
- h1 : contient le mot-clé (mots de liaison permis entre ses mots) ; answer : ${cfg.limits.answer_words_min} à ${cfg.limits.answer_words_max} mots, contient le mot-clé.
- ${cfg.limits.h2_min} à ${cfg.limits.h2_max} sections ; texte total autour de ${target} mots (entre ${cfg.limits.words_min} et ${cfg.limits.words_max}). Sections détaillées : 2 à 4 paragraphes chacune.
- cluster : 4 à 6 mots-clés secondaires, chacun utilisé une fois naturellement ; aucun terme répété au point de dépasser ${cfg.limits.density_max_pct} % du texte.
- ${cfg.limits.internal_links_min} à ${cfg.limits.internal_links_max} liens internes distincts au format [ancre](/chemin), choisis dans internal_pages, dont obligatoirement ${entry.service}, ancres toutes différentes.
- ${cfg.limits.external_links_min} à ${cfg.limits.external_links_max} liens externes [ancre](https://…) vers des sources des faits ; sources : la liste {label,url} de toutes les sources utilisées.
- faq : ${cfg.limits.faq_min} à ${cfg.limits.faq_max} questions, dont celles de questions_google qui s’y prêtent.
Exemple (structure uniquement, ne pas copier le contenu) :
${JSON.stringify({ ...example, sections: example.sections.slice(0, 2), faq: example.faq.slice(0, 2) })}`
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: `${rules}\n\nBrief :\n${JSON.stringify(brief)}\n\nRédige le guide complet. Réponds uniquement avec le JSON.` },
  ]

  mkdirSync(DRY || artDir, { recursive: true })
  const file = join(DRY || artDir, `${slug}.json`)
  let report
  for (let pass = 0; pass <= 3; pass++) {
    const { data } = await ask(messages, { temperature: pass ? 0.2 : 0.5 })
    Object.assign(data, { slug, keyword, service: entry.service, published: today, updated: today })
    writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
    try { report = JSON.parse(execFileSync('node', [join(ROOT, 'scripts/check-guide.mjs'), file], { encoding: 'utf8' })); }
    catch (e) { report = JSON.parse(e.stdout || '{"ok":false,"errors":["vérificateur illisible"]}') }
    log(`passe ${pass} : ${report.ok ? 'OK' : report.errors.length + ' erreur(s)'} · ${report.words} mots · ${spent.toFixed(3)} $`)
    if (report.ok) break
    if (pass === 3) break
    messages.push({ role: 'assistant', content: JSON.stringify(data) })
    messages.push({ role: 'user', content: `Le vérificateur refuse l’article :\n- ${report.errors.join('\n- ')}\nCorrige uniquement ces points (sans inventer de chiffre ; retire un chiffre plutôt que de le garder sans source) et renvoie le JSON complet.` })
  }
  if (!report.ok) { if (!DRY) unlinkSync(file); return block('vérificateur : ' + report.errors.slice(0, 3).join(' ; ')) }

  if (!DRY) {
    Object.assign(entry, { status: 'publié', slug, published: today }); delete entry.reason
    writeFileSync(calPath, JSON.stringify(calendar, null, 2) + '\n')
  }
  done({ status: 'published', slug, file, words: report.words, sources: pages.length, facts: facts.length })
}

function block(reason) {
  log('bloqué : ' + reason)
  if (!DRY) { Object.assign(entry, { status: 'bloqué', reason: `${today} : ${reason}` }); writeFileSync(calPath, JSON.stringify(calendar, null, 2) + '\n') }
  done({ status: 'blocked', keyword, reason })
}

main().catch((e) => block('erreur : ' + e.message))
