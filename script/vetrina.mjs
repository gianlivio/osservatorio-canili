// Da sito/out ricava una copia in una cinquantina di file, da guardare come pagina privata prima di pubblicare.
// Le pagine sono quelle costruite, raccolte in gruppi; cambiano soltanto gli indirizzi.
// Uso: node script/vetrina.mjs cartella-di-arrivo
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = new URL("../sito/out/", import.meta.url).pathname;
const A = process.argv[2];
const GRUPPI = 30;
const gruppo = (indirizzo) => [...indirizzo].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % GRUPPI;

rmSync(A, { recursive: true, force: true });
mkdirSync(join(A, "pagine"), { recursive: true });
for (const nome of ["fonts", "immagini", "punti.json", "contratti.json", "ricerca.json"]) cpSync(join(OUT, nome), join(A, nome), { recursive: true });
const tutti = readdirSync(OUT, { recursive: true });
writeFileSync(join(A, "sito.css"), readFileSync(join(OUT, tutti.find((f) => f.endsWith(".css"))), "utf8").replaceAll("url(/", "url("));

const cambia = (testo, da, a) => {
  if (!testo.includes(da)) throw new Error(`Non trovo «${da}»`);
  return testo.replaceAll(da, a);
};
const js = (nome) => readFileSync(join(OUT, "js", nome), "utf8");
let sito = cambia(js("sito.js"), "location.hash", "ANCORA");
sito = cambia(sito, 'fetch("/', 'fetch("');
let giochi = cambia(js("giochi.js"), 'fetch("/', 'fetch("');
giochi = cambia(giochi, 'location.href = C[sotto].url + "#c-" + C[sotto].cig', 'vai(C[sotto].url + "#c-" + C[sotto].cig)');
writeFileSync(join(A, "sito.js"), sito);
writeFileSync(join(A, "giochi.js"), giochi);
writeFileSync(join(A, "cane.js"), js("cane.js"));
writeFileSync(join(A, "termo.js"), js("termo.js"));
writeFileSync(join(A, "cani.js"), js("cani.js"));
writeFileSync(join(A, "medaglie.js"), js("medaglie.js"));

const gruppi = Array.from({ length: GRUPPI }, () => ({}));
for (const f of tutti.filter((f) => f.endsWith(".html"))) {
  const pagina = readFileSync(join(OUT, f), "utf8");
  const indirizzo = "/" + f.replace(/(^index)?\.html$/, "");
  const corpo = pagina.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
  gruppi[gruppo(indirizzo)][indirizzo] = {
    titolo: pagina.match(/<title>([\s\S]*?)<\/title>/)[1],
    script: [...corpo.matchAll(/src="\/js\/([^"?]+)[^"]*"/g)].map((m) => m[1]),
    corpo: corpo.replace(/<script[\s\S]*?<\/script>/g, "").replaceAll('src="/', 'src="'),
  };
}
gruppi.forEach((g, n) => writeFileSync(join(A, "pagine", `${n}.json`), JSON.stringify(g)));

writeFileSync(join(A, "vetrina.js"), `// L'indirizzo sta dopo il cancelletto: #comuni--enna--c-XXXXXXXXXX è /comuni/enna#c-XXXXXXXXXX.
// Ogni pagina si apre nell'altro di due file gemelli, così il browser la carica da capo.
const gruppo = ${gruppo.toString().replace("GRUPPI", GRUPPI)};
const [, strada, riga] = location.hash.match(/^#(.*?)(?:--(c-\\w{10}))?$/) ?? [, "", ""];
const qui = "/" + strada.replaceAll("--", "/");
var ANCORA = riga ? "#" + riga : "";
function vai(indirizzo) {
  const [pagina, ancora] = indirizzo.split("#");
  const nome = pagina.slice(1).replaceAll("/", "--") + (ancora ? "--" + ancora : "");
  location.href = nome ? (/\\/a\\.html$/.test(location.pathname) ? "b.html#" : "a.html#") + nome : "index.html";
}
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[href]");
  const href = a?.getAttribute("href");
  if (!href || e.ctrlKey || e.metaKey) return;
  if (href.startsWith("#")) {
    e.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
  } else if (href.startsWith("/dati/")) {
    e.preventDefault();
    a.textContent = "Si scaricherà dal sito pubblicato";
  } else if (href.startsWith("/")) {
    e.preventDefault();
    vai(href);
  }
});
(async () => {
  const leggi = async (p) => (await (await fetch("pagine/" + gruppo(p) + ".json")).json())[p];
  const pagina = (await leggi(qui)) ?? (await leggi("/404"));
  document.title = pagina.titolo.replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
  document.body.innerHTML = pagina.corpo;
  for (const nome of pagina.script) document.body.append(Object.assign(document.createElement("script"), { src: nome, async: false }));
  if (performance.getEntriesByType("navigation")[0]?.type !== "back_forward") return;
  try { scrollTo(0, sessionStorage.getItem("y" + location.hash) ?? 0); } catch {}
})();
addEventListener("pagehide", () => { try { sessionStorage.setItem("y" + location.hash, scrollY); } catch {} });
`);
const guscio = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Osservatorio Canili, il sito costruito</title>
<meta name="claude:search" content="Copia navigabile del sito Osservatorio Canili: contratti pubblici per i canili, Comune per Comune e gestore per gestore, con ricerca, elenchi e cinque giochi animati. Fondo carta, titoli neri, pallina gialla.">
<link rel="preload" href="fonts/anton.woff2" as="font" crossorigin><link rel="stylesheet" href="sito.css"></head><body><script src="vetrina.js"></script></body></html>`;
for (const f of ["index.html", "a.html", "b.html"]) writeFileSync(join(A, f), guscio);
