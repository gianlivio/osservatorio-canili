import { Pagina } from "@/componenti/Pagina";
import { apertura, metadati } from "@/lib/pezzi";
import { leggiTesto, testoInRiga } from "@/lib/testi";

const testo = leggiTesto("non-trovata");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione);

export default function NonTrovata() {
  return <Pagina html={apertura(testo.titolo, testoInRiga(testo.corpo), "bianco")} foto="foto" script={["termo", "cane"]} />;
}
