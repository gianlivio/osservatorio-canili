import { Pagina } from "@/componenti/Pagina";
import { enti, province } from "@/lib/dati";
import { paginaProvincia } from "@/lib/pagine";
import { metadati, paginaDati } from "@/lib/pezzi";
import { passiLuogo, percorso } from "@/lib/strutturati";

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
  const { slug, pagina } = await trova(proprieta);
  const { nome } = province.find((x) => x.slug === slug)!;
  const regione = enti.find((e) => e.provincia === nome)?.regione ?? "";
  return <Pagina schema={percorso(...passiLuogo({ regione, provincia: nome }))} sezione="contratti" html={paginaDati(pagina)} />;
}
