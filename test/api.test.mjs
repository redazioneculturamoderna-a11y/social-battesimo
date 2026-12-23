/* Regole e scritture contemporanee, sulle funzioni vere di Netlify con un archivio locale: node test/api.test.mjs */
import assert from "node:assert/strict"; import { mkdtemp, rm } from "node:fs/promises"; import { tmpdir } from "node:os"; import { join } from "node:path";
import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url"; import SOCIAL from "../nucleo.js";
const dir = await mkdtemp(join(tmpdir(), "social-")), PORT = 8191, B = `http://localhost:${PORT}`;
const s = spawn(process.execPath, [fileURLToPath(new URL("../dev-server.mjs", import.meta.url))], { env: { ...process.env, PORT, DATI: dir, CODICE_ACCESSO: "DEMO-1234", RITARDO: "40" }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise(r => s.stdout.on("data", d => /Pronto/.test(d) && r()));
const ok = m => console.log("  ok", m);
const api = async (m, p, { h = {}, json, bin } = {}) => { const r = await fetch(B + "/api/social" + p, { method: m, headers: { ...(json ? { "content-type": "application/json" } : {}), ...h }, body: bin || (json ? JSON.stringify(json) : undefined) }); const t = r.headers.get("content-type") || ""; return { s: r.status, j: t.includes("json") ? await r.json() : null, b: t.includes("image") ? await r.arrayBuffer() : null }; };
const jpg = n => { const u = new Uint8Array(n); u.set([0xFF, 0xD8, 0xFF, 0xE0]); return u; }, pacco = () => SOCIAL.impacchetta([jpg(900), jpg(500), jpg(100)]);
const did = n => ("dispositivo-" + n + "-xxxxxxxxxxxx").slice(0, 40);
try {
  let r = await api("POST", "/", { json: { cfg: { nome: "Ginevra" } } }); assert.equal(r.s, 403); ok("senza codice non si crea");
  r = await api("POST", "/", { json: { codice: "demo 1234", cfg: { nome: "Ginevra", data: "2027-05-16", chi: "Elena e Davide", colore: "rosa" }, parola: "Nuvola" } }); assert.equal(r.s, 201);
  const { id, token } = r.j, F = { "x-famiglia": token, "x-did": did("mamma") }, Z = { "x-did": did("zia") }, N = { "x-did": did("nonno") }; ok("creato con il codice");
  r = await api("GET", "/" + id); assert.equal(r.j.nome, "Ginevra"); assert.equal(r.j.parola, true); assert.ok(!JSON.stringify(r.j).match(/th|ph"/)); 
  r = await api("GET", "/" + id + "/bacheca", { h: Z }); assert.equal(r.s, 401);
  r = await api("POST", "/" + id + "/entra", { h: Z, json: { nome: "Zia Paola", rel: "zia", parola: "sbagliata" } }); assert.equal(r.s, 401);
  r = await api("POST", "/" + id + "/entra", { h: Z, json: { nome: "Zia Paola", rel: "zia", parola: " NUVOLA " } }); assert.equal(r.s, 200); Z["x-k"] = r.j.k; ok("parola segreta: chiusa fuori, aperta con quella giusta");
  await api("POST", "/" + id + "/entra", { h: F, json: { nome: "Elena", rel: "mamma" } });
  r = await api("POST", "/" + id + "/entra", { h: N, json: { nome: "Nonno Piero", rel: "nonno", parola: "nuvola" } }); N["x-k"] = r.j.k;
  r = await api("POST", `/${id}/foto?t=p&w=1600&h=1200`, { h: Z, bin: pacco() }); assert.equal(r.s, 201); const f = r.j.f;
  r = await api("POST", `/${id}/foto?t=p`, { h: Z, bin: SOCIAL.impacchetta([new Uint8Array(900), jpg(500), jpg(100)]) }); assert.equal(r.s, 415); ok("un file che non è una foto viene rifiutato");
  r = await api("GET", `/${id}/foto/${f}?v=p`); assert.equal(r.s, 403); r = await api("GET", `/${id}/foto/${f}?v=p&k=${Z["x-k"]}`); assert.equal(r.b.byteLength, 100); ok("le foto non si aprono senza essere entrati");
  r = await api("POST", `/${id}/post`, { h: N, json: { foto: [f] } }); assert.equal(r.s, 400); ok("nessuno pubblica la foto caricata da un altro");
  r = await api("POST", `/${id}/post`, { h: Z, json: { foto: [f], testo: "Che <b>gioia</b>", momento: "m1" } }); assert.equal(r.s, 201); const p = r.j.id;
  /* 40 invitati insieme */
  const g = Array.from({ length: 40 }, (_, i) => ({ "x-did": did("inv" + i) }));
  let e = await Promise.all(g.map(async (h, i) => { const x = await api("POST", `/${id}/entra`, { h, json: { nome: "Invitato " + i, parola: "nuvola" } }); h["x-k"] = x.j.k; return x.s; }));
  console.log("    entrati insieme:", e.filter(x => x === 200).length, "su 40");
  for (const [i, x] of e.entries()) if (x !== 200) { const y = await api("POST", `/${id}/entra`, { h: g[i], json: { nome: "Invitato " + i, parola: "nuvola" } }); assert.equal(y.s, 200); g[i]["x-k"] = y.j.k; }
  e = await Promise.all(g.map(h => api("POST", `/${id}/post/${p}/cuore`, { h, json: { su: true } }))); const buoni = e.filter(x => x.s === 200).length; console.log("    cuori insieme:", buoni, "su 40");
  r = await api("GET", `/${id}/bacheca`, { h: Z }); assert.equal(r.j.post[0].c.length, buoni); assert.ok(buoni >= 38, "troppi rifiuti: " + buoni); ok("40 cuori nello stesso istante: quelli accettati ci sono tutti");
  const r0 = r.j.r; await api("POST", `/${id}/post/${p}/commenti`, { h: N, json: { testo: "Bellissima!\n\n\n\nNonno" } });
  r = await api("GET", `/${id}/bacheca?r=${r0}`, { h: Z }); assert.equal(r.j.post.length, 1); assert.equal(r.j.post[0].k[0].n, "Nonno Piero"); assert.equal(r.j.cfg, undefined); const c = r.j.post[0].k[0].id;
  r = await api("GET", `/${id}/bacheca?r=${r.j.r}`, { h: Z }); assert.equal(r.j.uguale, true); ok("chi guarda riceve solo le novità");
  r = await api("DELETE", `/${id}/post/${p}/commenti/${c}`, { h: Z }); assert.equal(r.s, 403); r = await api("DELETE", `/${id}/post/${p}`, { h: N }); assert.equal(r.s, 403);
  r = await api("PUT", "/" + id, { h: Z, json: { cfg: { nome: "X" } } }); assert.equal(r.s, 403); r = await api("DELETE", "/" + id, { h: Z }); assert.equal(r.s, 403); ok("un invitato non tocca le cose degli altri");
  r = await api("PUT", "/" + id, { h: F, json: { cfg: { nome: "Ginevra", approva: true, colore: "rosa" } } }); assert.equal(r.s, 200);
  r = await api("POST", `/${id}/post`, { h: N, json: { testo: "Auguri piccola", sfondo: "s1" } }); assert.equal(r.j.attesa, true); const p2 = r.j.id;
  r = await api("GET", `/${id}/bacheca`, { h: Z }); assert.ok(!r.j.ids.includes(p2)); r = await api("GET", `/${id}/bacheca`, { h: N }); assert.ok(r.j.ids.includes(p2));
  await api("POST", `/${id}/post/${p2}/approva`, { h: F, json: {} }); r = await api("GET", `/${id}/bacheca`, { h: Z }); assert.ok(r.j.ids.includes(p2)); ok("con l'approvazione si vede solo dopo l'ok");
  const nonno = r.j.gente.find(x => x.n === "Nonno Piero").d; await api("POST", `/${id}/blocca`, { h: F, json: { d: nonno, su: true } });
  r = await api("GET", `/${id}/bacheca`, { h: N }); assert.equal(r.s, 403); ok("chi viene bloccato resta fuori");
  r = await api("PUT", "/" + id, { h: F, json: { cfg: { nome: "Ginevra", aperto: false } } }); r = await api("POST", `/${id}/post`, { h: Z, json: { testo: "x" } }); assert.equal(r.s, 403); ok("caricamenti chiusi");
  r = await api("DELETE", `/${id}/post/${p}`, { h: F }); assert.equal(r.s, 200); r = await api("GET", `/${id}/foto/${f}?v=g`, { h: F }); assert.equal(r.s, 404); ok("tolto il post sparisce anche la foto");
  r = await api("DELETE", "/" + id, { h: F }); assert.equal(r.s, 200); r = await api("GET", "/" + id); assert.equal(r.s, 404); ok("eliminato tutto");
  const t0 = Date.UTC(2026, 11, 23); assert.equal(new Date(SOCIAL.scadenza({ creato: t0, cfg: { data: "2027-05-16" } })).toISOString().slice(0, 10), "2028-05-16"); assert.equal(new Date(SOCIAL.scadenza({ creato: t0, cfg: { data: "" } })).toISOString().slice(0, 10), "2027-12-23"); ok("12 mesi dal battesimo");
  console.log("Tutto a posto.");
} catch (e) { console.error(e); process.exitCode = 1; } finally { s.kill(); await rm(dir, { recursive: true, force: true }); }
