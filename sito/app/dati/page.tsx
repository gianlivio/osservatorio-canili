import { Pagina } from "@/componenti/Pagina";
import { LETTURA, conIndice, metadati, titolo } from "@/lib/pezzi";
import { frase, html, leggiTesto, testoInRiga } from "@/lib/testi";
import { insiemeDeiDati } from "@/lib/strutturati";

const testo = leggiTesto("dati");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/dati");

export default function Dati() {
  // la prima parte contiene la tabella dei file, che qui diventa una riga grande per file
  const taglio = testo.corpo.indexOf("\n## ");
  const righe = testo.corpo.slice(0, taglio).split("\n").filter(Boolean);
  const file = righe.filter((r) => r.startsWith("|")).slice(2).map((r) => r.split("|").map((c) => c.trim()).slice(1, 4));
  const porte = file
    .map(
      ([nome, quante, contenuto]) =>
        `<li><a href="/dati/${nome}" download><b>${html(nome)}</b><p>${testoInRiga(contenuto)}<br><span class="dic">${frase("dati.scarica")}</span></p><span class="q">${quante}</span></a></li>`,
    )
    .join("");
  const contenuto = `${LETTURA}${titolo(testo.titolo.join(" "))}
<div class="pi">${righe.filter((r) => !r.startsWith("|")).map((p) => `<p>${testoInRiga(p)}</p>`).join("")}</div>
<ul class="porte file">${porte}</ul>${conIndice(testo.corpo.slice(taglio), "padding-top:90px")}`;
  return <Pagina schema={insiemeDeiDati(file)} sezione="dati" html={contenuto} poi={["/metodologia", "/fuori-dai-totali", "/possibili-refusi"]} />;
}
