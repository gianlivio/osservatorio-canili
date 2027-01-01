import { Pagina } from "@/componenti/Pagina";
import { elenco, esclusi } from "@/lib/dati";
import { conIndice, elenco as conFiltro, filtro, metadati, titolo } from "@/lib/pezzi";
import { anno, perAnno, rigaEscluso, rigaVoce } from "@/lib/scheda";
import { html, leggiTesto } from "@/lib/testi";
import { percorso } from "@/lib/strutturati";

type Proprieta = { params: Promise<{ elenco: string }> };

const ELENCHI = ["senza-aggiudicazione", "oggetto-generico", "sola-cattura", "esclusi"];

export const dynamicParams = false;
export const generateStaticParams = () => ELENCHI.map((e) => ({ elenco: e }));

export async function generateMetadata({ params }: Proprieta) {
  const { elenco: nome } = await params;
  const testo = leggiTesto(nome);
  return metadati(testo.titoloGoogle, testo.descrizione, `/fuori-dai-totali/${nome}`);
}

function righe(nome: string) {
  if (nome === "esclusi") {
    return filtro("ricerca.filtro_esclusi", esclusi.length) + conFiltro(`<ul class="esc">${esclusi.map(rigaEscluso).join("")}</ul>`);
  }
  const voci = elenco(nome);
  const anni = perAnno(voci).map((a) => anno(a.anno, a.voci.map((v) => rigaVoce(v, nome === "senza-aggiudicazione"))));
  return filtro("ricerca.filtro_elenco", voci.length) + conFiltro(anni.join(""));
}

export default async function Elenco({ params }: Proprieta) {
  const { elenco: nome } = await params;
  const testo = leggiTesto(nome);
  const sopra = `<a href="/fuori-dai-totali">${html(leggiTesto("fuori-dai-totali").titolo.join(" "))}</a>`;
  const contenuto = titolo(testo.titolo.join(" "), { sopra }) + conIndice(testo.corpo, "padding-bottom:70px") + righe(nome);
  return <Pagina schema={percorso([leggiTesto("fuori-dai-totali").titolo.join(" "), "/fuori-dai-totali"], [testo.titolo.join(" "), `/fuori-dai-totali/${nome}`])} sezione="metodologia" html={contenuto} poi={["/metodologia", "/possibili-refusi", "/dati"]} />;
}
