import { Pagina } from "@/componenti/Pagina";
import { foto, metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";
import { percorso } from "@/lib/strutturati";

const testo = leggiTesto("che-cose");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/che-cose");

const SONNO = `<div class="sonno" aria-hidden="true"><div class="branda">${foto("cuscino")}</div><svg><path fill="none" stroke="#121212" stroke-width="2"/></svg></div>`;
const VETRO = `<div class="corpo" aria-hidden="true"><div class="vetro">${foto("bianco")}</div></div>`;

export default function CheCose() {
  return <Pagina schema={percorso([testo.titolo.join(" "), "/che-cose"])} sezione="checose" html={paginaLunga(testo, { sopraLaRiga: SONNO, inFondo: VETRO })} foto="foto" script={["cani"]} poi={["/metodologia", "/fuori-dai-totali", "/dati"]} />;
}
