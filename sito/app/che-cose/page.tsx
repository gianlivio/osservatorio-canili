import { Pagina } from "@/componenti/Pagina";
import { metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";

const testo = leggiTesto("che-cose");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/che-cose");

export default function CheCose() {
  return <Pagina sezione="checose" html={paginaLunga(testo)} poi={["/metodologia", "/fuori-dai-totali", "/dati"]} />;
}
