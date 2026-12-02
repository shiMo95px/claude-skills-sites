#!/usr/bin/env node
// Contrôle de mise en page, page par page et largeur par largeur.
// Usage : node layout-check.mjs <base> [chemin…] [--widths 320,390,1440] [--strict] [--json]
//   ex. node layout-check.mjs http://localhost:3000 / /contact /services
// Signale : débordement horizontal, texte plus large que sa boîte, éléments fixes qui se chevauchent,
// cibles tactiles < 24 px (mobile ; < 44 px avec --strict), titre terminé par un mot seul, image sans alt.
// Sortie 1 s'il y a un problème. Nécessite playwright-core et un Chrome ou Chromium installé (npx playwright install chromium).
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
let chromium
for (const base of [process.cwd() + '/', import.meta.url]) {
  try { ({ chromium } = createRequire(base)('playwright-core')); break } catch {}
}
if (!chromium) { try { ({ chromium } = require('playwright')) } catch {} }
if (!chromium) { console.error('playwright-core introuvable : npm i -D playwright-core && npx playwright install chromium'); process.exit(2) }

const args = process.argv.slice(2)
const base = args.find((a) => /^https?:\/\//.test(a))
if (!base) { console.error('Indique l’adresse du site, ex. http://localhost:3000'); process.exit(2) }
const wi = args.indexOf('--widths')
const widths = wi >= 0 ? args[wi + 1].split(',').map(Number) : [320, 360, 390, 430, 768, 1024, 1440]
const paths = args.filter((a, i) => a.startsWith('/') && args[i - 1] !== '--widths')
if (!paths.length) paths.push('/')
const asJson = args.includes('--json')
const strict = args.includes('--strict')

const CHECK = ({ mobile, strict }) => {
  const out = []
  const hiddenVisually = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.clip !== 'auto' || (c.clipPath !== 'none' && c.clipPath.includes('inset(50%')) || (c.position === 'absolute' && p.getBoundingClientRect().width <= 1)) return true } const r = el.getBoundingClientRect(); return r.bottom <= 0 || r.right <= 0 }
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05 && !hiddenVisually(el) }
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} « ${(el.innerText || el.getAttribute('aria-label') || el.getAttribute('alt') || '').trim().replace(/\s+/g, ' ').slice(0, 40)} »`
  const skip = (el) => el.closest('[aria-hidden="true"], [data-qa-skip], script, style, svg, dialog:not([open]), .sr-only')
  const scroller = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true } return false }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(['debordement-page', `${document.documentElement.scrollWidth - innerWidth}px de trop`])
  for (const el of document.querySelectorAll('body *')) {
    if (skip(el) || !vis(el) || scroller(el)) continue
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue
    const cs = getComputedStyle(el)
    if (cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none')) continue
    if (cs.display === 'inline' || cs.display === 'contents') continue
    // Cadre visible le plus proche (fond, bordure, découpe) : c'est lui que le texte ne doit pas dépasser.
    let frame = el
    for (let q = el; q && q !== document.body; q = q.parentElement) {
      const c = getComputedStyle(q)
      if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderLeftWidth) > 0 || c.overflowX !== 'visible' || c.backgroundImage !== 'none') { frame = q; break }
    }
    const box = frame.getBoundingClientRect()
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.data.trim()) continue
      const rg = document.createRange(); rg.selectNodeContents(n)
      const t = rg.getBoundingClientRect()
      if (t.right > box.right + 3 || t.left < box.left - 3) { out.push(['texte-deborde', name(el)]); break }
    }
  }
  // Éléments d'interface qui flottent : tout ce qui est fixe, et les barres collantes de presque toute la largeur.
  // (Une colonne latérale collante fait partie du contenu : une bulle flottante peut la survoler.)
  const fixed = [...document.querySelectorAll('body *')].filter((el) => { const p = getComputedStyle(el).position; return (p === 'fixed' || (p === 'sticky' && el.getBoundingClientRect().width > innerWidth * 0.9)) && vis(el) && !skip(el) })
  const top = fixed.filter((el) => !fixed.some((o) => o !== el && o.contains(el)))
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
    const a = top[i].getBoundingClientRect(), b = top[j].getBoundingClientRect()
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
    if (w > 4 && h > 4 && getComputedStyle(top[i]).pointerEvents !== 'none' && getComputedStyle(top[j]).pointerEvents !== 'none') out.push(['chevauchement-fixe', `${name(top[i])} / ${name(top[j])}`])
  }
  if (mobile) for (const el of document.querySelectorAll('a[href], button, [role="button"], input:not([type="hidden"]), select, textarea, summary')) {
    if (skip(el) || !vis(el)) continue
    const r = el.getBoundingClientRect()
    const after = getComputedStyle(el, '::after'), ext = after.content !== 'none' && after.position === 'absolute'
    // Lien au fil d'un texte (WCAG 2.5.8 : exception « inline ») ou dans le libellé d'une case : pas une cible isolée.
    const inline = getComputedStyle(el).display === 'inline' && el.closest('p, li, label')
    if (r.bottom < 0 || r.right < 0 || r.left > innerWidth) continue
    const lab = el.matches('input') && el.closest('label')
    const hit = lab ? lab.getBoundingClientRect() : r
    const w = Math.round(hit.width) + (ext ? 12 : 0), h = Math.round(hit.height) + (ext ? 24 : 0)
    // WCAG 2.2 AA (2.5.8) : 24 px minimum, bloquant. 44 px (WCAG AAA, Apple) : recommandé, signalé avec --strict.
    if (!inline && (w < 24 || h < 24)) out.push(['cible-tactile', `${w}×${h} ${name(el)} (minimum 24 px)`])
    else if (strict && !inline && (w < 44 || h < 44)) out.push(['cible-a-agrandir', `${w}×${h} ${name(el)} (conseillé 44 px)`])
  }
  for (const h of document.querySelectorAll('h1, h2, h3')) {
    if (skip(h) || !vis(h)) continue
    const range = document.createRange(); range.selectNodeContents(h)
    // Lignes réelles : des rectangles qui se recouvrent verticalement forment une même ligne (un petit numéro décalé n'en fait pas une autre).
    const rects = [...range.getClientRects()].filter((r) => r.width > 0).sort((a, b) => a.top - b.top)
    const lines = []
    for (const r of rects) { const l = lines[lines.length - 1]; if (l && r.top < l.bottom - 2) { l.bottom = Math.max(l.bottom, r.bottom); l.width += r.width } else lines.push({ bottom: r.bottom, width: r.width }) }
    if (lines.length < 2) continue
    const words = h.innerText.trim().split(/\s+/)
    const width = lines[lines.length - 1].width
    if (words.length > 3 && width < h.getBoundingClientRect().width * 0.2 && !/\s\S{1,3}$/.test(h.innerText.trim())) out.push(['mot-orphelin', name(h)])
  }
  for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt') && vis(img)) out.push(['image-sans-alt', img.currentSrc.split('/').pop().slice(0, 50)])
  return out
}

const browser = await chromium.launch()
const report = []
for (const w of widths) {
  const mobile = w < 768
  const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  for (const p of paths) {
    try {
      await page.goto(base + p, { waitUntil: 'networkidle', timeout: 45000 })
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) } scrollTo(0, 0) })
      await page.waitForTimeout(400)
      for (const [kind, what] of await page.evaluate(CHECK, { mobile, strict })) report.push({ width: w, path: p, kind, what })
    } catch (e) { report.push({ width: w, path: p, kind: 'erreur', what: e.message.split('\n')[0] }) }
  }
  await ctx.close()
}
await browser.close()
const uniq = [...new Map(report.map((r) => [`${r.width}|${r.path}|${r.kind}|${r.what}`, r])).values()]
if (asJson) console.log(JSON.stringify(uniq, null, 1))
else if (!uniq.length) console.log(`Aucun problème (${paths.length} page(s) × ${widths.length} largeurs).`)
else { for (const r of uniq) console.log(`${String(r.width).padStart(4)}px ${r.path.padEnd(28)} ${r.kind.padEnd(20)} ${r.what}`); console.log(`\n${uniq.length} problème(s).`) }
process.exit(uniq.length ? 1 : 0)
