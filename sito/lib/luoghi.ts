import type { Ente } from "./dati";

const DI_PROVINCIA: Record<string, string> = {
  "L’Aquila": "dell’Aquila",
  "La Spezia": "della Spezia",
  "Sud Sardegna": "del Sud Sardegna",
};
/** «(in provincia) di Enna», «dell’Aquila». */
export const diProvincia = (nome: string) => DI_PROVINCIA[nome] ?? `di ${nome}`;

const IN_REGIONE: Record<string, string> = { Lazio: "nel Lazio", Marche: "nelle Marche" };
export const inRegione = (nome: string) => IN_REGIONE[nome] ?? `in ${nome}`;

const DI_REGIONE: Record<string, string> = {
  Abruzzo: "dell’Abruzzo",
  "Emilia-Romagna": "dell’Emilia-Romagna",
  "Friuli Venezia Giulia": "del Friuli Venezia Giulia",
  Lazio: "del Lazio",
  Marche: "delle Marche",
  Molise: "del Molise",
  Piemonte: "del Piemonte",
  "Trentino-Alto Adige": "del Trentino-Alto Adige",
  Umbria: "dell’Umbria",
  Veneto: "del Veneto",
};
export const diRegione = (nome: string) => DI_REGIONE[nome] ?? `della ${nome}`;

/** Il nome senza «Comune di», per gli elenchi e per il titolo della pagina. */
export const nomeBreve = (ente: Ente) => ente.nome.replace(/^Comune di /, "");

/** «il Comune di Enna», «Roma Capitale», «ASL di Pescara». */
export const ilComune = (ente: Ente) => ente.nome.replace(/^Comune di /, "il Comune di ");

const DI_ENTE: [RegExp, string][] = [
  [/^Comune /, "del "],
  [/^(A|Unione|Ente|Istituto)/, "dell’"],
  [/^(Regione|Provincia|Comunità|Centrale|Società|Stazione)/, "della "],
];
/** «del Comune di Enna», «della Regione autonoma Valle d’Aosta», «di Roma Capitale». */
export const delComune = (ente: Ente) => (DI_ENTE.find(([inizio]) => inizio.test(ente.nome))?.[1] ?? "di ") + ente.nome;

export const MESI = [
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];
