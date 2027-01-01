**Titolo per Google:** Canili e dati ANAC: come sono stati scelti i contratti

**Descrizione:** Come sono stati scelti i contratti per i canili nei dati aperti ANAC, che cosa resta fuori dai totali e quali limiti hanno i dati.

# Metodologia

I conteggi del sito vengono da file [che si possono scaricare](/dati).

## Da dove vengono i dati

La fonte sono i dati aperti di ANAC, l’Autorità nazionale anticorruzione: gli archivi mensili dei CIG, quello delle aggiudicazioni e quello degli aggiudicatari. Gli archivi dei CIG letti sono {archivi}, uno per mese dal gennaio {anno1} al dicembre {anno2}, e contano {righe_anac} righe.

I tre archivi si uniscono attraverso il CIG, il codice che identifica la gara o, se la gara è divisa in lotti, il singolo lotto. Il sito chiama «contratto» ogni CIG dei totali. Una gara con tre lotti vale quindi tre contratti, e vale un contratto anche la proroga che ha un proprio CIG. Chi firma contratti brevi finisce per averne molti. Il Comune di Melilli, che nel dicembre 2023 ne ha uno di nove giorni, ne conta {x_si_mel} sui {x_si_tot} della Sicilia. Un accordo quadro e i contratti che lo attuano possono avere CIG diversi, e allora sono contati tutti.

I dati si fermano a dicembre {anno2}. La delibera ANAC n. 527 sugli affidamenti dei canili è del 17 dicembre {anno2}, troppo tardi perché i suoi effetti si vedano qui.

Negli archivi usati mancano il numero dei cani, l’indirizzo dei canili, la tariffa giornaliera e le somme pagate. Chi vuole sapere quanti cani ci siano in un canile deve chiederlo al Comune o al gestore. Mancano anche i canili che i Comuni gestiscono con il proprio personale, senza un contratto.

## Come sono stati scelti i contratti

Gli appalti pubblici europei hanno un vocabolario di codici, il CPV, e in quel vocabolario i servizi di canile hanno un numero: 98380000. Però {altro_cpv} dei {contratti} contratti ne riportano un altro. Per trovarli la ricerca ha usato anche le parole dell’oggetto: cane, canile, randagi, randagismo, insieme a ricovero, custodia, mantenimento, gestione, rifugio. Ha cercato anche «randaggi», che nei contratti scelti compare {randaggi} volte.

La ricerca ha raccolto {selezione} CIG. Tra questi c’erano aree per cani nei parchi, unità cinofile, asili chiamati «I cuccioli», il cimitero di Canino, in provincia di Viterbo, e la casa di accoglienza per persone «Alice Dalli Cani» di Arzignano. Gli oggetti sono stati classificati da Claude, il modello di intelligenza artificiale usato per analizzare i dati, che ha poi riletto uno per uno i casi incerti.

Entra nei totali il contratto che comprende il ricovero, la custodia o il mantenimento dei cani, o la gestione di un canile. Valgono come mantenimento anche il cibo e la cura dei cani, se l’oggetto ne parla. Il contratto di sole cure veterinarie resta fuori.

I contratti che comprendono anche la cattura sono nei totali: se ne contano {con_cattura}. In {cattura_altra_parola} di questi l’oggetto chiama la cattura in un altro modo, per esempio «recupero» o «prelievo» dei cani. Se l’oggetto parla di cani già catturati, il contratto è escluso da questo conto, perché la cattura può averla fatta un altro.

## Che cosa resta fuori dai totali

I CIG che riguardano i canili, o che a una prima lettura sembravano riguardarli, sono {cig_elenchi}. Sono divisi in cinque elenchi, e ogni CIG si trova in uno solo.

| Elenco | CIG | Da 40.000 euro in su |
| --- | --- | --- |
| Contratti nei totali | {contratti} | {contratti_40} |
| Gare senza vincitore | {senza_agg} | {senza_agg_40} |
| Oggetto generico | {generici} | {generici_40} |
| Sola cattura | {cattura} | {cattura_40} |
| Esclusi con il motivo | {esclusi} | non calcolato |

I quattro elenchi fuori dai totali hanno ciascuno una pagina. Gli altri {scartati} CIG della prima selezione sono stati giudicati estranei al ricovero dei cani. Il loro elenco non è pubblicato, e questo impedisce a chi legge di rifare la selezione dall’inizio.

**Gare senza vincitore.** Sono gare che ANAC registra come deserte, annullate, revocate o chiuse senza un vincitore. In {senza_agg_prova} casi lo si è saputo da un atto o dalla gara successiva.

**Oggetto generico.** L’oggetto lascia in dubbio se il contratto comprenda il ricovero dei cani. È il caso di «Lotta al randagismo», o del servizio di supporto a un canile, che può riguardare i cani o le pulizie. In {gen_nocerc} casi su {generici} gli atti dell’amministrazione non sono stati cercati. Il contratto rientra nei totali quando un atto dello stesso servizio dichiara il ricovero dei cani. Un altro contratto dello stesso gestore, anche se riguarda il ricovero, è una prova insufficiente. I generici rientrati grazie a un atto sono {riammessi}, ciascuno con il collegamento al documento.

La quota dei generici cambia da una regione all’altra, e la pagina [«Oggetto generico»](/fuori-dai-totali/oggetto-generico) la riporta in una tabella.

**Debiti per servizi già resi.** Nell’elenco degli esclusi ci sono {debiti} CIG il cui oggetto parla di un debito fuori bilancio, di una transazione, oppure di fatture o spese di un anno precedente a quello del CIG. Se l’oggetto dice soltanto «liquidazione fatture», il contratto è nei totali.

**Contratti che si ripetono.** Un CIG può essere il doppione di un altro, o appartenere a una gara poi rifatta. Quando la stessa amministrazione aveva più contratti da 40.000 euro in su con importo e oggetto uguali o simili, sono stati cercati gli atti. I controlli sono stati due, il primo su {ripetuti_cig} CIG e il secondo su {rip2_cig}. I probabili doppioni sono {doppioni}, e si trovano tra gli esclusi con la prova. Quattro vengono da Maiolati Spontini, dove i CIG simili erano cinque.

In {nota_dop_gruppi} gruppi di contratti simili il dubbio è rimasto, e i {nota_dop} contratti che ne fanno parte sono nei totali con una nota nella scheda. Il dubbio è rimasto anche per {ripetuti_nonchiari} gruppi del primo controllo e {rip2_nonchiari} del secondo, i cui contratti sono nei totali senza la nota. Sotto i 40.000 euro il controllo non è stato fatto.

## Esito e aggiudicatario

L’esito dice se la gara ha avuto un vincitore. Di {senza_esito} contratti manca in tutti gli archivi di ANAC. Questi contratti sono nei totali con l’esito «n.d.», cioè non disponibile, e tra loro possono esserci gare chiuse senza un vincitore. La loro quota cambia secondo la regione: tra quelle con almeno 50 contratti va dal {qr_min}% dell’Umbria al {qr_max}% della Campania.

L’aggiudicatario è chi ha ricevuto il contratto. Manca in {senza_aggiudicatario} contratti su {contratti}, e in {senza_entrambi} di questi manca anche l’esito. Le lacune sono soprattutto negli anni fino al 2023, quando l’aggiudicatario compare, secondo l’anno, in una quota tra il {cop_min}% e il {cop_max}% dei contratti. Dal 2024 la quota è più alta: {cop_24}% nel 2024, {cop_25}% nel 2025.

Per {noesito_agg} contratti l’esito manca nell’archivio dei CIG, ma un altro archivio di ANAC riporta l’aggiudicatario.

In {agg_inutili} contratti l’aggiudicatario scritto nella fonte è irriconoscibile, e il gestore è n.d. In {agg_cf} c’è soltanto il codice fiscale di una persona, senza il nome; in un altro soltanto una partita IVA. In quello di Manziana (B588D3C01E) al posto del nome c’è una fila di zeri, in quello di Sesto al Reghena (B15A135448) un numero.

## Il confronto tra gli anni

Da un anno all’altro cambiano le regole sui codici e la quota degli esiti mancanti.

I contratti sotto i 40.000 euro sono {sotto_2023} nel 2023 e {sotto_2024} nel 2024, senza contare quelli con importo n.d. Fino al 2023, per importi sotto quella cifra, ANAC rilasciava anche un codice semplificato, lo SmartCIG, [come si legge nella delibera n. 578 del 30 novembre 2022](https://www.anticorruzione.it/documents/91439/2733112/Delibera+n.+578+del+30+novembre+2022.pdf/bf139d03-7220-e99b-aa06-2e5378b644d9?t=1673530630260). Dal 1° gennaio 2024 [lo SmartCIG è abolito](https://www.anticorruzione.it/-/newsletter-n.-24-del-4-gennaio-2024).

Tra i contratti da 40.000 euro in su la quota senza esito va dal {q40_min}% del {q40_amin} al {q40_max}% del {q40_amax}.

{TAB_ANNI}

## L’importo

L’importo è quello del lotto comunicato ad ANAC, e la somma poi versata può essere diversa. I dati non dicono se comprenda l’IVA: a Porto Cesareo (B282D4C3B1) è senza IVA, a Terruggia (B592A27E42) la comprende. Quali servizi paghi, lo si capisce dall’oggetto o dagli atti. In {imp_altri} contratti l’importo paga anche altro, e la scheda lo segnala: la raccolta dei rifiuti in {imp_rif}, lavori sull’edificio in {imp_lav}, la raccolta delle carcasse in {imp_carc}.

In {importi_nd} contratti l’importo è n.d. In {importi_piccoli} la cifra va da un centesimo a 12 euro; in {importi_zero} manca o è zero. L’ultimo è di Gimigliano, in provincia di Catanzaro: ANAC riporta {gimigliano} euro, un importo assente dai documenti trovati. Questi importi sono esclusi da ogni calcolo.

Il sito riporta gli importi uno per uno e rinuncia a sommarli, perché i contratti hanno durate diverse e per {senza_durata} la durata è n.d.

In {indizi} dei contratti con importo n.d. la fonte riporta una cifra tra 1,50 e 7 euro. Può essere la tariffa giornaliera per cane, scritta al posto del totale, e la scheda la segnala come indizio. I due limiti li ha scelti Claude.

Il costo giornaliero tra 3,50 e 4,50 euro per cane, riportato nella pagina [«Che cos’è»](/che-cose), viene da una circolare del Ministero della Salute, la n. 5909 del 31 marzo 2010. La circolare è stata letta nella citazione che ne fa la [delibera ANAC n. 527 del 2025](https://www.anticorruzione.it/documents/91439/279767323/Delibera+n.+527+del+17+dicembre+2025.pdf/e799550b-c8cd-1356-82a4-2936a68f2bcc?t=1768320249870). L’originale non si è trovato sui siti ufficiali.

## La durata

La durata è ricavata dall’oggetto del contratto con una procedura automatica. Si legge in due casi: quando l’oggetto la scrive («per anni tre», «24 mesi», «triennio 2024-2026») e quando riporta l’inizio e la fine, con le date o con i mesi. Nel secondo caso si contano entrambi gli estremi. La scheda cita il passo dell’oggetto.

La durata risulta per {con_durata} contratti su {contratti}. Per gli altri {senza_durata} è n.d., per uno di questi motivi:

- manca nell’oggetto;
- l’oggetto indica un anno o più anni («anno 2025», «2023-2026»), e un contratto riferito al 2025 può coprire tutto l’anno o una sua parte;
- l’oggetto indica soltanto la data di inizio o soltanto quella di fine;
- le indicazioni si contraddicono, oppure le date sono impossibili;
- un possibile refuso tocca la parola o la data da cui la durata dipende.

La scheda riporta a parte, alla voce «Periodo indicato», le date, i mesi e gli anni che compaiono nell’oggetto. In {periodo_nd} contratti c’è il periodo e la durata è n.d.

I rinnovi e le proroghe eventuali sono riportati a parte, fuori dalla durata. Se il contratto è esso stesso una proroga o un rinnovo, la durata è la sua. Se l’oggetto scrive sia la durata sia le date, e la differenza è al massimo di tre giorni, vale la durata scritta.

Alcuni oggetti indicano un periodo che finisce prima del mese associato al CIG nei dati ANAC, e una nota lo segnala. Quando il servizio sia cominciato e finito davvero, lo dicono soltanto gli atti.

Quando la durata è n.d., la scheda mostra a parte quella comunicata ad ANAC, se c’è. È stata letta per i CIG dal 2021 al 2023, risulta per {durata_anac} contratti e resta fuori dai conteggi. In {confr} contratti ci sono tutte e due, quella dell’oggetto e quella di ANAC, e vale la prima. In {conc} la differenza è al massimo di {scarto_anac} giorni, negli altri {diversi_anac} è maggiore. In {durata_imp} contratti la durata di ANAC supererebbe i cento anni, e la scheda riporta n.d.

## I gestori

Un contratto può avere più aggiudicatari, per esempio quando più imprese partecipano insieme in un raggruppamento. Accade in {piu_soggetti} contratti, e le pagine li riportano tutti con il ruolo. L’archivio degli aggiudicatari ha una riga per soggetto, e il ruolo manca in {ruolo_nd} righe su {righe_agg}.

L’impresa ausiliaria, che presta i propri requisiti a chi partecipa alla gara, è esclusa dal conto dei gestori. In {solo_ausiliaria} contratti ANAC riporta soltanto l’ausiliaria, e il gestore è n.d.

Ha una pagina il gestore con un codice fiscale di 11 cifre e un nome pubblicato. Le pagine sono {pag_gestori}, di regola una per codice, e due associazioni con lo stesso nome e codici diversi hanno ciascuna la propria. Quando ANAC riporta un gestore con due codici, la pagina è una sola se un documento pubblico li attribuisce allo stesso soggetto, come per {gest_uniti} gestori. Senza quel documento le pagine sono due, e i gestori possono quindi essere meno delle pagine.

Per {uniti} gestori il secondo codice è un possibile refuso. In {cod_errati} casi la sua cifra di controllo è sbagliata; nell’altro il codice differisce per due cifre da quello scritto in una scheda di gara. Questi gestori hanno una pagina sola, che riporta entrambi i codici.

In {nome_cod} contratti il nome e il codice nella fonte sono di soggetti diversi. La scheda lo segnala, e per quei contratti manca la pagina del gestore.

## Quando il nome è omesso

Le ditte individuali e i professionisti sono persone, e il sito ne omette il nome e il codice fiscale, nelle pagine e nei file. Se la ditta ha un’insegna, si legge per esempio «Dog’s House, ditta individuale, nome del titolare omesso». Altrimenti si legge «ditta individuale o professionista, nome omesso».

La sigla «n.d.» indica invece un dato che nella fonte manca, è illeggibile o inattendibile, oppure che l’oggetto lascia in dubbio.

Se il codice fiscale ha 16 caratteri è di una persona, e il nome è omesso. Se ha 11 cifre è di un’impresa o di un ente, e il nome è pubblicato, salvo prova che si tratti di una ditta individuale. La prova viene dal registro delle imprese, dall’archivio europeo delle partite IVA o da altri contratti in ANAC. Se la stessa ditta compare con entrambi i codici, il nome è omesso sempre. Le società restano con il loro nome, anche quando contiene quello di un socio.

Il nome è omesso in {omessi} contratti e riguarda {soggetti_omessi} soggetti. In {con_insegna} contratti si legge l’insegna, negli altri {senza_insegna} no. Altri {omessi_oggetto} nomi di persona, scritti negli oggetti dei contratti, sono sostituiti con «[nome omesso]». In un contratto del Comune di Siderno (B5C7AFFB32) la fonte riporta un nome di persona accanto al codice di una società. Può essere una ditta individuale: il nome è omesso, e il contratto è fuori dal conto dei {omessi}.

Di {senza_prova} insegne pubblicate resta in dubbio se appartengano a una ditta individuale.

Il CIG resta, perché serve a chiedere gli atti. Con il CIG il nome si ritrova negli archivi di ANAC, e a volte negli atti collegati.

## Come sono stati affidati i contratti

Le diciture che ANAC usa per la procedura sono {proc_anac}, e il sito le riunisce in quattro gruppi. Quando la dicitura originale è diversa dal nome del gruppo, la scheda la riporta.

| Gruppo | Tutti | Da 40.000 euro in su |
| --- | --- | --- |
| Affidamento diretto | {dir} | {dir_40} |
| Procedura aperta | {ape} | {ape_40} |
| Procedura negoziata | {neg} | {neg_40} |
| Altra procedura | {alt} | {alt_40} |

Il primo gruppo comprende tutte le diciture che contengono «affidamento diretto», comprese quelle per gli affidamenti a una società del Comune e per le adesioni a un accordo quadro. Tra le altre procedure ci sono il cottimo fiduciario e la procedura ristretta.

La regola generale ammette l’affidamento diretto sotto una soglia di importo, che dal 2015 è cambiata più volte. Per i servizi gli importi sono questi, IVA esclusa.

| Periodo | Affidamento diretto sotto | Norma |
| --- | --- | --- |
| Fino al 16 luglio 2020 | 40.000 € | [Decreto legislativo 163/2006](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2006-04-12;163~art125), art. 125, comma 11; dal 19 aprile 2016 [decreto legislativo 50/2016](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2016-04-18;50~art36), art. 36, comma 2 |
| Dal 17 luglio al 14 settembre 2020 | 150.000 €, entro la soglia europea | [Decreto-legge 76/2020](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2020-07-16;76~art1), art. 1, comma 2 |
| Dal 15 settembre 2020 al 31 maggio 2021 | 75.000 € | Lo stesso articolo, come convertito dalla legge 120/2020 |
| Dal 1° giugno 2021 al 30 giugno 2023 | 139.000 € | Decreto-legge 77/2021, art. 51, [come riassunto da ANAC](https://www.anticorruzione.it/documents/91439/39980613/All.+5+Parte+speciale+Indice+ragionato+deroghe+modifiche+CP.pdf/4d4b733c-e890-5129-72e5-9d0e05aad9a2?t=1656088499747) |
| Dal 1° luglio 2023 | 140.000 € | [Decreto legislativo 36/2023](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2023-03-31;36~art50), art. 50, comma 1 |

Dal 18 giugno 2019 al 16 luglio 2020 la legge ammetteva l’affidamento diretto anche tra 40.000 euro e la soglia europea, dopo avere valutato almeno cinque operatori ([articolo 36, comma 2, lettera b](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2016-04-18;50~art36!vig=2019-06-18), del decreto legislativo 50/2016). Per ogni contratto vale la regola in vigore quando la procedura è cominciata, ma quella data manca nei dati usati dal sito.

Alcuni affidamenti diretti seguono regole proprie. ANAC ne distingue {dir_quadro} in adesione a un accordo quadro o a una convenzione, {dir_house} a società in house, cioè controllate dall’amministrazione, e {dir_381} in base all’articolo 5 della legge 381/1991, sulle cooperative sociali.

Fino al 2016 il decreto 163/2006 prevedeva un regime ridotto per i servizi del suo allegato II B ([articolo 20](https://www.gazzettaufficiale.it/eli/gu/2006/05/02/100/so/107/sg/pdf)). Non è stato accertato se i canili vi rientrassero.

Per queste ragioni un affidamento diretto sopra la soglia può essere regolare.

## I possibili refusi

Alcuni valori della fonte sembrano scritti male: un codice fiscale con una cifra sbagliata, una parola come «semetre», una fila di zeri al posto di un nome. I casi trovati sono {refusi}. Il sito li segnala e li lascia com’erano, e la pagina [«Possibili refusi»](/possibili-refusi) dice, per ciascuno, perché sembra un errore.

In {ref_dur} contratti il possibile refuso riguarda la durata o il periodo. Se il numero e l’unità di tempo restano leggibili e nessuna data li contraddice, la durata è riportata; altrimenti è n.d., e accade in {ref_dur_nd} casi. Una data di inizio è segnalata quando precede di almeno due anni il mese associato al CIG e in quel mese il periodo è ancora in corso. I due anni sono una soglia scelta da Claude.

Altri refusi possono essere sfuggiti, perché una data o un codice sbagliati a volte hanno l’aspetto di quelli giusti.

## Amministrazioni e luoghi

Le amministrazioni si riconoscono dal codice fiscale, perché il nome nella fonte può essere scritto in più modi. Per {cfavcp_contr} contratti, di centrali di committenza e uffici associati, ANAC riporta un proprio codice interno al posto del codice fiscale. Quando una centrale firma per più Comuni, il contratto è nella pagina della centrale.

Il Comune di Marcianise compare con il codice fiscale e con la partita IVA, e il sito riunisce i contratti in una sola pagina. In un contratto ANAC chiama l’amministrazione «ENTE» e riporta un codice che non è di un Comune: il contratto è stato attribuito al Comune di Mendicino in base all’ufficio indicato.

Per i Comuni, la regione e la provincia sono quelle della sede, secondo l’elenco ISTAT al 1° gennaio 2025. In {diff_regione} contratti la regione è diversa da quella di ANAC. Per gli altri enti si usa il luogo di esecuzione indicato da ANAC. Nei file c’è anche il valore di ANAC.

| Origine della regione e della provincia | Contratti |
| --- | --- |
| Sede ISTAT del Comune | {or1} |
| Luogo di esecuzione secondo ANAC | {or2} |
| Regione della sezione regionale di ANAC, provincia n.d. | {or3} |
| Regione e provincia n.d. | {or4} |

Le province con almeno un contratto sono {province} su 107. Mancano Bolzano e Rovigo.

## Canile sanitario e canile rifugio

La struttura è indicata quando l’oggetto la nomina. Per i contratti rientrati dall’elenco [«Oggetto generico»](/fuori-dai-totali/oggetto-generico) può nominarla anche un atto. Se la gara e il lotto dicono cose diverse, vale il lotto.

| Struttura | Contratti |
| --- | --- |
| Canile rifugio | {st_rif} |
| Canile sanitario e rifugio | {st_ent} |
| Canile sanitario | {st_san} |
| n.d. | {st_nd} |

## Perché ogni contratto è nell’elenco

La ragione è scritta nella scheda di ciascun contratto.

| Ragione | Contratti |
| --- | --- |
| L’oggetto parla del ricovero, della custodia o del mantenimento dei cani, oppure della gestione di un canile | {ris1} |
| Il CPV è quello dei servizi di canile; l’oggetto non nomina i cani | {ris2} |
| L’oggetto parla del ricovero di animali, senza nominare i cani | {ris3} |
| Un atto con lo stesso CIG dichiara il ricovero | {ris4} |
| Un atto dello stesso servizio dichiara il ricovero, ma non riporta il CIG | {ris5} |
| Un atto, di cui è stato letto soltanto l’oggetto, dichiara il ricovero | {ris6} |

Dei contratti inclusi grazie a un atto, {riammessi} sono rientrati dall’elenco «Oggetto generico». Gli altri avevano un oggetto incerto, chiarito da un atto, e sono entrati nei totali direttamente.

## Che cosa resta da controllare

- Manca il confronto dei dati con il portale di ANAC in linea.
- Gli atti sono stati cercati per una parte dei contratti: quelli con oggetto generico, quelli che si ripetono da 40.000 euro in su e alcuni casi dubbi. Alcuni atti sono rimasti introvabili. Per gli altri contratti il sito riporta quello che dice ANAC.

## I controlli fatti

Alcuni contratti estratti a caso sono stati letti due volte, da due agenti di Claude; il secondo non conosceva le risposte del primo. Essendo dello stesso tipo, i due lettori possono sbagliare allo stesso modo.

- **Contratti persi.** Tra i CIG scartati sono stati riletti due campioni di {camp_scartati}, estratti l’uno da un gruppo di {pop_a} e l’altro da un gruppo di {pop_b}. In ciascun campione c’era un contratto sul ricovero scartato per errore: uno è ora nei totali, l’altro tra le gare senza vincitore. Con un errore su {camp_scartati}, i contratti persi potevano essere da {ic_a_min} a {ic_a_max} nel primo gruppo, da {ic_b_min} a {ic_b_max} nel secondo. Altri {camp_cattura} CIG riguardavano la cattura e sono nell’elenco [«Sola cattura»](/fuori-dai-totali/sola-cattura). Un contratto per un centro di sterilizzazione e degenza, sul quale i due lettori sono in disaccordo, è rimasto fuori dai totali. In ciascun campione le due letture coincidono in {camp_a_ok} casi su {camp_scartati}.
- **Contratti inclusi per errore.** Su {camp_inclusi} contratti estratti a caso dai {pop_c} inclusi al momento del controllo, {camp_non_pert} erano estranei e sono stati tolti dai totali. Le due letture coincidono in {camp_c_ok} casi; nell’altro il secondo lettore si è accorto che si pagava la pubblicazione di un bando, e il contratto è stato tolto. Con {camp_non_pert} errori su {camp_inclusi}, tra tutti gli inclusi di allora gli estranei potevano essere da {ic_c_min} a {ic_c_max}.
- **Rilettura di tutti gli oggetti.** Sono stati poi letti gli oggetti di tutti i {dur_pop} contratti che erano nei totali al 31 dicembre 2026. Di questi, {altro} pagavano altro, per esempio la pubblicazione di un bando o il ricovero di soli gatti, e sono stati tolti. Altri {dubbi} erano dubbi: {dubbi_resta} sono rimasti, {dubbi_gen} sono passati all’elenco [«Oggetto generico»](/fuori-dai-totali/oggetto-generico) e gli altri tra gli esclusi. Ogni oggetto ha avuto un solo lettore, e qualche errore può essere rimasto.
- **Durata.** Sono stati letti {dur_caso} contratti estratti a caso dai {dur_pop} allora compresi nei totali, metà tra quelli con la durata e metà tra quelli senza. Il lettore ha dato la stessa risposta della procedura automatica in {dur_caso_ok} casi. Il risultato vale per questo campione, dove i contratti con la durata sono la metà; nei totali sono meno di un terzo. Lo stesso lettore ha esaminato anche {dur_dub} contratti scelti tra i dubbi, e in {dur_dub_ok} ha dato la stessa risposta della procedura. I casi in cui le risposte erano diverse sono stati riesaminati.
- **Limiti dei campioni.** I minimi e i massimi indicati sopra hanno un livello di confidenza del 95% e valgono per gli elenchi del 25 dicembre 2026, che poi sono cambiati. Resta ignoto quanti contratti siano sfuggiti alla ricerca per parole.
- **Codici fiscali di persona.** A ogni aggiornamento un programma li cerca in tutte le colonne dei file da pubblicare.

## Errori e rettifiche

Per segnalare un errore o chiedere una rettifica si scrive a {recapito}, indicando il CIG. Se l’errore è nella fonte, il sito lo segnala e lascia il dato di ANAC com’è. La correzione va chiesta all’amministrazione che lo ha comunicato.
