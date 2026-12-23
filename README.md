# Il Social del Battesimo (versione 1.0)

Prodotto a sé, separato dall'editor degli inviti: sito suo, link suo, codice suo.
La famiglia crea il social del bimbo e manda un link. Gli invitati entrano con il nome, caricano foto, mettono cuori e commentano.

## Provarlo sul computer

Estrai lo zip e apri `index.html` con un doppio clic. Funziona tutto, ma quello che crei resta in quel browser.
Per l'esempio già pieno: «Guarda un esempio già pieno», oppure `index.html#esempio`. Utile anche per i video.

## Metterlo online

1. **Repository GitHub nuovo e sito Netlify nuovo** (non sopra l'editor degli inviti).
2. Carica il contenuto di questa cartella.
3. Netlify: *Add new project → Import from GitHub*, *Build command* vuoto. Non servono variabili.

- Pagina per chi compra: `https://TUOSITO/` (con `?c=CODICE` si apre senza scrivere il codice)
- Esempio: `https://TUOSITO/?esempio`
- Gli invitati: `https://TUOSITO/s/…`, il link lo crea il social

## Il codice d'accesso

È uno solo per tutti i clienti, diverso da quello dell'editor. Nei file c'è solo la sua impronta.
Per cambiarlo: Netlify → *Environment variables* → `CODICE_ACCESSO`, poi rilancia il deploy. Per tenere valido anche il vecchio scrivili entrambi, separati da una virgola.

## Limiti (in alto in `nucleo.js`)

500 foto per social, 10 per volta, 400 persone, 12 mesi dal battesimo. Per altri 30 giorni la famiglia può ancora scaricare, poi il social si elimina da solo con le foto.

## File

- `index.html`, `app.js`, `stile.css` le pagine
- `nucleo.js` regole e limiti, uguali sul server e nella prova dal computer
- `esempio.js`, `demo/` l'esempio (persone inventate)
- `immagini/` gli acquerelli delle copertine, `icone.js` icone Phosphor (MIT), `qrcode.js` (MIT)
- `netlify/` server, codice d'accesso, pulizia giornaliera dei social scaduti

Prove: `npm install`, `npm test`; con `node dev-server.mjs` acceso, `node test/social.e2e.cjs`.
