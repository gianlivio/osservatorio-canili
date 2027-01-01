// Primo passo della build: legge testi/ e si ferma davanti alle costruzioni che Livio ha vietato.
// Una negazione passa soltanto se la frase è in testi/negazioni-ammesse.json, con il suo motivo.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const TESTI = join("..", "testi");
/** Il testo di «Che cos'è» è chiuso: si legge e si segnala, senza fermare la build. */
const CHIUSI = ["che-cose.md"];

/** Mai ammesse, neppure con un motivo. */
const VIETATE = [
  [/,( e)? non (?!disponibil)(?!\p{L}+(?:no|va|rà|sse)\b)(?:(?:un|uno|una|il|lo|la|i|gli|le|l’|di|del|dello|della|dei|delle|dell’|a|al|da|dal|in|nel|con|per|su|sul)(?= |\p{L}))/u, "«X, non Y»"],
  [/\bnon (?:vuol|vogliono) dire\b|\bnon significa/iu, "«non vuol dire»"],
  [/\bnon (?:si tratta|è questione) d/iu, "«non si tratta di»"],
  [/\bnon (?:solo|soltanto|tanto)\b.*\b(?:ma|quanto)\b/iu, "«non solo… ma»"],
  [/\bnon (?:è|sono|era|erano) (?:un|uno|una|il|lo|la|i|gli|le|l’)\b/iu, "«non è X»"],
  [/\bnon [^.;]*, (?:ma|bensì)\b/iu, "«non X, ma Y»"],
  [/\bnessun[oa] d(?:i|ei|egli|elle|ella|el)\b/iu, "«nessuno dei X»"],
  [/\b(?:più che|piuttosto che) (?:un|una|di)\b/iu, "«più che un X»"],
];
const NEGAZIONE = /\bnon\b|\bné\b/iu;

const ammesse = JSON.parse(readFileSync(join(TESTI, "negazioni-ammesse.json"), "utf8"));
const usate = new Set();
const errori = [];
const avvisi = [];

/** Le abbreviazioni con il punto non chiudono la frase. */
const inFrasi = (testo) =>
  testo
    .replace(/\]\((?:https?:\/\/|\/)[^)\s]*\)/g, "]")
    .replace(/[*[\]]/g, "")
    .split(/(?<=[.;:])\s+(?=\p{Lu}|«)|\s*\|\s*|(?<=;)\s+/u)
    .map((f) => f.replace(/^(?:#+|-)\s+/, "").trim())
    .filter(Boolean);

function esamina(dove, testo, chiuso = false) {
  for (const f of inFrasi(testo)) {
    const vietata = VIETATE.find(([regola]) => regola.test(f));
    const segna = (che) => (chiuso ? avvisi : errori).push(`${dove}: ${che}: ${f}`);
    if (vietata) segna(vietata[1]);
    else if (NEGAZIONE.test(f)) {
      if (ammesse[f]) usate.add(f);
      else segna("negazione senza un motivo");
    }
  }
}

for (const nome of readdirSync(TESTI).filter((n) => n.endsWith(".md") && n !== "LEGGIMI.md")) {
  readFileSync(join(TESTI, nome), "utf8").split("\n").forEach((riga, i) => esamina(`${nome}:${i + 1}`, riga, CHIUSI.includes(nome)));
}
const scorri = (dove, v) => {
  if (typeof v === "string") esamina(dove, v);
  else if (dove === "frasi.json note") v.forEach(([, a], i) => esamina(`${dove} ${i + 1}`, a)); // a sinistra c'è il testo dei CSV
  else Object.entries(v).forEach(([k, x]) => scorri(`${dove} ${k.length > 50 ? `${k.slice(0, 50)}…` : k}`, x));
};
scorri("note-degli-elenchi.json", JSON.parse(readFileSync(join(TESTI, "note-degli-elenchi.json"), "utf8")));
scorri("frasi.json", JSON.parse(readFileSync(join(TESTI, "frasi.json"), "utf8")));

for (const [f, motivo] of Object.entries(ammesse)) {
  if (!motivo) errori.push(`negazioni-ammesse.json: manca il motivo: ${f}`);
  if (!usate.has(f)) errori.push(`negazioni-ammesse.json: la frase non è più nei testi, va tolta dall'elenco: ${f}`);
}
if (avvisi.length) console.log(`Testi chiusi, da proporre a Livio:\n${avvisi.join("\n")}`);
if (errori.length) {
  console.error(`Testi: ${errori.length} frasi da riscrivere, oppure da motivare in testi/negazioni-ammesse.json.\n${errori.join("\n")}`);
  process.exit(1);
}
console.log(`Testi: nessuna costruzione vietata; ${usate.size} negazioni ammesse, ognuna con il suo motivo.`);
