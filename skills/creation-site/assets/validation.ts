/**
 * Contrôle de saisie commun aux formulaires (navigateur et serveur).
 * Principe : refuser ce qui est faux à coup sûr, laisser passer ce qui est simplement inhabituel.
 * - prénom, nom, ville : des lettres (accents compris), espaces, tirets et apostrophes ; pas de chiffre ni de lien ;
 * - e-mail : format strict, pas d'adresse jetable ni de domaine d'exemple ; une faute de frappe connue est signalée
 *   (« vouliez-vous dire gmail.com ? ») sans bloquer. Le serveur vérifie en plus que le domaine reçoit des e-mails ;
 * - téléphone : français (10 chiffres) ou international (+ et 8 à 15 chiffres) ;
 * - site : une vraie adresse de site (nom de domaine avec extension) ;
 * - textes libres : pas de balises, deux liens au plus.
 * Chaque fonction renvoie un message clair, ou '' si tout va bien.
 */

const LETTERS = /^[\p{L}][\p{L}\p{M}' ’.-]*(?:\s+[\p{L}][\p{L}\p{M}' ’.-]*)*$/u
const REPEAT = /(.)\1{3,}/u
const LINK = /https?:\/\/|www\.|\.(?:com|fr|net|org|io|ru|xyz|top)\b|@/i

export function checkPersonName(v: string, label = 'Ce champ') {
  const s = v.trim()
  if (!s) return `${label} est obligatoire.`
  if (s.length < 2) return `${label} est trop court.`
  if (s.length > 60) return `${label} est trop long.`
  if (/\d/.test(s)) return `${label} ne peut pas contenir de chiffres.`
  if (LINK.test(s)) return `${label} ne peut pas contenir de lien ni d’adresse e-mail.`
  if (!LETTERS.test(s)) return `${label} : seulement des lettres, des espaces, des tirets ou des apostrophes.`
  if (REPEAT.test(s.toLowerCase())) return `${label} ne semble pas valide.`
  return ''
}

export function checkCity(v: string, required = false) {
  const s = v.trim()
  if (!s) return required ? 'Indiquez la ville de votre entreprise.' : ''
  if (s.length < 2 || s.length > 80) return 'Indiquez le nom de la ville.'
  if (/\d/.test(s.replace(/\b\d{5}\b/, ''))) return 'Indiquez le nom de la ville (le code postal est facultatif).'
  const name = s.replace(/\b\d{5}\b/, '').replace(/[(),]/g, ' ').trim()
  if (!name || !LETTERS.test(name.replace(/\s+/g, ' '))) return 'Indiquez le nom de la ville, en lettres.'
  return ''
}

/** Adresses jetables et domaines d'exemple les plus courants. */
const DISPOSABLE = new Set([
  'yopmail.com', 'yopmail.fr', 'yopmail.net', 'mailinator.com', 'guerrillamail.com', 'guerrillamail.info', 'sharklasers.com', 'grr.la',
  '10minutemail.com', '10minutemail.net', 'tempmail.com', 'temp-mail.org', 'temp-mail.io', 'tempmail.net', 'tempail.com', 'tempr.email',
  'trashmail.com', 'trashmail.fr', 'jetable.org', 'jetable.fr.nf', 'getnada.com', 'nada.email', 'maildrop.cc', 'dispostable.com',
  'throwawaymail.com', 'mohmal.com', 'emailondeck.com', 'fakeinbox.com', 'mailnesia.com', 'mintemail.com', 'discard.email',
  'mailcatch.com', 'burnermail.io', 'minuteinbox.com', 'mytemp.email', 'moakt.com', 'tmail.ws', 'inboxkitten.com', 'spambox.us',
  'mail-temp.com', 'tempmailo.com', 'emailfake.com', 'crazymailing.com', 'mailpoof.com', 'luxusmail.org', 'cuvox.de', 'dayrep.com',
  'einrot.com', 'fleckens.hu', 'gustr.com', 'jourrapide.com', 'rhyta.com', 'superrito.com', 'teleworm.us', 'armyspy.com',
  'example.com', 'example.fr', 'example.org', 'example.net', 'test.com', 'test.fr', 'domain.com', 'email.com.invalid',
])

/** Fautes de frappe fréquentes sur les grands fournisseurs : on propose, on ne bloque pas. */
const TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.fr': 'gmail.com', 'gmaill.com': 'gmail.com', 'gnail.com': 'gmail.com',
  'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmai.fr': 'hotmail.fr', 'hotmail.fe': 'hotmail.fr', 'homail.fr': 'hotmail.fr',
  'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'outloo.fr': 'outlook.fr', 'yahou.fr': 'yahoo.fr', 'yaho.fr': 'yahoo.fr', 'yahoo.fe': 'yahoo.fr',
  'orange.fe': 'orange.fr', 'oange.fr': 'orange.fr', 'wanadoo.fe': 'wanadoo.fr', 'wanado.fr': 'wanadoo.fr', 'free.fe': 'free.fr', 'sfr.fe': 'sfr.fr', 'laposte.ne': 'laposte.net', 'icloud.co': 'icloud.com', 'iclou.com': 'icloud.com',
}

const EMAIL = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i

export function checkEmail(v: string) {
  const s = v.trim().toLowerCase()
  if (!s) return 'L’e-mail est obligatoire.'
  if (s.length > 160 || !EMAIL.test(s) || s.includes('..')) return 'Cette adresse e-mail n’est pas valide.'
  const domain = s.split('@')[1]
  if (DISPOSABLE.has(domain)) return 'Les adresses e-mail jetables ou d’exemple ne sont pas acceptées. Indiquez votre vraie adresse.'
  return ''
}

/** Suggestion de correction (non bloquante). */
export function emailSuggestion(v: string) {
  const s = v.trim().toLowerCase()
  const [local, domain] = s.split('@')
  return local && domain && TYPOS[domain] ? `${local}@${TYPOS[domain]}` : ''
}

export function checkPhone(v: string, required = false) {
  const s = v.trim()
  if (!s) return required ? 'Le téléphone est obligatoire.' : ''
  if (/[^\d\s+().-]/.test(s)) return 'Le téléphone ne doit contenir que des chiffres.'
  const digits = s.replace(/\D/g, '')
  if (s.startsWith('+') || s.startsWith('00')) {
    const d = s.startsWith('00') ? digits.slice(2) : digits
    if (d.startsWith('33')) return /^33[1-9]\d{8}$/.test(d) ? '' : 'Ce numéro français n’est pas complet : +33 suivi de 9 chiffres.'
    return d.length >= 8 && d.length <= 15 ? '' : 'Ce numéro international n’est pas valide.'
  }
  if (!/^0[1-9]\d{8}$/.test(digits)) return 'Indiquez un numéro à 10 chiffres, par exemple 06 12 34 56 78.'
  if (/(\d)\1{7,}/.test(digits) || digits === '0123456789') return 'Ce numéro ne semble pas valide.'
  return ''
}

export function checkCompany(v: string, required = false) {
  const s = v.trim()
  if (!s) return required ? 'Indiquez le nom de votre entreprise.' : ''
  if (s.length < 2 || s.length > 160) return 'Indiquez le nom de votre entreprise.'
  if (!/\p{L}/u.test(s)) return 'Le nom de l’entreprise doit contenir des lettres.'
  if (/https?:\/\/|@/.test(s)) return 'Indiquez le nom de l’entreprise, pas un lien.'
  return ''
}

/** Nom de domaine d'une adresse de site, ou '' si ce n'en est pas une. */
export function siteHost(v: string) {
  const s = v.trim()
  if (!s || /\s/.test(s)) return ''
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
    return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i.test(u.hostname) ? u.hostname.toLowerCase() : ''
  } catch {
    return ''
  }
}

export function checkSite(v: string, required = false) {
  const s = v.trim()
  if (!s) return required ? 'Indiquez l’adresse de votre site.' : ''
  return siteHost(s) ? '' : 'Indiquez une adresse de site valide, par exemple www.votre-site.fr.'
}

const MAPS = /^(?:https?:\/\/)?(?:www\.)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|g\.page|share\.google|maps\.google\.[a-z.]+|google\.[a-z.]+\/maps|g\.co\/kgs)/i
export function checkGbp(v: string) {
  const s = v.trim()
  if (!s) return ''
  if (/^https?:\/\//i.test(s) || /^www\./i.test(s)) return MAPS.test(s) ? '' : 'Collez le lien de votre fiche Google (Google Maps), ou son nom exact.'
  return s.length >= 3 && /\p{L}/u.test(s) ? '' : 'Indiquez le nom exact de votre fiche Google.'
}

export function checkFreeText(v: string, { required = false, min = 0, label = 'Ce champ' } = {}) {
  const s = v.trim()
  if (!s) return required ? `${label} est obligatoire.` : ''
  if (min && s.length < min) return `${label} : quelques mots de plus, s’il vous plaît.`
  if (/<\s*\/?\s*[a-z][^>]*>/i.test(s)) return `${label} ne peut pas contenir de code.`
  if ((s.match(/https?:\/\/|www\./gi) ?? []).length > 2) return `${label} : deux liens au plus.`
  return ''
}

/** Règles par nom de champ, partagées par tous les formulaires du site. */
export const FIELD_RULES: Record<string, (v: string, required: boolean) => string> = {
  first: (v) => checkPersonName(v, 'Le prénom'),
  last: (v) => checkPersonName(v, 'Le nom'),
  email: (v) => checkEmail(v),
  phone: (v, r) => checkPhone(v, r),
  city: (v, r) => checkCity(v, r),
  company: (v, r) => checkCompany(v, r),
  site: (v, r) => checkSite(v, r),
  gbp: (v) => checkGbp(v),
  sector: (v, r) => checkFreeText(v, { required: r, label: 'Le métier' }),
  task: (v, r) => checkFreeText(v, { required: r, min: 10, label: 'La tâche' }),
  message: (v, r) => checkFreeText(v, { required: r, min: r ? 10 : 0, label: 'Le message' }),
  socials: (v) => checkFreeText(v, { label: 'Ce champ' }),
}
