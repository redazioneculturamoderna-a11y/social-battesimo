/* Server di prova: npm install, poi  node dev-server.mjs  → http://localhost:8090
   Usa le stesse funzioni di Netlify con un archivio Blobs locale (cartella .data). Codice di prova: DEMO-1234 */
import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { BlobsServer } from "@netlify/blobs/server";

const ROOT = dirname(fileURLToPath(import.meta.url)), PORT = parseInt(process.env.PORT || "8090", 10);
process.env.CODICE_ACCESSO ||= "DEMO-1234";
const blobs = new BlobsServer({ directory: process.env.DATI || join(ROOT, ".data"), token: "locale" });
/* l'archivio locale controlla e scrive in due tempi: qui lo si mette in fila, come fa quello vero */
const RITARDO = parseInt(process.env.RITARDO || "0", 10); let fila = Promise.resolve(); const put = blobs.put.bind(blobs);
blobs.put = q => { const p = fila.then(() => put(q)); fila = p.catch(() => {}); return RITARDO ? p.then(async r => { await new Promise(k => setTimeout(k, RITARDO)); return r; }) : p; };
const { port } = await blobs.start();
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: `http://localhost:${port}`, uncachedEdgeURL: `http://localhost:${port}`, token: "locale", siteID: "prova", deployID: "prova" })).toString("base64");
const social = (await import("./netlify/functions/social.mjs")).default, attiva = (await import("./netlify/functions/attiva.mjs")).default;

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const CSP = /Content-Security-Policy = "([^"]+)"/.exec(await readFile(join(ROOT, "netlify.toml"), "utf8"))[1];

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname.startsWith("/api/")) {
      const parti = []; for await (const c of req) parti.push(c);
      const r = new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(parti) });
      const f = url.pathname === "/api/attiva" ? attiva : url.pathname.startsWith("/api/social") ? social : null;
      const out = f ? await f(r) : new Response("{}", { status: 404 });
      const h = Object.fromEntries(out.headers); if (h["set-cookie"]) h["set-cookie"] = h["set-cookie"].replace("; Secure", "");
      res.writeHead(out.status, h); return res.end(Buffer.from(await out.arrayBuffer()));
    }
    let p = decodeURIComponent(url.pathname); if (p === "/" || p.startsWith("/s/")) p = "/index.html";
    const file = normalize(join(ROOT, p));
    if (!file.startsWith(ROOT) || /[\\/](\.data|node_modules|netlify|test)([\\/]|$)|\.(mjs|json|md|toml)$/.test(file.slice(ROOT.length)) || !existsSync(file)) { res.writeHead(404); return res.end("Non trovato"); }
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream", "content-security-policy": CSP, "cache-control": "no-cache", "referrer-policy": "no-referrer" });
    res.end(await readFile(file));
  } catch (e) { console.error(e); res.writeHead(500); res.end("{}"); }
}).listen(PORT, () => console.log("Pronto: http://localhost:" + PORT));
