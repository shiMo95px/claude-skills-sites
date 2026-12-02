/**
 * Un guide (article de blog). Un fichier JSON par guide dans content/guides/articles/<slug>.json,
 * écrit par la skill `guide` et contrôlé par scripts/check-guide.mjs avant publication.
 * Liens dans le texte : [texte](/chemin-interne) ou [texte](https://source.externe).
 */
export type GuideSection = { h2: string; p: string[]; list?: string[]; tool?: 'cold-email' }
export type GuideSource = { label: string; url: string }

export type Guide = {
  slug: string
  /** Title Google, 60 caractères maximum, mot-clé principal compris. */
  title: string
  /** 110 à 165 caractères. */
  description: string
  /** Mot-clé principal (un seul guide par mot-clé, jamais celui d'une page de service). */
  keyword: string
  /** Mots-clés secondaires de la grappe. */
  cluster: string[]
  /** Page de service qui vend (chemin interne) : le guide y renvoie, elle affiche le guide en retour. */
  service: string
  kicker: string
  h1: string
  /** Réponse directe de 40 à 60 mots, placée en haut. */
  answer: string
  sections: GuideSection[]
  faq: { q: string; a: string }[]
  /** Sources primaires citées (chaque chiffre du texte doit figurer sur l'une d'elles). */
  sources: GuideSource[]
  /** Formulaire d'offre gratuite affiché après l'article. */
  offer?: 'strategie' | 'automatisation'
  /** Dates ISO (AAAA-MM-JJ). */
  published: string
  updated: string
}

export type CalendarEntry = {
  keyword: string
  volume: number
  /** Difficulté SE Ranking (référence). */
  kd: number | null
  service: string
  intent: 'informationnelle' | 'commerciale' | 'comparatif'
  status: 'prévu' | 'publié' | 'bloqué'
  slug?: string
  published?: string
  reason?: string
}
