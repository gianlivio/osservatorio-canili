import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { CARATTERI_SUBITO, INDIRIZZO } from "@/lib/sito";
import "./globals.css";

export const metadata: Metadata = INDIRIZZO
  ? { metadataBase: new URL(INDIRIZZO) }
  : { robots: { index: false, follow: false } };

export const viewport: Viewport = { themeColor: "#F1ECE0" };

/** Senza JavaScript tutto è visibile e le schede sono aperte. */
const SENZA_SCRIPT =
  ".v>*,.c .r>*,.anno h2 span{transform:none!important}.scheda{grid-template-rows:1fr;visibility:visible}.cane{transform:translateY(40%)}";

export default function Layout({ children }: { children: ReactNode }) {
  for (const carattere of CARATTERI_SUBITO) preload(carattere, { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="it">
      <head>
        <noscript>
          <style>{SENZA_SCRIPT}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
