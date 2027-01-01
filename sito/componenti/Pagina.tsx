import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { jsonLd } from "@/lib/strutturati";
import { continua, frase, piana } from "@/lib/testi";

type Sezione = "contratti" | "gestori" | "checose" | "metodologia" | "dati";

const MENU: [Sezione, string][] = [
  ["contratti", "/"],
  ["gestori", "/gestori"],
  ["checose", "/che-cose"],
  ["metodologia", "/metodologia"],
  ["dati", "/dati"],
];

/** L'indirizzo di uno script porta l'impronta del contenuto: chi torna sul sito non tiene in memoria quello vecchio. */
const impronte: Record<string, string> = {};
const indirizzoScript = (nome: string) =>
  `/js/${nome}.js?v=${(impronte[nome] ??= createHash("sha256")
    .update(readFileSync(join(process.cwd(), "public/js", `${nome}.js`)))
    .digest("hex")
    .slice(0, 8))}`;

type Proprieta = {
  sezione?: Sezione;
  /** Il contenuto di `main`, composto dalle funzioni di `lib/`, che proteggono già i testi dei dati. */
  html: string;
  id?: string;
  /** Gli indirizzi consigliati in fondo alla pagina. */
  poi?: string[];
  /** La riga con le foto, per le pagine in cui compare un cane. */
  foto?: "foto" | "foto_punti";
  script?: string[];
  /** I dati strutturati della pagina, da `lib/strutturati.ts`. */
  schema?: Record<string, unknown>;
};

export function Pagina({ sezione, html, id = "contenuto", poi = [], foto, script = [], schema }: Proprieta) {
  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />}
      <a className="salta" href={`#${id}`}>{piana("sito.salta")}</a>
      <header className="top">
        <a href="/">{piana("sito.nome")}</a>
        <button className="menu" aria-expanded="false" aria-controls="menu" data-aperto={piana("sito.chiudi")}>
          {piana("sito.menu")}
        </button>
        <nav id="menu" aria-label={piana("sito.menu")}>
          {MENU.map(([voce, indirizzo]) => (
            <a key={voce} href={indirizzo} aria-current={voce === sezione ? "page" : undefined}>
              {piana(`sito.voce_${voce}`)}
            </a>
          ))}
        </nav>
      </header>
      <main id={id} tabIndex={-1} dangerouslySetInnerHTML={{ __html: html }} />
      {poi.length > 0 && (
        <section className="continua">
          <h2>{piana("sito.continua")}</h2>
          <ul>
            {poi.map((indirizzo) => (
              <li key={indirizzo}>
                <a href={indirizzo}>{continua(indirizzo).titolo}</a>
                <p>{continua(indirizzo).testo}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <footer>
        <Riga html={frase("sito.piede")} />
        <Riga html={frase("sito.sotto_piede")} />
        {foto && <Riga html={frase(`sito.${foto}`)} />}
      </footer>
      <div className="firma">
        <span>{piana("sito.firma")}</span>
        <a href="https://gianlivioiemolo.com" target="_blank" rel="noopener">Gianlivio Iemolo ↗</a>
        <span>[dʒanˈliːvjo ˈjɛːmolo]</span>
      </div>
      {["sito", ...script].map((nome) => (
        <script key={nome} src={indirizzoScript(nome)} defer />
      ))}
    </>
  );
}

const Riga = ({ html }: { html: string }): ReactNode => <p dangerouslySetInnerHTML={{ __html: html }} />;
