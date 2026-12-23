/* =========================================================================
   nucleo.js — le regole del social del battesimo.
   È lo stesso codice sul server (netlify/functions/social.mjs, dev-server.mjs)
   e nel browser quando apri index.html dal computer senza sito (prova ed esempio).

   Ogni social è un solo documento (persone, post, cuori, commenti) più i file
   delle foto. Le scritture sono «confronta e scambia»: se due invitati scrivono
   nello stesso istante nessuno dei due cancella l'altro.

   GET    /                                -> { ok, accesso }
   POST   /                                -> { id, token }      (serve il codice d'accesso)
   GET    /:id                             -> copertina, prima di entrare
   PUT    /:id                             -> modifica           (famiglia)
   DELETE /:id                             -> elimina tutto      (famiglia)
   POST   /:id/entra                       -> { k }              nome, chi sei, parola segreta
   GET    /:id/bacheca?r=N                 -> solo quello che è cambiato dopo N
   POST   /:id/foto?t=p|a|c                -> { f, w, h }        p post, a ritratto, c copertina
   GET    /:id/foto/:f?v=g|m|p             -> il file: grande, medio, piccolo
   POST   /:id/post                        -> { id }
   DELETE /:id/post/:p                     autore o famiglia
   POST   /:id/post/:p/cuore|segnala|approva
   POST   /:id/post/:p/commenti            -> { id }
   DELETE /:id/post/:p/commenti/:c         autore o famiglia
   POST   /:id/blocca                      { d, su }             (famiglia)
   ========================================================================= */
(function (root, crea) {
  if (typeof module === "object" && module.exports) module.exports = crea(); else root.SOCIAL = crea();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const LIMITI = { foto: 500, post: 800, commenti: 3000, fotoPerPost: 10, persone: 400, mesi: 12, giorniExtra: 30, file: 4500000 };
  const COLORI = ["celeste", "azzurro", "zucchero", "notte", "rosa", "cipria", "pesca", "lilla", "menta", "salvia", "sole", "panna"];
  const COPERTINE = ["agnellino", "angelo", "chiesetta", "colomba", "fonte", "luna", "mongolfiera", "scarpine"];
  const RELAZIONI = ["mamma", "papà", "madrina", "padrino", "nonna", "nonno", "zia", "zio", "cugina", "cugino", "amica", "amico", "famiglia"];
  const SFONDI = ["", "s1", "s2", "s3", "s4"];
  const MOMENTI = [{ id: "m1", n: "In chiesa" }, { id: "m2", n: "La festa" }, { id: "m3", n: "La torta" }, { id: "m4", n: "Con i nonni" }];

  const ALFA = "abcdefghjkmnpqrstuvwxyz23456789";
  const ID_RE = /^[a-z0-9]{12}$/, F_RE = /^[a-z0-9-]{6,40}$/, P_RE = /^[a-z0-9]{8,24}$/;
  class Stop extends Error { constructor(s, m) { super(m); this.stato = s; } }
  const no = (s, m) => { throw new Stop(s, m); };

  /* testo semplice: niente caratteri di controllo, a capo solo dove servono */
  const riga = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const testo = (v, n) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, n);

  function pulisciCfg(c, prima) {
    c = c && typeof c === "object" ? c : {}; prima = prima || {};
    const o = {};
    o.nome = riga(c.nome, 40);
    o.data = /^\d{4}-\d{2}-\d{2}$/.test(c.data || "") && !isNaN(Date.parse(c.data)) ? c.data : "";
    o.chi = riga(c.chi, 60);
    o.benvenuto = testo(c.benvenuto, 400);
    o.colore = COLORI.includes(c.colore) ? c.colore : "celeste";
    o.copertina = COPERTINE.includes(c.copertina) || (typeof c.copertina === "string" && F_RE.test(c.copertina)) ? c.copertina : "colomba";
    o.foto = typeof c.foto === "string" && F_RE.test(c.foto) ? c.foto : "";
    const visti = {};
    o.momenti = (Array.isArray(c.momenti) ? c.momenti : MOMENTI).slice(0, 8)
      .map(m => ({ id: /^m[a-z0-9]{1,8}$/.test((m && m.id) || "") ? m.id : "", n: riga(m && m.n, 22) }))
      .filter(m => m.id && m.n && !visti[m.id] && (visti[m.id] = 1)).slice(0, 6);
    o.approva = !!c.approva;
    o.aperto = c.aperto !== false;
    return o;
  }

  async function handle(req, ctx) {
    try { return await instrada(req, ctx); }
    catch (e) {
      if (e instanceof Stop) return { status: e.stato, json: { error: e.message } };
      throw e;
    }
  }

  async function instrada(req, ctx) {
    const m = req.method, P = (req.path || "").split("/").filter(Boolean), q = req.query || {}, h = req.headers || {}, b = req.json || {};
    const L = Object.assign({}, LIMITI, ctx.limiti || {});
    const ok = (json, status) => ({ status: status || 200, json });
    const caso = n => { const r = ctx.rnd(n); let s = ""; for (let i = 0; i < n; i++) s += ALFA[r[i] % ALFA.length]; return s; };
    const nuovo = () => ctx.ora().toString(36) + caso(5);

    /* ---------- creare ---------- */
    if (!P.length) {
      const acc = await ctx.autorizza(b);
      if (m === "GET") return ok({ ok: true, accesso: !!acc });
      if (m !== "POST") no(405, "Metodo non consentito.");
      if (!acc) no(403, "Per creare il social serve il codice di accesso che hai ricevuto con l'ordine.");
      const cfg = pulisciCfg(b.cfg);
      if (!cfg.nome) no(400, "Scrivi il nome del bambino o della bambina.");
      const token = caso(28), t = ctx.ora();
      for (let i = 0; i < 6; i++) {
        const id = caso(12);
        const d = { v: 1, r: 1, creato: t, cfg, th: ctx.sha("fam:" + token), ph: "", gente: {}, foto: {}, post: [], fuori: [] };
        impostaParola(d, id, b.parola);
        if (await ctx.doc.set(id, d, null)) return ok({ id, token }, 201);
      }
      no(503, "Riprova tra un momento.");
    }

    const id = P[0]; if (!ID_RE.test(id)) no(404, "Questo social non esiste.");
    const letto = await ctx.doc.get(id);
    if (!letto) no(404, "Questo social non esiste, oppure la famiglia l'ha eliminato.");
    let D = letto.v;

    function impostaParola(d, idd, p) {
      if (p === undefined || p === null) return;
      const s = riga(p, 40).toLowerCase();
      if (s && s.length < 4) no(400, "La parola segreta deve avere almeno 4 caratteri.");
      d.ph = s ? ctx.sha("parola:" + idd + ":" + s) : "";
    }
    const chiaveDi = d => d.ph ? ctx.sha("entra:" + d.ph).slice(0, 24) : "";
    const token = String(h["x-famiglia"] || "");
    const famiglia = token.length >= 20 && ctx.sha("fam:" + token) === D.th;
    const did = String(h["x-did"] || "");
    const io = did.length >= 16 && did.length <= 64 ? ctx.sha("did:" + did).slice(0, 14) : "";
    const chiuso = scadenza(D, L), adesso = ctx.ora();
    if (adesso > chiuso + (famiglia ? L.giorniExtra * 864e5 : 0)) no(410, "Questo social è rimasto aperto per " + L.mesi + " mesi e ora è chiuso.");
    const finito = adesso > chiuso;

    async function muta(fn) {
      const fine = Date.now() + 8500;
      for (let i = 0; Date.now() < fine; i++) {
        const x = i ? await ctx.doc.get(id) : letto;
        if (!x) no(404, "Questo social non esiste più.");
        const d = i ? x.v : JSON.parse(JSON.stringify(x.v));
        d.r++;
        const esito = fn(d);
        if (esito === false) return false;
        if (await ctx.doc.set(id, d, x.etag)) { D = d; return esito === undefined ? true : esito; }
        await new Promise(r => setTimeout(r, 15 + Math.random() * Math.min(400, 50 * (i + 1))));
      }
      no(503, "C'è molta gente in questo momento: riprova tra un attimo.");
    }

    /* ---------- prima di entrare ---------- */
    if (P.length === 1 && m === "GET") {
      const c = D.cfg;
      return ok({ id, nome: c.nome, data: c.data, chi: c.chi, colore: c.colore, copertina: c.copertina, foto: c.foto, parola: !!D.ph, gente: Object.keys(D.gente).length, famiglia, scade: chiuso });
    }
    const serveFam = () => { if (!famiglia) no(403, "Questa cosa la può fare solo la famiglia, dal suo link personale."); };

    if (P.length === 1 && m === "PUT") {
      serveFam();
      const cfg = pulisciCfg(b.cfg, D.cfg); if (!cfg.nome) no(400, "Scrivi il nome del bambino o della bambina.");
      const vecchi = [];
      await muta(d => {
        impostaParola(d, id, b.parola);
        for (const k of ["copertina", "foto"]) if (d.cfg[k] !== cfg[k] && d.foto[d.cfg[k]]) { vecchi.push(d.cfg[k]); delete d.foto[d.cfg[k]]; }
        d.cfg = cfg; d.rc = d.r;
      });
      for (const f of vecchi) await togliFile(f);
      return ok({ ok: true, k: chiaveDi(D) });
    }
    if (P.length === 1 && m === "DELETE") {
      serveFam();
      const fs = Object.keys(D.foto); await ctx.doc.del(id);
      for (const f of fs) await togliFile(f);
      return ok({ ok: true });
    }
    async function togliFile(f) { for (const v of ["g", "m", "p"]) { try { await ctx.file.del(id + "/" + f + "." + v); } catch (e) { /* già tolto */ } } }

    /* ---------- le foto: copertina e ritratto del bimbo si vedono già dalla porta ---------- */
    if (P[1] === "foto" && P.length === 3 && m === "GET") {
      const f = P[2], v = ["g", "m", "p"].includes(q.v) ? q.v : "m", x = D.foto[f];
      if (!F_RE.test(f) || !x) no(404, "Foto non trovata.");
      if (x.t !== "c" && D.ph && !famiglia && String(q.k || "") !== chiaveDi(D)) no(403, "Per vedere le foto bisogna entrare.");
      const r = await ctx.file.get(id + "/" + f + "." + v) || await ctx.file.get(id + "/" + f + ".g");
      if (!r) no(404, "Foto non trovata.");
      return { status: 200, bin: r, headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=2592000, immutable" } };
    }

    /* ---------- entrare ---------- */
    if (P[1] === "entra" && m === "POST") {
      if (!io) no(400, "Ricarica la pagina e riprova.");
      if (D.fuori.includes(io)) no(403, "La famiglia ha chiuso il tuo accesso.");
      const nome = riga(b.nome, 40); if (!nome) no(400, "Scrivi il tuo nome: così chi guarda sa di chi sono le foto.");
      if (D.ph && !famiglia && String(h["x-k"] || "") !== chiaveDi(D)) {
        const p = riga(b.parola, 40).toLowerCase();
        if (!p || ctx.sha("parola:" + id + ":" + p) !== D.ph) { await new Promise(r => setTimeout(r, ctx.attesa || 0)); no(401, p ? "La parola segreta non è questa. Chiedila a chi ti ha mandato il link." : "Scrivi la parola segreta."); }
      }
      await muta(d => {
        const g = d.gente[io];
        if (!g && Object.keys(d.gente).length >= L.persone) no(403, "Il social ha raggiunto il numero massimo di invitati.");
        const av = typeof b.av === "string" && d.foto[b.av] && d.foto[b.av].d === io ? b.av : (b.av === "" ? "" : (g && g.av) || "");
        d.gente[io] = { n: nome, rel: RELAZIONI.includes(b.rel) ? b.rel : "", av, at: g ? g.at : adesso, r: d.r };
        if (famiglia) d.gente[io].fam = 1;
        /* il nome nuovo deve arrivare anche sui post già fatti */
        for (const p of d.post) if (p.d === io || p.c.some(x => x[0] === io) || p.k.some(x => x.d === io)) p.r = d.r;
      });
      return ok({ ok: true, k: chiaveDi(D), io });
    }

    /* ---------- da qui in poi bisogna essere dentro ---------- */
    if (D.ph && !famiglia && String(h["x-k"] || "") !== chiaveDi(D)) no(401, "Per vedere il social bisogna entrare.");
    if (!io || !D.gente[io]) no(401, "Per vedere il social bisogna entrare.");
    if (D.fuori.includes(io) && !famiglia) no(403, "La famiglia ha chiuso il tuo accesso.");

    if (P[1] === "bacheca" && m === "GET") {
      const r = parseInt(q.r, 10) || 0;
      if (r === D.r) return ok({ r: D.r, uguale: true });
      const tutto = !(r > 0 && r < D.r);
      const vede = p => p.ok || famiglia || p.d === io;
      const nomi = d => D.gente[d] || { n: "Qualcuno", rel: "", av: "" };
      const post = D.post.filter(vede), quali = post.filter(p => tutto || p.r > r).map(p => {
        const g = nomi(p.d);
        const o = { id: p.id, at: p.at, d: p.d, n: g.n, rel: g.rel, av: g.av, fam: !!p.fam, mio: p.d === io, t: p.t, s: p.s, m: p.m, f: p.f, ok: !!p.ok,
          c: p.c.map(x => [x[0], nomi(x[0]).n, x[1]]),
          k: p.k.map(x => { const y = nomi(x.d); return { id: x.id, at: x.at, d: x.d, n: y.n, av: y.av, fam: !!x.fam, t: x.t, mio: x.d === io }; }),
          segnalato: p.sg.includes(io) };
        if (famiglia) o.sg = p.sg.length;
        return o;
      });
      const conta = {}; for (const p of post) if (p.ok) conta[p.d] = (conta[p.d] || 0) + p.f.length;
      const out = { r: D.r, io, famiglia, ids: post.map(p => p.id), post: quali, adesso,
        usate: Object.values(D.foto).filter(x => x.t === "p").length, limite: L.foto, scade: chiuso, finito };
      out.gente = Object.keys(D.gente).filter(d => famiglia || !D.fuori.includes(d)).map(d => { const g = D.gente[d]; return { d, n: g.n, rel: g.rel, av: g.av, at: g.at, fam: !!g.fam, foto: conta[d] || 0, fuori: famiglia && D.fuori.includes(d) || undefined }; });
      if (tutto || (D.rc || 0) > r) { out.cfg = D.cfg; out.parola = !!D.ph; }
      if (famiglia) out.k = chiaveDi(D);
      return ok(out);
    }

    if (P[1] === "blocca" && m === "POST") {
      serveFam(); const chi = String(b.d || "");
      if (!D.gente[chi] || chi === io) no(400, "Persona non trovata.");
      await muta(d => { d.fuori = d.fuori.filter(x => x !== chi); if (b.su) d.fuori.push(chi); });
      return ok({ ok: true });
    }

    const scrive = () => {
      if (finito) no(403, "Il social è chiuso: si può solo guardare e scaricare.");
      if (!D.cfg.aperto && !famiglia) no(403, "La famiglia ha chiuso i caricamenti. Puoi ancora guardare tutto.");
    };

    if (P[1] === "foto" && P.length === 2 && m === "POST") {
      const t = ["p", "a", "c"].includes(q.t) ? q.t : "p";
      if (t === "c") serveFam(); else scrive();
      const parti = spacchetta(req.bin, L.file);
      const w = Math.min(6000, Math.max(1, parseInt(q.w, 10) || 1)), hh = Math.min(6000, Math.max(1, parseInt(q.h, 10) || 1)), f = nuovo();
      const orfane = [];
      await muta(d => {
        orfane.length = 0;
        /* foto caricate e mai pubblicate (telefono spento a metà): dopo due ore lasciano il posto */
        for (const x of Object.keys(d.foto)) if (d.foto[x].t === "p" && !d.foto[x].ok && adesso - d.foto[x].at > 72e5) { orfane.push(x); delete d.foto[x]; }
        if (t === "p" && Object.values(d.foto).filter(x => x.t === "p").length >= L.foto) no(403, "Il social ha raggiunto le " + L.foto + " foto: per aggiungerne altre bisogna toglierne qualcuna.");
        if (t === "a") { const v = d.gente[io] && d.gente[io].av; if (v && d.foto[v]) { orfane.push(v); delete d.foto[v]; } }
        d.foto[f] = { t, d: io, at: adesso, w, h: hh };
      });
      for (const x of orfane) await togliFile(x);
      try { await Promise.all(["g", "m", "p"].map((v, i) => ctx.file.set(id + "/" + f + "." + v, parti[i]))); }
      catch (e) { await muta(d => { delete d.foto[f]; }); no(502, "La foto non è arrivata tutta. Riprova."); }
      return ok({ f, w, h: hh }, 201);
    }

    if (P[1] === "post" && P.length === 2 && m === "POST") {
      scrive();
      const t = testo(b.testo, 600), fs = (Array.isArray(b.foto) ? b.foto : []).slice(0, L.fotoPerPost).map(String);
      if (!t && !fs.length) no(400, "Scegli almeno una foto o scrivi un pensiero.");
      const pid = nuovo();
      const attesa = D.cfg.approva && !famiglia;
      await muta(d => {
        if (d.post.length >= L.post) no(403, "La bacheca è piena.");
        const f = fs.map(x => { const y = d.foto[x]; if (!y || y.d !== io || y.t !== "p" || y.ok) no(400, "Una foto non è arrivata. Riprova."); return [x, y.w, y.h]; });
        f.forEach(x => { d.foto[x[0]].ok = 1; });
        d.post.unshift({ id: pid, r: d.r, at: ctx.ora(), d: io, fam: famiglia ? 1 : 0, t, s: !f.length && SFONDI.includes(b.sfondo) ? b.sfondo : "", m: d.cfg.momenti.some(x => x.id === b.momento) ? b.momento : "",
          f, c: [], k: [], sg: [], ok: attesa ? 0 : 1 });
      });
      return ok({ id: pid, attesa }, 201);
    }

    const p0 = P[1] === "post" && P_RE.test(P[2] || "") && D.post.find(x => x.id === P[2]);
    if (P[1] === "post" && P.length >= 3) {
      if (!p0 || !(p0.ok || famiglia || p0.d === io)) no(404, "Questo post non c'è più.");
      const trova = d => d.post.find(x => x.id === p0.id) || no(404, "Questo post non c'è più.");
      const azione = P[3];
      if (!azione && m === "DELETE") {
        if (!famiglia && p0.d !== io) no(403, "Puoi togliere solo i tuoi post.");
        const via = p0.f.map(x => x[0]);
        await muta(d => { d.post = d.post.filter(x => x.id !== p0.id); via.forEach(f => { delete d.foto[f]; }); });
        for (const f of via) await togliFile(f);
        return ok({ ok: true });
      }
      if (azione === "cuore" && m === "POST") {
        if (finito) no(403, "Il social è chiuso: si può solo guardare e scaricare.");
        await muta(d => { const p = trova(d), c = p.c.some(x => x[0] === io); if (c === !!b.su) return false; p.c = p.c.filter(x => x[0] !== io); if (b.su) p.c.push([io, adesso]); p.r = d.r; });
        return ok({ ok: true });
      }
      if (azione === "segnala" && m === "POST") {
        await muta(d => { const p = trova(d); if (p.sg.includes(io)) return false; p.sg.push(io); p.r = d.r; });
        return ok({ ok: true });
      }
      if (azione === "approva" && m === "POST") {
        serveFam(); await muta(d => { const p = trova(d); p.ok = 1; p.sg = []; p.r = d.r; });
        return ok({ ok: true });
      }
      if (azione === "commenti" && m === "POST" && P.length === 4) {
        if (finito) no(403, "Il social è chiuso: si può solo guardare e scaricare.");
        const t = testo(b.testo, 300); if (!t) no(400, "Scrivi qualcosa.");
        const cid = nuovo();
        await muta(d => {
          const p = trova(d); if (d.post.reduce((n, x) => n + x.k.length, 0) >= L.commenti) no(403, "Non c'è più spazio per altri commenti.");
          p.k.push({ id: cid, at: ctx.ora(), d: io, t, fam: famiglia ? 1 : 0 }); p.r = d.r;
        });
        return ok({ id: cid }, 201);
      }
      if (azione === "commenti" && m === "DELETE" && P.length === 5) {
        await muta(d => {
          const p = trova(d), c = p.k.find(x => x.id === P[4]); if (!c) return false;
          if (!famiglia && c.d !== io) no(403, "Puoi togliere solo i tuoi commenti.");
          p.k = p.k.filter(x => x !== c); p.r = d.r;
        });
        return ok({ ok: true });
      }
    }
    no(404, "Pagina non trovata.");
  }

  /* 12 mesi dal battesimo, oppure da quando è stato creato se la data manca o è già passata */
  function scadenza(d, L) {
    L = L || LIMITI;
    const ev = d.cfg.data ? Date.parse(d.cfg.data + "T12:00:00Z") : 0, da = new Date(Math.max(d.creato, Math.min(ev || 0, d.creato + 550 * 864e5)));
    da.setUTCMonth(da.getUTCMonth() + L.mesi); return da.getTime();
  }

  /* le tre misure della foto viaggiano insieme: [lunghezza g][lunghezza m][lunghezza p] g m p */
  function impacchetta(parti) {
    const n = parti.reduce((s, x) => s + x.byteLength, 12), u = new Uint8Array(n), v = new DataView(u.buffer); let o = 12;
    parti.forEach((x, i) => { v.setUint32(i * 4, x.byteLength); u.set(new Uint8Array(x.buffer || x, x.byteOffset || 0, x.byteLength), o); o += x.byteLength; });
    return u;
  }
  function spacchetta(bin, max) {
    if (!bin || bin.byteLength < 24) no(400, "La foto non è arrivata. Riprova.");
    if (bin.byteLength > max) no(413, "Questa foto è troppo pesante.");
    const u = bin instanceof Uint8Array ? bin : new Uint8Array(bin), v = new DataView(u.buffer, u.byteOffset, u.byteLength), out = []; let o = 12;
    for (let i = 0; i < 3; i++) {
      const n = v.getUint32(i * 4), x = u.slice(o, o + n); o += n;
      if (!n || x.byteLength !== n || x[0] !== 0xFF || x[1] !== 0xD8 || x[2] !== 0xFF) no(415, "Questo file non è una foto che riesco a leggere.");
      out.push(x);
    }
    if (o !== u.byteLength) no(400, "La foto non è arrivata tutta. Riprova.");
    return out;
  }

  return { handle, impacchetta, pulisciCfg, scadenza, LIMITI, COLORI, COPERTINE, RELAZIONI, SFONDI, MOMENTI };
});
