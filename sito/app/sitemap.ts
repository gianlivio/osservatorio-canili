import type { MetadataRoute } from "next";
import { enti, gestori, province, regioni } from "@/lib/dati";
import { INDIRIZZO } from "@/lib/sito";

export const dynamic = "force-static";

const FISSE = [
  "/", "/gestori", "/che-cose", "/metodologia", "/dati", "/possibili-refusi", "/fuori-dai-totali",
  "/fuori-dai-totali/senza-aggiudicazione", "/fuori-dai-totali/oggetto-generico",
  "/fuori-dai-totali/sola-cattura", "/fuori-dai-totali/esclusi",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const indirizzi = [
    ...FISSE,
    ...regioni.map((r) => `/regioni/${r.slug}`),
    ...province.map((p) => `/province/${p.slug}`),
    ...enti.map((e) => `/${e.tipo}/${e.slug}`),
    ...gestori.map((g) => `/gestori/${g.slug}`),
  ];
  return indirizzi.map((i) => ({ url: INDIRIZZO + i }));
}
