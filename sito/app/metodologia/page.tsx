import { Pagina } from "@/componenti/Pagina";
import { foto, metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";
import { percorso } from "@/lib/strutturati";

const testo = leggiTesto("metodologia");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/metodologia");

const SOGLIA = `<div class="cani soglia" aria-hidden="true">${foto("bruno")}${foto("chiaro")}</div>`;

export default function Metodologia() {
  return <Pagina schema={percorso([testo.titolo.join(" "), "/metodologia"])} sezione="metodologia" html={paginaLunga(testo, { sopraLaRiga: SOGLIA })} foto="foto" script={["cani"]} poi={["/fuori-dai-totali", "/possibili-refusi", "/dati"]} />;
}
