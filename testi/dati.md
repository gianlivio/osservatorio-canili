**Titolo per Google:** Dati sui contratti per i canili: CSV da scaricare

**Descrizione:** I file CSV con {contratti} contratti per il ricovero dei cani randagi in Italia, dal {anno1} al {anno2}: importi, procedure, gestori e durate, dai dati aperti ANAC.

# Dati da scaricare

I file contengono i contratti contati nel sito e gli elenchi di quelli rimasti fuori dai totali.

| File | Righe | Che cosa contiene |
| --- | --- | --- |
| canili-perimetro.csv | {contratti} | I contratti nei totali, uno per riga |
| canili-aggiudicatari.csv | {righe_agg} | Chi ha ricevuto i contratti, una riga per soggetto, con il ruolo |
| durata-contratti.csv | {contratti} | La durata di ciascun contratto, con il passo dell’oggetto da cui è tratta |
| canili-senza-aggiudicazione.csv | {senza_agg} | Le gare senza vincitore |
| canili-oggetto-generico.csv | {generici} | I contratti il cui oggetto, troppo generico, lascia in dubbio se comprendano il ricovero dei cani, con l’esito della ricerca dei loro atti |
| canili-sola-cattura.csv | {cattura} | I contratti per la cattura o il trasporto dei cani |
| canili-esclusi.csv | {esclusi} | I CIG esclusi, con il motivo |
| canili-riammessi.csv | {riammessi_file} | I casi con oggetto generico chiariti da un atto, con il documento e il collegamento |
| gestori-uniti.csv | {gest_uniti_file} | Le coppie di codici fiscali attribuite a uno stesso gestore, con il documento che lo prova; {gest_uniti} riguardano gestori con contratti nei totali |
| possibili-refusi.csv | {refusi} | I valori che sembrano scritti male, con il CIG e il motivo |

## Come usarli

I file si uniscono con la colonna «cig». Un contratto con due aggiudicatari ha due righe in canili-aggiudicatari.csv: unendo i file, il suo importo compare due volte.

La codifica è UTF-8. Le colonne sono separate dal punto e virgola, tranne che in canili-esclusi.csv, dove sono separate dalla virgola. Negli importi il separatore dei decimali è il punto.

Dove un dato manca c’è la sigla «n.d.», che va tolta prima di fare una somma. Una cella vuota indica che la voce non riguarda quel contratto.

I {riammessi_file} casi di canili-riammessi.csv compaiono anche in altri file: {riammessi} sono nei totali, gli altri {riammessi_sa} tra le gare senza vincitore.

## Le colonne principali

| Colonna | Significato |
| --- | --- |
| cig | Il codice della gara o del lotto |
| anno, mese | Quelli dell’archivio di ANAC in cui il CIG compare |
| nome_amministrazione, codice_amministrazione | L’amministrazione e il suo codice |
| regione, provincia | Per i Comuni quelle della sede secondo ISTAT, per gli altri enti quelle riportate da ANAC |
| regione_anac, provincia_anac | I valori riportati da ANAC |
| oggetto_gara, oggetto_lotto | I testi scritti dall’amministrazione |
| importo_lotto, importo_anac | L’importo usato dal sito e quello della fonte |
| nota_importo | Perché l’importo è n.d., oppure quali altri servizi comprende |
| nota_doppione, cig_collegato | Compilate quando il contratto può essere il doppione di un altro |
| indizio_tariffa | Compilata quando l’importo può essere una tariffa giornaliera |
| procedura, esito_anac | Le diciture di ANAC |
| cattura_nell_oggetto, parola_cattura | Se l’oggetto nomina la cattura o il recupero dei cani, e con quale parola |
| struttura_indicata | Canile sanitario, canile rifugio o entrambi, quando l’oggetto o un atto lo dice |
| riscontro | Perché il contratto è nell’elenco |
| codice_gestore | In canili-aggiudicatari.csv: il codice che riunisce i contratti di uno stesso gestore |
| nome_omesso, insegna | In canili-aggiudicatari.csv: se il nome di una persona è omesso, e l’insegna della ditta |
| durata, passo_oggetto | In durata-contratti.csv: la durata e le parole da cui è tratta |
| periodo_indicato | In durata-contratti.csv: le date, i mesi e gli anni scritti nell’oggetto |
| segnalazione, motivo_segnalazione | In durata-contratti.csv: se la durata o il periodo contengono un possibile refuso, e perché |

## I nomi omessi

Dai file sono stati tolti i nomi dei titolari di ditte individuali, quelli dei professionisti e i codici fiscali di persone. Al loro posto una dicitura avverte dell’omissione; la regola è nella [Metodologia](/metodologia#quando-il-nome-e-omesso).

## Licenza

I file sono ricavati dai dati aperti di ANAC e pubblicati con licenza Creative Commons Attribuzione - Condividi allo stesso modo 4.0 (CC BY-SA 4.0). Si possono copiare, modificare e ripubblicare citando la fonte e mantenendo la stessa licenza. Il codice del sito ha licenza MIT.

**Come citarli:** Osservatorio Canili, dati sui contratti per i canili {anno1}-{anno2}, elaborazione su dati aperti ANAC, CC BY-SA 4.0.
