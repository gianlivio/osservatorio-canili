**Titolo per Google:** Canili e dati ANAC: come sono stati scelti i contratti

**Descrizione:** Come sono stati scelti i contratti per i canili nei dati aperti ANAC, che cosa resta fuori dai totali e quali limiti hanno i dati.

# Metodologia

Questa pagina spiega come sono stati scelti i contratti e quali limiti hanno i dati. Le cifre del sito si leggono dai file, che si possono scaricare.

## Da dove vengono i dati

La fonte sono i dati aperti di ANAC, l’Autorità nazionale anticorruzione: gli archivi mensili dei CIG, quello delle aggiudicazioni e quello degli aggiudicatari. Gli archivi dei CIG letti sono {archivi}, uno per mese dal gennaio {anno1} al dicembre {anno2}, e contano {righe_anac} righe.

I tre archivi si uniscono attraverso il CIG, il codice che identifica la gara o, se la gara è divisa in lotti, il singolo lotto. Il sito chiama «contratto» ogni CIG dei totali. Una gara con tre lotti conta quindi tre contratti, e un CIG può corrispondere a una procedura di cui non si conosce l’esito. Conta come un contratto anche la proroga che ha un proprio CIG: il Comune di Melilli ha {x_si_mel} dei {x_si_tot} contratti della Sicilia. Un accordo quadro e i contratti che lo attuano possono avere CIG diversi, e allora sono contati tutti.

I dati si fermano a dicembre {anno2}. La delibera ANAC n. 527 sugli affidamenti dei canili è del 17 dicembre {anno2}, e i suoi effetti qui non si vedono.

## Come sono stati scelti i contratti

Gli appalti pubblici europei hanno un vocabolario di codici, il CPV, e in quel vocabolario i servizi di canile hanno un numero: 98380000. Ma {altro_cpv} dei {contratti} contratti ne riportano un altro. La ricerca ha usato perciò anche le parole dell’oggetto: cane, canile, randagi, randagismo, insieme a ricovero, custodia, mantenimento, gestione, rifugio. Anche «randaggi», che nei contratti scelti compare {randaggi} volte.

La ricerca ha raccolto {selezione} CIG. Tra questi c’erano aree per cani nei parchi, unità cinofile, asili chiamati «I cuccioli», il cimitero di Canino, in provincia di Viterbo, e la casa di accoglienza per persone «Alice Dalli Cani» di Arzignano. Gli oggetti sono stati classificati, e i casi incerti riletti uno per uno.

Entra nei totali il contratto che comprende il ricovero, la custodia o il mantenimento dei cani, o la gestione di un canile. Basta che l’oggetto nomini la cura o il cibo dei cani, perché è mantenimento. Se comprende anche la cattura, resta nei totali: accade in {con_cattura} contratti.

## Che cosa resta fuori dai totali

I CIG che riguardano i canili, o che lo sembravano a una prima lettura, sono {cig_elenchi}. Sono divisi in cinque elenchi. Nessun CIG compare in due elenchi.

| Elenco | CIG | Da 40.000 euro in su |
| --- | --- | --- |
| Contratti nei totali | {contratti} | {contratti_40} |
| Procedure senza aggiudicazione | {senza_agg} | {senza_agg_40} |
| Oggetto generico | {generici} | {generici_40} |
| Sola cattura | {cattura} | {cattura_40} |
| Esclusi con il motivo | {esclusi} | n.d. |

I quattro elenchi fuori dai totali hanno ciascuno una pagina. Gli altri {scartati} CIG della prima selezione sono stati giudicati estranei al ricovero dei cani. Il loro elenco non è pubblicato, e chi legge non può rifare la selezione dall’inizio.

**Procedure senza aggiudicazione.** Sono gare che ANAC registra come deserte, annullate, revocate o chiuse senza un vincitore. In {senza_agg_prova} casi il dato non viene da ANAC: un atto o la gara successiva dicono che la procedura non è andata a buon fine.

**Oggetto generico.** L’oggetto non dice se il contratto comprende il ricovero dei cani. Un esempio è «Lotta al randagismo». Un altro è il servizio di supporto a un canile, che può riguardare i cani o le pulizie. In {gen_nocerc} casi su {generici} gli atti dell’amministrazione non sono stati cercati. Il contratto rientra nei totali quando un atto dello stesso servizio lo dichiara. Un altro contratto con lo stesso gestore non basta. Ne sono rientrati {riammessi}, ciascuno con il documento e il collegamento.

L’esclusione degli oggetti generici non pesa allo stesso modo in tutte le regioni. La quota è calcolata sulla somma tra i generici e i contratti nei totali.

{TAB_GENERICI}

Nelle altre regioni non ci sono contratti con oggetto generico.

**Debiti per servizi già resi.** Alcuni CIG servono a pagare un lavoro già fatto. Restano fuori quando l’oggetto parla di un debito fuori bilancio, di una transazione, oppure di fatture o spese di un anno precedente a quello del CIG. Sono {debiti}, nell’elenco degli esclusi. Se l’oggetto dice soltanto «liquidazione fatture», il contratto resta nei totali.

**Contratti che si ripetono.** Un CIG può essere il doppione di un altro, o appartenere a una gara poi rifatta. Sono stati cercati gli atti dei contratti da 40.000 euro in su con la stessa amministrazione e con importo e oggetto uguali, in due controlli. Il primo ha riguardato {ripetuti_cig} CIG senza esito, in {ripetuti_gruppi} gruppi: sono usciti 12 CIG di gare andate deserte o rifatte e 7 probabili doppioni. Il secondo ha riguardato {rip2_cig} CIG in {rip2_gruppi} gruppi, compresi alcuni con importi e oggetti soltanto simili: sono usciti {rip2_sa} CIG di gare deserte o revocate, {rip2_ded} di gare probabilmente rifatte e {rip2_dop} probabili doppioni. A Maiolati Spontini sono probabili doppioni 4 CIG su cinque. In tutto i probabili doppioni sono {doppioni}, nell’elenco degli esclusi, con la prova.

In 11 gruppi un contratto sembra il doppione di un altro o una gara rifatta, e non si sa quale dei due resti. A Parma non è accertato nemmeno questo. I {nota_dop} contratti di questi {nota_dop_gruppi} gruppi sono rimasti nei totali, e la scheda lo dice. In altri gruppi gli atti non hanno chiarito il caso, {ripetuti_nonchiari} nel primo controllo e {rip2_nonchiari} nel secondo, e i contratti sono rimasti nei totali. I contratti uguali sotto i 40.000 euro non sono stati controllati.

## Su che cosa poggia ogni contratto

La scheda di ciascun contratto dice perché è nell’elenco.

| Base | Contratti |
| --- | --- |
| L’oggetto nomina i cani o il canile, e il ricovero, la custodia o il mantenimento | {ris1} |
| L’oggetto non nomina i cani, ma il CPV è quello dei servizi di canile | {ris2} |
| L’oggetto parla del ricovero di animali, senza cani e senza CPV di canile | {ris3} |
| Un atto con lo stesso CIG dichiara il ricovero | {ris4} |
| Un atto dello stesso servizio dichiara il ricovero, senza riportare il CIG | {ris5} |
| L’oggetto di un atto dichiara il ricovero; il testo dell’atto non è stato letto | {ris6} |

## Esito e aggiudicatario

L’esito dice se la gara ha avuto un vincitore. Per {senza_esito} contratti ANAC non lo riporta in nessuno dei suoi archivi. Restano nei totali, con l’esito n.d., e possono non essere stati aggiudicati. La quota cambia secondo la regione: tra quelle con almeno 50 contratti va dal {qr_min}% dell’Umbria al {qr_max}% della Campania.

L’aggiudicatario è chi ha ricevuto il contratto. Per {senza_aggiudicatario} contratti su {contratti} ANAC non lo riporta, e in {senza_entrambi} di questi manca anche l’esito. La mancanza riguarda soprattutto gli anni fino al 2023, in cui l’aggiudicatario è riportato, secondo l’anno, per una quota tra il {cop_min}% e il {cop_max}% dei contratti. La quota è {cop_24}% nel 2024 e {cop_25}% nel 2025.

Le due mancanze non coincidono. In {noesito_agg} contratti l’archivio dei CIG non riporta l’esito, e ANAC riporta comunque l’aggiudicatario.

Altri {agg_inutili} contratti hanno un aggiudicatario che nella fonte non si può leggere. In {agg_cf} manca il nome e il codice è quello di una persona; in un altro manca il nome e c’è la partita IVA. In quello di Manziana (B588D3C01E) al posto del nome c’è una fila di zeri, in quello di Sesto al Reghena (B15A135448) un numero. Il gestore è n.d. in tutti.

## I gestori

Un contratto può avere più aggiudicatari, per esempio quando più imprese partecipano insieme in un raggruppamento. Accade in {piu_soggetti} contratti, e le pagine li riportano tutti con il ruolo. Il ruolo è n.d. in {ruolo_nd} righe su {righe_agg}, perché ANAC non lo indica.

L’impresa ausiliaria presta i propri requisiti a chi partecipa alla gara, e non è contata tra i gestori. In {solo_ausiliaria} contratti ANAC riporta l’ausiliaria e non chi ha vinto. La scheda lo dice.

Ha una pagina il gestore con un codice fiscale di 11 cifre e un nome pubblicato. Le pagine sono {pag_gestori}. Seguono il codice e non il nome, e due associazioni con lo stesso nome restano distinte. Se ANAC riporta un gestore con due codici, la pagina è una sola quando un documento pubblico li attribuisce allo stesso soggetto: accade per {gest_uniti} gestori. Quando il documento non si è trovato, le pagine sono due. Il numero delle pagine non è quindi il numero dei gestori.

Per {uniti} gestori il secondo codice è un possibile refuso. In {cod_errati} casi la sua cifra di controllo è sbagliata; nell’altro il codice differisce per due cifre da quello scritto in una scheda di gara. Questi gestori hanno una pagina sola, che riporta entrambi i codici.

In {nome_cod} contratti il nome e il codice nella fonte sono di soggetti diversi. La scheda lo dice, e da quei contratti non nasce una pagina del gestore.

## Quando il nome è omesso

Le ditte individuali e i professionisti sono persone. Il sito omette il loro nome e il codice fiscale, nelle pagine e nei file. Se la ditta ha un’insegna, si legge «Dog’s House, ditta individuale, nome del titolare omesso». Altrimenti si legge «ditta individuale o professionista, nome omesso».

Questa dicitura è diversa da «n.d.». Il nome omesso si conosce, e non si pubblica; «n.d.» indica un dato che nella fonte manca o non si può leggere.

La regola parte dal codice fiscale. Se ha 16 caratteri è di una persona, e il nome è omesso. Se ha 11 cifre è di un’impresa o di un ente, e il nome è pubblicato, salvo prova che si tratti di una ditta individuale. La prova viene dal registro delle imprese, dall’archivio europeo delle partite IVA o da altri contratti in ANAC. Se la stessa ditta compare con entrambi i codici, il nome è omesso sempre. Le società restano con il loro nome, anche quando contiene quello di un socio.

Il nome è omesso in {omessi} contratti e riguarda {soggetti_omessi} soggetti. In {con_insegna} contratti si legge l’insegna, negli altri {senza_insegna} no. Altri {omessi_oggetto} nomi di persona, scritti negli oggetti dei contratti, sono sostituiti con «[nome omesso]». In un contratto del Comune di Siderno (B5C7AFFB32) la fonte riporta un nome di persona accanto al codice di un’altra società. Non si sa se sia una ditta individuale. Il nome è omesso, e il contratto non è contato tra i {omessi}.

Per {senza_prova} insegne pubblicate non si è trovato se appartengano a una ditta individuale.

Il CIG resta, perché serve a chiedere gli atti. Con il CIG il nome si ritrova negli archivi di ANAC, che il sito non può modificare. Anche gli atti collegati possono riportarlo.

## Come sono stati affidati i contratti

ANAC usa {proc_anac} diciture per la procedura. Il sito le riunisce in quattro gruppi, e nella scheda riporta la dicitura originale.

| Gruppo | Tutti | Da 40.000 euro in su |
| --- | --- | --- |
| Affidamento diretto | {dir} | {dir_40} |
| Procedura aperta | {ape} | {ape_40} |
| Procedura negoziata | {neg} | {neg_40} |
| Altra procedura | {alt} | {alt_40} |

Il primo gruppo comprende tutte le diciture che contengono «affidamento diretto», anche quello a una società del Comune e quello in adesione a un accordo quadro. Tra le altre procedure ci sono il cottimo fiduciario e la procedura ristretta.

La regola generale ammette l’affidamento diretto sotto una soglia di importo, che dal 2015 è cambiata più volte. Per i servizi gli importi sono questi, IVA esclusa.

| Periodo | Affidamento diretto sotto | Norma |
| --- | --- | --- |
| Fino al 16 luglio 2020 | 40.000 € | [Decreto legislativo 163/2006](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2006-04-12;163~art125), art. 125, comma 11; dal 19 aprile 2016 [decreto legislativo 50/2016](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2016-04-18;50~art36), art. 36, comma 2 |
| Dal 17 luglio al 14 settembre 2020 | 150.000 €, entro la soglia europea | [Decreto-legge 76/2020](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2020-07-16;76~art1), art. 1, comma 2 |
| Dal 15 settembre 2020 al 31 maggio 2021 | 75.000 € | Lo stesso articolo, come convertito dalla legge 120/2020 |
| Dal 1° giugno 2021 al 30 giugno 2023 | 139.000 € | Decreto-legge 77/2021, art. 51, [come riassunto da ANAC](https://www.anticorruzione.it/documents/91439/39980613/All.+5+Parte+speciale+Indice+ragionato+deroghe+modifiche+CP.pdf/4d4b733c-e890-5129-72e5-9d0e05aad9a2?t=1656088499747) |
| Dal 1° luglio 2023 | 140.000 € | [Decreto legislativo 36/2023](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2023-03-31;36~art50), art. 50, comma 1 |

Dal 18 giugno 2019 al 16 luglio 2020 la legge ammetteva l’affidamento diretto anche tra 40.000 euro e la soglia europea, dopo avere valutato almeno cinque operatori ([articolo 36, comma 2, lettera b](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2016-04-18;50~art36!vig=2019-06-18), del decreto legislativo 50/2016). La regola che vale per un contratto è quella in vigore quando la procedura è cominciata. La data in cui è cominciata non è nei dati usati dal sito.

La tabella non vale per tutti gli affidamenti diretti. ANAC ne distingue {dir_quadro} in adesione a un accordo quadro o a una convenzione, {dir_house} a società in house, cioè controllate dall’amministrazione, e {dir_381} in base all’articolo 5 della legge 381/1991, sulle cooperative sociali. Le regole di questi casi non sono riportate qui.

Fino al 2016 il decreto 163/2006 prevedeva un regime ridotto per i servizi del suo allegato II B ([articolo 20](https://www.gazzettaufficiale.it/eli/gu/2006/05/02/100/so/107/sg/pdf)). Non è stato accertato se i canili vi rientrassero.

Per queste ragioni un importo sopra la soglia non dimostra un’irregolarità. Il sito riporta la procedura e non dice se sia stata scelta correttamente.

## Perché gli anni non si confrontano tutti

I contratti sotto i 40.000 euro sono {sotto_2023} nel 2023 e {sotto_2024} nel 2024. Fino al 2023, per importi inferiori ANAC rilasciava anche un codice semplificato, lo SmartCIG, [come si legge in una sua delibera](https://www.anticorruzione.it/documents/91439/2733112/Delibera+n.+578+del+30+novembre+2022.pdf/bf139d03-7220-e99b-aa06-2e5378b644d9?t=1673530630260). Dal 1° gennaio 2024 [lo SmartCIG non esiste più](https://www.anticorruzione.it/-/newsletter-n.-24-del-4-gennaio-2024).

Guardare soltanto i contratti da 40.000 euro in su evita l’effetto dello SmartCIG, ma non rende gli anni confrontabili. In quella fascia la quota senza esito va dal {q40_min}% del {q40_amin} al {q40_max}% del {q40_amax}, e quei contratti possono non essere stati aggiudicati.

{TAB_ANNI}

## L’importo

È l’importo del lotto comunicato ad ANAC. Non è la somma versata. I dati non dicono se comprenda l’IVA, e si trovano casi diversi: a Porto Cesareo (B282D4C3B1) è senza IVA, a Terruggia (B592A27E42) la comprende. ANAC non precisa quali servizi comprenda. In {imp_altri} contratti l’importo riguarda anche altro, e la scheda lo dice: la raccolta dei rifiuti in {imp_rif}, lavori sull’edificio in {imp_lav}, la raccolta delle carcasse in {imp_carc}.

In {importi_nd} contratti l’importo è n.d., con la cifra di ANAC in nota. In {importi_piccoli} la cifra va da un centesimo a 12 euro; in {importi_zero} manca o è zero. L’ultimo è di Gimigliano, in provincia di Catanzaro: ANAC riporta {gimigliano} euro, e nessun documento trovato conferma la cifra. Questi importi non entrano in nessun calcolo.

Il sito non pubblica la somma degli importi, perché i contratti hanno durate diverse e per {senza_durata} la durata non è nota.

## L’indizio di tariffa

La tariffa giornaliera per cane non è un dato che ANAC riporti, e il sito non la usa come indicatore. In {indizi} contratti, però, l’importo è una cifra tra 1,50 e 7 euro. Può essere una tariffa scritta al posto del totale, e la scheda la segnala come indizio.

La soglia da 1,50 a 7 euro è una scelta di Claude, il modello di intelligenza artificiale con cui sono stati analizzati i dati. Non viene da ANAC né da una norma. L’indizio non è un dato verificato.

La pagina [«Che cos’è»](/che-cose) riporta un costo giornaliero tra 3,50 e 4,50 euro per cane. È l’unica cifra del sito che non viene dai dati. È scritta in una circolare del Ministero della Salute del 31 marzo 2010, la n. 5909, che abbiamo letto nella citazione della [delibera ANAC n. 527 del 2025](https://www.anticorruzione.it/documents/91439/279767323/Delibera+n.+527+del+17+dicembre+2025.pdf/e799550b-c8cd-1356-82a4-2936a68f2bcc?t=1768320249870). L’originale non si è trovato sui siti ufficiali.

## La durata

La durata è ricavata dall’oggetto del contratto con una procedura automatica. Si legge in due casi: quando l’oggetto la scrive («per anni tre», «24 mesi», «triennio 2024-2026») e quando riporta l’inizio e la fine, con le date o con i mesi. Nel secondo caso si contano entrambi gli estremi. La scheda cita il passo dell’oggetto.

La durata risulta per {con_durata} contratti su {contratti}. Per gli altri {senza_durata} è n.d., per uno di questi motivi:

- l’oggetto non la riporta;
- l’oggetto indica un anno o più anni («anno 2025», «2023-2026»), e un contratto riferito al 2025 può coprire tutto l’anno o una sua parte;
- l’oggetto indica la data di inizio o quella di fine, e non entrambe;
- le indicazioni non coincidono, oppure le date sono impossibili;
- un possibile refuso tocca la parola o la data da cui la durata dipende.

La scheda riporta a parte, alla voce «Periodo indicato», le date, i mesi e gli anni che compaiono nell’oggetto. In {periodo_nd} contratti c’è il periodo e la durata è n.d.

I rinnovi e le proroghe eventuali sono riportati a parte e non si sommano. Se il contratto è esso stesso una proroga o un rinnovo, la durata è quella della proroga o del rinnovo. Se l’oggetto scrive sia la durata sia le date e la differenza non supera tre giorni, vale la durata scritta.

Alcuni oggetti indicano un periodo che finisce prima del mese associato al CIG nei dati ANAC. Una nota lo dice. Il sito non verifica quando il servizio sia cominciato o finito.

Dove l’oggetto non permette di ricavare la durata, la scheda mostra quella comunicata ad ANAC, se c’è. È letta per i CIG dal 2021 al 2023 e risulta per {durata_anac} contratti. È un dato distinto e non entra nei conteggi. Dove ci sono entrambe, le due durate coincidono in {conc} casi su {confr}, con uno scarto massimo di {scarto_anac} giorni; negli altri {diversi_anac} vale quella dell’oggetto. In {durata_imp} contratti il valore di ANAC supera i cento anni ed è n.d.

## I possibili refusi

Alcuni valori della fonte sembrano scritti male: un codice fiscale con una cifra sbagliata, una parola come «semetre», una fila di zeri al posto di un nome. I casi trovati sono {refusi}. Il sito non li corregge. La pagina [«Possibili refusi»](/possibili-refusi) li elenca e dice, per ciascuno, perché sembra un refuso.

In {ref_dur} contratti il possibile refuso riguarda la durata o il periodo. Se il numero e l’unità di tempo restano leggibili e nessuna data li contraddice, la durata è riportata; in {ref_dur_nd} casi è n.d. Una data di inizio è segnalata quando precede di almeno due anni il mese associato al CIG e il periodo è ancora in corso. La soglia è una scelta di Claude.

Non sono tutti i refusi dei dati. Un codice o una data possono essere sbagliati e sembrare giusti.

## Amministrazioni e luoghi

Le amministrazioni si riconoscono dal codice fiscale e non dal nome, che nella fonte può essere scritto in più modi. Per {cfavcp_contr} contratti, di centrali di committenza e uffici associati, ANAC riporta un proprio codice interno al posto del codice fiscale. Quando una centrale firma per più Comuni, il contratto è nella pagina della centrale.

Marcianise compare con il codice fiscale e con la partita IVA, che sono stati uniti. In un contratto ANAC chiama l’amministrazione «ENTE», con un codice che non è di un Comune: è stato attribuito al Comune di Mendicino in base all’ufficio indicato.

Per i Comuni, la regione e la provincia sono quelle della sede, secondo l’elenco ISTAT al 1° gennaio 2025. In {diff_regione} contratti la regione è diversa da quella di ANAC. Per gli altri enti si usa il luogo di esecuzione indicato da ANAC. Nei file il valore di ANAC resta accanto.

| Origine della regione e della provincia | Contratti |
| --- | --- |
| Sede ISTAT del Comune | {or1} |
| Luogo di esecuzione secondo ANAC | {or2} |
| Regione della sezione regionale di ANAC, provincia n.d. | {or3} |
| Regione e provincia n.d. | {or4} |

Le province con almeno un contratto sono {province} su 107. Mancano Bolzano e Rovigo.

## Canile sanitario e canile rifugio

La struttura è indicata quando la nomina l’oggetto o, per i contratti rientrati dall’elenco [«Oggetto generico»](/fuori-dai-totali/oggetto-generico), un atto. Se la gara e il lotto dicono cose diverse, vale il lotto.

| Struttura | Contratti |
| --- | --- |
| Canile rifugio | {st_rif} |
| Canile sanitario e rifugio | {st_ent} |
| Canile sanitario | {st_san} |
| n.d. | {st_nd} |

## I controlli fatti

Alcuni contratti estratti a caso sono stati letti due volte. Il secondo lettore non conosceva le risposte del primo.

- **Contratti persi.** Sono stati letti due campioni di {camp_scartati} CIG scartati, estratti da {pop_a} e da {pop_b}. Alcuni CIG sono in entrambi, e i casi distinti sono {camp_dist}. I due lettori hanno dato la stessa risposta in {camp_a_ok} casi su {camp_scartati} nel primo campione e in {camp_b_ok} su {camp_scartati} nel secondo. In ciascuno c’era un contratto sul ricovero scartato per errore: uno è ora nei totali, l’altro è tra le gare senza un vincitore. Un errore su 200 lascia un margine ampio: tra tutti gli scartati i contratti persi potevano essere da {ic_a_min} a {ic_a_max} nel primo elenco e da {ic_b_min} a {ic_b_max} nel secondo. Altri {camp_cattura} riguardavano la cattura e sono nell’elenco [«Sola cattura»](/fuori-dai-totali/sola-cattura). Su un centro di sterilizzazione e degenza i lettori non concordano, e il contratto è rimasto fuori.
- **Contratti inclusi per errore.** Su {camp_inclusi} contratti estratti a caso dai {pop_c} inclusi al momento del controllo, {camp_non_pert} non erano pertinenti e sono stati tolti dai totali. I due lettori hanno dato la stessa risposta in {camp_c_ok} casi; nell’altro il secondo lettore ha segnalato la pubblicazione di un bando, e il contratto è uscito. Con {camp_non_pert} errori su {camp_inclusi}, tra tutti gli inclusi di allora quelli non pertinenti potevano essere da {ic_c_min} a {ic_c_max}.
- **Rilettura di tutti gli oggetti.** Sono stati poi letti gli oggetti di tutti i {dur_pop} contratti che erano nei totali al 31 dicembre 2026. In {altro} il contratto comprava altro, per esempio la pubblicazione di un bando o il ricovero di soli gatti, ed è stato tolto. Altri {dubbi} erano dubbi: {dubbi_resta} sono rimasti, {dubbi_gen} sono passati all’elenco [«Oggetto generico»](/fuori-dai-totali/oggetto-generico) e gli altri tra gli esclusi. Ogni oggetto ha avuto un solo lettore, e qualche errore può essere rimasto.
- **Durata.** Sono stati letti {dur_caso} contratti estratti a caso dai {dur_pop} allora compresi nei totali, metà tra quelli con la durata e metà tra quelli senza. Nei totali quelli con la durata sono meno della metà, e l’accordo non si può estendere a tutti. Il secondo lettore ha dato la stessa risposta della procedura in {dur_caso_ok} casi. Ha letto anche {dur_dub} contratti scelti tra i dubbi, con {dur_dub_ok} risposte uguali. I casi diversi sono stati riesaminati.
- **Limiti dei campioni.** Gli intervalli sono calcolati al 95% e valgono per gli elenchi del 25 dicembre 2026, che poi sono cambiati. I campioni non dicono quanti contratti la ricerca per parole non abbia raccolto.
- **Codici fiscali di persona.** A ogni aggiornamento un programma li cerca in tutte le colonne dei file da pubblicare.

I lettori sono agenti di Claude, un modello di intelligenza artificiale, e non persone. Possono sbagliare allo stesso modo. L’accordo misura se la lettura si ripete, non se è giusta.

## Che cosa non è stato controllato

- I dati non sono stati confrontati con il portale di ANAC in linea.
- Gli atti sono stati cercati per una parte dei contratti: quelli con oggetto generico, quelli che si ripetono da 40.000 euro in su e alcuni casi dubbi. Non sempre si sono trovati. Per gli altri contratti il sito riporta quello che dice ANAC.
- Un Comune che gestisce il canile con il proprio personale non firma un contratto, e qui non compare.

## Errori e rettifiche

Per segnalare un errore o chiedere una rettifica si scrive a {recapito}, indicando il CIG. Se l’errore è nella fonte, il sito lo segnala e non cambia il dato di ANAC. La correzione va chiesta all’amministrazione che lo ha comunicato.
