import { Pagina } from "@/componenti/Pagina";
import { foto, metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";

const testo = leggiTesto("che-cose");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/che-cose");

const SOGLIA = `<div class="cani soglia" aria-hidden="true">${foto("bruno")}${foto("chiaro")}</div>`;

export default function CheCose() {
  return <Pagina sezione="checose" html={paginaLunga(testo, SOGLIA)} foto="foto" script={["termo"]} poi={["/metodologia", "/fuori-dai-totali", "/dati"]} />;
}
