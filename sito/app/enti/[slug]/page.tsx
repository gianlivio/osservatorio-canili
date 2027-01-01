import { Pagina } from "@/componenti/Pagina";
import { enti } from "@/lib/dati";
import { paginaEnte } from "@/lib/pagine";
import { metadati, paginaDati } from "@/lib/pezzi";

type Proprieta = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => enti.filter((x) => x.tipo === "enti").map(({ slug }) => ({ slug }));

const trova = async ({ params }: Proprieta) => {
  const { slug } = await params;
  return { slug, pagina: paginaEnte(enti.findIndex((x) => x.tipo === "enti" && x.slug === slug)) };
};

export async function generateMetadata(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return metadati(pagina.titoloGoogle, pagina.descrizione, `/enti/${slug}`);
}

export default async function Ente(proprieta: Proprieta) {
  const { pagina } = await trova(proprieta);
  return <Pagina sezione="contratti" html={paginaDati(pagina)} />;
}
