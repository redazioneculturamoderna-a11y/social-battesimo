"use strict";
/* =====================  IL SOCIAL DEL BATTESIMO  =====================
   Pagine: famiglia (crea, modifica, pronto), porta d'ingresso, social.
   Le regole e i limiti stanno in nucleo.js, valgono anche sul server. */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], app = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICO[n]}</svg>`;
const aspetta = ms => new Promise(r => setTimeout(r, ms));
const AIUTO = "info@ilmio-invito.it", PRIVACY = "https://ilmio-invito.it/policies/privacy-policy";

const TINTE = { celeste: ["Celeste", "#2f6f98", "#c79a45", "#eff8fd", "#b7dff5", ""], azzurro: ["Azzurro", "#1f5f96", "#d19a3f", "#eaf4fd", "#8fc6ee", ""], zucchero: ["Zucchero", "#35577f", "#c9a067", "#edf3fa", "#a9c3e0", ""], notte: ["Blu notte", "#2b4372", "#d3ab55", "#edf1fa", "#a9bee4", ""],
  rosa: ["Rosa", "#a43f63", "#c9954f", "#fef1f5", "#f8c3d1", "-rosa"], cipria: ["Cipria", "#8a514c", "#bf8f52", "#fcf3f0", "#efccc3", "-rosa"], pesca: ["Pesca", "#a3512f", "#d29845", "#fff4ec", "#fdcdb0", "-crema"], lilla: ["Lilla", "#65509a", "#c2954f", "#f7f2fd", "#d3c3ef", "-lilla"],
  menta: ["Menta", "#1f6b58", "#c5963f", "#ecfaf5", "#aee3d0", "-verde"], salvia: ["Salvia", "#47634d", "#b88f4f", "#f3f8f0", "#c0d4bb", "-verde"], sole: ["Sole", "#7c5a0e", "#d99a21", "#fffaea", "#fbe093", "-crema"], panna: ["Panna", "#71562f", "#b98f3b", "#fcf8ef", "#ecdcb8", "-crema"] };
const COPN = { colomba: ["Colomba", 42], angelo: ["Angioletto", 72], agnellino: ["Agnellino", 72], chiesetta: ["Chiesetta", 48], fonte: ["Fonte", 62], luna: ["Orsetto e luna", 50], mongolfiera: ["Mongolfiera", 45], scarpine: ["Scarpine", 66] };
function tinta(c) { const t = TINTE[c] || TINTE.celeste, s = document.documentElement.style; s.setProperty("--pri", t[1]); s.setProperty("--acc", t[2]); s.setProperty("--bg", t[3]); s.setProperty("--soft", t[4]); }

/* ---------- memoria del telefono ---------- */
const memoria = {}, M = {
  get(k, d) { try { const v = localStorage.getItem("sb_" + k); if (v != null) return JSON.parse(v); } catch { /* niente */ } return k in memoria ? memoria[k] : d; },
  set(k, v) { memoria[k] = v; try { localStorage.setItem("sb_" + k, JSON.stringify(v)); } catch { /* niente */ } },
  del(k) { delete memoria[k]; try { localStorage.removeItem("sb_" + k); } catch { /* niente */ } }
};
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const nuovoDid = () => [...rnd(20)].map(x => (x % 36).toString(36)).join("") + Date.now().toString(36);

/* ---------- senza sito: prova dal computer ed esempio, tutto in questo browser ---------- */
let LOCALE = false, DEMO = false, S = null;
const banca = (function () {
  let db = null; const ram = new Map(), url = new Map();
  const apri = () => db || (db = new Promise(r => { try { const q = indexedDB.open("social-battesimo", 1); q.onupgradeneeded = () => q.result.createObjectStore("x"); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } }));
  const giro = async (modo, fn) => { const d = await apri(); if (!d) return undefined; return new Promise((r, x) => { const t = d.transaction("x", modo), q = fn(t.objectStore("x")); t.oncomplete = () => r(q && q.result); t.onerror = t.onabort = () => x(t.error); }); };
  const get = async k => { if (DEMO || ram.has(k)) return ram.get(k); return giro("readonly", s => s.get(k)); };
  const set = async (k, v) => { if (DEMO) return void ram.set(k, v); if (!(await apri())) return void ram.set(k, v); await giro("readwrite", s => s.put(v, k)); };
  const del = async k => { ram.delete(k); if (!DEMO) await giro("readwrite", s => s.delete(k)); };
  return { get, set, del, async url(k) { if (url.has(k)) return url.get(k); const v = await get(k); if (!v) return ""; const u = URL.createObjectURL(new Blob([v], { type: "image/jpeg" })); url.set(k, u); return u; } };
})();
function shaLocale(s) { let o = ""; for (let j = 0; j < 4; j++) { let a = 0xdeadbeef ^ (j * 7919), b = 0x41c6ce57 ^ (j * 104729); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); o += (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0"); } return o; }
const ctxLocale = {
  doc: { async get(id) { const v = await banca.get("d/" + id); return v ? { v: JSON.parse(v), etag: String(JSON.parse(v).r) } : null; }, async set(id, v, etag) { const x = await banca.get("d/" + id); if (etag ? !x || String(JSON.parse(x).r) !== etag : x) return false; await banca.set("d/" + id, JSON.stringify(v)); return true; }, del: id => banca.del("d/" + id) },
  file: { get: k => banca.get("f/" + k), set: (k, u) => banca.set("f/" + k, u), del: k => banca.del("f/" + k) },
  sha: shaLocale, rnd, ora: () => Date.now(), autorizza: async () => true
};

/* ---------- chiamate ---------- */
class Errore extends Error { constructor(m, s) { super(m); this.stato = s; } }
async function api(metodo, path, o) {
  o = o || {}; const h = {};
  if (S) { if (S.did) h["x-did"] = S.did; if (S.k) h["x-k"] = S.k; if (S.token) h["x-famiglia"] = S.token; }
  if (LOCALE || DEMO) {
    const [p, q] = path.split("?"), r = await SOCIAL.handle({ method: metodo, path: p, query: Object.fromEntries(new URLSearchParams(q || "")), headers: h, json: o.json ? JSON.parse(JSON.stringify(o.json)) : {}, bin: o.bin }, ctxLocale);
    if (r.status >= 400) throw new Errore(r.json.error, r.status);
    return r.json;
  }
  if (o.json) h["content-type"] = "application/json";
  for (let i = 0; ; i++) {
    let r;
    try { r = await fetch("api/social" + path, { method: metodo, headers: h, body: o.bin || (o.json ? JSON.stringify(o.json) : undefined), credentials: "same-origin", cache: "no-store" }); }
    catch { if (i < 2) { await aspetta(900 * (i + 1)); continue; } throw new Errore("Non c'è connessione. Riprova quando il telefono prende.", 0); }
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    if ((r.status === 503 || r.status === 502) && i < 3) { await aspetta(500 * (i + 1) + Math.random() * 600); continue; }
    throw new Errore(j.error || "Qualcosa non ha funzionato. Riprova tra un attimo.", r.status);
  }
}
/* le immagini: dal sito, dalla cartella demo/ o dalla memoria di questo browser */
const VUOTA = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
function img(f, v, alt, extra) {
  const a = `alt="${esc(alt || "")}" ${extra || 'loading="lazy"'} decoding="async"`;
  if (ESEMPIO.F[f]) return `<img src="demo/${ESEMPIO.F[f][0]}.jpg" ${a}>`;
  if (LOCALE || DEMO) return `<img src="${VUOTA}" data-l="${esc(S.id + "/" + f + "." + v)}" ${a}>`;
  return `<img src="api/social/${S.id}/foto/${f}?v=${v}${S.k ? "&k=" + S.k : ""}" ${a}>`;
}
const riempi = r => $$("img[data-l]", r).forEach(async x => { const k = x.dataset.l; delete x.dataset.l; x.removeAttribute("data-l"); const u = await banca.url("f/" + k); if (u) x.src = u; });
new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches("img[data-l]")) riempi(n.parentNode); else riempi(n); } }).observe(document.body, { childList: true, subtree: true });

/* ---------- pezzi che tornano ---------- */
const PASTELLO = ["#cfe6f3", "#f7d3dc", "#dcd2f2", "#cdeadd", "#fbe2c0", "#f9ecb8", "#d8dff5", "#f3d6cb"];
function av(p, cl) { if (p.av) return `<span class="av ${cl || ""}">${img(p.av, "p", "")}</span>`; let n = 0; for (const c of p.n) n = (n * 31 + c.charCodeAt(0)) >>> 0; return `<span class="av ${cl || ""}" style="--c:${PASTELLO[n % 8]}" aria-hidden="true">${esc(p.n.split(/\s+/).map(x => x[0]).join("").slice(0, 2).toUpperCase())}</span>`; }
function quando(t) { const s = (Date.now() - t) / 1000; if (s < 60) return "adesso"; if (s < 3600) return Math.floor(s / 60) + " min fa"; if (s < 86400) return Math.floor(s / 3600) + (s < 7200 ? " ora fa" : " ore fa"); if (s < 172800) return "ieri"; return new Date(t).toLocaleDateString("it-IT", { day: "numeric", month: "long" }); }
const dataLunga = d => d ? new Date(d + "T12:00:00").toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) : "";
const quanti = (n, uno, tanti) => n + " " + (n === 1 ? uno : tanti);
const copImg = c => COPN[c.copertina] ? `<img src="immagini/${c.copertina}${(TINTE[c.colore] || TINTE.celeste)[5]}.webp" alt="" style="--y:${COPN[c.copertina][1]}%">` : img(c.copertina, "m", "", "");
function testata(c, conti, prova) {
  const p = prova || {};
  return `<div class="testa"><div class="cop">${p.copertina ? `<img src="${p.copertina}" alt="">` : copImg(c)}</div><div class="bimbo">${p.foto ? `<img src="${p.foto}" alt="">` : c.foto ? img(c.foto, "m", "", "") : `<span class="scr">${esc((c.nome || "♥")[0])}</span>`}</div>
  <h1 class="scr">${esc(c.nome || "Il suo nome")}</h1><p class="quando">Il suo battesimo${c.data ? " · " + dataLunga(c.data) : ""}</p>${conti || '<div style="height:18px"></div>'}</div>`;
}
let popT; function pop(t) { $$(".pop").forEach(x => x.remove()); const p = document.createElement("div"); p.className = "pop"; p.setAttribute("role", "status"); p.textContent = t; document.body.append(p); clearTimeout(popT); popT = setTimeout(() => p.remove(), 3600); }
const guai = e => { if (!(e instanceof Errore)) console.error(e); pop(e instanceof Errore ? e.message : "Qualcosa non ha funzionato. Riprova."); };
async function copia(t, m) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); try { document.execCommand("copy"); } catch { /* niente */ } a.remove(); } pop(m || "Copiato"); }
function qrDi(t, px) { const q = qrcode(0, "M"); q.addData(t); q.make(); const n = q.getModuleCount(), c = document.createElement("canvas"), u = Math.max(2, Math.floor((px || 900) / (n + 8))); c.width = c.height = u * (n + 8); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#1f2b33"; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + 4) * u, (i + 4) * u, u, u); return c.toDataURL("image/png"); }
function scaricaBlob(b, nome) { const a = document.createElement("a"), u = typeof b === "string" ? b : URL.createObjectURL(b); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); if (typeof b !== "string") setTimeout(() => URL.revokeObjectURL(u), 6e4); }

/* ---------- finestre: si chiudono con la X, fuori, Esc e con il tasto indietro del telefono ---------- */
const pila = []; let guardia = false, ignora = 0;
function mostra(el, o) {
  o = o || {}; const prima = document.activeElement; document.body.append(el); document.body.classList.add("fermo"); const x = { el, via: o.via, prima }; pila.push(x);
  if (!guardia) { guardia = true; try { history.pushState({ g: 1 }, ""); } catch { guardia = false; } }
  const f = $("[role=dialog]", el) || el; f.tabIndex = -1; f.focus({ preventScroll: true });
  x.chiudi = () => togli(x); return x;
}
function togli(x, daIndietro) {
  const i = pila.indexOf(x); if (i < 0) return; pila.splice(i, 1); x.el.remove(); if (x.via) x.via();
  if (!pila.length) { document.body.classList.remove("fermo"); if (guardia && !daIndietro) setTimeout(() => { if (!pila.length && guardia) { guardia = false; ignora++; history.back(); } }, 0); }
  if (x.prima && x.prima.isConnected) x.prima.focus({ preventScroll: true });
}
addEventListener("popstate", () => { if (ignora) { ignora--; return; } guardia = false; const x = pila[pila.length - 1]; if (x) { togli(x, true); if (pila.length) { guardia = true; history.pushState({ g: 1 }, ""); } } });
addEventListener("keydown", e => { if (e.key === "Escape" && pila.length) togli(pila[pila.length - 1]); if (e.key === "Tab" && pila.length) { const f = $$("button,a[href],input,textarea,select", pila[pila.length - 1].el).filter(x => x.offsetParent && !x.disabled); if (!f.length) return; const a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } } });
function foglio(titolo, corpo, piede, o) {
  const v = document.createElement("div"); v.className = "velo";
  v.innerHTML = `<div class="foglio" role="dialog" aria-modal="true" aria-label="${esc(titolo)}"><header><h2>${esc(titolo)}</h2><button class="tondo x" aria-label="Chiudi">${ic("chiudi")}</button></header><div class="corpo">${corpo}</div>${piede ? `<footer>${piede}</footer>` : ""}</div>`;
  const x = mostra(v, o); $(".x", v).onclick = () => x.chiudi(); let giu = null; v.onpointerdown = e => giu = e.target; v.onclick = e => { if (e.target === v && giu === v) x.chiudi(); }; return x;
}
const chiedi = (t, testo, si) => new Promise(r => { let e = false; const x = foglio(t, `<p>${esc(testo)}</p>`, `<div style="display:flex;gap:10px"><button class="btn ch l no2">Annulla</button><button class="btn no l si2">${esc(si)}</button></div>`, { via: () => r(e) }); $(".no2", x.el).onclick = () => x.chiudi(); $(".si2", x.el).onclick = () => { e = true; x.chiudi(); }; });

/* ---------- foto: ridotte sul telefono in tre misure (così spariscono anche luogo e dati dello scatto) ---------- */
async function leggiFoto(file) {
  let b; try { b = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch {
    b = await new Promise((r, x) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { r(i); setTimeout(() => URL.revokeObjectURL(u), 3e4); }; i.onerror = () => x(new Errore("Non riesco a leggere «" + file.name + "». Prova con una foto JPG o con uno screenshot.", 0)); i.src = u; });
  }
  const W = b.width || b.naturalWidth, H = b.height || b.naturalHeight, parti = []; let w = 0, h = 0;
  for (const [max, q] of [[1600, .82], [960, .74], [360, .7]]) {
    const k = Math.min(1, max / Math.max(W, H)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k)); if (!w) { w = c.width; h = c.height; }
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, c.width, c.height);
    const bl = await new Promise(r => c.toBlob(r, "image/jpeg", q)); parti.push(new Uint8Array(await bl.arrayBuffer()));
  }
  if (b.close) b.close(); return { bin: SOCIAL.impacchetta(parti), w, h };
}
async function caricaFoto(file, t) { const x = await leggiFoto(file); return (await api("POST", `/${S.id}/foto?t=${t}&w=${x.w}&h=${x.h}`, { bin: x.bin })).f; }
const scegliFoto = tante => new Promise(r => { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = !!tante; i.style.display = "none"; document.body.append(i); i.onchange = () => { r([...i.files]); i.remove(); }; i.oncancel = () => { r([]); i.remove(); }; i.click(); });

/* =====================  LA FAMIGLIA  ===================== */
const base = () => LOCALE ? location.href.split("#")[0] : document.baseURI;
const linkOspiti = id => LOCALE ? base() + "#/s/" + id : base() + "s/" + id;
const linkFamiglia = (id, t) => LOCALE ? base() + "#/s/" + id + "/f/" + t : base() + "s/" + id + "#f=" + t;
const messaggio = (c, id, parola) => `Ciao! Per il battesimo di ${c.nome} abbiamo aperto un piccolo social tutto nostro: qui mettiamo le foto, i cuori e i nostri pensieri. Si entra da qui, senza scaricare niente:\n${linkOspiti(id)}${parola ? "\n\nLa parola segreta per entrare è: " + parola : ""}`;
const linkQr = () => DEMO ? "https://ilmio-invito.it" : linkOspiti(S.id);
const waLink = t => "https://wa.me/?text=" + encodeURIComponent(t);
const avvisoProva = () => LOCALE ? `<div class="avv" style="margin:0 0 14px"><span><b>Questa è una prova.</b> Funziona tutto, ma quello che crei resta solo in questo browser. Con il sito online il link si apre dal telefono di chiunque.</span></div>` : "";

async function paginaFamiglia(errore) {
  S = null; tinta("celeste"); document.title = "Il Social del Battesimo";
  let acc = true; if (!LOCALE) { try { acc = (await api("GET", "")).accesso; } catch (e) { errore = e.message; acc = false; } }
  if (!acc) {
    app.innerHTML = `<div class="centro"><div class="eroe"><img src="immagini/colomba.webp" alt=""><h1>Il Social del Battesimo</h1><p>Scrivi il codice che hai ricevuto con l'ordine: serve solo la prima volta.</p></div>
      <form class="carta"><label class="c"><b>Il tuo codice di accesso</b><input type="text" name="c" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SOCIAL-…" autofocus></label><button class="btn l" style="margin:0">Entra</button><p class="errore" role="alert">${esc(errore || "")}</p></form>
      <p class="mut pic" style="text-align:center;margin-top:16px">Sei un invitato? Apri il link che ti ha mandato la famiglia.<br>Serve aiuto? <a href="mailto:${AIUTO}">${AIUTO}</a></p></div>`;
    $("form").onsubmit = async e => { e.preventDefault(); const b = $("form .btn"); b.disabled = true; const x = await attivaCodice($("input").value); b.disabled = false; if (x === true) paginaFamiglia(); else $(".errore").textContent = x; };
    return;
  }
  const miei = M.get("miei", []);
  app.innerHTML = `<div class="centro">${avvisoProva()}<div class="eroe"><img src="immagini/colomba.webp" alt=""><h1>Il Social del Battesimo</h1><p>Le foto di tutti gli invitati in un posto solo, con i cuori e i commenti di chi c'era.</p></div>
    ${miei.length ? `<div class="carta"><h2>I tuoi social</h2><div class="voci">${miei.map((x, i) => `<button data-i="${i}">${ic("cuorep")}<span>${esc(x.nome)}<small>Apri e gestisci</small></span>${ic("dx")}</button>`).join("")}</div></div>` : ""}
    <button class="btn l cr">${ic("piu")}${miei.length ? "Crea un altro social" : "Crea il social del tuo bimbo"}</button><button class="btn ch l es">Guarda un esempio già pieno</button></div>`;
  $(".cr").onclick = () => paginaCrea(); $(".es").onclick = () => apriEsempio();
  $$("[data-i]").forEach(b => b.onclick = () => apriSocial(miei[b.dataset.i].id, miei[b.dataset.i].token));
}
async function attivaCodice(c) {
  if (!String(c || "").trim()) return "Scrivi il codice che hai ricevuto con l'ordine.";
  try { const r = await fetch("api/attiva", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ codice: c }) }), j = await r.json(); return j.ok ? true : j.msg; } catch { return "Non riesco a collegarmi. Controlla la connessione e riprova."; }
}
function ricorda(id, token, nome, parola) { const m = M.get("miei", []).filter(x => x.id !== id), v = M.get("miei", []).find(x => x.id === id) || {}; m.unshift({ id, token, nome, parola: parola === undefined ? v.parola : parola }); M.set("miei", m); }

/* crea e modifica sono la stessa pagina */
function paginaCrea(gia) {
  const c = gia ? JSON.parse(JSON.stringify(gia.cfg)) : Object.assign({}, SOCIAL.pulisciCfg({ colore: "celeste" }), { momenti: JSON.parse(JSON.stringify(SOCIAL.MOMENTI)) });
  const nuove = {}, prova = {}, mio = gia ? M.get("miei", []).find(x => x.id === gia.id) || {} : {};
  if (!gia) S = { id: "" };
  tinta(c.colore); fermaGiro();
  app.innerHTML = `<div class="crea"><div class="ante"><p class="dida">Così lo vedranno gli invitati</p><div id="ante"></div></div><form novalidate>
    ${gia ? `<button type="button" class="btn ch ind" style="margin-bottom:14px">${ic("sx")}Torna al social</button>` : avvisoProva()}
    <fieldset><legend>Il battesimo</legend>
      <label class="c"><b>Nome del bambino o della bambina</b><input type="text" name="nome" maxlength="40" value="${esc(c.nome)}" autocomplete="off"></label>
      <label class="c"><b>Data del battesimo</b><input type="date" name="data" value="${esc(c.data)}"><small>Il social resta aperto per 12 mesi da questo giorno.</small></label>
      <label class="c"><b>Il vostro messaggio per gli invitati</b><textarea name="benvenuto" maxlength="400" placeholder="Per esempio: mettete qui le vostre foto, mamma e papà non riescono a farle tutte.">${esc(c.benvenuto)}</textarea></label>
      <label class="c"><b>La vostra firma</b><input type="text" name="chi" maxlength="60" value="${esc(c.chi)}" placeholder="Elena e Davide" autocomplete="off"></label></fieldset>
    <fieldset><legend>L'aspetto</legend><div class="c"><span class="t">Colore</span><div class="colori">${Object.entries(TINTE).map(([k, t]) => `<button type="button" data-col="${k}" aria-pressed="${k === c.colore}"><i style="--a:${t[4]};--b:${t[1]}"></i>${t[0]}</button>`).join("")}</div></div>
      <div class="c"><span class="t">Foto del bimbo</span><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn ch fb">${ic("foto")}Scegli la foto</button><button type="button" class="btn ch no fbv" ${c.foto ? "" : "hidden"}>Togli</button></div></div>
      <div class="c"><span class="t">Copertina</span><div class="miniat cops"></div></div></fieldset>
    <fieldset><legend>I momenti</legend><p class="mut" style="margin-bottom:12px">Sono i cerchietti in alto: chi carica una foto sceglie dove metterla. Se non ti servono, toglili.</p><div class="moms"></div><button type="button" class="btn ch am" style="margin-bottom:18px">${ic("piu")}Aggiungi un momento</button></fieldset>
    <fieldset><legend>Chi vede e chi scrive</legend>
      <label class="c"><b>Parola segreta (facoltativa)</b><input type="text" name="parola" maxlength="40" autocomplete="off" autocapitalize="none" value="${esc(mio.parola || "")}" placeholder="${gia && gia.parola && !mio.parola ? "Impostata: scrivila per cambiarla" : "Per esempio: nuvola"}"><small>Senza parola entra chi ha il link. Con la parola serve anche quella: utile se il link finisce in un gruppo grande.</small></label>
      ${gia && gia.parola ? `<label class="int"><span>Togli la parola segreta</span><input type="checkbox" name="togliparola"></label>` : ""}
      <label class="int"><span>Guardo io le foto prima degli altri<small>Ogni foto si vede solo dopo il vostro ok.</small></span><input type="checkbox" name="approva" ${c.approva ? "checked" : ""}></label></fieldset>
    <p class="errore" role="alert"></p><div class="salva"><button class="btn l">${gia ? "Salva le modifiche" : "Crea il social"}</button></div></form></div>`;
  const f = $("form"), ante = () => { $("#ante").innerHTML = testata(c, `<div class="momenti" style="justify-content:safe center">${c.momenti.slice(0, 4).map(m => `<button type="button" tabindex="-1"><span class="an"><span>${ic("immagini")}</span></span>${esc(m.n)}</button>`).join("")}</div>`, prova); };
  const cops = () => { $(".cops").innerHTML = SOCIAL.COPERTINE.slice().sort((a, b) => Object.keys(COPN).indexOf(a) - Object.keys(COPN).indexOf(b)).map(k => `<button type="button" data-cop="${k}" aria-pressed="${!prova.copertina && c.copertina === k}" aria-label="${COPN[k][0]}">${copImg({ copertina: k, colore: c.colore }).replace("<img", `<img loading="lazy"`)}</button>`).join("") + `<button type="button" class="piu" data-cop="mia" aria-pressed="${!!prova.copertina || !COPN[c.copertina]}">${ic("foto")}Una tua foto</button>`; };
  const moms = () => { $(".moms").innerHTML = c.momenti.map((m, i) => `<div class="mom"><input type="text" maxlength="22" value="${esc(m.n)}" data-m="${i}" aria-label="Momento ${i + 1}"><button type="button" class="tondo" data-vm="${i}" aria-label="Togli ${esc(m.n)}">${ic("cestino")}</button></div>`).join(""); $(".am").hidden = c.momenti.length >= 6; };
  ante(); cops(); moms();
  f.oninput = e => { const t = e.target; if (t.dataset.m) { c.momenti[t.dataset.m].n = t.value; ante(); } else if (["nome", "data", "chi", "benvenuto"].includes(t.name)) { c[t.name] = t.value; if (t.name === "nome" || t.name === "data") ante(); } else if (t.name === "approva") c.approva = t.checked; };
  f.onclick = async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.col) { c.colore = b.dataset.col; tinta(c.colore); $$("[data-col]").forEach(x => x.setAttribute("aria-pressed", x === b)); ante(); cops(); }
    else if (b.dataset.cop === "mia" || b.classList.contains("fb")) { const [file] = await scegliFoto(); if (!file) return; const k = b.dataset.cop ? "copertina" : "foto"; try { const x = await leggiFoto(file); nuove[k] = x; const d = new DataView(x.bin.buffer), g = d.getUint32(0), m = d.getUint32(4); prova[k] = URL.createObjectURL(new Blob([x.bin.slice(12 + g, 12 + g + m)], { type: "image/jpeg" })); ante(); cops(); $(".fbv").hidden = !(prova.foto || c.foto); } catch (x) { guai(x); } }
    else if (b.dataset.cop) { c.copertina = b.dataset.cop; delete nuove.copertina; delete prova.copertina; ante(); cops(); }
    else if (b.classList.contains("fbv")) { c.foto = ""; delete nuove.foto; delete prova.foto; b.hidden = true; ante(); }
    else if (b.dataset.vm) { c.momenti.splice(+b.dataset.vm, 1); moms(); ante(); }
    else if (b.classList.contains("am")) { c.momenti.push({ id: "m" + Date.now().toString(36).slice(-7), n: "" }); moms(); $$("[data-m]").pop().focus(); }
    else if (b.classList.contains("ind")) apriSocial(gia.id, gia.token);
  };
  f.onsubmit = async e => {
    e.preventDefault(); const err = $(".errore", f), b = $(".salva .btn"); err.textContent = "";
    if (!c.nome.trim()) { err.textContent = "Manca il nome del bambino o della bambina."; f.nome.focus(); return; }
    const p = f.parola.value.trim(), toglie = f.togliparola && f.togliparola.checked; if (p && p.length < 4) { err.textContent = "La parola segreta deve avere almeno 4 caratteri."; f.parola.focus(); return; }
    c.momenti = c.momenti.filter(m => m.n.trim()); b.disabled = true; b.textContent = "Un attimo…";
    const parola = toglie ? "" : p ? p : gia ? undefined : "";
    try {
      let id = gia && gia.id, token = gia && gia.token;
      if (!gia) { const r = await api("POST", "", { json: { cfg: c, parola } }); id = r.id; token = r.token; ricorda(id, token, c.nome, parola || ""); }
      S = Object.assign({ id, token }, statoDi(id));
      if (Object.keys(nuove).length) { if (!gia) await api("POST", `/${id}/entra`, { json: { nome: c.chi || "La famiglia", rel: "famiglia" } }); for (const k in nuove) c[k] = (await api("POST", `/${id}/foto?t=c&w=${nuove[k].w}&h=${nuove[k].h}`, { bin: nuove[k].bin })).f; }
      if (gia || Object.keys(nuove).length) await api("PUT", "/" + id, { json: { cfg: c, parola: gia ? parola : undefined } });
      ricorda(id, token, c.nome, parola); 
      if (gia) { pop("Modifiche salvate"); apriSocial(id, token); } else paginaPronto(c, id, token, parola, true);
    } catch (x) { err.textContent = x instanceof Errore ? x.message : "Qualcosa non ha funzionato. Riprova."; if (!(x instanceof Errore)) console.error(x); b.disabled = false; b.textContent = gia ? "Salva le modifiche" : "Crea il social"; }
  };
  scrollTo(0, 0);
}
function pezziLink(c, id, token, parola) {
  const l = linkOspiti(id), t = messaggio(c, id, parola);
  return { html: `<div class="carta"><h2>Per gli invitati</h2><p>Manda questo link nel gruppo della famiglia, oppure fai inquadrare il codice QR alla festa.</p><div class="linko">${esc(l)}</div>
      <a class="btn wa l" href="${esc(waLink(t))}" target="_blank" rel="noopener">${ic("wa")}Manda su WhatsApp</a><button class="btn ch l cl">${ic("copia")}Copia il messaggio</button><img class="qr" src="${qrDi(l)}" alt="Codice QR per entrare nel social"><button class="btn ch l sq">${ic("scarica")}Scarica il codice QR</button></div>
    <div class="carta"><h2>Solo per voi</h2><p>Questo link è la chiave di casa: chi ce l'ha può togliere foto e chiudere il social. Tienilo per te e per l'altro genitore.</p><div class="linko">${esc(linkFamiglia(id, token))}</div>
      <a class="btn ch l" href="${esc(waLink("Il nostro link per gestire il social di " + c.nome + " (da non mandare agli invitati):\n" + linkFamiglia(id, token)))}" target="_blank" rel="noopener">${ic("wa")}Salvatelo su WhatsApp</a><button class="btn ch l cf">${ic("copia")}Copia il link della famiglia</button></div>`,
    attiva(r) { $(".cl", r).onclick = () => copia(t, "Messaggio copiato"); $(".cf", r).onclick = () => copia(linkFamiglia(id, token), "Link della famiglia copiato"); $(".sq", r).onclick = () => scaricaBlob(qrDi(l, 1400), "QR social " + nomeFile(c.nome) + ".png"); } };
}
const nomeFile = s => String(s).replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "battesimo";
function paginaPronto(c, id, token, parola) {
  const p = pezziLink(c, id, token, parola); app.innerHTML = `<div class="centro">${avvisoProva()}<div class="eroe"><h1>Il social di ${esc(c.nome)} è pronto</h1><p>Mancano solo le persone. Entra e metti la prima foto: gli altri faranno lo stesso.</p></div><button class="btn l en">Entra nel social</button>${p.html}</div>`;
  p.attiva(app); $(".en").onclick = () => apriSocial(id, token); scrollTo(0, 0);
}

/* =====================  ENTRARE  ===================== */
const statoDi = id => { const x = M.get("io_" + id, null) || { did: nuovoDid() }; if (!x.salvato) { x.salvato = 1; M.set("io_" + id, x); } return { did: x.did, k: x.k || "", nome: x.nome || "", rel: x.rel || "" }; };
const salvaStato = () => { if (!DEMO) M.set("io_" + S.id, { did: S.did, k: S.k, nome: S.nome, rel: S.rel, salvato: 1 }); };
async function apriSocial(id, token) {
  fermaGiro(); DEMO = false; const mio = M.get("miei", []).find(x => x.id === id);
  S = Object.assign({ id, token: token || (mio && mio.token) || "" }, statoDi(id));
  metti(id); app.innerHTML = `<div class="att">Un momento…</div>`;
  let i; try { i = await api("GET", "/" + id); } catch (e) { return paginaErrore(e); }
  if (S.token && !i.famiglia) { S.token = ""; } if (i.famiglia) ricorda(id, S.token, i.nome);
  tinta(i.colore); document.title = "Il battesimo di " + i.nome; S.info = i;
  try { if (S.nome) { await scarica(true); return paginaSocial(); } } catch (e) { if (e.stato !== 401) return paginaErrore(e); }
  porta(i);
}
function metti(id) { try { if (LOCALE) { if (location.hash !== "#/s/" + id) history.replaceState(null, "", location.href.split("#")[0] + "#/s/" + id); } else if (!location.pathname.endsWith("/s/" + id) || location.hash) history.replaceState(null, "", linkOspiti(id)); } catch { /* niente */ } }
function paginaErrore(e) { app.innerHTML = `<div class="centro"><div class="eroe"><img src="immagini/angelo.webp" alt=""><h1>${e.stato === 0 ? "Non c'è connessione" : "Qui non c'è nessuno"}</h1><p>${esc(e.message)}</p></div><button class="btn l">Riprova</button></div>`; $(".btn").onclick = () => S ? apriSocial(S.id, S.token) : avvia(); }
function porta(i) {
  const mio = S.token ? M.get("miei", []).find(x => x.id === S.id) : null; let rel = S.rel || (S.token ? "" : "");
  app.innerHTML = `<div class="porta"><div class="carta">${testata(i)}<form novalidate><p style="text-align:center;margin-bottom:18px">${S.token ? "Come vi vedranno gli invitati?" : `Ti aspettiamo qui: carica le tue foto, guarda quelle degli altri e lascia un pensiero.${i.chi ? `<span class="scr" style="display:block;font-size:27px;margin-top:6px">${esc(i.chi)}</span>` : ""}`}</p>
    <label class="c"><b>Il tuo nome</b><input type="text" name="nome" maxlength="40" value="${esc(S.nome)}" autocomplete="name" placeholder="${S.token ? "Elena" : "Zia Paola"}"></label>
    <div class="c"><span class="t">Chi sei per ${esc(i.nome)}?</span><div class="scelte">${SOCIAL.RELAZIONI.filter(r => r !== "famiglia" && (S.token || (r !== "mamma" && r !== "papà"))).map(r => `<button type="button" class="chip" data-r="${r}" aria-pressed="${r === rel}">${r}</button>`).join("")}</div></div>
    ${i.parola && !S.token ? `<label class="c"><b>La parola segreta</b><input type="text" name="parola" autocomplete="off" autocapitalize="none" spellcheck="false"><small>È nel messaggio che hai ricevuto con il link.</small></label>` : ""}
    <button class="btn l">Entra</button><p class="errore" role="alert"></p>
    <p class="mut pic">Le foto le vede solo chi entra da questo link. Carica quelle in cui le persone sono d'accordo. <button type="button" class="info" style="text-decoration:underline;min-height:30px">Come usiamo foto e nome</button></p></form></div></div>`;
  const f = $("form"); f.onclick = e => { const b = e.target.closest("[data-r]"); if (b) { rel = rel === b.dataset.r ? "" : b.dataset.r; $$("[data-r]").forEach(x => x.setAttribute("aria-pressed", x.dataset.r === rel)); } if (e.target.closest(".info")) informativa(); };
  f.onsubmit = async e => { e.preventDefault(); const er = $(".errore"), b = $("form>.btn"); er.textContent = ""; b.disabled = true;
    try { const r = await api("POST", `/${S.id}/entra`, { json: { nome: f.nome.value, rel, parola: f.parola ? f.parola.value : (mio && mio.parola) || "" } }); S.k = r.k; S.nome = f.nome.value.trim(); S.rel = rel; salvaStato(); await scarica(true); paginaSocial(); scrollTo(0, 0); }
    catch (x) { er.textContent = x.message; b.disabled = false; } };
}
function informativa() {
  foglio("Come usiamo foto e nome", `<div style="display:grid;gap:12px"><p><b>Chi le vede.</b> Solo chi ha il link del social${S && S.info && S.info.parola ? " e la parola segreta" : ""}. I motori di ricerca non possono mostrarlo.</p><p><b>Cosa resta salvato.</b> Il nome che scrivi, le foto, i cuori e i commenti. Il luogo e i dati dello scatto vengono tolti dalla foto prima dell'invio.</p><p><b>Per quanto.</b> Il social resta aperto 12 mesi dal battesimo. Dopo altri 30 giorni viene eliminato con tutte le foto.</p><p><b>Come togliere una foto.</b> Le tue le togli quando vuoi. Se sei in una foto di un altro, toccane i tre puntini e scegli «Chiedi di toglierla»: la famiglia riceve l'avviso.</p><p>Per qualsiasi richiesta scrivi a <a href="mailto:${AIUTO}">${AIUTO}</a>. Leggi l'<a href="${PRIVACY}" target="_blank" rel="noopener">informativa completa</a>.</p></div>`);
}
/* l'esempio */
async function apriEsempio(comeFam) {
  fermaGiro(); DEMO = true; const id = "esempiosocia"; if (!(await banca.get("d/" + id))) await banca.set("d/" + id, JSON.stringify(ESEMPIO.documento(shaLocale)));
  S = { id, did: comeFam ? ESEMPIO.didFam : ESEMPIO.did, token: comeFam ? ESEMPIO.token : "", k: "", nome: comeFam ? "Elena" : "Sofia", rel: comeFam ? "mamma" : "amica" };
  try { if (location.hash !== "#esempio") history.replaceState(null, "", location.href.split("#")[0] + "#esempio"); } catch { /* niente */ }
  S.info = await api("GET", "/" + id); tinta(S.info.colore); document.title = "Il battesimo di Ginevra · esempio"; await scarica(true); paginaSocial(); scrollTo(0, 0);
}

/* =====================  IL SOCIAL  ===================== */
async function scarica(tutto) {
  const r = await api("GET", `/${S.id}/bacheca?r=${tutto || !S.r ? 0 : S.r}`); if (r.uguale) return null;
  if (!S.post || tutto) S.post = new Map(); const cambiati = new Set();
  for (const p of r.post) { S.post.set(p.id, p); cambiati.add(p.id); }
  for (const id of [...S.post.keys()]) if (!r.ids.includes(id)) S.post.delete(id);
  Object.assign(S, { r: r.r, ids: r.ids, gente: r.gente, io: r.io, famiglia: r.famiglia, usate: r.usate, limite: r.limite, scade: r.scade, finito: r.finito }); if (r.cfg) { S.cfg = r.cfg; S.parola = r.parola; tinta(S.cfg.colore); } if (r.k !== undefined && r.k !== S.k) { S.k = r.k; salvaStato(); }
  return cambiati;
}
const lista = () => S.ids.map(i => S.post.get(i)).filter(Boolean);
const tutteFoto = m => lista().filter(p => p.ok && p.f.length && (!m || p.m === m)).flatMap(p => p.f.map((x, i) => ({ p, f: x[0], w: x[1], h: x[2], i })));
const nomeMom = id => (S.cfg.momenti.find(m => m.id === id) || {}).n;
const io = () => S.gente.find(g => g.d === S.io) || { n: S.nome, av: "", rel: S.rel };
const puoScrivere = () => !S.finito && (S.cfg.aperto || S.famiglia);

function paginaSocial() {
  S.vista = S.vista || "bacheca"; S.filtro = "";
  const V = [["bacheca", "casa", "Bacheca"], ["foto", "griglia", "Foto"], ["", "", ""], ["gente", "gente", "Invitati"], ["novita", "cuore", "Per te"]];
  app.innerHTML = `${DEMO ? `<div class="demo"><span>Questo è un esempio: persone e foto sono inventate.</span><button data-a="demovista">${S.famiglia ? "Guardalo da invitato" : "Guardalo da mamma"}</button><button data-a="esci">Crea il tuo</button></div>` : ""}
    <div class="alto"><div><button class="scr" data-v="bacheca">${esc(S.cfg.nome)}</button><nav class="schede" aria-label="Sezioni">${V.filter(v => v[0]).map(v => `<button data-v="${v[0]}">${ic(v[1])}${v[2]}</button>`).join("")}</nav>
      <button class="tondo" data-a="schermo" aria-label="Proietta le foto alla festa" title="Proietta le foto">${ic("schermo")}</button>${S.famiglia ? `<button class="tondo" data-a="gestisci" aria-label="Gestisci il social" title="Gestisci">${ic("ingranaggio")}<span class="badge" id="bg" hidden></span></button>` : ""}<button class="tondo" data-a="profilo" aria-label="Il tuo profilo" id="ioav"></button></div></div>
    <main class="pag" id="v"></main>
    <nav class="basso" aria-label="Sezioni">${V.map(v => v[0] ? `<button data-v="${v[0]}">${ic(v[1])}<span style="position:relative">${v[2]}</span></button>` : `<button class="ag" data-a="nuovo" aria-label="Aggiungi foto"><span>${ic("piu")}</span></button>`).join("")}</nav>`;
  disegna(); avviaGiro();
}
function disegna() {
  const v = S.vista; $$(".schede [data-v],.basso [data-v]").forEach(b => { const si = b.dataset.v === v; si ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); const n = { bacheca: "casa", foto: "griglia", gente: "gente", novita: "cuore" }[b.dataset.v]; b.querySelector(".i").outerHTML = ic(si ? n + "p" : n); });
  $("#ioav").innerHTML = av(io(), "s"); segnalini(); ({ bacheca: vBacheca, foto: vFoto, gente: vGente, novita: vNovita })[v]();
}
function segnalini() {
  if ($("#bg")) { const n = lista().filter(p => !p.ok || p.sg).length; $("#bg").hidden = !n; $("#bg").textContent = n; }
  const n = novita().filter(x => x.at > M.get("visto_" + S.id, 0)).length; $$('[data-v=novita]').forEach(b => { $$(".badge", b).forEach(x => x.remove()); if (n && S.vista !== "novita") b.insertAdjacentHTML("beforeend", `<span class="badge" style="position:static;margin-top:${b.closest(".basso") ? "-52px;margin-left:28px" : "0"}">${n > 99 ? "99" : n}</span>`); });
}
const conti = () => { const f = tutteFoto().length, c = lista().reduce((n, p) => n + p.c.length, 0); return `<div class="conti"><div><b>${f}</b><span>foto</span></div><div><b>${S.gente.length}</b><span>${S.gente.length === 1 ? "persona" : "persone"}</span></div><div><b>${c}</b><span>${c === 1 ? "cuore" : "cuori"}</span></div></div>`; };
const cerchi = () => S.cfg.momenti.map(m => { const f = tutteFoto(m.id); return { m, f }; });
function vBacheca() {
  const L = lista(), mm = cerchi();
  $("#v").innerHTML = `${testata(S.cfg, conti())}<div class="momenti col">${mm.map(x => `<button data-storia="${x.m.id}"><span class="an ${x.f.length ? "" : "v"}"><span>${x.f.length ? img(x.f[0].f, "p", "") : ic("piu")}</span></span>${esc(x.m.n)}</button>`).join("")}</div>
  <div class="tre"><aside class="lato"><div class="carta" style="text-align:center"><h2>Aprilo sul telefono</h2><p class="mut pic">Inquadra il codice: da lì carichi le foto in un attimo.</p><img class="qr" style="width:170px" src="${qrDi(linkQr(), 500)}" alt="Codice QR per entrare dal telefono">${puoScrivere() ? `<button class="btn l" data-a="nuovo" style="margin-top:14px">${ic("foto")}Aggiungi foto</button>` : ""}</div></aside>
  <div class="col">${puoScrivere() ? `<div class="scrivi">${av(io())}<button class="campo" data-a="pensiero">Lascia un pensiero…</button><button class="tondo" data-a="nuovo" aria-label="Aggiungi foto">${ic("immagini")}</button></div>` : `<div class="avv" style="margin:12px 14px"><span>${S.finito ? "Il social si è chiuso il " + new Date(S.scade).toLocaleDateString("it-IT") + ": si può guardare e scaricare ancora per 30 giorni." : "La famiglia ha chiuso i caricamenti. Puoi guardare tutto, mettere cuori e commentare."}</span></div>`}
  ${S.cfg.benvenuto ? `<div class="benv">${esc(S.cfg.benvenuto)}${S.cfg.chi ? `<div class="scr">${esc(S.cfg.chi)}</div>` : ""}</div>` : ""}
  <div id="feed">${L.map(post).join("")}</div>${L.length ? "" : `<div class="vuoto"><img src="immagini/angelo${(TINTE[S.cfg.colore] || TINTE.celeste)[5]}.webp" alt=""><h2>Ancora nessuna foto</h2><p>Rompi il ghiaccio tu: dopo la prima, arrivano tutte le altre.</p>${puoScrivere() ? `<button class="btn" data-a="nuovo">${ic("foto")}Metti la prima foto</button>` : ""}</div>`}</div>
  <aside class="lato"><div class="carta"><h2>Chi c'è</h2>${ordinaGente().slice(0, 8).map(g => `<div class="r">${av(g, "s")}<span>${esc(g.n)}<br><span class="mut pic">${esc([g.rel, g.foto ? quanti(g.foto, "foto", "foto") : ""].filter(Boolean).join(" · "))}</span></span></div>`).join("")}<button class="btn ch l" data-v="gente" style="margin-top:10px">Vedi tutti</button></div></aside></div>`;
  $$(".nastro").forEach(ascoltaNastro);
}
function post(p) {
  const mio = p.c.some(x => x[0] === S.io), n = p.f.length, r = n ? Math.max(.8, Math.min(1.6, p.f[0][1] / p.f[0][2])) : 1, altri = p.c.filter(x => x[0] !== S.io), k = p.k.slice(-2);
  const piace = !p.c.length ? "" : mio ? (altri.length ? `Piace a te e ${altri.length === 1 ? "a " + esc(altri[0][1]) : "ad altri " + altri.length}` : "Piace a te") : altri.length === 1 ? `Piace a ${esc(altri[0][1])}` : `Piace a ${esc(altri[altri.length - 1][1])} e ${altri.length === 2 ? "a " + esc(altri[0][1]) : "ad altri " + (altri.length - 1)}`;
  return `<article class="post" data-p="${p.id}"><header>${av(p)}<div><b>${esc(p.n)}</b>${p.fam ? '<span class="fam">famiglia</span>' : ""}<div class="pic">${esc([p.rel, quando(p.at)].filter(Boolean).join(" · "))}</div></div><button class="tondo" data-a="menu" aria-label="Altre azioni sul post di ${esc(p.n)}">${ic("punti")}</button></header>
  ${!p.ok ? `<div class="avv">${S.famiglia ? `<span>In attesa del vostro ok: per ora la vedete solo voi.</span><button data-a="approva">Pubblica</button>` : `<span>${ic("orologio").replace('class="i"', 'class="i" style="display:inline-block;vertical-align:-6px;margin-right:6px"')}Si vedrà appena la famiglia dà l'ok.</span>`}</div>` : S.famiglia && p.sg ? `<div class="avv"><span>${quanti(p.sg, "persona ha", "persone hanno")} chiesto di togliere questo post.</span><button data-a="approva">Va bene così</button></div>` : ""}
  ${n ? `<div class="giro"><div class="nastro" style="--r:${r.toFixed(3)}">${p.f.map((x, i) => `<div data-foto="${i}">${img(x[0], "m", "Foto di " + p.n + (p.t ? ": " + p.t.slice(0, 80) : ""))}</div>`).join("")}</div>${n > 1 ? `<span class="n">1/${n}</span><button class="fr a" data-a="indietro" aria-label="Foto precedente">${ic("sx")}</button><button class="fr b" data-a="avanti" aria-label="Foto successiva">${ic("dx")}</button>` : ""}</div>${n > 1 ? `<div class="pun">${p.f.map((_, i) => `<i class="${i ? "" : "si"}"></i>`).join("")}</div>` : ""}` : `<div class="ded ${p.s} ${p.t.length > 160 ? "lun" : ""}" data-foto="-1">${esc(p.t)}</div>`}
  <div class="az"><button data-a="cuore" class="${mio ? "si" : ""}" aria-pressed="${mio}" aria-label="Mi piace">${ic(mio ? "cuorep" : "cuore")}${p.c.length || ""}</button><button data-a="commenti" aria-label="Commenti">${ic("commento")}${p.k.length || ""}</button>${p.m && nomeMom(p.m) ? `<button class="mo" data-storia="${p.m}">${esc(nomeMom(p.m))}</button>` : ""}</div>
  <div class="sotto">${piace ? `<button class="piace" data-a="piace">${piace}</button>` : ""}${n && p.t ? `<p class="tx"><b>${esc(p.n)}</b> ${esc(p.t)}</p>` : ""}${p.k.length > 2 ? `<button data-a="commenti">Vedi tutti i ${p.k.length} commenti</button>` : ""}${k.map(c => `<p class="tx"><b>${esc(c.n)}</b> ${esc(c.t)}</p>`).join("")}${S.finito ? "" : `<button data-a="commenti">Scrivi un commento…</button>`}</div></article>`;
}
function ascoltaNastro(n) { const a = n.closest(".post"); let t; n.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { const i = Math.round(n.scrollLeft / n.clientWidth); const l = $(".n", a); if (l) l.textContent = (i + 1) + "/" + n.children.length; $$(".pun i", a).forEach((x, j) => x.classList.toggle("si", j === i)); }, 60); }, { passive: true }); }
function ridisegnaPost(id) { const a = $(`[data-p="${id}"]`), p = S.post.get(id); if (!a || !p) return; const s = $(".nastro", a), x = s ? s.scrollLeft : 0; const t = document.createElement("div"); t.innerHTML = post(p); const b = t.firstElementChild; a.replaceWith(b); const m = $(".nastro", b); if (m) { m.style.scrollSnapType = "none"; m.scrollLeft = x; m.style.scrollSnapType = ""; ascoltaNastro(m); m.dispatchEvent(new Event("scroll")); } }
function applica(c) {
  if (!c || !S.cfg) return; segnalini();
  if (S.vista !== "bacheca") { const y = scrollY; disegna(); scrollTo(0, y); return; }
  const sch = $$("#feed>[data-p]").map(x => x.dataset.p), nuovi = S.ids.filter(i => !sch.includes(i));
  const altri = nuovi.filter(i => !S.post.get(i).mio);
  if (!sch.length || !altri.length || scrollY < 320) { const y = scrollY; vBacheca(); scrollTo(0, y); return; }
  sch.forEach(i => { if (!S.post.has(i)) $(`[data-p="${i}"]`).remove(); else if (c.has(i)) ridisegnaPost(i); });
  if (!$(".nuove")) { const b = document.createElement("button"); b.className = "btn nuove"; b.onclick = () => { b.remove(); vBacheca(); scrollTo({ top: 0, behavior: "smooth" }); }; document.body.append(b); } $(".nuove").textContent = altri.length === 1 ? "C'è una novità" : `Ci sono ${altri.length} novità`;
}
/* aggiornamenti: spesso mentre si guarda, poi sempre più di rado (ogni richiesta consuma il piano del sito) */
let giroT = 0, ultimo = Date.now(); ["pointerdown", "keydown", "scroll"].forEach(e => addEventListener(e, () => { const f = Date.now() - ultimo > 6e4; ultimo = Date.now(); if (f && giroT) giro(); }, { passive: true }));
const fermaGiro = () => { clearTimeout(giroT); giroT = 0; $$(".nuove").forEach(x => x.remove()); };
function avviaGiro() { clearTimeout(giroT); const q = Date.now() - ultimo; giroT = setTimeout(giro, S.schermo ? 2e4 : LOCALE || DEMO ? 5e3 : q < 12e4 ? 2e4 : q < 6e5 ? 6e4 : 3e5); }
async function giro() { if (!S || !S.cfg) return; if (!document.hidden && !S.occupato) { try { applica(await scarica()); } catch (e) { if ([401, 403, 404, 410].includes(e.stato)) { fermaGiro(); return paginaErrore(e); } } } avviaGiro(); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && giroT) giro(); });
const ricarica = async () => applica(await scarica());

function vFoto() {
  const f = tutteFoto(S.filtro); $("#v").innerHTML = `<div class="filtri"><button class="chip" data-f="" aria-pressed="${!S.filtro}">Tutte</button>${cerchi().filter(x => x.f.length).map(x => `<button class="chip" data-f="${x.m.id}" aria-pressed="${S.filtro === x.m.id}">${esc(x.m.n)}</button>`).join("")}</div>
  ${f.length ? `<div class="griglia">${f.map((x, i) => `<button data-gr="${i}" aria-label="Foto di ${esc(x.p.n)}">${img(x.f, "p", "")}${x.p.c.length && !x.i ? `<span>${ic("cuorep")}${x.p.c.length}</span>` : ""}</button>`).join("")}</div>` : `<div class="vuoto"><h2>Ancora nessuna foto</h2><p>Quando qualcuno ne carica una, la trovi qui.</p></div>`}`;
}
const ordinaGente = () => S.gente.slice().sort((a, b) => (b.fam - a.fam) || (b.foto - a.foto) || a.at - b.at);
function vGente() {
  $("#v").innerHTML = `<div class="col"><div class="gente"><h2 style="padding:14px 4px 4px">${quanti(S.gente.length, "persona", "persone")}</h2>${S.famiglia ? `<button class="btn l" data-a="invita" style="margin:8px 0">${ic("wa")}Invita altre persone</button>` : ""}
  ${ordinaGente().map(g => `<div class="pers ${g.fuori ? "fuori" : ""}">${av(g)}<div><b>${esc(g.n)}</b>${g.d === S.io ? ' <span class="mut">(tu)</span>' : ""}${g.fam ? '<span class="fam">famiglia</span>' : ""}<div class="mut pic">${esc([g.rel, g.fuori ? "fuori dal social" : g.foto ? quanti(g.foto, "foto", "foto") : "ancora nessuna foto"].filter(Boolean).join(" · "))}</div></div>${S.famiglia && !g.fam && g.d !== S.io ? `<button class="tondo" data-pers="${g.d}" aria-label="Azioni su ${esc(g.n)}">${ic("punti")}</button>` : ""}</div>`).join("")}</div></div>`;
}
function novita() { const o = []; for (const p of lista()) { if (p.mio) { p.c.forEach(c => c[0] !== S.io && o.push({ p, at: c[2], n: c[1], d: c[0], t: p.f.length ? "ha messo un cuore alla tua foto" : "ha messo un cuore al tuo pensiero" })); } const c0 = p.mio || p.k.some(k => k.mio); if (c0) p.k.forEach(k => !k.mio && o.push({ p, at: k.at, n: k.n, d: k.d, t: "ha commentato: " + k.t, com: 1 })); } return o.sort((a, b) => b.at - a.at); }
function vNovita() {
  const n = novita(); M.set("visto_" + S.id, Date.now()); segnalini();
  $("#v").innerHTML = `<div class="col"><div class="gente"><h2 style="padding:14px 4px 4px">Per te</h2>${n.slice(0, 80).map(x => { const g = S.gente.find(y => y.d === x.d) || { n: x.n }; return `<button class="pers" style="width:100%;text-align:left" data-vai="${x.p.id}" ${x.com ? 'data-com="1"' : ""}>${av(g)}<span style="flex:1;min-width:0;line-height:1.35;overflow-wrap:anywhere"><b>${esc(x.n)}</b> ${esc(x.t.slice(0, 120))}<br><span class="mut pic">${quando(x.at)}</span></span>${x.p.f.length ? `<span class="av" style="border-radius:10px">${img(x.p.f[0][0], "p", "")}</span>` : ""}</button>`; }).join("") || `<div class="vuoto" style="border-radius:22px"><h2>Qui arrivano i tuoi cuori</h2><p>Quando qualcuno mette un cuore o commenta una tua foto, lo trovi qui.</p></div>`}</div></div>`;
}

/* ---------- tocchi ---------- */
let tocco = { t: 0 };
document.addEventListener("click", e => {
  if (!S || !S.cfg) return; const t = e.target, b = t.closest("button,[data-foto]"); if (!b) return; const a = b.closest("[data-p]"), p = a && S.post.get(a.dataset.p), d = b.dataset;
  if (d.v) { S.vista = d.v; $$(".nuove").forEach(x => x.remove()); disegna(); return scrollTo(0, 0); }
  if (d.storia) return storia(d.storia);
  if (d.f !== undefined && b.classList.contains("chip") && b.closest(".filtri")) { S.filtro = d.f; return vFoto(); }
  if (d.gr) return visore(tutteFoto(S.filtro), +d.gr);
  if (d.pers) return menuPersona(d.pers);
  if (d.vai) { const q = S.post.get(d.vai); if (d.com) return commenti(q); return q.f.length ? visore(q.f.map((x, i) => ({ p: q, f: x[0], i })), 0) : commenti(q); }
  if (d.foto !== undefined && p) { const ora = Date.now(); if (ora - tocco.t < 320 && tocco.p === p.id) { clearTimeout(tocco.a); tocco.t = 0; const g = a.querySelector(".giro,.ded"); g.style.position = "relative"; g.insertAdjacentHTML("beforeend", `<span class="vola">${ic("cuorep")}</span>`); setTimeout(() => $$(".vola", document).forEach(x => x.remove()), 900); if (!p.c.some(x => x[0] === S.io)) cuore(p, true); return; } tocco = { t: ora, p: p.id }; if (d.foto >= 0) tocco.a = setTimeout(() => visore(p.f.map((x, i) => ({ p, f: x[0], i })), +d.foto), 330); return; }
  const z = d.a; if (!z) return;
  if (z === "avanti" || z === "indietro") { const n = $(".nastro", a); return n.scrollBy({ left: n.clientWidth * (z === "avanti" ? 1 : -1), behavior: "smooth" }); }
  if (z === "cuore") return cuore(p, !p.c.some(x => x[0] === S.io));
  if (z === "commenti") return commenti(p); if (z === "piace") return chiPiace(p); if (z === "menu") return menuPost(p); if (z === "approva") return approva(p);
  if (z === "nuovo") return componi(true); if (z === "pensiero") return componi(false); if (z === "profilo") return profilo(); if (z === "gestisci") return gestisci(); if (z === "invita") return invita(); if (z === "schermo") return proietta();
  if (z === "demovista") return apriEsempio(!S.famiglia); if (z === "esci") { DEMO = false; fermaGiro(); try { history.replaceState(null, "", location.href.split("#")[0]); } catch { /* niente */ } return paginaFamiglia(); }
});
async function cuore(p, su, dopo) {
  if (S.finito) return pop("Il social è chiuso: si può solo guardare."); const v = p.c.slice(); p.c = p.c.filter(x => x[0] !== S.io); if (su) p.c.push([S.io, io().n, Date.now()]); ridisegnaPost(p.id); if (dopo) dopo();
  try { await api("POST", `/${S.id}/post/${p.id}/cuore`, { json: { su } }); } catch (e) { const q = S.post.get(p.id); if (q) { q.c = v; ridisegnaPost(p.id); if (dopo) dopo(); } guai(e); }
}
async function approva(p) { try { await api("POST", `/${S.id}/post/${p.id}/approva`, { json: {} }); await ricarica(); pop("Fatto: ora la vedono tutti"); } catch (e) { guai(e); } }
function chiPiace(p) { foglio("Piace a", p.c.slice().reverse().map(c => { const g = S.gente.find(x => x.d === c[0]) || { n: c[1] }; return `<div class="com" style="align-items:center">${av(g)}<div><b>${esc(g.n)}</b><div class="mut">${esc(g.rel || "")}</div></div></div>`; }).join("")); }
function menuPost(p) {
  const x = foglio("Questo post", `<div class="voci">${p.f.length ? `<button data-z="salva">${ic("scarica")}<span>${p.f.length > 1 ? "Salva le foto" : "Salva la foto"}</span></button>` : ""}${p.mio || S.famiglia ? `<button class="ros" data-z="togli">${ic("cestino")}<span>Togli il post</span></button>` : ""}${!p.mio && !S.famiglia ? `<button data-z="segnala" ${p.segnalato ? "disabled" : ""}>${ic("bandiera")}<span>${p.segnalato ? "Richiesta già mandata" : "Chiedi di toglierla"}<small>La famiglia riceve l'avviso e decide. Chi l'ha caricata non sa che sei stato tu.</small></span></button>` : ""}${S.famiglia && !p.mio && !p.fam ? `<button class="ros" data-z="blocca">${ic("blocca")}<span>Chiudi l'accesso a ${esc(p.n)}</span></button>` : ""}</div>`);
  x.el.addEventListener("click", async e => { const z = (e.target.closest("[data-z]") || { dataset: {} }).dataset.z; if (!z) return; x.chiudi();
    if (z === "salva") return salvaFoto(p.f.map(y => ({ p, f: y[0] })));
    if (z === "blocca") return blocca(p.d, p.n, true);
    try { if (z === "segnala") { await api("POST", `/${S.id}/post/${p.id}/segnala`, { json: {} }); await ricarica(); pop("La famiglia ha ricevuto la richiesta"); }
      if (z === "togli" && await chiedi("Togliere il post?", "Spariscono anche le foto, i cuori e i commenti. Non si può tornare indietro.", "Togli")) { await api("DELETE", `/${S.id}/post/${p.id}`); await ricarica(); pop("Post tolto"); } } catch (er) { guai(er); } });
}
async function blocca(d, n, su) { try { if (su && !(await chiedi("Chiudere l'accesso?", `${n} non potrà più guardare né scrivere. Le sue foto restano: se vuoi, toglile una per una.`, "Chiudi l'accesso"))) return; await api("POST", `/${S.id}/blocca`, { json: { d, su } }); await ricarica(); pop(su ? n + " è fuori dal social" : n + " può rientrare"); } catch (e) { guai(e); } }
function menuPersona(d) { const g = S.gente.find(x => x.d === d), x = foglio(g.n, `<div class="voci"><button class="${g.fuori ? "" : "ros"}">${ic(g.fuori ? "ok" : "blocca")}<span>${g.fuori ? "Fai rientrare" : "Chiudi l'accesso"}</span></button></div>`); $(".voci button", x.el).onclick = () => { x.chiudi(); blocca(d, g.n, !g.fuori); }; }

/* ---------- commenti ---------- */
function commenti(p) {
  const riga = () => { const q = S.post.get(p.id) || p; return q.k.map(c => `<div class="com">${av(c, "s")}<div><div class="bol"><b>${esc(c.n)}</b>${c.fam ? '<span class="fam">famiglia</span>' : ""}<br>${esc(c.t)}</div><div class="pic"><span>${quando(c.at)}</span>${c.mio || S.famiglia ? `<button data-vc="${c.id}">Togli</button>` : ""}</div></div></div>`).join("") || `<p class="mut" style="text-align:center;padding:26px 0">Ancora nessun commento. Scrivi tu il primo.</p>`; };
  const x = foglio("Commenti", riga(), S.finito ? "" : `<form class="rispondi"><textarea rows="1" maxlength="300" placeholder="Scrivi un commento" aria-label="Il tuo commento"></textarea><button class="btn" aria-label="Manda" style="padding:0 17px">${ic("invia")}</button></form>`), corpo = $(".corpo", x.el), f = $("form", x.el);
  corpo.scrollTop = 1e6; corpo.onclick = async e => { const b = e.target.closest("[data-vc]"); if (!b) return; b.disabled = true; try { await api("DELETE", `/${S.id}/post/${p.id}/commenti/${b.dataset.vc}`); await ricarica(); corpo.innerHTML = riga(); } catch (er) { guai(er); } };
  if (!f) return; const t = $("textarea", f); if (matchMedia("(hover:hover)").matches) t.focus();
  t.oninput = () => { t.style.height = "auto"; t.style.height = Math.min(120, t.scrollHeight + 3) + "px"; }; t.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(hover:hover)").matches) { e.preventDefault(); f.requestSubmit(); } };
  f.onsubmit = async e => { e.preventDefault(); const v = t.value.trim(); if (!v) return; const b = $("button", f); b.disabled = true; try { await api("POST", `/${S.id}/post/${p.id}/commenti`, { json: { testo: v } }); t.value = ""; t.oninput(); await ricarica(); corpo.innerHTML = riga(); corpo.scrollTop = 1e6; } catch (er) { guai(er); } b.disabled = false; };
}

/* ---------- nuovo post ---------- */
async function componi(conFoto) {
  if (!puoScrivere()) return pop(S.finito ? "Il social è chiuso: si può solo guardare." : "La famiglia ha chiuso i caricamenti.");
  let file = [], mom = S.momentoScelto || "", sf = "s1", manda = false; if (conFoto) { file = await scegliFoto(true); if (!file.length) return; }
  const MAX = SOCIAL.LIMITI.fotoPerPost; if (file.length > MAX) { file = file.slice(0, MAX); pop("Fino a " + MAX + " foto per volta: ho tenuto le prime " + MAX); }
  const url = new Map(), u = f => url.get(f) || (url.set(f, URL.createObjectURL(f)), url.get(f));
  const x = foglio(conFoto ? "Le tue foto" : "Il tuo pensiero", `<div class="c mi"></div><label class="c"><b class="et"></b><textarea maxlength="600"></textarea></label><div class="c sfo"><span class="t">Sfondo</span><div class="scelte">${["s1", "s2", "s3", "s4"].map((s, i) => `<button type="button" class="${s}" data-s="${s}" aria-label="Sfondo ${i + 1}" style="width:48px;height:48px;border-radius:50%"></button>`).join("")}</div></div>
    ${S.cfg.momenti.length ? `<div class="c moz"><span class="t">In quale momento?</span><div class="scelte">${S.cfg.momenti.map(m => `<button type="button" class="chip" data-mo="${m.id}">${esc(m.n)}</button>`).join("")}</div></div>` : ""}`,
    `<div class="av2" hidden><p class="pic" style="margin-bottom:6px"></p><div class="barra" style="margin-bottom:12px"><i></i></div></div><button class="btn l pu">Pubblica</button>`, { via: () => { for (const v of url.values()) URL.revokeObjectURL(v); } }), r = x.el, t = $("textarea", r);
  const dis = () => { $(".mi", r).innerHTML = file.length ? `<div class="miniat">${file.map((f, i) => `<div><img src="${u(f)}" alt=""><button type="button" class="via" data-via="${i}" aria-label="Togli questa foto">${ic("chiudi")}</button></div>`).join("")}${file.length < MAX ? `<button type="button" class="piu" data-piu="1">${ic("piu")}Altre</button>` : ""}</div>` : `<button type="button" class="btn ch" data-piu="1">${ic("immagini")}Aggiungi foto</button>`;
    $(".et", r).textContent = file.length ? "Scrivi qualcosa (se vuoi)" : `Cosa vuoi dire a ${S.cfg.nome}?`; $(".sfo", r).hidden = !!file.length; if ($(".moz", r)) $(".moz", r).hidden = !file.length; $$("[data-s]", r).forEach(b => b.style.outline = b.dataset.s === sf ? "3px solid var(--pri)" : "1.5px solid var(--soft)"); $$("[data-mo]", r).forEach(b => b.setAttribute("aria-pressed", b.dataset.mo === mom)); };
  dis(); if (!conFoto) t.focus();
  r.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b || manda) return; const d = b.dataset;
    if (d.via) { file.splice(+d.via, 1); dis(); } if (d.piu) { file = file.concat(await scegliFoto(true)).slice(0, MAX); dis(); } if (d.s) { sf = d.s; dis(); } if (d.mo) { mom = mom === d.mo ? "" : d.mo; dis(); }
    if (b.classList.contains("pu")) {
      if (!file.length && !t.value.trim()) return pop("Scegli una foto o scrivi un pensiero");
      manda = true; S.occupato = true; b.disabled = true; const a2 = $(".av2", r); a2.hidden = !file.length;
      const id = S.id;
      try {
        const ids = b._ids || (b._ids = new Map());
        for (let i = 0; i < file.length; i++) { $("p", a2).textContent = `Carico la foto ${i + 1} di ${file.length}…`; $("i", a2).style.width = (i + .4) / file.length * 100 + "%"; if (!ids.has(file[i])) ids.set(file[i], await caricaFoto(file[i], "p")); $("i", a2).style.width = (i + 1) / file.length * 100 + "%"; }
        const z = await api("POST", `/${id}/post`, { json: { testo: t.value, foto: file.map(f => ids.get(f)), momento: file.length ? mom : "", sfondo: sf } });
        S.occupato = false; x.chiudi(); S.momentoScelto = mom; S.vista = "bacheca"; await scarica(); disegna(); scrollTo(0, 0); pop(z.attesa ? "Mandata! Si vedrà appena la famiglia dà l'ok" : file.length ? "Pubblicata" : "Il tuo pensiero è in bacheca");
      } catch (er) { S.occupato = false; manda = false; b.disabled = false; b.textContent = "Riprova"; a2.hidden = true; guai(er); }
    } });
}

/* ---------- foto a tutto schermo ---------- */
function visore(L, i) {
  if (!L.length) return; const n = document.createElement("div"); n.className = "nero"; n.setAttribute("role", "dialog"); n.setAttribute("aria-label", "Foto"); const x = mostra(n);
  const dis = () => { const q = L[i], p = S.post.get(q.p.id) || q.p, mio = p.c.some(c => c[0] === S.io);
    n.innerHTML = `<div class="su">${av(p, "s")}<div><b>${esc(p.n)}</b><div class="pic" style="opacity:.8">${quando(p.at)}${L.length > 1 ? ` · ${i + 1} di ${L.length}` : ""}</div></div><button class="tondo" data-b="salva" aria-label="Salva la foto">${ic("scarica")}</button><button class="tondo" data-b="x" aria-label="Chiudi">${ic("chiudi")}</button></div><div class="fo">${img(q.f, "g", "Foto di " + p.n, "")}${i ? `<button class="fr a" data-b="-1" aria-label="Precedente">${ic("sx")}</button>` : ""}${i < L.length - 1 ? `<button class="fr b" data-b="1" aria-label="Successiva">${ic("dx")}</button>` : ""}</div><div class="giu"><p>${esc(p.t)}</p><button data-b="cuore" class="${mio ? "si" : ""}" aria-label="Mi piace">${ic(mio ? "cuorep" : "cuore")}${p.c.length || ""}</button><button data-b="com" aria-label="Commenti">${ic("commento")}${p.k.length || ""}</button></div>`; };
  const vai = k => { if (L[i + k]) { i += k; dis(); } }; dis();
  n.addEventListener("click", e => { const b = (e.target.closest("[data-b]") || { dataset: {} }).dataset.b; if (!b) return; e.stopPropagation(); const p = S.post.get(L[i].p.id) || L[i].p; if (b === "x") x.chiudi(); else if (b === "salva") salvaFoto([L[i]]); else if (b === "cuore") cuore(p, !p.c.some(c => c[0] === S.io), dis); else if (b === "com") { x.chiudi(); commenti(p); } else vai(+b); });
  let sx = 0, sy = 0; n.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true }); n.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) vai(dx < 0 ? 1 : -1); else if (dy > 110) x.chiudi(); }, { passive: true });
  const tasti = e => { if (!n.isConnected) return removeEventListener("keydown", tasti); if (pila[pila.length - 1] !== x) return; if (e.key === "ArrowRight") vai(1); if (e.key === "ArrowLeft") vai(-1); }; addEventListener("keydown", tasti);
}
/* ---------- i momenti, uno dopo l'altro ---------- */
function storia(m) {
  const L = tutteFoto(m).reverse(); if (!L.length) { S.momentoScelto = m; return puoScrivere() ? componi(true) : pop("Qui non c'è ancora nessuna foto"); }
  let i = 0, t = 0, da = 0, resta = 0; const D = 5000, n = document.createElement("div"); n.className = "nero"; n.setAttribute("role", "dialog"); n.setAttribute("aria-label", nomeMom(m)); n.style.setProperty("--t", D + "ms");
  const x = mostra(n, { via: () => clearTimeout(t) }), parti = ms => { clearTimeout(t); da = Date.now(); resta = ms; t = setTimeout(() => vai(1), ms); };
  const dis = () => { const q = L[i], p = q.p, z = Math.max(0, Math.min(i - 12, L.length - 25)); n.classList.remove("fermata"); n.innerHTML = `<div class="tac">${L.slice(z, z + 25).map((_, j) => `<i class="${j + z < i ? "fatto" : j + z === i ? "ora" : ""}"></i>`).join("")}</div><div class="su">${av(p, "s")}<div><b>${esc(p.n)}</b> <span class="pic" style="opacity:.8">${quando(p.at)}</span><div class="pic" style="opacity:.8">${esc(nomeMom(m))}</div></div><button class="tondo" data-b="x" aria-label="Chiudi">${ic("chiudi")}</button></div><div class="fo">${img(q.f, "g", "Foto di " + p.n, "")}<button class="z a" data-b="-1" aria-label="Precedente"></button><button class="z b" data-b="1" aria-label="Successiva"></button></div><div class="giu"><p style="text-align:center">${esc(p.t)}</p></div>`; if (L[i + 1]) { const c = document.createElement("div"); c.hidden = true; c.innerHTML = img(L[i + 1].f, "g", "", ""); n.append(c); } parti(D); };
  const vai = k => { i += k; if (i >= L.length) return x.chiudi(); if (i < 0) i = 0; dis(); }; dis();
  let lungo = false, tt; n.addEventListener("pointerdown", e => { if (!e.target.closest(".z")) return; lungo = false; tt = setTimeout(() => { lungo = true; }, 260); clearTimeout(t); resta -= Date.now() - da; n.classList.add("fermata"); }); const su = () => { clearTimeout(tt); if (n.classList.contains("fermata")) { n.classList.remove("fermata"); parti(Math.max(400, resta)); } }; n.addEventListener("pointerup", su); n.addEventListener("pointercancel", su); n.addEventListener("contextmenu", e => e.preventDefault());
  n.addEventListener("click", e => { const b = (e.target.closest("[data-b]") || { dataset: {} }).dataset.b; e.stopPropagation(); if (b === "x") return x.chiudi(); if (b && !lungo) vai(+b); });
}
/* ---------- alla festa: le foto sul televisore o sul proiettore ---------- */
function proietta() {
  const n = document.createElement("div"); n.className = "nero sch mos"; n.setAttribute("role", "dialog"); n.setAttribute("aria-label", "Proiezione delle foto"); const l = linkQr(); let t, k = -1, visti = new Set(), sveglia, m;
  S.schermo = true; avviaGiro(); const x = mostra(n, { via: () => { clearTimeout(t); S.schermo = false; if (sveglia) sveglia.release().catch(() => {}); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } });
  n.innerHTML = `<div class="sf"></div><button class="tondo" aria-label="Chiudi la proiezione">${ic("chiudi")}</button><div class="fo"></div><div class="pie"><div><div class="scr">${esc(S.cfg.nome)}</div><p></p></div><div class="q"><img src="${qrDi(l, 500)}" alt="">Inquadra e aggiungi<br>la tua foto</div></div>`; $(".tondo", n).onclick = () => x.chiudi();
  if (n.requestFullscreen) n.requestFullscreen().catch(() => {}); try { navigator.wakeLock.request("screen").then(w => sveglia = w).catch(() => {}); } catch { /* niente */ }
  n.onpointermove = () => { n.classList.add("mos"); clearTimeout(m); m = setTimeout(() => n.classList.remove("mos"), 2500); }; n.onpointermove();
  const gira = () => { const L = tutteFoto().reverse(); if (!L.length) { $("p", n).textContent = "Le foto degli invitati compaiono qui appena arrivano."; t = setTimeout(gira, 4000); return; }
    let q = L.find(y => !visti.has(y.f) && visti.size); if (!q) { k = (k + 1) % L.length; q = L[k]; } if (!visti.size) L.forEach(y => visti.add(y.f)); visti.add(q.f);
    const c = document.createElement("div"); c.innerHTML = img(q.f, "g", "", ""); const im = c.firstElementChild; im.style.opacity = 0; const v = $$(".fo>img", n); $(".fo", n).append(im);
    const su = () => requestAnimationFrame(() => { im.style.opacity = 1; $(".sf", n).style.backgroundImage = `url("${im.src}")`; $("p", n).textContent = q.p.n + (q.p.t ? ": " + (q.p.t.length > 110 ? q.p.t.slice(0, 108) + "…" : q.p.t) : ""); v.forEach(y => { y.style.opacity = 0; setTimeout(() => y.remove(), 1200); }); });
    im.addEventListener("load", () => { if (im.src !== VUOTA) su(); }); if (im.complete && im.naturalWidth > 1) su(); t = setTimeout(gira, 6500); };
  gira();
}

/* ---------- salvare le foto ---------- */
async function byteFoto(f) { if (ESEMPIO.F[f]) { const r = await fetch("demo/" + ESEMPIO.F[f][0] + ".jpg"); return new Uint8Array(await r.arrayBuffer()); } if (LOCALE || DEMO) return new Uint8Array(await banca.get("f/" + S.id + "/" + f + ".g")); const r = await fetch(`api/social/${S.id}/foto/${f}?v=g${S.k ? "&k=" + S.k : ""}`); if (!r.ok) throw new Errore("Una foto non si scarica. Riprova.", r.status); return new Uint8Array(await r.arrayBuffer()); }
async function salvaFoto(L) {
  try { const fs = []; for (const [i, q] of L.entries()) fs.push(new File([await byteFoto(q.f)], `${nomeFile(S.cfg.nome)} ${nomeFile(q.p.n)}${L.length > 1 ? " " + (i + 1) : ""}.jpg`, { type: "image/jpeg" }));
    if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs }); return; } catch (e) { if (e.name === "AbortError") return; } }
    for (const f of fs) { scaricaBlob(f, f.name); await aspetta(250); } } catch (e) { DEMO ? pop("Nell'esempio aperto dal computer le foto non si salvano") : guai(e); }
}
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
function zip(voci) {
  const enc = new TextEncoder(), pezzi = [], centro = []; let pos = 0;
  for (const v of voci) {
    const nome = enc.encode(v.nome), b = v.dati; let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    const d = new Date(v.at), ora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), gio = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(10, ora, true); h.setUint16(12, gio, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, nome.length, true); pezzi.push(h.buffer, nome, b);
    const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint16(12, ora, true); e.setUint16(14, gio, true); e.setUint32(16, c, true); e.setUint32(20, b.length, true); e.setUint32(24, b.length, true); e.setUint16(28, nome.length, true); e.setUint32(42, pos, true); centro.push(e.buffer, nome); pos += 30 + nome.length + b.length;
  }
  const lc = centro.reduce((n, x) => n + x.byteLength, 0), f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, voci.length, true); f.setUint16(10, voci.length, true); f.setUint32(12, lc, true); f.setUint32(16, pos, true); return new Blob([...pezzi, ...centro, f.buffer], { type: "application/zip" });
}
async function scaricaTutto(b) {
  const L = lista().filter(p => p.ok).reverse(), F = L.flatMap(p => p.f.map(x => ({ p, f: x[0] }))), v = []; if (!L.length) return pop("Non c'è ancora niente da scaricare"); const s = $("small", b); b.disabled = true;
  try { for (const [i, q] of F.entries()) { s.textContent = `Preparo la foto ${i + 1} di ${F.length}…`; const m = nomeMom(q.p.m); v.push({ nome: `${m ? nomeFile(m) + "/" : ""}${String(i + 1).padStart(3, "0")} ${nomeFile(q.p.n)}.jpg`, dati: await byteFoto(q.f), at: q.p.at }); }
    const t = `Il battesimo di ${S.cfg.nome}${S.cfg.data ? " · " + dataLunga(S.cfg.data) : ""}\r\n\r\n` + L.map(p => `${p.n}${p.rel ? " (" + p.rel + ")" : ""}, ${new Date(p.at).toLocaleString("it-IT", { dateStyle: "long", timeStyle: "short" })}${p.f.length ? " · " + quanti(p.f.length, "foto", "foto") : ""}\r\n${p.t ? p.t.replace(/\n/g, "\r\n") + "\r\n" : ""}${p.c.length ? "Piace a: " + p.c.map(c => c[1]).join(", ") + "\r\n" : ""}${p.k.map(k => `   ${k.n}: ${k.t.replace(/\n/g, " ")}\r\n`).join("")}`).join("\r\n");
    v.push({ nome: "Pensieri e commenti.txt", dati: new TextEncoder().encode("\uFEFF" + t), at: Date.now() }); scaricaBlob(zip(v), `Battesimo di ${nomeFile(S.cfg.nome)}.zip`); s.textContent = "Fatto: guarda tra i download."; } catch (e) { s.textContent = DEMO ? "Nell'esempio aperto dal computer non si scarica." : "Non ha funzionato. Riprova."; if (!DEMO) guai(e); }
  b.disabled = false;
}

/* ---------- profilo e pannello della famiglia ---------- */
function profilo() {
  const g = io(); let rel = g.rel; const x = foglio("Il tuo profilo", `<div style="display:grid;justify-items:center;gap:10px;margin-bottom:18px"><span class="ri">${av(g, "g")}</span><button class="btn ch cf" type="button">${ic("foto")}${g.av ? "Cambia la tua foto" : "Metti la tua foto"}</button></div><label class="c"><b>Il tuo nome</b><input type="text" maxlength="40" value="${esc(g.n)}"></label><div class="c"><span class="t">Chi sei per ${esc(S.cfg.nome)}?</span><div class="scelte">${SOCIAL.RELAZIONI.filter(r => S.famiglia ? true : !["mamma", "papà", "famiglia"].includes(r)).map(r => `<button type="button" class="chip" data-r="${r}" aria-pressed="${r === rel}">${r}</button>`).join("")}</div></div>
    <div class="voci"><button class="inf">${ic("lucchetto")}<span>Come usiamo foto e nome</span></button><button class="esc">${ic("esci")}<span>Entra come un'altra persona<small>Se questo telefono lo usate in due.</small></span></button></div>`, `<button class="btn l sa">Salva</button>`), r = x.el; let nav;
  $(".cf", r).onclick = async () => { const [f] = await scegliFoto(); if (!f) return; const b = $(".cf", r); b.disabled = true; try { nav = await caricaFoto(f, "a"); await api("POST", `/${S.id}/entra`, { json: { nome: g.n, rel, av: nav } }); await ricarica(); $(".ri", r).innerHTML = av(io(), "g"); $("#ioav").innerHTML = av(io(), "s"); pop("La tua foto è a posto"); } catch (e) { guai(e); } b.disabled = false; };
  $(".scelte", r).onclick = e => { const b = e.target.closest("[data-r]"); if (b) { rel = rel === b.dataset.r ? "" : b.dataset.r; $$("[data-r]", r).forEach(y => y.setAttribute("aria-pressed", y.dataset.r === rel)); } }; $(".inf", r).onclick = informativa;
  $(".esc", r).onclick = () => { x.chiudi(); if (DEMO) return pop("Nell'esempio sei sempre " + S.nome); fermaGiro(); S.did = nuovoDid(); S.nome = ""; S.rel = ""; S.r = 0; salvaStato(); delete S.cfg; S.vista = ""; porta(S.info); };
  $(".sa", r).onclick = async () => { const n = $("input", r).value.trim(); if (!n) return pop("Scrivi il tuo nome"); try { await api("POST", `/${S.id}/entra`, { json: { nome: n, rel } }); S.nome = n; S.rel = rel; salvaStato(); await scarica(true); disegna(); x.chiudi(); } catch (e) { guai(e); } };
}
function invita() { const mio = M.get("miei", []).find(x => x.id === S.id) || {}, p = pezziLink(S.cfg, S.id, S.token, mio.parola), x = foglio("Link e codice QR", p.html.replace(/class="carta"/g, 'style="padding:8px 0 20px"').replace(/class="btn /g, 'style="margin-top:10px" class="btn ')); if (DEMO) $$(".linko", x.el).forEach(l => l.textContent = "Il tuo link compare qui"); p.attiva(x.el); }
function gestisci() {
  const L = lista(), at = L.filter(p => !p.ok).length, sg = L.filter(p => p.ok && p.sg).length;
  const x = foglio("Gestisci il social", `<div class="voci">${at ? `<button data-g="attesa">${ic("orologio")}<span>Da approvare<small>Foto e pensieri che aspettano il vostro ok</small></span><span class="badge">${at}</span></button>` : ""}${sg ? `<button data-g="segnalati">${ic("bandiera")}<span>Da guardare<small>Qualcuno ha chiesto di togliere una foto</small></span><span class="badge">${sg}</span></button>` : ""}
    <button data-g="link">${ic("qr")}<span>Link e codice QR<small>Per gli invitati e per l'altro genitore</small></span></button><button data-g="modifica">${ic("matita")}<span>Cambia nome, colori, momenti</span></button><button data-g="schermo">${ic("schermo")}<span>Proietta alla festa<small>Le foto scorrono sul televisore appena arrivano</small></span></button><button data-g="tutto">${ic("scarica")}<span>Scarica tutto<small>Foto, pensieri e commenti in una cartella</small></span></button></div>
    <label class="int" style="margin:18px 0"><span>Gli invitati possono caricare<small>Spegnilo quando la festa è finita: restano cuori e commenti.</small></span><input type="checkbox" ${S.cfg.aperto ? "checked" : ""}></label>
    <p class="mut pic">Foto caricate</p><div class="barra" style="margin:6px 0"><i style="width:${Math.min(100, S.usate / S.limite * 100)}%"></i></div><p class="mut pic">${S.usate} su ${S.limite}. Il social resta aperto fino al ${new Date(S.scade).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}.</p>
    <div class="voci" style="margin-top:14px"><button class="ros" data-g="elimina">${ic("cestino")}<span>Elimina il social</span></button></div>`), r = x.el;
  $("input", r).onchange = async e => { const c = Object.assign({}, S.cfg, { aperto: e.target.checked }); try { await api("PUT", "/" + S.id, { json: { cfg: c } }); await ricarica(); pop(c.aperto ? "Caricamenti aperti" : "Caricamenti chiusi"); } catch (er) { e.target.checked = !e.target.checked; guai(er); } };
  r.addEventListener("click", async e => { const b = e.target.closest("[data-g]"); if (!b) return; const g = b.dataset.g; if (g === "tutto") return scaricaTutto(b); x.chiudi(); if (g === "link") return invita(); if (g === "schermo") return proietta(); if (g === "modifica") { if (DEMO) return pop("L'esempio non si modifica: crea il tuo social"); return paginaCrea({ id: S.id, token: S.token, cfg: S.cfg, parola: S.parola }); }
    if (g === "attesa" || g === "segnalati") { S.vista = "bacheca"; disegna(); const p = lista().find(q => g === "attesa" ? !q.ok : q.ok && q.sg); return p && $(`[data-p="${p.id}"]`).scrollIntoView({ block: "center" }); }
    if (g === "elimina") { if (DEMO) return pop("L'esempio non si elimina"); if (await chiedi("Eliminare il social?", "Spariscono per sempre tutte le foto, i pensieri e i commenti di tutti. Se vuoi tenerli, prima scegli «Scarica tutto».", "Elimina per sempre")) { try { fermaGiro(); await api("DELETE", "/" + S.id); M.set("miei", M.get("miei", []).filter(y => y.id !== S.id)); M.del("io_" + S.id); history.replaceState(null, "", base()); paginaFamiglia(); pop("Social eliminato"); } catch (er) { guai(er); } } } });
}

/* =====================  SI PARTE  ===================== */
async function avvia() {
  const h = location.hash, q = new URLSearchParams(location.search);
  if (location.protocol === "file:") LOCALE = true;
  else if (h !== "#esempio" && !q.has("esempio")) { try { const r = await fetch("api/social", { cache: "no-store", credentials: "same-origin" }); if (!/json/.test(r.headers.get("content-type") || "")) LOCALE = true; } catch { if (location.pathname.includes("/s/")) return paginaErrore(new Errore("Controlla la connessione e riprova.", 0)); LOCALE = true; } }
  if (h === "#esempio" || q.has("esempio")) return apriEsempio(q.get("esempio") === "mamma");
  let m; if (LOCALE && (m = /^#\/s\/([a-z0-9]{12})(?:\/f\/([a-z0-9]+))?/.exec(h))) return apriSocial(m[1], m[2]);
  if ((m = /\/s\/([^/]+)\/?$/.exec(location.pathname))) { const f = /f=([a-z0-9]+)/.exec(h); return apriSocial(m[1], f && f[1]); }
  let err = ""; if (!LOCALE && q.has("c")) { const x = await attivaCodice(q.get("c")); history.replaceState(null, "", location.pathname); if (x !== true) err = x; }
  paginaFamiglia(err);
}
addEventListener("hashchange", () => { if (LOCALE && /^#\/s\//.test(location.hash) && !(S && location.hash === "#/s/" + S.id)) location.reload(); });
avvia();
