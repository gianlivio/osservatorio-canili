// Mostra out/ sul computer come farebbe Cloudflare Pages: /comuni/enna apre comuni/enna.html,
// un indirizzo che non esiste apre 404.html. Uso: npm run vedi, poi http://localhost:8080
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const TIPI = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".csv": "text/csv; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
};
const PORTA = Number(process.env.PORT ?? 8080);

createServer((richiesta, risposta) => {
  const percorso = join("out", normalize(decodeURIComponent(new URL(richiesta.url, "http://x").pathname)));
  const trovato = [percorso, `${percorso}.html`, join(percorso, "index.html")].find((p) => existsSync(p) && statSync(p).isFile());
  risposta.writeHead(trovato ? 200 : 404, { "Content-Type": TIPI[extname(trovato ?? "404.html")] ?? "application/octet-stream" });
  risposta.end(readFileSync(trovato ?? "out/404.html"));
}).listen(PORTA, "127.0.0.1", () => console.log(`http://localhost:${PORTA}`));
