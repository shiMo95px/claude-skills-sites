'use client'

import { useCallback } from 'react'
import { FIELD_RULES, emailSuggestion } from './validation'

/**
 * Contrôle de saisie dans le navigateur, branché sur n'importe quel formulaire du site (ref={useFormChecks()}).
 * - à la sortie d'un champ : message clair juste en dessous, champ marqué aria-invalid ;
 * - pendant la frappe : le message disparaît dès que la saisie redevient correcte ;
 * - e-mail : suggestion cliquable en cas de faute de frappe connue (« gmial.com » → « gmail.com »), sans bloquer ;
 * - à l'envoi : checkForm() vérifie tout, place le curseur sur le premier champ à corriger et renvoie false.
 * Le serveur refait les mêmes contrôles (lib/validation.ts) : le navigateur n'est qu'un confort.
 */
type Field = HTMLInputElement | HTMLTextAreaElement

const fieldOf = (t: EventTarget | null): Field | null =>
  t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement ? (t.name && FIELD_RULES[t.name] ? t : null) : null

function hintFor(el: Field, create = true) {
  const id = `${el.form?.dataset.checks ?? 'f'}-${el.name}-msg`
  let p = document.getElementById(id)
  if (!p && create) {
    p = document.createElement('span')
    p.id = id
    p.className = 'field-msg'
    p.setAttribute('aria-live', 'polite')
    el.insertAdjacentElement('afterend', p)
    el.setAttribute('aria-describedby', id)
  }
  return p
}

function show(el: Field, msg: string) {
  el.setCustomValidity(msg)
  el.toggleAttribute('aria-invalid', !!msg)
  const p = hintFor(el, !!msg)
  if (p) {
    p.textContent = msg
    p.dataset.kind = 'error'
  }
}

function suggest(el: Field) {
  if (el.name !== 'email' || el.validationMessage) return
  const s = emailSuggestion(el.value)
  const p = hintFor(el, !!s)
  if (!p) return
  p.textContent = ''
  p.dataset.kind = 'tip'
  if (!s) return
  p.append('Vouliez-vous dire ')
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'field-fix'
  b.textContent = s
  b.onclick = () => { el.value = s; p.textContent = ''; el.focus() }
  p.append(b, ' ?')
}

export function checkField(el: Field) {
  const rule = FIELD_RULES[el.name]
  if (!rule) return true
  const msg = rule(el.value, el.required)
  show(el, msg)
  if (!msg) suggest(el)
  return !msg
}

export function checkForm(form: HTMLFormElement) {
  let first: Field | null = null
  for (const el of Array.from(form.elements)) {
    const f = fieldOf(el)
    if (!f || f.disabled || f.type === 'hidden') continue
    if (!checkField(f) && !first) first = f
  }
  if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
  return !first
}

let n = 0
/** Ref de formulaire : branche les contrôles et les retire quand le formulaire disparaît. */
export function useFormChecks() {
  return useCallback((form: HTMLFormElement | null) => {
    if (!form) return
    form.dataset.checks = form.dataset.checks || `fc${++n}`
    const out = (e: FocusEvent) => { const f = fieldOf(e.target); if (f && f.value.trim()) checkField(f) }
    const input = (e: Event) => { const f = fieldOf(e.target); if (f && f.hasAttribute('aria-invalid')) checkField(f) }
    form.addEventListener('focusout', out)
    form.addEventListener('input', input)
    return () => { form.removeEventListener('focusout', out); form.removeEventListener('input', input) }
  }, [])
}
