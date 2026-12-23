/* Una volta al giorno elimina i social scaduti da più di 30 giorni, con tutte le foto. */
import { getStore } from "@netlify/blobs";
import SOCIAL from "../../nucleo.js";

export default async () => {
  const doc = getStore({ name: "social", consistency: "strong" }), file = getStore({ name: "social-foto", consistency: "strong" });
  const { blobs } = await doc.list(); let tolti = 0;
  for (const b of blobs) {
    const d = await doc.get(b.key, { type: "json" });
    if (!d || Date.now() < SOCIAL.scadenza(d) + SOCIAL.LIMITI.giorniExtra * 864e5) continue;
    const f = await file.list({ prefix: b.key + "/" });
    for (const x of f.blobs) await file.delete(x.key);
    await doc.delete(b.key); tolti++;
  }
  console.log("Social scaduti eliminati:", tolti);
};
export const config = { schedule: "@daily" };
