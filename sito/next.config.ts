import type { NextConfig } from "next";

// Esportazione statica per Cloudflare Pages: nessun server, soltanto file.
const nextConfig: NextConfig = {
  output: "export",
  // il repository contiene anche i dati e i testi, fuori da questa cartella
  turbopack: { root: __dirname + "/.." },
};

export default nextConfig;
