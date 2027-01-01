# Osservatorio Canili

I contratti pubblici per la gestione dei canili e il ricovero dei cani randagi, dal 2015 al 2025, Comune per Comune e gestore per gestore. La fonte è ANAC.

## Cartelle

| Cartella | Che cosa contiene |
| --- | --- |
| `dati/` | I CSV da cui vengono tutte le cifre, e `cifre.json` |
| `testi/` | Le parole del sito, separate dal codice. Le regole per cambiarle sono in `testi/LEGGIMI.md` |
| `script/` | `vetrina.mjs` prepara una copia del sito in una cinquantina di file, da guardare prima di pubblicare; `prepara_dati.py` legge `dati/` e scrive i JSON del sito; `controlla_codici_personali.py` cerca i codici fiscali di persona; `punti.py` dispone i punti sulla foto del cane; `prepara_cani.py` porta in bianco e nero le foto scontornate, che non stanno nel repository |
| `fonti/` | La foto da cui vengono i punti |
| `sito/` | Il sito, in Next.js, esportato in file statici |

## Costruire il sito

```
python3 script/prepara_dati.py
cd sito
npm ci
npm run build
npm run vedi
```

Il primo comando serve solo quando cambiano i CSV: i JSON sono già nel repository. L'ultimo apre il sito su http://localhost:8080 come farebbe Cloudflare Pages.

`npm run build` fa tre cose. Next genera le pagine. `pulisci-export.mjs` toglie i file che servono solo alla navigazione di Next, perché Cloudflare Pages ne accetta 20.000. `controlla-export.mjs` rilegge le pagine finite e ferma la build se i file superano 18.000, se una data, un importo o una procedura non corrisponde ai CSV, se un collegamento interno non porta a nulla o se compare il codice fiscale di una persona.

## Cloudflare Pages

Cartella del progetto `sito`, comando `npm run build`, cartella da pubblicare `out`. Il dominio è osservatoriocanili.org e sta in `sito/lib/sito.ts`. Il recapito per le rettifiche è rettifiche@osservatoriocanili.org e sta in `testi/frasi.json`.

## Licenze

Codice: MIT. Dati derivati: CC BY-SA 4.0, come la fonte ANAC. Caratteri Anton, Archivo, IBM Plex Mono e Newsreader: SIL Open Font License. Le foto dei cani (`sito/public/immagini/`) sono dell'autore e non rientrano in queste licenze; il cane di punti ha la licenza indicata nel piè di pagina del sito.
