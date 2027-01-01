import { Pagina } from "@/componenti/Pagina";
import { foto, metadati, paginaLunga } from "@/lib/pezzi";
import { leggiTesto } from "@/lib/testi";

const testo = leggiTesto("metodologia");

export const metadata = metadati(testo.titoloGoogle, testo.descrizione, "/metodologia");

const SONNO = `<div class="sonno" aria-hidden="true"><div class="branda">${foto("cuscino")}</div><svg><path fill="none" stroke="#121212" stroke-width="2"/></svg></div>`;

export default function Metodologia() {
  return <Pagina sezione="metodologia" html={paginaLunga(testo, { inFondo: SONNO })} foto="foto" script={["cani"]} poi={["/fuori-dai-totali", "/possibili-refusi", "/dati"]} />;
}
