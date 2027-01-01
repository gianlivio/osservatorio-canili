import { Pagina } from "@/componenti/Pagina";
import { enti } from "@/lib/dati";
import { paginaEnte } from "@/lib/pagine";
import { metadati, paginaDati } from "@/lib/pezzi";
import { passiLuogo, percorso } from "@/lib/strutturati";

type Proprieta = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => enti.filter((x) => x.tipo === "comuni").map(({ slug }) => ({ slug }));

const trova = async ({ params }: Proprieta) => {
  const { slug } = await params;
  return { slug, pagina: paginaEnte(enti.findIndex((x) => x.tipo === "comuni" && x.slug === slug)) };
};

export async function generateMetadata(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return metadati(pagina.titoloGoogle, pagina.descrizione, `/comuni/${slug}`);
}

export default async function Comune(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  const ente = enti.find((x) => x.tipo === "comuni" && x.slug === slug)!;
  return <Pagina schema={percorso(...passiLuogo(ente), [ente.nome, `/comuni/${slug}`])} sezione="contratti" html={paginaDati(pagina)} />;
}
