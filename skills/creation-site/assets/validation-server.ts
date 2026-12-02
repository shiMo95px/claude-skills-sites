import { resolve4, resolve6, resolveMx } from 'node:dns/promises'
import { siteHost } from './validation'

/**
 * Vérifications réseau, côté serveur seulement (node:dns : ne peut pas être importé dans un composant client). Elles ne bloquent que ce qui est faux à coup sûr :
 * un domaine qui n'existe pas. Si le DNS est lent ou en panne, on laisse passer (on ne perd jamais une vraie demande).
 */
const within = <T>(p: Promise<T>, ms = 2500) => Promise.race([p, new Promise<'timeout'>((r) => setTimeout(() => r('timeout'), ms))])
const code = (e: unknown) => (e as { code?: string })?.code ?? ''
const DEAD = new Set(['ENOTFOUND', 'ENODATA', 'ESERVFAIL', 'ENONAME'])

async function exists(host: string) {
  try {
    const a = await within(resolve4(host))
    if (a === 'timeout') return true
    return a.length > 0
  } catch (e) {
    if (!DEAD.has(code(e))) return true
    try {
      const b = await within(resolve6(host))
      return b === 'timeout' || b.length > 0
    } catch (e2) {
      return !DEAD.has(code(e2))
    }
  }
}

/** Le domaine de l'adresse reçoit-il des e-mails ? (MX, ou à défaut une adresse IP, comme le prévoit la norme) */
export async function emailDomainOk(email: string) {
  const domain = email.split('@')[1]?.toLowerCase()
  if (!domain) return false
  try {
    const mx = await within(resolveMx(domain))
    if (mx === 'timeout') return true
    if (mx.some((m) => m.exchange && m.exchange !== '.')) return true
    return false
  } catch (e) {
    if (!DEAD.has(code(e))) return true
    return exists(domain)
  }
}

/** Le site indiqué existe-t-il ? */
export async function siteOk(site: string) {
  const host = siteHost(site)
  if (!host) return false
  return exists(host)
}
