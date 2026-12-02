/**
 * Contrôle de session au début de chaque server action (défense en profondeur).
 * Le Proxy filtre déjà toutes les pages, mais Next recommande de traiter chaque server action comme une API publique :
 * si une faille du Proxy apparaissait un jour, aucune action ne s'exécuterait sans session valide.
 * Même règle que src/proxy.ts : mot de passe défini → session signée obligatoire ; sinon, seulement depuis l'ordinateur local.
 */
import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { passwordSet, validSession, SESSION_COOKIE } from "@/lib/auth-core";

const LOCAL = ["localhost", "127.0.0.1", "[::1]"];

export async function requireSession() {
  if (passwordSet()) {
    if (validSession((await cookies()).get(SESSION_COOKIE)?.value)) return;
  } else {
    const host = ((await headers()).get("host") ?? "").replace(/:\d+$/, "").toLowerCase();
    if (LOCAL.includes(host)) return;
  }
  throw new Error("Session expirée : reconnecte-toi.");
}

/** Variante pour les pages : renvoie vers la connexion au lieu de lever une erreur. */
export async function requirePageSession() {
  try { await requireSession(); } catch { redirect("/connexion"); }
}

/** Variante pour les routes /api privées : null si la session est valide, sinon la réponse 401 à renvoyer. */
export async function sessionDenied() {
  try { await requireSession(); return null; } catch { return Response.json({ error: "Non connecté" }, { status: 401 }); }
}
