// Ultimo passo della build: confronta le pagine scritte in out/ con i CSV di dati/ e ferma tutto
// se qualcosa non torna. I CSV si rileggono qui da capo, senza passare dai JSON del sito.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const MASSIMO_FILE = 18_000; // Cloudflare Pages gratuito ne accetta 20.000
const MASSIMO_PAGINA = 600_000; // byte di HTML; il 1° gennaio 2027 la più pesante ne ha 446.586
const MASSIMO_HTML = 40_000_000; // byte di HTML in tutto; il 1° gennaio 2027 sono 22,8 MB

const errori = [];
const verifica = (giusto, messaggio) => giusto || errori.push(messaggio);
const uguali = (cosa, a, b) => verifica(a === b, `${cosa}: nelle pagine ${a}, nei CSV ${b}`);

// --- i file ---
const file = readdirSync("out", { recursive: true }).map((n) => join("out", n)).filter((p) => statSync(p).isFile());
const pagine = new Map(
  file.filter((p) => p.endsWith(".html")).map((p) => [`/${relative("out", p).replace(/(index)?\.html$/, "")}`, readFileSync(p, "utf8")]),
);
const pesi = [...pagine].map(([u, h]) => [u, Buffer.byteLength(h)]).sort((a, b) => b[1] - a[1]);
const html = pesi.reduce((s, [, p]) => s + p, 0);
const tutto = file.reduce((s, p) => s + statSync(p).size, 0);
verifica(file.length <= MASSIMO_FILE, `${file.length} file, il massimo è ${MASSIMO_FILE}`);
verifica(pesi[0][1] <= MASSIMO_PAGINA, `${pesi[0][0]} pesa ${pesi[0][1]} byte, il massimo è ${MASSIMO_PAGINA}`);
verifica(html <= MASSIMO_HTML, `le pagine pesano ${html} byte, il massimo è ${MASSIMO_HTML}`);

// --- i CSV ---
function csv(nome, separatore = ";") {
  const testo = readFileSync(join("..", "dati", nome), "utf8").replace(/^\uFEFF/, "");
  const righe = [[""]];
  let virgolette = false;
  for (let i = 0; i < testo.length; i++) {
    const s = testo[i];
    const riga = righe.at(-1);
    if (virgolette) {
      if (s !== '"') riga[riga.length - 1] += s;
      else if (testo[i + 1] === '"') riga[riga.length - 1] += testo[i++];
      else virgolette = false;
    } else if (s === '"') virgolette = true;
    else if (s === separatore) riga.push("");
    else if (s === "\n") righe.push([""]);
    else if (s !== "\r") riga[riga.length - 1] += s;
  }
  const [testa, ...corpo] = righe.filter((r) => r.length > 1);
  return corpo.map((r) => Object.fromEntries(testa.map((t, i) => [t, r[i]])));
}
const perimetro = csv("canili-perimetro.csv");
const aggiudicatari = csv("canili-aggiudicatari.csv");

// --- contratti: ognuno in una sola pagina di amministrazione, con il suo importo e la sua data ---
const MESI = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" ");
const euro = (v) => {
  const [interi, decimali] = Number(v).toFixed(2).split(".");
  return `${interi.replace(/\B(?=(\d{3})+$)/g, ".")},${decimali} €`;
};
/** Le righe di una pagina: CIG, anno, mese, procedura, importo e testo del gestore. */
function righe(pagina) {
  return pagina.split('<section class="anno').slice(1).flatMap((anno) => {
    const a = anno.match(/<h2><span>([^<]+)/)[1];
    return anno.split('<li class="c" id="c-').slice(1).map((r) => ({
      cig: r.slice(0, 10),
      anno: a,
      mese: r.match(/class="mese">([^<]+)/)[1],
      importo: r.match(/class="imp">([^<]+)/)[1],
      scheda: r.slice(r.indexOf("<dl>"), r.indexOf("</dl>")),
      // la dicitura di ANAC si legge quando è diversa dal nome del gruppo; altrimenti è il gruppo stesso
      procedura: (r.match(/class="dic">[^<:]*: ([^<]+)/) ?? r.match(/<dt>Procedura<\/dt><dd>([^<]+)/))?.[1].toLowerCase(),
    }));
  });
}
const gruppo = (nome) => [...pagine].filter(([u]) => u.startsWith(`/${nome}/`));
const dove = new Map();
for (const [u, h] of [...gruppo("comuni"), ...gruppo("enti")]) {
  for (const r of righe(h)) {
    verifica(!dove.has(r.cig), `${r.cig} è in due pagine`);
    dove.set(r.cig, { ...r, u });
  }
}
uguali("contratti", dove.size, perimetro.length);
const paginaDi = new Map();
let diversi = 0;
for (const c of perimetro) {
  const r = dove.get(c.cig);
  const importo = c.importo_lotto !== "" && !isNaN(c.importo_lotto) ? euro(c.importo_lotto) : "n.d.";
  const giusto = r && r.anno === c.anno && r.mese === MESI[c.mese - 1] && r.importo === importo && r.procedura === c.procedura.toLowerCase().replace(/'/g, "&#39;");
  if (!giusto) diversi++ < 5 && errori.push(`${c.cig}: la riga non corrisponde al CSV`);
  const ente = c.codice_amministrazione;
  if (r && paginaDi.has(ente)) verifica(paginaDi.get(ente) === r.u, `${ente} ha i contratti in due pagine`);
  if (r) paginaDi.set(ente, r.u);
}
uguali("amministrazioni", gruppo("comuni").length + gruppo("enti").length, paginaDi.size);
uguali("pagine di Comuni", gruppo("comuni").length, new Set(perimetro.filter((c) => c.comune_istat).map((c) => c.codice_amministrazione)).size);

// --- province e regioni: il numero dei contratti scritto in testa alla pagina ---
for (const [campo, zona] of [["regione", "regioni"], ["provincia", "province"]]) {
  const conti = new Map();
  for (const c of perimetro) if (c[campo] && c[campo] !== "n.d.") conti.set(c[campo], (conti.get(c[campo]) ?? 0) + 1);
  const scritti = gruppo(zona).map(([, h]) => h.match(/<div class="pi"><p>[^<]*?(?:ci sono ([\d.]+) contratti|c’è un contratto)/)).map((m) => Number((m?.[1] ?? "1").replace(".", "")));
  const ordina = (l) => l.sort((a, b) => a - b).join(" ");
  verifica(ordina(scritti) === ordina([...conti.values()]), `i contratti nelle pagine delle ${zona} non sono quelli dei CSV`);
}

// --- gestori: i contratti di ogni pagina, rifatti dagli aggiudicatari ---
const nomi = csv("nomi-gestori.csv");
const giusto = new Map(nomi.flatMap((n) => n.secondo_codice_possibile_refuso.split(/[,; ]+/).filter(Boolean).map((c) => [c, n.codice_fiscale])));
const conPagina = new Set(nomi.map((n) => n.codice_fiscale));
const delGestore = new Map();
for (const a of aggiudicatari) {
  const primo = a.codice_gestore || a.codice_fiscale;
  const codice = giusto.get(primo) ?? primo;
  if (a.nome_omesso === "sì" || a.ruolo === "ausiliaria" || !conPagina.has(codice)) continue;
  delGestore.set(codice, (delGestore.get(codice) ?? new Set()).add(a.cig));
}
const chiave = (insieme) => [...insieme].sort().join(" ");
uguali("pagine dei gestori", gruppo("gestori").length, delGestore.size);
const attesi = [...delGestore.values()].map(chiave).sort();
const trovati = gruppo("gestori").map(([, h]) => chiave(righe(h).map((r) => r.cig))).sort();
verifica(attesi.join("|") === trovati.join("|"), "i contratti nelle pagine dei gestori non sono quelli degli aggiudicatari");

// --- elenchi fuori dai totali ---
const ELENCHI = { "senza-aggiudicazione": ";", "oggetto-generico": ";", "sola-cattura": ";", esclusi: "," };
for (const [nome, separatore] of Object.entries(ELENCHI)) {
  const pagina = pagine.get(`/fuori-dai-totali/${nome}`) ?? "";
  const cig = nome === "esclusi" ? [...pagina.matchAll(/<span class="ogg k">(\w{10})/g)].map((m) => m[1]) : righe(pagina).map((r) => r.cig);
  const suoi = csv(`canili-${nome}.csv`, separatore).map((r) => r.cig);
  uguali(`elenco ${nome}`, cig.length, suoi.length);
  verifica(chiave(cig) === chiave(suoi), `elenco ${nome}: i CIG non sono quelli del CSV`);
  verifica(!suoi.some((c) => dove.has(c)), `elenco ${nome}: un CIG è anche nei totali`);
}

// --- file da scaricare: gli stessi di dati/, byte per byte ---
for (const p of file.filter((f) => f.endsWith(".csv"))) {
  const nome = p.split(/[\\/]/).at(-1);
  verifica(readFileSync(p).equals(readFileSync(join("..", "dati", nome))), `${nome} è diverso da quello in dati/`);
}

// --- collegamenti interni, compresi quelli alle schede ---
const esistono = new Set([...pagine.keys(), ...file.map((p) => `/${relative("out", p)}`)]);
const ancore = new Map([...pagine].map(([u, h]) => [u, new Set([...h.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))]));
const rotti = new Set();
let collegamenti = 0;
for (const [u, h] of pagine) {
  for (const [, indirizzo] of h.matchAll(/(?:href|src)="((?:\/(?!\/)|#)[^"]*)"/g)) {
    collegamenti++;
    const [pagina, ancora] = indirizzo.split("#");
    const arrivo = pagina.split("?")[0] || u;
    if (!esistono.has(arrivo) || (ancora && !ancore.get(arrivo)?.has(ancora))) rotti.add(indirizzo);
  }
}
verifica(!rotti.size, `collegamenti che non portano da nessuna parte: ${[...rotti].slice(0, 8).join(", ")}`);
for (const [nome, chiaveUrl] of [["enti", 3], ["gestori", 2], ["province", 2]]) {
  for (const v of JSON.parse(readFileSync("out/ricerca.json", "utf8"))[nome]) verifica(esistono.has(v[chiaveUrl]), `la ricerca porta a ${v[chiaveUrl]}, che non esiste`);
}

// --- parole che non dovrebbero esserci ---
for (const [u, h] of pagine) {
  const testo = h.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, "").replace(/<dd class="ogg">[\s\S]*?<\/dd>/g, "").replace(/<[^>]+>/g, " ");
  const strano = testo.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object|\{\w+\}).{0,20}/);
  verifica(!strano, `${u}: «${strano?.[0]}»`);
  verifica(h.includes("<title>") && /<meta name="description" content="[^"]{20,}/.test(h), `${u}: manca il titolo o la descrizione`);
}

// --- codici fiscali di persona (16 caratteri), in tutto quello che si pubblica ---
const C = "[0-9LMNPQRSTUV]";
const CODICE = new RegExp(`(?=([A-Z]{3}\\s?[A-Z]{3}\\s?${C}{2}\\s?[ABCDEHLMPRST]\\s?${C}{2}\\s?[A-Z]${C}{3}\\s?[A-Z]))`, "gi");
const DISPARI = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23];
function dipersona(codice) {
  const valori = [...codice.replace(/\s/g, "").toUpperCase()].map((s) => (/\d/.test(s) ? Number(s) : s.charCodeAt(0) - 65));
  const somma = valori.slice(0, 15).reduce((t, v, i) => t + (i % 2 ? v : DISPARI[v]), 0);
  return somma % 26 === valori[15];
}
let codici = 0;
for (const p of file.filter((f) => /\.(html|json|csv|js|xml|txt)$/.test(f))) {
  const testo = readFileSync(p, "utf8");
  for (const m of testo.matchAll(CODICE)) {
    const fine = m.index + m[1].length;
    const isolato = !/[a-z0-9]/i.test(testo[m.index - 1] ?? "") && !/[a-z0-9]/i.test(testo[fine] ?? "");
    const compatto = !/\s/.test(m[1]) && m[1].replace(/\D/g, "").length >= 5;
    if (!dipersona(m[1]) && !(isolato && compatto)) continue;
    if (!codici++) errori.push(`${p}: codice fiscale di persona`);
  }
}

// --- esito ---
const mega = (n) => `${(n / 1e6).toFixed(1).replace(".", ",")} MB`;
console.log(`Esportazione: ${file.length} file (massimo ${MASSIMO_FILE}), ${mega(tutto)}; ${pagine.size} pagine, ${mega(html)} di HTML.`);
console.log(`Pagina mediana ${Math.round(pesi[pesi.length >> 1][1] / 1000)} KB; la più pesante è ${pesi[0][0]}, ${Math.round(pesi[0][1] / 1000)} KB.`);
if (errori.length) {
  console.error(`Build fermata, ${errori.length} controlli non tornano:\n  ${errori.slice(0, 20).join("\n  ")}`);
  process.exit(1);
}
console.log(`Confronto con i CSV: ${dove.size} contratti, ${paginaDi.size} amministrazioni, ${delGestore.size} gestori e quattro elenchi corrispondono; ${collegamenti} collegamenti interni buoni; nessun codice fiscale di persona.`);
if (pagine.get("/").includes("noindex")) console.warn("Da decidere prima di pubblicare: il dominio (lib/sito.ts). Finché manca, il sito è chiuso ai motori di ricerca.");
if (pagine.get("/").includes("[recapito")) console.warn("Da decidere prima di pubblicare: il recapito per le rettifiche (testi/frasi.json).");
