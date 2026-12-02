#!/usr/bin/env node
// Compte les mots-clés d'un fichier CSV sur les pages servies : title, H1, 100 premiers mots, H2, occurrences, densité.
// Tolère les mots de liaison (de, pour, la…), la ponctuation et les pluriels en « s ».
// Usage : node keyword-check.mjs <base> [--csv docs/mots-cles.csv] [--min 50] [--json]
// CSV (séparateur « ; ») : colonnes Page ; Mot-clé ; Rôle (principal | secondaire | piste) ; Volume Google Ads/mois
// Sortie 1 si un principal manque au title, au H1 ou aux 100 premiers mots, ou si une densité atteint 2 %.
import { readFileSync } from 'node:fs'

const base = process.argv.find((a) => a.startsWith('http')) || 'http://localhost:3100'
const min = Number(process.argv[process.argv.indexOf('--min') + 1]) || 0
const asJson = process.argv.includes('--json')

const norm = (s) => s.toLowerCase().replace(/[’']/g, ' ').replace(/-/g, ' ').replace(/[,.;:!?()«»"/]/g, ' ').replace(/\s+/g, ' ').trim()
const STOP = '(?:(?:de|d|du|des|la|le|les|l|pour|sur|en|votre|vos|un|une|à|au|aux|et|avec|par|ses|son|sa)\\s+)*'
const stem = (w) => (w.endsWith('s') && w.length > 3 ? w.slice(0, -1) : w)
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pattern = (k) => new RegExp('\\b' + norm(k).split(' ').map((w) => esc(stem(w))).join('s?\\s+' + STOP) + 's?\\b', 'g')
const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&nbsp;|&#160;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const text = (h) => norm(decode(h.replace(/<[^>]+>/g, ' ')))

const csvPath = process.argv[process.argv.indexOf('--csv') + 1]
const lines = readFileSync(process.argv.includes('--csv') ? csvPath : 'docs/mots-cles.csv', 'utf8').replace(/^﻿/, '').trim().split('\n')
const head = lines[0].split(';')
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split(';').map((v, i) => [head[i], v])))
  .filter((r) => r['Rôle'] !== 'piste' && r.Page && Number(r['Volume Google Ads/mois'] || 0) >= min)

const cache = new Map()
async function page(path) {
  if (!cache.has(path)) {
    let h = await (await fetch(base + path)).text()
    h = h.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, '')
    const main = h.match(/<main[\s\S]*?<\/main>/)?.[0] ?? h
    const all = (tag) => [...main.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join(' ')
    const body = text(main)
    const title = text(h.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? '')
    cache.set(path, { title, h1: text(all('h1')), h2: text(all('h2')), body, first: body.split(' ').slice(0, 100).join(' '), words: body.split(' ').length })
  }
  return cache.get(path)
}

const out = []
for (const r of rows) {
  const p = await page(r.Page)
  const re = pattern(r['Mot-clé'])
  const occ = (p.body.match(re) || []).length
  const kw = norm(r['Mot-clé']).split(' ').length
  out.push({ page: r.Page, keyword: r['Mot-clé'], role: r['Rôle'], volume: Number(r['Volume Google Ads/mois'] || 0), occ,
    title: pattern(r['Mot-clé']).test(p.title), first100: pattern(r['Mot-clé']).test(p.first),
    h1: pattern(r['Mot-clé']).test(p.h1), h2: pattern(r['Mot-clé']).test(p.h2), density: +(100 * occ * kw / p.words).toFixed(2), words: p.words })
}

if (asJson) { console.log(JSON.stringify(out, null, 1)); process.exit(0) }
const P = out.filter((o) => o.role === 'principal'), S = out.filter((o) => o.role !== 'principal')
console.log(`Principaux : ${P.length} · dans le H1 ${P.filter((o) => o.h1).length} · absents ${P.filter((o) => !o.occ).length}`)
console.log(`Secondaires : ${S.length} · présents ${S.filter((o) => o.occ).length} · en H2 ${S.filter((o) => o.h2).length}`)
const maxD = out.reduce((m, o) => (o.density > m.density ? o : m), out[0])
console.log(`Densité max : ${maxD.density} % (${maxD.keyword}, ${maxD.page})`)
const weak = P.filter((o) => !o.title || !o.h1 || !o.first100)
if (weak.length) { console.log('Principaux mal placés (title, H1, 100 premiers mots) :'); weak.forEach((o) => console.log(`  ${o.page} | ${o.keyword} | title ${o.title ? 'oui' : 'NON'} · H1 ${o.h1 ? 'oui' : 'NON'} · début ${o.first100 ? 'oui' : 'NON'}`)) }
const over = out.filter((o) => o.density >= 2)
if (over.length) { console.log('ALERTE densité ≥ 2 % :'); over.forEach((o) => console.log(`  ${o.page} | ${o.keyword} | ${o.density} %`)) }
const miss = S.filter((o) => !o.occ).sort((a, b) => b.volume - a.volume)
if (miss.length) { console.log('Secondaires absents :'); miss.forEach((o) => console.log(`  ${o.volume}\t${o.page} | ${o.keyword}`)) }
process.exit(over.length || weak.length ? 1 : 0)
