import { type Contratto, type Escluso, type Soggetto, type Voce, enti, gestori, indirizzoCig, indirizzoEnte, indirizzoGestore } from "./dati";
import { MESI, nomeBreve } from "./luoghi";
import { euro, frase, html, maiuscola, nota, piana } from "./testi";

/** «n.d.» con la striscia che si solleva e dice perché quel dato manca: la ragione cambia da voce a voce. */
const nd = (perche: "esito" | "gestore" | "illeggibile" | "durata" | "struttura" | "importo" | "importo_nota") =>
  `<span class="nd" tabindex="0"><b>n.d.</b><i>${frase(`nd.${perche}`)}</i></span>`;

const collegamento = (indirizzo: string, testo: string) => `<a href="${html(indirizzo)}">${testo}</a>`;
const esterno = (indirizzo: string, testo: string) =>
  `<a href="${html(indirizzo)}" target="_blank" rel="noopener">${testo}</a>`;
const virgolette = (testo: string) => `«${html(testo)}»`;
const conPunto = (testo: string) => html(testo) + (/[.?!]$/.test(testo) ? "" : ".");
/** I passi dell'oggetto sono divisi da « | »: ciascuno ha le sue virgolette. */
const passi = (testo: string) => html(testo).replace(/ \| /g, piana("scheda.tra_passi"));
const conCollegamentiCig = (testo: string) =>
  html(testo).replace(/CIG ([0-9A-Z]{10})/g, (tutto, cig: string) => {
    const indirizzo = indirizzoCig(cig);
    return indirizzo ? `CIG ${collegamento(indirizzo, cig)}` : tutto;
  });

/** Il nome di chi ha ricevuto il contratto, vuoto se nella fonte non si legge. */
export const nomeSoggetto = (s: Soggetto) => (s.g !== undefined ? gestori[s.g].etichetta : (s.nome ?? ""));

export const soggettoHtml = (s: Soggetto) =>
  s.g !== undefined ? collegamento(indirizzoGestore(s.g), html(nomeSoggetto(s))) : html(nomeSoggetto(s));

const PRIMI = ["capogruppo", "consorzio"];
/** Chi ha ricevuto il contratto, la capogruppo per prima. L'impresa ausiliaria non è un gestore. */
export const aggiudicatari = (c: Contratto) =>
  (c.soggetti ?? [])
    .filter((s) => s.ruolo !== "ausiliaria")
    .sort((a, b) => Number(PRIMI.includes(b.ruolo ?? "")) - Number(PRIMI.includes(a.ruolo ?? "")));
const ausiliarie = (c: Contratto) => (c.soggetti ?? []).filter((s) => s.ruolo === "ausiliaria");

function gestoreDellaScheda(c: Contratto) {
  const soggetti = aggiudicatari(c);
  if (!soggetti.length) return nd("gestore");
  const nomi = soggetti.map((s) => {
    const conRuolo = s.ruolo && s.ruolo !== "singolo";
    return (nomeSoggetto(s) ? soggettoHtml(s) : nd("illeggibile")) + (conRuolo ? ` (${html(s.ruolo!)})` : "");
  });
  const senzaGliAltri = soggetti.length === 1 && ["capogruppo", "mandante"].includes(soggetti[0].ruolo ?? "");
  return nomi.join("; ") + (senzaGliAltri ? `. ${frase("scheda.raggruppamento_nd")}` : "");
}

function ausiliariaDellaScheda(c: Contratto) {
  const nomi = ausiliarie(c).map(soggettoHtml).join("; ");
  return nomi && frase(aggiudicatari(c).length ? "scheda.ausiliaria_testo" : "scheda.ausiliaria_sola", { nome: nomi });
}

function gestoreDellaRiga(c: Contratto) {
  const soggetti = aggiudicatari(c);
  const nome = soggetti.length ? nomeSoggetto(soggetti[0]) : "";
  if (!nome) return frase("scheda.gestore_nd");
  if (soggetti.length === 1) return html(nome);
  return frase(soggetti.length === 2 ? "scheda.e_un_altro" : "scheda.e_altri", { nome: html(nome), n: soggetti.length - 1 });
}

/** L'importo mancante: la cifra che ANAC riporta è in nota, e quando somiglia a una tariffa la scheda lo dice. */
function importoMancante(c: { notaImporto?: string; tariffa?: string }) {
  if (c.tariffa) return `${nd("importo_nota")} ${frase("scheda.tariffa_testo", { importo: html(c.tariffa) })}`;
  return c.notaImporto ? `${nd("importo_nota")} ${conPunto(nota(c.notaImporto))}` : nd("importo");
}

type Casella = [etichetta: string, contenuto: string | false | undefined, classe?: string];
const caselle = (righe: Casella[]) =>
  `<dl>${righe
    .filter((r) => r[1])
    .map(([e, c, classe]) => `<dt>${frase(`scheda.${e}`)}</dt><dd${classe ? ` class="${classe}"` : ""}>${c}</dd>`)
    .join("")}</dl>`;

const atto = (documento?: string, fonte?: string) =>
  frase("scheda.fonte_testo") +
  (documento ? `. ${html(documento)}` : "") +
  (fonte ? `. ${esterno(fonte, frase("scheda.leggi_atto"))}` : "");

/** La riga che si apre: a sinistra il mese, poi chi, la procedura, l'importo. */
function riga(r: { cig: string; mese: number; chi: string; oggetto: string; terza: string; importo?: number; corpo: string; stretta?: boolean }) {
  return `<li class="c" id="c-${r.cig}"><button class="r${r.stretta ? " g3" : ""}" aria-expanded="false"><span class="mese">${MESI[r.mese - 1]}</span>
<span class="chi"><span class="a">${r.chi}</span><span class="b" aria-hidden="true">${html(r.oggetto.slice(0, 150))}</span></span>
<span class="proc">${r.terza}</span><span class="imp">${r.importo === undefined ? "n.d." : euro(r.importo)}</span></button>
<div class="scheda"><div>${r.corpo}</div></div></li>`;
}

/** Un contratto. Nelle pagine dei gestori la riga porta il nome dell'amministrazione. */
export function rigaContratto(c: Contratto, conEnte: boolean) {
  const importo =
    c.importo === undefined
      ? importoMancante(c)
      : euro(c.importo) +
        (c.notaImporto ? `<br>${conPunto(nota(c.notaImporto))}` : "") +
        (c.tariffa ? `<br>${frase("scheda.tariffa_testo", { importo: html(c.tariffa) })}` : "");
  const gruppo = piana(`parole.${c.procedura}`);
  const dicitura = c.dicitura.toLowerCase();
  const corpo = caselle([
    ["oggetto_gara", c.gara && virgolette(c.gara), "ogg"],
    [c.gara ? "oggetto_lotto" : "oggetto", virgolette(c.oggetto), "ogg"],
    ["amministrazione", conEnte && collegamento(indirizzoEnte(c.ente), html(enti[c.ente].nome))],
    ["importo", importo],
    ["doppione", c.doppione && conCollegamentiCig(nota(c.doppione))],
    ["procedura", maiuscola(gruppo) + (dicitura === gruppo ? "" : `<br><span class="dic">${frase("scheda.dicitura", { dicitura: html(dicitura) })}</span>`)],
    ["esito", c.esito ? maiuscola(frase(`parole.${c.esito}`)) : nd("esito")],
    ["gestore", gestoreDellaScheda(c)],
    ["impresa_ausiliaria", ausiliariaDellaScheda(c)],
    ["durata", (c.durata ? `${html(c.durata)}.` : nd("durata")) + (c.passo ? ` ${frase("scheda.nell_oggetto", { passo: passi(c.passo) })}` : "")],
    ["periodo", c.periodo && `«${passi(c.periodo)}»`],
    ["durata_anac", c.durataAnac !== undefined && frase("scheda.durata_anac_testo", { n: c.durataAnac })],
    ["opzione", c.opzione && frase("scheda.opzione_testo", { passo: passi(c.opzione) })],
    ["refuso", c.refuso && `${virgolette(c.refuso[0])}. ${conPunto(nota(c.refuso[1]))}`],
    ["struttura", c.struttura ? frase(`scheda.struttura_${c.struttura}`) : nd("struttura")],
    ["cattura", c.cattura && frase(`scheda.cattura_${c.cattura}`)],
    ["riscontro", frase(`scheda.riscontro_${c.riscontro}`)],
    ["cig", c.cig, "ogg"],
    ["fonte", atto(c.documento, c.fonte)],
  ]);
  return riga({
    cig: c.cig,
    mese: c.mese,
    chi: conEnte ? html(nomeBreve(enti[c.ente])) : gestoreDellaRiga(c),
    oggetto: c.oggetto,
    terza: frase(`parole.${c.procedura}`),
    importo: c.importo,
    corpo,
  });
}

/** Una voce degli elenchi fuori dai totali. */
export function rigaVoce(v: Voce, senzaAggiudicazione: boolean) {
  const corpo = caselle([
    ["oggetto", virgolette(v.oggetto), "ogg"],
    ["amministrazione", v.ente === undefined ? html(v.nome) : collegamento(indirizzoEnte(v.ente), html(v.nome))],
    ["importo", v.importo === undefined ? importoMancante(v) : euro(v.importo)],
    ["oggetto_gara", v.gara && virgolette(v.gara), "ogg"],
    ["nota_importo", v.importo !== undefined && v.notaImporto && conPunto(nota(v.notaImporto))],
    ["esito_anac", v.esitoAnac && html(maiuscola(v.esitoAnac.toLowerCase()))],
    ["nota_esito", v.notaEsito && conPunto(maiuscola(nota(v.notaEsito)))],
    ["ricerca", v.ricerca && conPunto(maiuscola(nota(v.ricerca)))],
    ["procedura_anac", html(maiuscola(v.dicitura.toLowerCase()))],
    ["documento", v.documento && html(v.documento)],
    ["cig", v.cig, "ogg"],
    ["fonte", atto(undefined, v.fonte)],
  ]);
  return riga({
    cig: v.cig,
    mese: v.mese,
    chi: html(v.nome),
    oggetto: v.oggetto,
    terza: frase(senzaAggiudicazione ? `senza_aggiudicazione.${v.stato}` : `parole.${v.stato}`),
    importo: v.importo,
    corpo,
    stretta: true,
  });
}

export function rigaEscluso(v: Escluso) {
  const resta = v.resta && ` ${frase("scheda.resta", { cig: collegamento(indirizzoCig(v.resta)!, v.resta) })}`;
  const leggi = v.fonte && ` ${esterno(v.fonte, frase("scheda.leggi_atto"))}`;
  return `<li><span class="ogg k">${v.cig}</span><p>${html(v.motivo)}.${resta ?? ""}${leggi ?? ""}</p></li>`;
}

/** Le righe divise per anno, dal più recente. */
export const anno = (titolo: string | number, righe: string[]) =>
  `<section class="anno"><h2><span>${titolo}</span></h2><ol>${righe.join("")}</ol></section>`;

export function perAnno<T extends { anno: number; mese: number }>(voci: T[]) {
  const anni = new Map<number, T[]>();
  for (const v of voci) anni.set(v.anno, [...(anni.get(v.anno) ?? []), v]);
  return [...anni]
    .sort((a, b) => b[0] - a[0])
    .map(([a, l]) => ({ anno: a, voci: l.sort((x, y) => y.mese - x.mese) }));
}
