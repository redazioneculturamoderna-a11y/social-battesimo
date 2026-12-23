/* =====================================================================
   Cookie di sessione firmato.

   Dopo che il codice e' stato verificato, il browser riceve un cookie
   firmato. Le pagine chiedono a
   /api/sessione quali aree sono aperte: il cookie non e' leggibile ne'
   falsificabile da chi non ha la chiave.

   Variabile facoltativa:
     KIT_CHIAVE_CODICE   una chiave tua, al posto di quella di serie
   ===================================================================== */

import { createHmac, timingSafeEqual } from "node:crypto";

var NOME = "social_battesimo_accesso";
var DURATA = 60 * 60 * 24 * 365 * 2; /* 2 anni, l'accesso e' a vita: il codice resta valido */

function segreto() {
  return String(process.env.KIT_CHIAVE_CODICE || "").trim() || "a79b1e3a35f58e4d779d1d63583095af6b9dec456222a2e76944b67a2bab36bb";
}

function b64(s) {
  return Buffer.from(s, "utf8").toString("base64url");
}
function deb64(s) {
  return Buffer.from(s, "base64url").toString("utf8");
}
function hmac(corpo) {
  return createHmac("sha256", segreto()).update("cookie:" + corpo).digest("base64url");
}

/* dati = { o: "1041", a: ["editor","lista"] } -> "payload.firma" */
export function firma(dati) {
  var corpo = b64(JSON.stringify(dati));
  return corpo + "." + hmac(corpo);
}

export function leggiFirmato(valore) {
  if (!segreto() || typeof valore !== "string") return null;
  var i = valore.lastIndexOf(".");
  if (i < 1) return null;
  var corpo = valore.slice(0, i), f = valore.slice(i + 1);
  var attesa = hmac(corpo);
  var a = Buffer.from(attesa), b = Buffer.from(f);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try { return JSON.parse(deb64(corpo)); } catch (x) { return null; }
}

export function cookieAttivo(valoreFirmato) {
  return NOME + "=" + valoreFirmato +
    "; Path=/; Max-Age=" + DURATA + "; HttpOnly; Secure; SameSite=Lax";
}

export function cookieSpento() {
  return NOME + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax";
}

export function daRichiesta(req) {
  var c = String(req.headers.get("cookie") || "");
  var parti = c.split(/;\s*/);
  for (var i = 0; i < parti.length; i++) {
    var p = parti[i];
    if (p.indexOf(NOME + "=") === 0) return leggiFirmato(p.slice(NOME.length + 1));
  }
  return null;
}
