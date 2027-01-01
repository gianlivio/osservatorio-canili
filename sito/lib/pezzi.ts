import type { Metadata } from "next";
import { INDIRIZZO } from "./sito";
import { type PaginaDati } from "./pagine";
import { type Testo, articolo, frase, html, piana, porta, testoInRiga } from "./testi";

/** Pezzi di HTML comuni a più pagine. */

const LENTE =
  '<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#121212" stroke-width="2.5" aria-hidden="true"><circle cx="13" cy="13" r="9.5"/><path d="M20 20l8 8"/></svg>';

/** Una riga di titolo che sale da sotto. */
const alza = (riga: string) => `<span class="alza"><span>${riga}</span></span>`;

/** Una foto di cane, con il livello del calore sopra. Le misure sono quelle del file. */
export const MISURE = { muso: [590, 413], bianco: [541, 760], chiaro: [295, 480], bruno: [352, 348], piccolo1: [181, 252], piccolo2: [128, 115], piccolo3: [216, 289] } as const;
export const foto = (nome: keyof typeof MISURE) =>
  `<span class="termo ${nome}"><img src="/immagini/${nome}.webp" alt="" width="${MISURE[nome][0]}" height="${MISURE[nome][1]}"></span>`;

/** L'apertura della home e di «Pagina non trovata»: il titolo, il cane, la ricerca. */
export function apertura(titolo: string[], sottotitolo: string, cane: "muso" | "bianco") {
  const etichetta = html(piana("ricerca.etichetta"));
  return `<div class="hero"><div class="sopra"><h1>${titolo.map((r) => alza(html(r))).join("")}</h1>
<p class="sub">${sottotitolo}</p><div class="cane di-${cane}" aria-hidden="true" data-scala="${cane === "muso" ? 1.3 : 1}" data-attesa="${cane === "muso" ? 2300 : 900}">${foto(cane)}</div></div>
<form class="cerca" role="search">${LENTE}<label class="vh" for="q">${etichetta}</label><input id="q" type="text" autocomplete="off" placeholder="${etichetta}"></form>
<ul class="ris" aria-live="polite" data-niente="${html(piana("ricerca.niente", { testo: "{testo}" }))}" data-tipi="${html(["comune", "ente", "gestore", "provincia"].map((t) => piana(`ricerca.${t}`)).join("|"))}"></ul></div>`;
}

/** Quante lettere ha la parola più lunga: il foglio di stile ne ricava la grandezza sul telefono. */
const lettere = (testo: string) => `style="--lettere:${Math.max(...testo.split(/[\s-]/).map((p) => p.length))}"`;

export function titolo(testo: string, { sopra = "", lungo = true } = {}) {
  return `<div class="pt${lungo ? " testo1" : ""}"><small>${sopra}</small><h1 ${lettere(testo)}>${alza(html(testo))}</h1></div>`;
}

/** Il campo che filtra un elenco già scritto nella pagina. */
export const filtro = (chiave: string, quanti: number) =>
  `<form class="cerca fil" role="search">${LENTE}<label class="vh" for="f">${frase(chiave)}</label><input id="f" type="text" autocomplete="off" placeholder="${html(piana(chiave))}"><span class="quanti" aria-live="polite" data-modello="${html(piana("ricerca.filtro_quanti", { n: "{n}", tutti: "{tutti}" }))}">${quanti}</span></form>`;

export const elenco = (contenuto: string) =>
  `<div data-elenco>${contenuto}</div><p class="niente" hidden>${frase("ricerca.filtro_niente")}</p>`;

/** Le righe grandi che portano a una pagina. */
export const porte = (voci: string[]) =>
  `<ul class="porte">${voci
    .map(porta)
    .map((v) => `<li><a href="${v.indirizzo}"><b>${html(v.titolo)}</b><p>${testoInRiga(v.testo)}</p>${v.quanti ? `<span class="q">${v.quanti}</span>` : ""}</a></li>`)
    .join("")}</ul>`;

/** Un articolo con l'indice a sinistra, quando le sezioni sono più di due. */
export function conIndice(testo: string, stile = "") {
  const { html: corpo, indice } = articolo(testo);
  const nav =
    indice.length > 2
      ? `<nav class="ind" aria-label="${html(piana("sito.indice"))}">${indice.map((v) => `<a href="#${v.id}">${testoInRiga(v.titolo)}</a>`).join("")}</nav>`
      : "";
  return `<div class="corpo"${stile && ` style="${stile}"`}>${nav}<article class="art">${corpo}</article></div>`;
}

export const LETTURA = '<div class="letto" aria-hidden="true"></div>';

export const paginaLunga = (t: Testo, sopraLaRiga = "") =>
  LETTURA + titolo(t.titolo.join(" ")).replace(/<\/div>$/, () => `${sopraLaRiga}</div>`) + conIndice(t.corpo);

export function paginaDati(p: PaginaDati) {
  const lunghezza = p.nome.length > 24 ? " moltolungo" : p.nome.length > 13 ? " lungo" : "";
  return `<div class="pt${lunghezza}"><small>${p.tipo}${p.sopra && ` · ${html(p.sopra)}`}</small><h1 ${lettere(p.nome)}>${alza(html(p.nome))}</h1></div>
<div class="pi"><p>${p.testo}</p><p class="n leggi">${p.nota}</p></div>${p.corpo}${p.fondo && `<p class="fondo">${p.fondo}</p>`}`;
}

/** Titolo, descrizione e indirizzo canonico di una pagina. */
export function metadati(titolo: string, descrizione: string, indirizzo?: string): Metadata {
  return {
    title: titolo,
    description: descrizione,
    openGraph: { title: titolo, description: descrizione, siteName: piana("sito.nome"), locale: "it_IT", type: "website" },
    ...(INDIRIZZO && indirizzo && { alternates: { canonical: indirizzo } }),
  };
}
