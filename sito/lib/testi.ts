import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cifre, indirizzoCig } from "./dati";

/**
 * Legge i testi da `testi/` e li trasforma in HTML. Nel codice non ci sono frasi:
 * chi scrive lavora sui file, che hanno le loro regole in `testi/LEGGIMI.md`.
 */
const TESTI = join(process.cwd(), "..", "testi");

const frasi = JSON.parse(readFileSync(join(TESTI, "frasi.json"), "utf8")) as Record<string, Record<string, unknown>>;

type Valori = Record<string, string | number>;

const SEGNI: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** Protegge un testo che va dentro l'HTML. */
export const html = (testo: string | number) => String(testo).replace(/[&<>"']/g, (s) => SEGNI[s]);

export const numero = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");

export const euro = (importo: number) => {
  const [interi, decimali] = importo.toFixed(2).split(".");
  return `${numero(Number(interi))},${decimali} €`;
};

export const maiuscola = (testo: string) => testo.charAt(0).toUpperCase() + testo.slice(1);

const RECAPITO = (frasi.sito as { recapito: string }).recapito;

function riempi(testo: string, valori: Valori, dove: string) {
  return testo.replace(/\{(\w+)\}/g, (_, nome: string) => {
    const valore = valori[nome] ?? (nome === "recapito" ? RECAPITO : cifre[nome]);
    if (valore === undefined) throw new Error(`testi: in ${dove} il segnaposto {${nome}} non esiste`);
    return typeof valore === "number" ? numero(valore) : valore;
  });
}

function modello(chiave: string) {
  const [gruppo, nome] = chiave.split(".");
  const testo = frasi[gruppo]?.[nome];
  if (typeof testo !== "string") throw new Error(`testi: in frasi.json manca ${chiave}`);
  return testo;
}

/** Una frase senza HTML, per i titoli e le descrizioni. */
export const piana = (chiave: string, valori: Valori = {}) => unPunto(riempi(modello(chiave), valori, chiave));

/** Una frase in HTML. I valori devono essere già protetti con `html()`. */
export const frase = (chiave: string, valori: Valori = {}) => unPunto(riempi(inRiga(modello(chiave)), valori, chiave));

const NOTE = (frasi.note as unknown as [string, string][]).map(([da, a]) => [new RegExp(da), a] as const);
/** Le note dei file sono appunti di lavoro: `note`, in frasi.json, dice come si leggono nelle pagine. */
export const nota = (testo: string) =>
  maiuscola(NOTE.reduce((t, [da, a]) => t.replace(da, a), testo).trim()).replace(/(?<=\p{L})'(?=\p{L})/gu, "’");

const ELENCHI = JSON.parse(readFileSync(join(TESTI, "note-degli-elenchi.json"), "utf8")) as Record<string, Record<string, string>>;
/** Le note dei due elenchi più annotati: nel file ogni appunto ha la sua frase, e un appunto nuovo ferma la build. */
export function notaElenco(elenco: "esclusi" | "ricerca", appunto: string, resta = "") {
  const testo = ELENCHI[elenco][appunto];
  if (!testo) throw new Error(`testi: in note-degli-elenchi.json manca «${appunto}»`);
  if (testo.includes("{resta}") !== Boolean(resta)) throw new Error(`testi: il CIG che resta non corrisponde in «${appunto}»`);
  return unPunto(`${inRiga(testo.replace("{resta}", resta))}.`);
}

/** «Mimiani s.r.l.» in fondo a una frase non prende un secondo punto. */
const unPunto = (testo: string) => testo.replace(/\.(<\/a>)?\.(?!\.)/g, ".$1");

export const continua = (indirizzo: string) => {
  const voce = frasi.continua[indirizzo] as [string, string] | undefined;
  if (!voce) throw new Error(`testi: in frasi.json manca continua «${indirizzo}»`);
  return { titolo: voce[0], testo: voce[1] };
};

export const slug = (testo: string) =>
  testo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Grassetti, collegamenti e CIG di una riga di testo. */
function inRiga(testo: string) {
  return html(testo)
    .replace(/&#39;/g, "'")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+(?:\([^)]*\))?[^)\s]*|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // il recapito: nelle frasi è ancora un segnaposto, negli articoli è già scritto
    .replace(/\{recapito\}|[\w.-]+@[\w-]+\.org/g, '<a href="mailto:$&">$&</a>')
    .replace(/(?<![\w/#;~])([0-9A-Z]{10})(?![\w-])/g, (cig) => {
      const indirizzo = indirizzoCig(cig);
      return indirizzo ? `<a class="ogg" href="${indirizzo}">${cig}</a>` : cig;
    });
}

const NUMERO = /^[\d.,]+ ?[%€]?$|^n\.d\.$/;
const MAI_NUMERI = ["Anno", "CIG", "Valore nella fonte"];

function tabella(righe: string[]) {
  const celle = righe.map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
  const [testa, , ...corpo] = celle;
  const classe = testa.map((t, i) =>
    !MAI_NUMERI.includes(t) && corpo.every((r) => NUMERO.test(r[i])) ? ' class="num"' : "",
  );
  const intestazioni = testa.map((t, i) => `<th scope="col"${classe[i]}>${inRiga(t)}</th>`).join("");
  const righeHtml = corpo.map(
    (r) => `<tr>${r.map((c, i) => `<td data-t="${html(testa[i])}"${classe[i]}><span>${inRiga(c)}</span></td>`).join("")}</tr>`,
  );
  return `<div class="tv"><table${testa.length > 2 ? ' class="pila"' : ""}><thead><tr>${intestazioni}</tr></thead><tbody>${righeHtml.join("")}</tbody></table></div>`;
}

/** Il corpo di un articolo: titoli, paragrafi, elenchi e tabelle. */
export function articolo(testo: string) {
  const righe = testo.split("\n");
  const pezzi: string[] = [];
  const indice: { id: string; titolo: string }[] = [];
  let primo = true;
  const finche = (segno: string, i: number) => {
    let j = i;
    while (j < righe.length && righe[j].startsWith(segno)) j++;
    return j;
  };
  for (let i = 0; i < righe.length; ) {
    const riga = righe[i];
    if (!riga.trim()) {
      i++;
    } else if (riga.startsWith("## ")) {
      const titolo = riga.slice(3);
      const id = slug(titolo);
      indice.push({ id, titolo });
      pezzi.push(`<h2 id="${id}"><span class="v"><span>${inRiga(titolo)}</span></span></h2>`);
      i++;
    } else if (riga.startsWith("|")) {
      const fine = finche("|", i);
      pezzi.push(tabella(righe.slice(i, fine)));
      i = fine;
    } else if (riga.startsWith("- ")) {
      const fine = finche("- ", i);
      pezzi.push(`<ul>${righe.slice(i, fine).map((r) => `<li>${inRiga(r.slice(2))}</li>`).join("")}</ul>`);
      i = fine;
    } else {
      pezzi.push(`<p${primo ? ' class="primo"' : ""}>${inRiga(riga)}</p>`);
      primo = false;
      i++;
    }
  }
  return { html: pezzi.join("\n"), indice };
}

export type Testo = {
  titoloGoogle: string;
  descrizione: string;
  /** Il titolo della pagina, diviso in righe dove nel file c'è « / ». */
  titolo: string[];
  corpo: string;
};

export function leggiTesto(nome: string): Testo {
  const testo = riempi(readFileSync(join(TESTI, `${nome}.md`), "utf8"), {}, `${nome}.md`);
  const campo = (etichetta: string) => {
    const trovato = testo.match(new RegExp(`^\\*\\*${etichetta}:\\*\\* (.+)$`, "m"));
    if (!trovato) throw new Error(`testi: in ${nome}.md manca «${etichetta}»`);
    return trovato[1];
  };
  const titolo = testo.match(/^# (.+)$/m);
  if (!titolo) throw new Error(`testi: in ${nome}.md manca il titolo`);
  return {
    titoloGoogle: campo("Titolo per Google"),
    descrizione: campo("Descrizione"),
    titolo: titolo[1].split(" / "),
    corpo: testo.slice(titolo.index! + titolo[0].length).trim(),
  };
}

/** Una riga con etichetta, come «**Sottotitolo:** …», e il corpo senza quella riga. */
export function estrai(corpo: string, etichetta: string) {
  const riga = new RegExp(`^\\*\\*${etichetta}:\\*\\* (.+)$`, "m");
  const trovata = corpo.match(riga);
  if (!trovata) throw new Error(`testi: manca «${etichetta}»`);
  return { valore: inRiga(trovata[1]), resto: corpo.replace(riga, "") };
}

/** Il corpo diviso nelle sue sezioni: prima del primo titolo, poi una per titolo. */
export function sezioni(corpo: string) {
  const [apertura, ...altre] = corpo.split(/^## /m);
  return {
    apertura: paragrafi(apertura),
    sezioni: altre.map((s) => {
      const fine = s.indexOf("\n");
      const righe = paragrafi(s.slice(fine));
      return {
        titolo: s.slice(0, fine).trim(),
        paragrafi: righe.filter((r) => !r.startsWith("- ")),
        voci: righe.filter((r) => r.startsWith("- ")).map((r) => r.slice(2)),
      };
    }),
  };
}

const paragrafi = (testo: string) => testo.split("\n").map((r) => r.trim()).filter(Boolean);

/** Una voce «[Titolo](/indirizzo), 369. Spiegazione»: le righe grandi che portano a una pagina. */
export function porta(voce: string) {
  const trovata = voce.match(/^\[([^\]]+)\]\(([^)]+)\)(?:, ([\d.]+))?\. (.+)$/);
  if (!trovata) throw new Error(`testi: voce non riconosciuta, «${voce}»`);
  return { titolo: trovata[1], indirizzo: trovata[2], quanti: trovata[3], testo: trovata[4] };
}

/** Una voce «**4.982 contratti** comprendono…»: la cifra, e la frase che la continua. */
export function cifraInTesta(voce: string) {
  const trovata = voce.match(/^\*\*([\d.]+) ?(.*?)\*\* (.+)$/);
  if (!trovata) throw new Error(`testi: cifra non riconosciuta, «${voce}»`);
  return { cifra: trovata[1], testo: inRiga(`${trovata[2]} ${trovata[3]}`.trim()) };
}

export const testoInRiga = inRiga;
