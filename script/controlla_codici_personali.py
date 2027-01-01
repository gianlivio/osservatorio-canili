#!/usr/bin/env python3
"""Cerca i codici fiscali di persona (16 caratteri) in ogni colonna dei CSV dei canili.

Uso:
  python3 controlla_codici_personali.py FILE.csv ...               controlla; esce con 1 se ne trova
  python3 controlla_codici_personali.py --ometti CARTELLA FILE...   scrive in CARTELLA le copie con
                                                                    «[codice fiscale omesso]»

Va lanciato dopo ogni rigenerazione dei file e prima di pubblicarli. Non stampa mai il codice:
indica file, riga, CIG e colonna. Riconosce minuscole, spazi tra i gruppi e codici con le lettere
al posto delle cifre (omocodia). Un codice attaccato ad altre lettere o cifre conta se il
carattere di controllo è giusto. Non trova i codici trascritti con errori di lunghezza.
"""
import csv
import io
import os
import re
import sys

OMESSO = "[codice fiscale omesso]"
C = "[0-9LMNPQRSTUV]"
CODICE = re.compile(rf"(?=([A-Z]{{3}}\s?[A-Z]{{3}}\s?{C}{{2}}\s?[ABCDEHLMPRST]\s?{C}{{2}}\s?[A-Z]{C}{{3}}\s?[A-Z]))", re.I)
DISPARI = dict(zip("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                   [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 1, 0, 5, 7, 9, 13, 15, 17, 19, 21,
                    2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23]))


def controllo_giusto(codice):
    c = re.sub(r"\s", "", codice).upper()
    pari = lambda x: int(x) if x.isdigit() else ord(x) - 65
    somma = sum(DISPARI[x] if i % 2 == 0 else pari(x) for i, x in enumerate(c[:15]))
    return chr(65 + somma % 26) == c[15]


def trova(testo):
    """Posizioni (inizio, fine) dei codici di persona nel testo."""
    posizioni, fine = [], 0
    for m in CODICE.finditer(testo):
        a, b = m.span(1)
        if a < fine:
            continue
        isolato = not (a and testo[a - 1].isalnum()) and not (b < len(testo) and testo[b].isalnum())
        compatto = not re.search(r"\s", m.group(1)) and sum(x.isdigit() for x in m.group(1)) >= 5
        if controllo_giusto(m.group(1)) or (isolato and compatto):
            posizioni.append((a, b))
            fine = b
    return posizioni


def ometti(testo):
    for a, b in reversed(trova(testo)):
        testo = testo[:a] + OMESSO + testo[b:]
    return testo


def main(argomenti):
    cartella = None
    if argomenti[:1] == ["--ometti"]:
        cartella, argomenti = argomenti[1], argomenti[2:]
    if not argomenti:
        sys.exit(__doc__)
    trovati = 0
    for percorso in argomenti:
        with open(percorso, encoding="utf-8-sig", newline="") as f:
            testo = f.read()
        separatore = ";" if ";" in testo.split("\n", 1)[0] else ","
        righe = 0
        for n, riga in enumerate(csv.DictReader(io.StringIO(testo), delimiter=separatore), 2):
            righe += 1
            for colonna, valore in riga.items():
                for _ in trova(valore if isinstance(valore, str) else " ".join(valore or [])):
                    trovati += 1
                    print(f"{os.path.basename(percorso)}, riga {n}, CIG {riga.get('cig')}, colonna {colonna}")
        print(f"{os.path.basename(percorso)}: {righe} righe lette")
        if cartella:
            with open(os.path.join(cartella, os.path.basename(percorso)), "w", encoding="utf-8-sig", newline="") as f:
                f.write(ometti(testo))
    print(f"Codici fiscali di persona trovati: {trovati}")
    return 1 if trovati and not cartella else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
