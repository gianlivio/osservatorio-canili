import {
  type Contratto, type Ente, type Procedura,
  cifre, contrattiEnte, contrattiGestore, contrattiProvincia, contrattiRegione,
  enti, gestori, gestoriDi, indirizzoEnte, indirizzoGestore, province, regioni,
} from "./dati";
import { MESI, delComune, diProvincia, diRegione, ilComune, inRegione, nomeBreve } from "./luoghi";
import { aggiudicatari, anno, nomeSoggetto, perAnno, rigaContratto, soggettoHtml } from "./scheda";
import { euro, frase, html, piana } from "./testi";

/** Una pagina composta secondo i dati: amministrazione, gestore, provincia, regione. */
export type PaginaDati = {
  titoloGoogle: string;
  descrizione: string;
  tipo: string;
  /** La riga sopra il titolo, in HTML. */
  sopra: string;
  nome: string;
  testo: string;
  nota: string;
  corpo: string;
  fondo: string;
};

const PROCEDURE: Procedura[] = ["diretto", "negoziata", "aperta", "altra"];
const PLURALI: Record<Procedura, string> = { diretto: "diretti", negoziata: "negoziate", aperta: "aperte", altra: "altre" };
const LUNGHEZZA_DESCRIZIONE = 155;

const PRIMO_ANNO = Number(cifre.anno1);
const ULTIMO_ANNO = Number(cifre.anno2);

const confronta = (a: string, b: string) => a.localeCompare(b, "it");
const quantiContratti = (n: number) => (n === 1 ? piana("parole.contratto") : piana("parole.contratti", { n }));

function periodo(l: Contratto[]) {
  const anni = l.map((c) => c.anno);
  const [da, a] = [Math.min(...anni), Math.max(...anni)].map(String);
  if (l.length === 1) return piana("parole.del", { anno: da });
  return da === a ? piana("parole.nel", { anno: da }) : piana("parole.dal_al", { da, a });
}

const inFila = (voci: string[]) =>
  voci.length < 2 ? voci.join("") : voci.slice(0, -1).join(", ") + piana("parole.e") + voci.at(-1);

/** «un affidamento diretto, 6 procedure negoziate e 5 contratti con altre procedure». */
function contaProcedure(l: Contratto[]) {
  const quante = (p: Procedura) => l.filter((c) => c.procedura === p).length;
  const presenti = PROCEDURE.filter((p) => quante(p));
  return presenti.map((p) => {
    const n = quante(p);
    return { p, testo: n === 1 ? piana(`parole.un_${p}`) : piana(`parole.piu_${p}`, { n }) };
  });
}

function fraseProcedure(l: Contratto[]) {
  if (l.length === 1) {
    const [{ procedura, importo }] = l;
    if (importo === undefined) return frase(`procedure.uno_${procedura}_nd`);
    const cifra = procedura === "altra" ? euro(importo) : euro(importo).replace(",00 €", " €");
    return frase(`procedure.uno_${procedura}`, { importo: cifra });
  }
  const conti = contaProcedure(l);
  if (conti.length > 1) return frase("procedure.elenco", { elenco: inFila(conti.map((c) => c.testo)) });
  const [{ p }] = conti;
  return frase(p === "diretto" ? "procedure.tutti_m" : "procedure.tutti_f", { nome: piana(`parole.${PLURALI[p]}`) });
}

function fraseEsito(l: Contratto[]) {
  const n = l.filter((c) => !c.esito).length;
  if (!n) return "";
  if (n === l.length) return frase(n === 1 ? "esito.solo" : "esito.tutti");
  return n === 1 ? frase("esito.uno") : frase("esito.molti", { n });
}

const unisci = (...frasi: (string | false)[]) => frasi.filter(Boolean).join(" ");

const sezione = (titolo: string, contenuto: string) =>
  `<section class="bl">${titolo && `<h2 class="v"><span>${titolo}</span></h2>`}<div>${contenuto}</div></section>`;
const paragrafo = (testo: string, classe = "") => `<p${classe && ` class="${classe}"`}>${testo}</p>`;

/** Un elenco di nomi con il conto a destra. */
const nomi = (voci: { indirizzo?: string; nome: string; quanti: number }[]) =>
  `<ul class="enti">${voci
    .map(({ indirizzo, nome, quanti }) => {
      const dentro = `<span>${html(nome)}</span><span class="q">${quantiContratti(quanti)}</span>`;
      return `<li>${indirizzo ? `<a href="${indirizzo}">${dentro}</a>` : `<p>${dentro}</p>`}</li>`;
    })
    .join("")}</ul>`;

function conta<K>(l: Contratto[], chiavi: (c: Contratto) => K[]) {
  const conti = new Map<K, number>();
  for (const c of l) for (const k of new Set(chiavi(c))) conti.set(k, (conti.get(k) ?? 0) + 1);
  return [...conti];
}

/** I contratti per anno. Nelle amministrazioni si vedono anche gli anni vuoti, riuniti. */
function contrattiPerAnno(l: Contratto[], conEnte: boolean) {
  const anni = perAnno(l);
  let spiegato = false;
  const vuoto = (da: number, a: number) => {
    if (da > a || conEnte || l.length === 1) return "";
    // la spiegazione si legge una volta per pagina
    const testo = frase(spiegato ? "amministrazione.anno_vuoto_breve" : "amministrazione.anno_vuoto");
    spiegato = true;
    return `<section class="anno vuoti"><h2><span>${da === a ? a : `${da}–${a}`}</span></h2><p>${testo}</p></section>`;
  };
  const pezzi = anni.map(
    (x, i) =>
      vuoto(x.anno + 1, i ? anni[i - 1].anno - 1 : ULTIMO_ANNO) +
      anno(x.anno, x.voci.map((c) => rigaContratto(c, conEnte))),
  );
  return pezzi.join("") + vuoto(PRIMO_ANNO, anni.at(-1)!.anno - 1);
}

// --- amministrazioni ---

function chiGestisce(ente: Ente, l: Contratto[]) {
  const senzaNome = (c: Contratto) => !c.soggetti?.some(nomeSoggetto);
  const soloAusiliaria = l.filter((c) => c.soggetti?.every((s) => s.ruolo === "ausiliaria")).length;
  const senza = l.filter(senzaNome).length;
  const soggetti = ente.soggetti.filter(nomeSoggetto);
  const frasi: string[] = [];
  let elenco = "";
  if (!soggetti.length && !soloAusiliaria) {
    frasi.push(frase(l.length === 1 ? "chi_gestisce.nessuno_uno" : "chi_gestisce.nessuno"));
  } else {
    if (soggetti.length === 1) {
      const [s] = soggetti;
      const n = s.contratti;
      const quanti =
        n === l.length ? piana("chi_gestisce.in_tutti") : n === 1 ? piana("chi_gestisce.in_uno") : piana("chi_gestisce.in_molti", { n });
      const in_ = l.length === 1 ? "" : "_in";
      if (s.omesso === "ditta") {
        frasi.push(frase(`chi_gestisce.ditta${s.insegna ? "_insegna" : ""}${in_}`, { quanti, nome: html(s.insegna ?? "") }));
      } else {
        frasi.push(frase(`chi_gestisce.un_gestore${in_}`, { quanti, nome: soggettoHtml(s) }));
        if (n > 1) {
          const suoi = l.filter((c) => c.soggetti?.some((x) => x.g === s.g && x.nome === s.nome && x.ruolo !== "ausiliaria"));
          const [ultimo] = suoi.sort((a, b) => b.anno - a.anno || b.mese - a.mese);
          frasi.push(frase("chi_gestisce.recente", { mese: MESI[ultimo.mese - 1], anno: String(ultimo.anno) }));
        }
      }
    } else if (soggetti.length) {
      frasi.push(frase("chi_gestisce.piu_gestori", { n: soggetti.length }));
      if (soggetti.reduce((t, s) => t + s.contratti, 0) > l.length) frasi.push(frase("chi_gestisce.piu_conta"));
      elenco = nomi(
        soggetti.map((s) => ({ indirizzo: s.g === undefined ? undefined : indirizzoGestore(s.g), nome: nomeSoggetto(s), quanti: s.contratti })),
      );
    }
    if (soloAusiliaria) frasi.push(soloAusiliaria === 1 ? frase("chi_gestisce.ausiliaria_uno") : frase("chi_gestisce.ausiliaria", { n: soloAusiliaria }));
    const a_chi = piana(ente.tipo === "comuni" ? "chi_gestisce.al_comune" : "chi_gestisce.all_ente");
    if (senza) frasi.push(senza === 1 ? frase("chi_gestisce.altri_uno", { a_chi }) : frase("chi_gestisce.altri", { n: senza, a_chi }));
  }
  return sezione(
    frase("chi_gestisce.titolo"),
    paragrafo(unisci(...frasi)) + elenco + paragrafo(frase(ente.tipo === "comuni" ? "chi_gestisce.indirizzo" : "chi_gestisce.indirizzo_ente"), "n"),
  );
}

/** Il nome di una provincia o di una regione, che porta alla sua pagina. */
function collegamentoLuogo(cartella: string, luoghi: { nome: string; slug: string }[], nome: string) {
  const luogo = luoghi.find((x) => x.nome === nome);
  return luogo ? `<a href="/${cartella}/${luogo.slug}">${html(nome)}</a>` : html(nome);
}

export function paginaEnte(i: number): PaginaDati {
  const ente = enti[i];
  const l = contrattiEnte(i);
  const comune = ente.tipo === "comuni";
  const uno = l.length === 1 ? "_uno" : "";
  const valori = { n: l.length, periodo: periodo(l), nome: ente.nome, del_comune: delComune(ente) };
  const luoghi = [
    ...new Set([collegamentoLuogo("province", province, ente.provincia), collegamentoLuogo("regioni", regioni, ente.regione)].filter(Boolean)),
  ];
  // la descrizione promette i gestori soltanto quando nella pagina ce n'è almeno uno
  const senza = comune && !ente.soggetti.some(nomeSoggetto) ? "_senza" : "";
  let descrizione = piana(`amministrazione.descrizione_${comune ? "comune" : "ente"}${uno}${senza}`, valori);
  if (!comune && descrizione.length > LUNGHEZZA_DESCRIZIONE) descrizione = piana(`amministrazione.descrizione_ente${uno}_breve`, valori);
  const prima = comune
    ? frase("amministrazione.prima_comune", {
        il_comune: html(ilComune(ente)),
        contratti: l.length === 1 ? piana("parole.un_contratto") : quantiContratti(l.length),
        periodo: valori.periodo,
      })
    : frase(`amministrazione.prima_ente${uno}`, { contratti: quantiContratti(l.length), periodo: valori.periodo });
  return {
    titoloGoogle: piana(comune ? "amministrazione.titolo_comune" : "amministrazione.titolo_ente", { nome: nomeBreve(ente) }),
    descrizione,
    tipo: piana(comune ? "amministrazione.tipo_comune" : "amministrazione.tipo_ente"),
    sopra: luoghi.join(", "),
    nome: nomeBreve(ente),
    testo: unisci(prima, fraseProcedure(l), fraseEsito(l)),
    nota: frase(`amministrazione.importo${uno}`),
    corpo: chiGestisce(ente, l) + contrattiPerAnno(l, false),
    fondo: frase("amministrazione.fondo"),
  };
}

// --- gestori ---

export function paginaGestore(i: number): PaginaDati {
  const gestore = gestori[i];
  const l = contrattiGestore(i);
  const perEnte = conta(l, (c) => [c.ente]).sort((a, b) => b[1] - a[1] || confronta(nomeBreve(enti[a[0]]), nomeBreve(enti[b[0]])));
  const ente = ilComune(enti[perEnte[0][0]]);
  const valori = { n: l.length, periodo: periodo(l), enti: perEnte.length, nome: gestore.nome, ente };
  let descrizione = piana("gestore.descrizione", valori);
  if (l.length === 1) descrizione = piana("gestore.descrizione_uno", valori);
  else if (perEnte.length === 1 || descrizione.length > LUNGHEZZA_DESCRIZIONE) descrizione = piana("gestore.descrizione_breve", valori);
  const conRuolo = (ruolo: string) => l.filter((c) => c.soggetti?.some((s) => s.g === i && s.ruolo === ruolo)).length;
  const fraseRuolo = (ruolo: string) => {
    const n = conRuolo(ruolo);
    if (n && l.length === 1) return frase(`gestore.${ruolo}_solo`);
    return n === 1 ? frase(`gestore.${ruolo}_uno`) : n > 1 && frase(`gestore.${ruolo}`, { n });
  };
  // l'importo è di tutti gli aggiudicatari, anche quando ANAC ne riporta uno solo di un raggruppamento
  const condivisi = l.filter((c) => {
    const tutti = aggiudicatari(c);
    return tutti.length > 1 || ["capogruppo", "mandante"].includes(tutti[0]?.ruolo ?? "");
  }).length;
  const { unito, refuso } = gestore;
  const documento = unito && `<a href="${html(unito.fonte)}" target="_blank" rel="noopener">${html(unito.documento)}</a>`;
  const note = unisci(
    gestore.omonimo && frase("gestore.omonimo"),
    fraseRuolo("capogruppo"),
    fraseRuolo("mandante"),
    fraseRuolo("consorzio"),
    condivisi > 0 && frase(l.length === 1 ? "gestore.condiviso_solo" : condivisi === 1 ? "gestore.condiviso_uno" : "gestore.condiviso", { n: condivisi }),
    !!unito &&
      !!documento &&
      (refuso
        ? frase("gestore.unito_refuso", { codice: gestore.codice, altro: unito.codice, refuso, documento })
        : frase("gestore.unito", { codice: gestore.codice, altro: unito.codice, documento })),
    !!refuso && !unito && frase("gestore.refuso", { codice: gestore.codice, altro: refuso }),
  );
  const prima = l.length === 1 ? "gestore.prima_uno" : perEnte.length === 1 ? "gestore.prima_un_ente" : "gestore.prima";
  return {
    titoloGoogle: piana("gestore.titolo", { nome: gestore.etichetta }),
    descrizione,
    tipo: piana("gestore.tipo"),
    sopra: gestore.etichetta !== gestore.nome ? html(piana("gestore.codice", { codice: gestore.codice })) : "",
    nome: gestore.nome,
    testo: unisci(frase(prima, { ...valori, nome: html(gestore.nome), ente: html(ente) }), fraseProcedure(l), fraseEsito(l)),
    nota: frase(l.length === 1 ? "gestore.importo_uno" : "gestore.importo"),
    corpo:
      (note && sezione("", paragrafo(note))) +
      (perEnte.length > 1
        ? sezione(frase("gestore.amministrazioni"), nomi(perEnte.map(([e, quanti]) => ({ indirizzo: indirizzoEnte(e), nome: nomeBreve(enti[e]), quanti }))))
        : "") +
      contrattiPerAnno(l, true),
    fondo: frase("gestore.fondo"),
  };
}

// --- province e regioni ---

function testoZona(l: Contratto[], dove: string) {
  const amministrazioni = conta(l, (c) => [c.ente]);
  const prima = l.length === 1 ? "zona.prima_uno" : amministrazioni.length === 1 ? "zona.prima_un_ente" : "zona.prima";
  return unisci(
    frase(prima, { n: l.length, periodo: periodo(l), enti: amministrazioni.length, dove, di_ente: html(delComune(enti[l[0].ente])) }),
    fraseEsito(l),
  );
}

const sezioneAmministrazioni = (l: Contratto[]) =>
  sezione(
    frase("zona.amministrazioni"),
    nomi(
      conta(l, (c) => [c.ente])
        .map(([e, quanti]) => ({ indirizzo: indirizzoEnte(e), nome: nomeBreve(enti[e]), quanti }))
        .sort((a, b) => confronta(a.nome, b.nome)),
    ) + paragrafo(frase("zona.amministrazioni_nota"), "n"),
  );

function sezioneGestori(l: Contratto[]) {
  const suoi = conta(l, gestoriDi).sort((a, b) => b[1] - a[1] || confronta(gestori[a[0]].etichetta, gestori[b[0]].etichetta));
  if (!suoi.length) return "";
  const senza = l.filter((c) => !c.soggetti).length;
  const testo = unisci(
    suoi.length === 1 ? frase("zona.gestori_uno") : frase("zona.gestori_molti", { n: suoi.length }),
    suoi.reduce((t, [, n]) => t + n, 0) > new Set(l.filter((c) => gestoriDi(c).length)).size && frase("chi_gestisce.piu_conta"),
    senza === 1 ? frase("zona.gestori_nd_uno") : senza > 1 && frase("zona.gestori_nd", { n: senza }),
  );
  return sezione(
    frase("zona.gestori"),
    paragrafo(testo) + nomi(suoi.map(([g, quanti]) => ({ indirizzo: indirizzoGestore(g), nome: gestori[g].etichetta, quanti }))),
  );
}

export function paginaProvincia(i: number): PaginaDati {
  const { nome } = province[i];
  const l = contrattiProvincia(nome);
  const valori = { n: l.length, periodo: periodo(l), di_provincia: diProvincia(nome) };
  return {
    titoloGoogle: piana("provincia.titolo", valori),
    descrizione: piana(l.length === 1 ? "provincia.descrizione_uno" : "provincia.descrizione", valori),
    tipo: html(l[0].regione ?? enti[l[0].ente].regione),
    sopra: "",
    nome: piana("provincia.nome", valori),
    testo: testoZona(l, piana("provincia.dove", valori)),
    nota: frase("provincia.nota"),
    corpo: sezioneGestori(l) + sezioneAmministrazioni(l),
    fondo: "",
  };
}

/** Sotto questa soglia la pagina della regione non nomina il Comune con più contratti. */
const MOLTI_CONTRATTI = 20;

export function paginaRegione(i: number): PaginaDati {
  const regione = regioni[i];
  const l = contrattiRegione(regione.nome);
  const valori = { n: l.length, periodo: periodo(l), in_regione: inRegione(regione.nome) };
  const dove = diRegione(regione.nome);
  const [primo, quanti] = conta(l, (c) => [c.ente]).sort((a, b) => b[1] - a[1])[0];
  const grandi = l.filter((c) => (c.importo ?? 0) >= 40000);
  const sueProvince = conta(l, (c) => [c.provincia ?? enti[c.ente].provincia])
    .filter(([p]) => p && p !== "n.d.")
    .map(([p, n]) => ({ indirizzo: `/province/${province.find((x) => x.nome === p)!.slug}`, nome: p, quanti: n }))
    .sort((a, b) => confronta(a.nome, b.nome));
  const senzaProvincia = l.length - sueProvince.reduce((t, p) => t + p.quanti, 0);
  const affidati = () =>
    unisci(
      grandi.length > 1 ? frase("regione.affidati_testo", { n: grandi.length }) : frase(l.length === 1 ? "regione.affidati_solo" : "regione.affidati_uno"),
      fraseProcedure(grandi),
      l.length > grandi.length && frase("regione.affidati_altri"),
    );
  return {
    titoloGoogle: piana("regione.titolo", valori),
    descrizione: piana(l.length === 1 ? "regione.descrizione_uno" : "regione.descrizione", valori),
    tipo: piana("regione.tipo"),
    sopra: "",
    nome: regione.nome,
    testo: testoZona(l, dove),
    nota: quanti >= MOLTI_CONTRATTI ? frase("regione.nota_comune", { ente: html(ilComune(enti[primo])), n: quanti }) : frase("regione.nota"),
    corpo:
      (grandi.length ? sezione(frase("regione.affidati"), paragrafo(affidati()) + paragrafo(frase("regione.affidati_soglia"), "n")) : "") +
      (sueProvince.length > 1 ? sezione(
            frase("regione.province"),
            nomi(senzaProvincia ? [...sueProvince, { nome: piana("regione.provincia_nd"), quanti: senzaProvincia }] : sueProvince),
          ) : "") +
      (regione.generici
        ? sezione(
            frase("regione.fuori"),
            paragrafo(regione.generici === 1 ? frase("regione.fuori_uno", { dove }) : frase("regione.fuori_testo", { n: regione.generici, dove })),
          )
        : "") +
      sezioneAmministrazioni(l) +
      sezione(frase("regione.elenco_titolo"), paragrafo(frase("regione.elenco"))),
    fondo: "",
  };
}
