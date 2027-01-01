import { Pagina } from "@/componenti/Pagina";
import { gestori } from "@/lib/dati";
import { paginaGestore } from "@/lib/pagine";
import { metadati, paginaDati } from "@/lib/pezzi";
import { percorso } from "@/lib/strutturati";
import { leggiTesto } from "@/lib/testi";

type Proprieta = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => gestori.map(({ slug }) => ({ slug }));

const trova = async ({ params }: Proprieta) => {
  const { slug } = await params;
  return { slug, pagina: paginaGestore(gestori.findIndex((x) => x.slug === slug)) };
};

export async function generateMetadata(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return metadati(pagina.titoloGoogle, pagina.descrizione, `/gestori/${slug}`);
}

export default async function Gestore(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return <Pagina schema={percorso([leggiTesto("gestori").titolo.join(" "), "/gestori"], [pagina.nome, `/gestori/${slug}`])} sezione="gestori" html={paginaDati(pagina)} />;
}
