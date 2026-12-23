/* Il social d'esempio, già pieno: si apre con  index.html#esempio  (utile anche per i video).
   Persone, nomi e foto sono inventati. Le immagini stanno in demo/. */
const ESEMPIO = (function () {
  const F = { "demo-bimba1": ["bimba-1", 800, 1080], "demo-bimba2": ["bimba-2", 795, 1060], "demo-bimba3": ["bimba-3", 795, 1060], "demo-scarpine": ["bimba-4", 720, 797], "demo-fonte": ["fonte", 860, 645], "demo-torta": ["torta", 860, 645],
    "demo-mamma": ["mamma", 760, 950], "demo-papa": ["papa", 760, 950], "demo-madrina": ["madrina", 608, 760], "demo-padrino": ["padrino", 608, 760] };
  function documento(sha) {
    const t = Date.now(), min = 6e4, ore = 36e5, id = d => sha("did:esempio-persona-" + d).slice(0, 14), g = {}, foto = {};
    const P = (k, n, rel, av, fam) => { g[id(k)] = { n, rel, av: av || "", at: t - 9 * ore, r: 1 }; if (fam) g[id(k)].fam = 1; };
    P("elena", "Elena", "mamma", "demo-mamma", 1); P("davide", "Davide", "papà", "demo-papa", 1); P("giulia", "Giulia", "madrina", "demo-madrina"); P("marco", "Marco", "padrino", "demo-padrino");
    P("rita", "Nonna Rita", "nonna"); P("piero", "Nonno Piero", "nonno"); P("paola", "Zia Paola", "zia"); P("luca", "Luca", "cugino"); P("sara", "Sara", "amica"); P("tu", "Sofia", "amica");
    for (const f in F) foto[f] = { t: "p", d: id("elena"), at: t, w: F[f][1], h: F[f][2], ok: 1 };
    const post = (n, chi, quando, testo, f, m, cuori, comm, s) => ({ id: "esempiopost" + n, r: 1, at: t - quando, d: id(chi), fam: g[id(chi)].fam || 0, t: testo, s: s || "", m: m || "", f: (f || []).map(x => ["demo-" + x, F["demo-" + x][1], F["demo-" + x][2]]),
      c: cuori.split(" ").filter(Boolean).map((x, i) => [id(x), t - quando + (i + 1) * 3 * min]), k: (comm || []).map((x, i) => ({ id: "esempiocomm" + n + i, at: t - quando + (i + 1) * 4 * min, d: id(x[0]), t: x[1], fam: g[id(x[0])].fam || 0 })), sg: [], ok: 1 });
    return { v: 1, r: 1, creato: t - 6 * 864e5, th: sha("fam:esempio-chiave-della-famiglia"), ph: "", fuori: [], gente: g, foto,
      cfg: { nome: "Ginevra", data: new Date(t).toISOString().slice(0, 10), chi: "Elena e Davide", benvenuto: "Oggi è il mio giorno! Mettete qui le vostre foto: mamma e papà non riescono a farle tutte.", colore: "rosa", copertina: "colomba", foto: "demo-bimba1",
        momenti: [{ id: "m1", n: "In chiesa" }, { id: "m2", n: "La festa" }, { id: "m3", n: "La torta" }, { id: "m4", n: "La famiglia" }], approva: false, aperto: true },
      post: [
        post(1, "paola", 14 * min, "La torta più bella di sempre. Ne è avanzata una fetta?", ["torta"], "m3", "elena rita giulia luca sara piero", [["luca", "No zia, ci ho pensato io"], ["elena", "Una l'ho nascosta per te, vieni in cucina"]]),
        post(2, "rita", 48 * min, "Piccola mia, oggi hai stretto il dito del nonno per tutta la messa.\nNon ce lo dimenticheremo mai.", [], "", "elena davide giulia paola marco piero luca", [["davide", "Mamma, così però piangiamo tutti"]], "s1"),
        post(3, "giulia", 2 * ore, "Prima, durante e dopo. Essere la tua madrina è l'onore più grande.", ["bimba2", "fonte", "madrina"], "m1", "elena davide rita marco paola piero sara", [["elena", "Non potevamo scegliere meglio"], ["marco", "Presente anche il padrino, dietro la colonna"]]),
        post(4, "davide", 3 * ore, "Il mio primo ballo con lei.", ["papa"], "m4", "elena giulia rita paola piero sara luca marco", [["rita", "Sei uguale a tuo padre"]]),
        post(5, "marco", 4 * ore, "Numero 16. Le scarpe più piccole che abbia mai visto.", ["scarpine"], "m1", "elena giulia rita", []),
        post(6, "piero", 5 * ore, "Qualcuno la festa l'ha vissuta così", ["bimba3"], "m2", "elena davide giulia paola rita sara", [["sara", "La più saggia di tutti"]]),
        post(7, "elena", 7 * ore, "Si comincia! Pronta con il fiocco in testa.", ["bimba1", "mamma"], "m4", "davide giulia marco rita piero paola luca sara", [["giulia", "Arrivo, sto cercando parcheggio"], ["piero", "Bellissima come la nonna"]])
      ] };
  }
  return { documento, F, did: "esempio-persona-tu", didFam: "esempio-persona-elena", token: "esempio-chiave-della-famiglia" };
})();
