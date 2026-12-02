// Tests d'attaque de l'audit sécurité (02/12/2026). Cible locale par défaut : BASE=http://127.0.0.1:3311 node scripts/security/<fichier>.mjs
// Ne jamais viser la production avec ces scripts (appels payants, limites de débit).
const BASE = process.env.BASE ?? 'http://127.0.0.1:3311'
const B = BASE
// Les cas valides partent vraiment si la cible a une clé d'envoi (Resend…) : les e-mails vont à TEST_EMAIL, jamais à un inconnu.
const TEST_EMAIL = process.env.TEST_EMAIL
if (!TEST_EMAIL) { console.error('Indiquez votre propre adresse : TEST_EMAIL=vous@domaine.fr node forms-fuzz.mjs'); process.exit(2) }
let ip = 0
const post = async (path, body, extra = {}) => {
  const r = await fetch(B + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: B, 'X-Forwarded-For': `10.7.${++ip}.1`, ...extra }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(60000) })
  return [r.status, (await r.text()).replace(/\s+/g, ' ').slice(0, 260)]
}
const base = { kind: 'rappel', first: 'Jean', last: 'Martin', email: TEST_EMAIL, phone: '0612345678', company: 'Plomberie Martin', consent: true, t: Date.now() }
const cases = [
  ['XSS prénom', { ...base, first: '<script>alert(1)</script>' }],
  ['CRLF en-tête', { ...base, last: 'Martin\r\nBcc: victime@exemple.fr' }],
  ['e-mail CRLF', { ...base, email: 'a@b.fr\r\nBcc:x@y.fr' }],
  ['e-mail jetable', { ...base, email: 'test@yopmail.com' }],
  ['domaine inexistant', { ...base, email: 'jean@domaine-inexistant-zzqq-2026.fr' }],
  ['kind inconnu', { ...base, kind: 'admin' }],
  ['témoin valide (non envoyé, t récent)', base],
  ['champ en trop (mass assignment)', { ...base, isAdmin: true, to: 'pirate@exemple.fr' }],
  ['message 50 Ko', { ...base, message: 'a'.repeat(50000) }],
  ['JSON cassé', '{"kind":'],
  ['tableau à la place', [base]],
  ['prototype pollution', `{"__proto__":{"polluted":1},"kind":"rappel","first":"Jean","last":"Martin","email":"${TEST_EMAIL}","company":"Plomberie Martin","phone":"0612345678","consent":true}`],
  ['sans Origin', base, { Origin: '' }],
  ['Origin étrangère', base, { Origin: 'https://evil.example' }],
  ['lead chat XSS', { name: 'Jean <img src=x onerror=alert(1)>', email: TEST_EMAIL, transcript: [] }, {}, '/api/chat/lead'],
]
for (const [k, b, h, p] of cases) console.log(k.padEnd(34), ...(await post(p ?? '/api/contact', b, h)))
