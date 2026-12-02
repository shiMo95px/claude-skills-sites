// Signale des pages publiées ou modifiées à Bing (et aux autres moteurs IndexNow).
// Protocole officiel : https://www.indexnow.org — la clé est publique par conception (fichier public/<clé>.txt).
// Usage : node scripts/indexnow.mjs <url> [url…]   ou   node scripts/indexnow.mjs --sitemap
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const HOST = process.env.SITE_HOST || 'exemple.fr' // domaine du site, sans https://
const keyFile = readdirSync(join(ROOT, 'public')).find((f) => /^[a-f0-9]{32}\.txt$/.test(f))
if (!keyFile) { console.error('fichier de clé IndexNow absent de public/'); process.exit(1) }
const key = readFileSync(join(ROOT, 'public', keyFile), 'utf8').trim()

let urls = process.argv.slice(2).filter((a) => a.startsWith('https://'))
if (process.argv.includes('--sitemap')) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
  urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
}
urls = urls.filter((u) => new URL(u).hostname === HOST)
if (!urls.length) { console.error('aucune URL'); process.exit(1) }

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList: urls }),
})
console.log(`IndexNow : HTTP ${r.status} pour ${urls.length} URL`)
process.exit(r.status === 200 || r.status === 202 ? 0 : 1)
