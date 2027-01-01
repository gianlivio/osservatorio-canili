import { Pagina } from "@/componenti/Pagina";
import { regioni } from "@/lib/dati";
import { apertura, foto, metadati, porte } from "@/lib/pezzi";
import { cifraInTesta, estrai, frase, html, leggiTesto, piana, sezioni, testoInRiga } from "@/lib/testi";
import { sito } from "@/lib/strutturati";

const testo = leggiTesto("home");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/");

const entra = (t: string) => `<span>${testoInRiga(t)}</span>`;
const titolo = (t: string) => `<h2 class="v">${entra(t)}</h2>`;
const blocco = (t: string, contenuto: string) => `<section class="bl">${titolo(t)}<div>${contenuto}</div></section>`;
const paragrafi = (righe: string[]) => righe.map((r) => `<p>${testoInRiga(r)}</p>`).join("");

function rigaRegione(r: (typeof regioni)[number]) {
  const dettaglio = [
    r.enti === 1 ? piana("parole.amministrazione") : piana("parole.amministrazioni", { n: r.enti }),
    piana("tabelle.da40", { n: r.da40 }),
    piana("tabelle.senza_esito", { n: r.senzaEsito }),
  ].join(" · ");
  return `<li><a href="/regioni/${r.slug}"><span class="x">${html(r.nome)}</span><span class="y"><span>${
    r.contratti === 1 ? piana("parole.contratto") : piana("parole.contratti", { n: r.contratti })
  }</span><span class="det">${dettaglio}</span></span></a></li>`;
}

export default function Home() {
  const sub = estrai(testo.corpo, "Sottotitolo");
  const sotto = estrai(sub.resto, "Sotto la ricerca");
  const { apertura: inizio, sezioni: parti } = sezioni(sotto.resto);
  const [leCifre, perRegione, comeLeggere, perSaperne] = parti;
  const contenuto = `${apertura(testo.titolo, sub.valore, "muso")}
<p class="sotto">${sotto.valore}</p>
<section class="testo">${inizio.map((p) => `<p class="v">${entra(p)}</p>`).join("")}</section>
<section class="branco"><div class="tela" aria-hidden="true"><canvas></canvas><div class="chi-e" data-nd="${frase("punti.nd")}" data-ancora="${frase("punti.ancora")}"></div>
${["con", "omesso", "senza"].map((g) => `<p class="gruppo">${frase(`punti.${g}`, { n: "{n}" }).replace("{n}", "<b></b>")}</p>`).join("")}
<p class="dida">${["sparsi", "cane", "gruppi", "ordine"].map((f, i) => `<span${i ? ' class="no"' : ""}>${frase(`punti.${f}`)}</span>`).join("")}</p></div>
<h2 class="vh">${testoInRiga(leCifre.titolo)}</h2>
<ul class="cif">${leCifre.voci.map(cifraInTesta).map((c) => `<li><b>${c.cifra}</b><p>${c.testo}</p></li>`).join("")}</ul></section>
<div class="somma">${paragrafi(leCifre.paragrafi)}</div>
<section class="reg" id="regioni">${titolo(perRegione.titolo)}${paragrafi(perRegione.paragrafi)}<ul class="rul">${regioni.map(rigaRegione).join("")}</ul></section>
<div class="mensola" aria-hidden="true"></div>
${blocco(comeLeggere.titolo, paragrafi(comeLeggere.paragrafi))}
${blocco(perSaperne.titolo, porte(perSaperne.voci))}
<div class="orlo" aria-hidden="true"><div class="cani piccoli">${foto("quinto")}${foto("quattro")}</div></div>`;
  return <Pagina schema={sito(testo.descrizione)} sezione="contratti" id="home" html={contenuto} foto="foto_punti" script={["termo", "cane", "cani", "giochi"]} />;
}
