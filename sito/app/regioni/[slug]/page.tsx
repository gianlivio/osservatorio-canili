import { Pagina } from "@/componenti/Pagina";
import { regioni } from "@/lib/dati";
import { paginaRegione } from "@/lib/pagine";
import { metadati, paginaDati } from "@/lib/pezzi";
import { percorso } from "@/lib/strutturati";

type Proprieta = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => regioni.map(({ slug }) => ({ slug }));

const trova = async ({ params }: Proprieta) => {
  const { slug } = await params;
  return { slug, pagina: paginaRegione(regioni.findIndex((x) => x.slug === slug)) };
};

export async function generateMetadata(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return metadati(pagina.titoloGoogle, pagina.descrizione, `/regioni/${slug}`);
}

export default async function Regione(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return <Pagina schema={percorso([pagina.nome, `/regioni/${slug}`])} sezione="contratti" html={paginaDati(pagina)} />;
}
