import { Pagina } from "@/componenti/Pagina";
import { gestori } from "@/lib/dati";
import { elenco, filtro, metadati, titoloAppeso } from "@/lib/pezzi";
import { anno } from "@/lib/scheda";
import { frase, html, leggiTesto, piana, slug, testoInRiga } from "@/lib/testi";
import { percorso } from "@/lib/strutturati";

const testo = leggiTesto("gestori");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/gestori");

const riga = (g: (typeof gestori)[number]) =>
  `<li class="c"><a class="gr" href="/gestori/${g.slug}"><span class="a">${html(g.etichetta)}</span><span>${
    g.contratti === 1 ? piana("parole.contratto") : piana("parole.contratti", { n: g.contratti })
  }</span><span>${g.enti === 1 ? piana("parole.amministrazione") : piana("parole.amministrazioni", { n: g.enti })}</span><span>${g.da === g.a ? g.a : `${g.da}–${g.a}`}</span></a></li>`;

/** I gestori in ordine alfabetico, divisi per iniziale; i nomi che cominciano con una cifra stanno insieme. */
function perIniziale() {
  const gruppi = new Map<string, string[]>();
  for (const g of [...gestori].sort((a, b) => a.nome.localeCompare(b.nome, "it", { ignorePunctuation: true }))) {
    const iniziale = slug(g.nome)[0].toUpperCase();
    const gruppo = /\d/.test(iniziale) ? "0–9" : iniziale;
    gruppi.set(gruppo, [...(gruppi.get(gruppo) ?? []), riga(g)]);
  }
  return [...gruppi].sort(([a], [b]) => (a < b ? -1 : 1)).map(([lettera, righe]) => anno(lettera, righe)).join("");
}

export default function Gestori() {
  const [primo, ...altri] = testo.corpo.split("\n").filter(Boolean);
  const colonne = ["gestore", "contratti", "amministrazioni", "anni"].map((c) => `<span>${frase(`tabelle.${c}`)}</span>`).join("");
  const contenuto = `${titoloAppeso(testo.titolo.join(" "))}
<div class="pi"><p>${testoInRiga(primo)}</p>${altri.map((p) => `<p class="n leggi">${testoInRiga(p)}</p>`).join("")}</div>
${filtro("ricerca.filtro_gestori", gestori.length)}<div class="capo"><div>${colonne}</div></div>${elenco(perIniziale())}`;
  return <Pagina schema={percorso([testo.titolo.join(" "), "/gestori"])} sezione="gestori" html={contenuto} script={["medaglie"]} poi={["/che-cose", "/metodologia", "/dati"]} />;
}
