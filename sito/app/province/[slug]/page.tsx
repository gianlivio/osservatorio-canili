import { Pagina } from "@/componenti/Pagina";
import { province } from "@/lib/dati";
import { paginaProvincia } from "@/lib/pagine";
import { metadati, paginaDati } from "@/lib/pezzi";

type Proprieta = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => province.map(({ slug }) => ({ slug }));

const trova = async ({ params }: Proprieta) => {
  const { slug } = await params;
  return { slug, pagina: paginaProvincia(province.findIndex((x) => x.slug === slug)) };
};

export async function generateMetadata(proprieta: Proprieta) {
  const { slug, pagina } = await trova(proprieta);
  return metadati(pagina.titoloGoogle, pagina.descrizione, `/province/${slug}`);
}

export default async function Provincia(proprieta: Proprieta) {
  const { pagina } = await trova(proprieta);
  return <Pagina sezione="contratti" html={paginaDati(pagina)} />;
}
