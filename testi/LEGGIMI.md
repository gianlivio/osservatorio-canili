# I testi del sito

Tutte le parole del sito stanno in questa cartella. Cambiarle qui cambia le pagine, senza toccare il codice.

| File | Che cosa contiene |
| --- | --- |
| `home.md`, `gestori.md`, `che-cose.md`, `metodologia.md`, `dati.md`, `possibili-refusi.md`, `fuori-dai-totali.md`, `non-trovata.md` | Una pagina ciascuno |
| `senza-aggiudicazione.md`, `oggetto-generico.md`, `sola-cattura.md`, `esclusi.md` | Il testo sopra ciascuno dei quattro elenchi |
| `note-degli-elenchi.json` | I motivi di esclusione e l’esito della ricerca degli atti: a sinistra l’appunto del CSV, a destra la frase della pagina |
| `negazioni-ammesse.json` | Le frasi con un «non» che restano, ognuna con il suo motivo |
| `frasi.json` | Menu, piè di pagina, schede dei contratti e le frasi che le pagine di Comuni, gestori, province e regioni compongono secondo i dati |

Ogni file `.md` comincia con il titolo per Google e la descrizione; la riga con un solo `#` è il titolo della pagina.

## Regole

- Le cifre non si scrivono: si mette il nome della cifra tra graffe, per esempio `{contratti}`. I nomi sono in `dati/cifre.json`. Un nome sbagliato ferma la build.
- In `frasi.json` si possono spostare i segnaposto dentro la frase, o toglierne uno. Aggiungerne uno che il codice non conosce ferma la build. I nomi prima dei due punti non si cambiano.
- Le frasi che finiscono in `_uno` valgono quando il contratto è uno solo.
- Le frasi del gruppo `nd` sono quelle che si leggono sotto un «n.d.»: una per voce, perché il dato manca per ragioni diverse. Conviene che restino sotto le 27 lettere.
- Il gruppo `note` riscrive gli appunti che stanno nei CSV: a sinistra il testo da riconoscere (un’espressione regolare), a destra come si legge nella pagina.
- Nella home e in «Pagina non trovata» la barra ` / ` divide il titolo in due righe. Nella home i titoli delle sezioni si possono cambiare, non il loro ordine.
- I collegamenti si scrivono `[testo](/indirizzo)`. Un CIG presente nei totali diventa da solo un collegamento al contratto.
- Una frase dice la cosa che è. Le costruzioni «X, non Y», «non è X», «non vuol dire», «non solo… ma», «non X, ma Y» fermano la build. Ogni altra negazione la ferma finché la frase non è scritta in `negazioni-ammesse.json` con il motivo per cui il lettore ha bisogno di sapere che cosa manca. Si controlla da soli con `npm run testi`.
- Dopo una riscrittura, anche di una didascalia, le frasi nuove vanno fatte leggere a chi non le ha scritte.
- `che-cose.md` è stato chiuso da Livio il 26 dicembre 2026, con tre ritocchi approvati il 1° gennaio 2027: le sue frasi non si toccano senza di lui.
