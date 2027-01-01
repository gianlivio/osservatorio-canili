# Osservatorio Canili

Progetto di Livio. Rispondere in italiano. Le decisioni sono sue, una alla volta.

## Prima di tutto
- `git push`, pubblicazioni, dominio: soltanto con il suo sì esplicito. Prima del push dirgli quanti file produce l'esportazione.
- Hosting: Cloudflare Pages gratuito. Mai Vercel. Le build sono 500 al mese: pubblicare poche volte.
- Il layout è stato approvato da Livio il 1° gennaio 2027. Non si cambia senza proporlo a lui.

## Dati
- Le cifre vengono da `dati/` e non si scrivono mai a mano. I CSV sono chiusi: si segnalano gli errori veri, non si correggono qui.
- Dove un dato manca si scrive «n.d.», mai 0.
- Nomi e codici fiscali di persone e ditte individuali sono omessi. Non si reintroducono.
- Niente totale speso, niente quota di affidamenti diretti in percentuale, nessun giudizio su Comuni e gestori.
- Dopo ogni cambio dei CSV: `python3 script/prepara_dati.py`, poi la build.

## Testi
- Stanno in `testi/`, mai nel codice. `che-cose.md` è chiuso.

## Codice
- Le pagine sono HTML statico scritto da funzioni TypeScript (`sito/lib/`). Niente `"use client"`: la pulizia toglie React dalle pagine e la build si ferma se lo trova. Il JavaScript sta in `sito/public/js/`.
- I giochi: `termo.js` (il muso della home arriva in termografia e diventa fotografia), `cane.js` (il cane che si affaccia sulla ricerca), `cani.js` (i cani che si incontrano scorrendo, ognuno con la sua entrata), `medaglie.js` (il titolo dei gestori, in medagliette), `giochi.js` (pallina, punti, righe, n.d.), `sito.js` (ricerca, filtri, schede). Il movimento non dipende mai dal valore di un dato. Con «riduci movimento» e senza JavaScript tutto resta leggibile.
- Dati in commit separati dal codice.
