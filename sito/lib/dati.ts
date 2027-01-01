import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Procedura = "diretto" | "negoziata" | "aperta" | "altra";

/** Chi ha ricevuto un contratto: una pagina (`g`), un nome senza pagina, o un nome omesso. */
export type Soggetto = {
  g?: number;
  nome?: string;
  omesso?: "ditta" | "persona";
  insegna?: string;
  ruolo?: string;
};

export type Contratto = {
  cig: string;
  anno: number;
  mese: number;
  ente: number;
  oggetto: string;
  gara?: string;
  importo?: number;
  notaImporto?: string;
  tariffa?: string;
  doppione?: string;
  procedura: Procedura;
  dicitura: string;
  esito?: "aggiudicato" | "proposta";
  soggetti?: Soggetto[];
  durata?: string;
  passo?: string;
  periodo?: string;
  durataAnac?: number;
  opzione?: string;
  refuso?: [string, string];
  struttura?: "rifugio" | "entrambi" | "sanitario";
  /** La parola con cui l'oggetto nomina la cattura: cattura, accalappiamento, recupero… */
  cattura?: string;
  riscontro: string;
  documento?: string;
  fonte?: string;
  regione?: string;
  provincia?: string;
};

export type Ente = {
  nome: string;
  slug: string;
  tipo: "comuni" | "enti";
  regione: string;
  provincia: string;
  contratti: number;
  soggetti: (Soggetto & { contratti: number })[];
};

export type Gestore = {
  nome: string;
  codice: string;
  slug: string;
  /** Il nome, seguito dal codice quando un altro soggetto ha lo stesso. */
  etichetta: string;
  /** Un'altra pagina ha lo stesso nome. */
  omonimo: boolean;
  refuso?: string;
  unito?: { codice: string; documento: string; fonte: string };
  contratti: number;
  enti: number;
  da: number;
  a: number;
};

export type Regione = {
  nome: string;
  slug: string;
  contratti: number;
  da40: number;
  senzaEsito: number;
  enti: number;
  generici: number;
};

export type Voce = {
  cig: string;
  anno: number;
  mese: number;
  nome: string;
  ente?: number;
  importo?: number;
  oggetto: string;
  gara?: string;
  stato: string;
  dicitura: string;
  notaImporto?: string;
  esitoAnac?: string;
  notaEsito?: string;
  ricerca?: string;
  documento?: string;
  fonte?: string;
};

export type Escluso = { cig: string; motivo: string; fonte?: string; resta?: string };

const leggi = <T>(nome: string): T =>
  JSON.parse(readFileSync(join(process.cwd(), "dati", `${nome}.json`), "utf8")) as T;

export const contratti = leggi<Contratto[]>("contratti");
export const enti = leggi<Ente[]>("enti");
export const gestori = leggi<Gestore[]>("gestori");
export const regioni = leggi<Regione[]>("regioni");
export const province = leggi<{ nome: string; slug: string }[]>("province");
export const cifre = leggi<Record<string, string>>("cifre");
export const elenco = (nome: string) => leggi<Voce[]>(`elenco-${nome}`);
export const esclusi = leggi<Escluso[]>("elenco-esclusi");

const raggruppa = <K>(chiavi: (c: Contratto) => K[]) => {
  const gruppi = new Map<K, Contratto[]>();
  for (const c of contratti) {
    for (const k of new Set(chiavi(c))) {
      const gruppo = gruppi.get(k);
      if (gruppo) gruppo.push(c);
      else gruppi.set(k, [c]);
    }
  }
  return gruppi;
};

/** I gestori di un contratto che hanno una pagina. L'impresa ausiliaria non è un gestore. */
export const gestoriDi = (c: Contratto) =>
  (c.soggetti ?? []).flatMap((s) => (s.g !== undefined && s.ruolo !== "ausiliaria" ? [s.g] : []));

const perEnte = raggruppa((c) => [c.ente]);
const perGestore = raggruppa(gestoriDi);
const perRegione = raggruppa((c) => [c.regione ?? enti[c.ente].regione]);
const perProvincia = raggruppa((c) => [c.provincia ?? enti[c.ente].provincia]);

export const contrattiEnte = (i: number) => perEnte.get(i) ?? [];
export const contrattiGestore = (i: number) => perGestore.get(i) ?? [];
export const contrattiRegione = (nome: string) => perRegione.get(nome) ?? [];
export const contrattiProvincia = (nome: string) => perProvincia.get(nome) ?? [];

export const indirizzoEnte = (i: number) => `/${enti[i].tipo}/${enti[i].slug}`;
export const indirizzoGestore = (i: number) => `/gestori/${gestori[i].slug}`;

const perCig = new Map(contratti.map((c) => [c.cig, c]));
/** L'indirizzo della scheda di un contratto, se il CIG è nei totali. */
export const indirizzoCig = (cig: string) => {
  const c = perCig.get(cig);
  return c && `${indirizzoEnte(c.ente)}#c-${cig}`;
};
