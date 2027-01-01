import { type Ente, cifre, province, regioni } from "./dati";
import { diProvincia } from "./luoghi";
import { INDIRIZZO } from "./sito";
import { leggiTesto, piana } from "./testi";

/**
 * I dati strutturati (schema.org, JSON-LD) per motori di ricerca e assistenti.
 * Ripetono quello che la pagina già dice: nomi e cifre arrivano dagli stessi file, qui non se ne scrivono.
 */
type Nodo = Record<string, unknown>;
type Passo = [nome: string, indirizzo: string];

const AUTORE: Nodo = { "@type": "Person", name: "Gianlivio Iemolo", url: "https://gianlivioiemolo.com" };
const LICENZA = "https://creativecommons.org/licenses/by-sa/4.0/";

/** Dentro uno script il segno «<» potrebbe chiuderlo prima del tempo. */
export const jsonLd = (nodo: Nodo) => JSON.stringify({ "@context": "https://schema.org", ...nodo }).replace(/</g, "\\u003c");

/** Il percorso dalla pagina iniziale a questa. */
export const percorso = (...passi: Passo[]): Nodo => ({
  "@type": "BreadcrumbList",
  itemListElement: [[piana("sito.nome"), "/"] as Passo, ...passi].map(([name, indirizzo], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: INDIRIZZO + indirizzo,
  })),
});

/** Regione e provincia di un'amministrazione, quando la fonte le riporta. */
export function passiLuogo({ regione, provincia }: Pick<Ente, "regione" | "provincia">): Passo[] {
  const r = regioni.find((x) => x.nome === regione);
  const p = province.find((x) => x.nome === provincia);
  const passi: Passo[] = [];
  if (r) passi.push([r.nome, `/regioni/${r.slug}`]);
  if (p) passi.push([piana("provincia.nome", { di_provincia: diProvincia(p.nome) }), `/province/${p.slug}`]);
  return passi;
}

export const sito = (descrizione: string): Nodo => ({
  "@type": "WebSite",
  name: piana("sito.nome"),
  url: `${INDIRIZZO}/`,
  description: descrizione,
  inLanguage: "it",
  author: AUTORE,
});

/** L'insieme dei dati, con i file da scaricare elencati in `testi/dati.md`. */
export function insiemeDeiDati(file: string[][]): Nodo {
  const testo = leggiTesto("dati");
  return {
    "@type": "Dataset",
    name: testo.titoloGoogle.split(":")[0],
    description: testo.descrizione,
    url: `${INDIRIZZO}/dati`,
    inLanguage: "it",
    license: LICENZA,
    isAccessibleForFree: true,
    creator: AUTORE,
    temporalCoverage: `${cifre.anno1}/${cifre.anno2}`,
    spatialCoverage: { "@type": "Place", name: "Italia" },
    distribution: file.map(([nome, , contenuto]) => ({
      "@type": "DataDownload",
      name: nome,
      description: contenuto,
      encodingFormat: "text/csv",
      contentUrl: `${INDIRIZZO}/dati/${nome}`,
    })),
  };
}
