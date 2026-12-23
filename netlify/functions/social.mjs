/* Tutte le chiamate del social. Le regole stanno in nucleo.js, qui c'è solo dove si salvano i dati (Netlify Blobs). */
import { getStore } from "@netlify/blobs";
import { createHash, randomBytes } from "node:crypto";
import SOCIAL from "../../nucleo.js";
import * as codice from "../lib/codice.mjs";
import { daRichiesta } from "../lib/chiave.mjs";

export function contesto(extra) {
  const doc = getStore({ name: "social", consistency: "strong" }), file = getStore({ name: "social-foto", consistency: "strong" });
  return {
    doc: {
      async get(id) { const r = await doc.getWithMetadata(id, { type: "json" }); return r ? { v: r.data, etag: r.etag } : null; },
      async set(id, v, etag) { const r = await doc.setJSON(id, v, etag ? { onlyIfMatch: etag } : { onlyIfNew: true }); return r.modified; },
      del: id => doc.delete(id)
    },
    file: {
      get: k => file.get(k, { type: "arrayBuffer" }),
      set: (k, u) => file.set(k, u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)),
      del: k => file.delete(k)
    },
    sha: s => createHash("sha256").update(String(s)).digest("hex"),
    rnd: n => randomBytes(n), ora: () => Date.now(), attesa: 500,
    ...extra
  };
}

export default async (request) => {
  const url = new URL(request.url), headers = Object.fromEntries(request.headers), scrive = request.method === "POST" || request.method === "PUT";
  const path = url.pathname.replace(/^\/api\/social\/?/, ""), foto = scrive && /\/foto$/.test(path);
  let json = {}, bin = null;
  if (foto) bin = new Uint8Array(await request.arrayBuffer());
  else if (scrive) { const t = await request.text(); if (t.length > 20000) return new Response('{"error":"Testo troppo lungo."}', { status: 413 }); try { json = JSON.parse(t || "{}"); } catch { json = {}; } }
  const autorizza = async d => {
    const s = daRichiesta(request);
    if (s && Array.isArray(s.a) && s.a.includes("social") && codice.ancoraValido(s.o)) return true;
    return !!codice.verifica(String((d && d.codice) || ""));
  };
  try {
    const r = await SOCIAL.handle({ method: request.method, path, headers, query: Object.fromEntries(url.searchParams), json, bin }, contesto({ autorizza }));
    if (r.bin) return new Response(r.bin, { status: r.status, headers: { ...r.headers, "x-content-type-options": "nosniff" } });
    return new Response(JSON.stringify(r.json), { status: r.status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Qualcosa non ha funzionato. Riprova tra un attimo." }), { status: 500, headers: { "content-type": "application/json; charset=utf-8" } });
  }
};

export const config = { path: ["/api/social", "/api/social/*"] };
