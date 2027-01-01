import type { MetadataRoute } from "next";
import { INDIRIZZO } from "@/lib/sito";

export const dynamic = "force-static";

/** Senza un dominio deciso il sito resta chiuso ai motori di ricerca. */
export default function robots(): MetadataRoute.Robots {
  return INDIRIZZO
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${INDIRIZZO}/sitemap.xml` }
    : { rules: { userAgent: "*", disallow: "/" } };
}
