/* =====================================================================
   Codice d'accesso al Social del Battesimo: UNO SOLO, uguale per tutti i clienti.
   Si manda nel PDF di ringraziamento insieme al link del social.

   Qui non c'e' scritto il codice ma la sua impronta (SHA-256): da questa
   non si risale al codice. Maiuscole, spazi e trattini non contano.

   Per cambiarlo non serve toccare i file. Su Netlify:
     CODICE_ACCESSO   il codice nuovo, per esempio  SOCIAL-ROSA-2027
                      Per tenere valido anche quello vecchio, scrivili tutti
                      e due separati da una virgola.
   ===================================================================== */

import { createHash, timingSafeEqual } from "node:crypto";

var DI_SERIE = "90c4792c36b930b789381608e91cabf6c5747b27c58fa507318305902cb58de7";

function pulito(v) { return String(v == null ? "" : v).toUpperCase().replace(/[^A-Z0-9]/g, ""); }
function impronta(v) { return createHash("sha256").update("social-battesimo:" + pulito(v)).digest("hex"); }

/* le impronte valide in questo momento */
export function valide() {
  var miei = String(process.env.CODICE_ACCESSO || "").split(",").filter(function (x) { return pulito(x).length >= 6; }).map(impronta);
  return miei.length ? miei : [DI_SERIE];
}

/* il controllo c'e' sempre */
export function attiva() { return true; }

/* torna { numero, apre } se il codice e' giusto, altrimenti null.
   «numero» e' un pezzo dell'impronta: finisce nel cookie, cosi' se cambi codice i vecchi accessi si chiudono */
export function verifica(v) {
  var p = pulito(v);
  if (p.length < 6 || p.length > 60) return null;
  var a = Buffer.from(impronta(p)), trovato = null;
  valide().forEach(function (x) { var b = Buffer.from(x); if (a.length === b.length && timingSafeEqual(a, b)) trovato = x; });
  return trovato ? { numero: trovato.slice(0, 16), apre: ["social"] } : null;
}

/* il cookie di chi e' gia' entrato vale finche' il suo codice e' valido */
export function ancoraValido(numero) {
  return valide().some(function (x) { return x.slice(0, 16) === String(numero); });
}
