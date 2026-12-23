/* =====================================================================
   POST /api/attiva   { codice: "SOCIAL-…" }

   Controlla il codice d'accesso (vedi ../lib/codice.mjs) e mette nel browser
   un cookie firmato: il cliente non lo riscrive ogni volta.
   ===================================================================== */

import { firma, cookieAttivo } from "../lib/chiave.mjs";
import * as codice from "../lib/codice.mjs";

export const config = { path: "/api/attiva", method: ["POST"] };

function esito(stato, corpo, cookie) {
  var h = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  if (cookie) h["set-cookie"] = cookie;
  return new Response(JSON.stringify(corpo), { status: stato, headers: h });
}

var NON_VALIDO = "Questo codice non è corretto. Lo trovi nel PDF che hai ricevuto con l'ordine: copialo così com'è. Per aiuto scrivi a info@ilmio-invito.it.";

export default async function (req) {
  var dati = {};
  try { dati = await req.json(); } catch (x) { dati = {}; }

  var scritto = String(dati.codice || "").trim();
  if (!scritto) {
    return esito(400, { ok: false, msg: "Scrivi il codice che trovi nel PDF ricevuto con l'ordine." });
  }

  var c = codice.verifica(scritto);
  if (!c) return esito(403, { ok: false, msg: NON_VALIDO });

  var cookie = cookieAttivo(firma({ o: c.numero, a: c.apre }));
  return esito(200, { ok: true, aree: c.apre }, cookie);
}
