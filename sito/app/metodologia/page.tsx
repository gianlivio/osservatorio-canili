import { Pagina } from "@/componenti/Pagina";
import { metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";

const testo = leggiTesto("metodologia");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/metodologia");

export default function Metodologia() {
  return <Pagina sezione="metodologia" html={paginaLunga(testo)} poi={["/fuori-dai-totali", "/possibili-refusi", "/dati"]} />;
}
