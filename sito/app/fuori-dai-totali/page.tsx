import { Pagina } from "@/componenti/Pagina";
import { metadati, porte, titolo } from "@/lib/pezzi";
import { leggiTesto, testoInRiga } from "@/lib/testi";
import { percorso } from "@/lib/strutturati";

const testo = leggiTesto("fuori-dai-totali");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/fuori-dai-totali");

export default function FuoriDaiTotali() {
  const righe = testo.corpo.split("\n").filter(Boolean);
  const voci = righe.filter((r) => r.startsWith("- ")).map((r) => r.slice(2));
  const [primo, ...altri] = righe.filter((r) => !r.startsWith("- "));
  const contenuto = `${titolo(testo.titolo.join(" "))}<div class="pi"><p>${testoInRiga(primo)}</p></div>${porte(voci)}
<div class="somma">${altri.map((p) => `<p>${testoInRiga(p)}</p>`).join("")}</div>`;
  return <Pagina schema={percorso([testo.titolo.join(" "), "/fuori-dai-totali"])} sezione="metodologia" html={contenuto} poi={["/metodologia", "/possibili-refusi", "/dati"]} />;
}
