import { Pagina } from "@/componenti/Pagina";
import { metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";

const testo = leggiTesto("possibili-refusi");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/possibili-refusi");

export default function PossibiliRefusi() {
  return <Pagina sezione="metodologia" html={paginaLunga(testo)} poi={["/metodologia", "/fuori-dai-totali", "/dati"]} />;
}
