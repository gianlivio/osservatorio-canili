#!/usr/bin/env python3
"""Prepara i dati del sito a partire dai CSV di `dati/`.

Uso, dalla radice del repository:  python3 -I script/prepara_dati.py

Legge i CSV e scrive:
  sito/dati/*.json              i dati da cui Next genera le pagine
  sito/public/ricerca.json      l'indice della ricerca
  sito/public/contratti.json    un contratto per ogni punto del cane della home
  sito/public/dati/*.csv        i file da scaricare, copiati byte per byte

Si ferma, senza lasciare file a metà, se un conteggio non torna con `dati/cifre.json`
o se trova un codice fiscale di persona.
"""
import csv
import importlib.util
import json
import re
import shutil
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
DATI = RADICE / "dati"
SITO = RADICE / "sito"
DA_SCARICARE = [
    "canili-perimetro.csv", "canili-aggiudicatari.csv", "durata-contratti.csv",
    "canili-senza-aggiudicazione.csv", "canili-oggetto-generico.csv", "canili-sola-cattura.csv",
    "canili-esclusi.csv", "canili-riammessi.csv", "gestori-uniti.csv", "possibili-refusi.csv",
]

spec = importlib.util.spec_from_file_location("codici", Path(__file__).with_name("controlla_codici_personali.py"))
codici = importlib.util.module_from_spec(spec)
spec.loader.exec_module(codici)


def leggi(nome, separatore=";"):
    with open(DATI / nome, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f, delimiter=separatore))


def slug(testo):
    semplice = unicodedata.normalize("NFD", testo.replace("’", " ")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", semplice).strip("-")


def numero(testo):
    try:
        return float(testo)
    except ValueError:
        return None


def pieno(valore):
    """Il valore, oppure una stringa vuota se nella fonte manca."""
    return valore if valore and valore != "n.d." else ""


GRAFIE = {
    "Forli'-Cesena": "Forlì-Cesena", "Massa Carrara": "Massa-Carrara", "Reggio di Calabria": "Reggio Calabria",
    "Reggio nell'Emilia": "Reggio Emilia", "L'Aquila": "L’Aquila", "Valle d'Aosta": "Valle d’Aosta",
}


def luogo(valore):
    """Regione o provincia con la grafia del sito; vuota se nella fonte manca."""
    return GRAFIE.get(valore, pieno(valore))


def indirizzo(valore):
    return valore if re.match(r"https?://", valore or "") else ""


def maiuscola(testo):
    testo = testo.strip()
    return testo[:1].upper() + testo[1:]


def togli_vuoti(d):
    return {k: v for k, v in d.items() if not (v is None or v is False or v == "" or v == [])}


PROCEDURE = ["diretto", "negoziata", "aperta", "altra"]


def gruppo_procedura(dicitura):
    """Le 29 diciture di ANAC in quattro gruppi: la regola è nella Metodologia."""
    if dicitura.startswith("AFFIDAMENTO DIRETTO"):
        return "diretto"
    if dicitura.startswith("PROCEDURA NEGOZIATA"):
        return "negoziata"
    return "aperta" if dicitura == "PROCEDURA APERTA" else "altra"


RISCONTRI = [
    ("nomina i cani o il canile", "oggetto"), ("oggetto e CPV", "cpv"), ("ricovero di animali", "animali"),
    ("atto: CIG riscontrato", "atto_cig"), ("atto dello stesso servizio", "atto_servizio"),
    ("solo oggetto dell'atto", "atto_oggetto"),
]
STRUTTURE = {"canile rifugio": "rifugio", "sanitario e rifugio": "entrambi", "canile sanitario": "sanitario"}

perimetro = leggi("canili-perimetro.csv")
aggiudicatari = leggi("canili-aggiudicatari.csv")
durate = {r["cig"]: r for r in leggi("durata-contratti.csv")}
refusi = {r["cig"]: r for r in leggi("possibili-refusi.csv")}
uniti = {r["codice_gestore"]: r for r in leggi("gestori-uniti.csv")}
nomi_enti = {r["codice_amministrazione"]: r["nome_da_mostrare"] for r in leggi("nomi-enti.csv")}
nomi_gestori = {r["codice_fiscale"]: r for r in leggi("nomi-gestori.csv")}
cifre = json.loads((DATI / "cifre.json").read_text(encoding="utf-8"))

# Un codice che sembra un refuso porta alla pagina del codice giusto.
codice_giusto = {
    c: r["codice_fiscale"]
    for r in nomi_gestori.values()
    for c in re.split(r"[,; ]+", r["secondo_codice_possibile_refuso"]) if c
}

# --- gestori: una pagina per codice; gli altri restano un nome, o una dicitura se il nome è omesso ---
gestori, posto_gestore = [], {}
soggetti = defaultdict(list)  # cig -> [(chiave per contare i soggetti distinti, soggetto)]
for r in aggiudicatari:
    codice = r["codice_gestore"] or r["codice_fiscale"]
    codice = codice_giusto.get(codice, codice)
    ruolo = pieno(r["ruolo"])
    if r["nome_omesso"] == "sì":
        # «omesso» vale «ditta» quando la natura è accertata, «persona» quando non lo è (B5C7AFFB32)
        natura = "persona" if "nome della persona" in r["aggiudicatario"] else "ditta"
        soggetto = {"nome": r["aggiudicatario"], "omesso": natura, "insegna": r["insegna"], "ruolo": ruolo}
        chiave = "omesso " + (codice or r["insegna"] or r["cig"])
    elif codice in nomi_gestori:
        if codice not in posto_gestore:
            posto_gestore[codice] = len(gestori)
            nome = re.sub(r" \(codice \d+\)$", "", nomi_gestori[codice]["nome_da_mostrare"])
            gestori.append({"nome": nome, "codice": codice})
        soggetto = {"g": posto_gestore[codice], "ruolo": ruolo}
        chiave = f"gestore {codice}"
    else:
        soggetto = {"nome": pieno(r["aggiudicatario"]), "ruolo": ruolo}
        chiave = "senza pagina " + r["aggiudicatario"]
    soggetti[r["cig"]].append((chiave, togli_vuoti(soggetto)))

omonimi = Counter(g["nome"].lower() for g in gestori)
for g in gestori:
    riga = nomi_gestori[g["codice"]]
    # il codice accompagna il nome quando un altro soggetto ha lo stesso, con o senza una pagina
    g["omonimo"] = omonimi[g["nome"].lower()] > 1
    con_codice = g["omonimo"] or "(codice" in riga["nome_da_mostrare"]
    g["etichetta"] = g["nome"] + (f" (codice {g['codice']})" if con_codice else "")
    g["slug"] = slug(g["nome"] + (" " + g["codice"] if con_codice else ""))
    if riga["secondo_codice_possibile_refuso"]:
        g["refuso"] = riga["secondo_codice_possibile_refuso"]
    if riga["altro_codice_unito"]:
        prova = uniti[g["codice"]]
        g["unito"] = {"codice": riga["altro_codice_unito"], "documento": prova["tipo_di_documento"], "fonte": indirizzo(prova["fonte"])}

# --- contratti e amministrazioni ---
enti, posto_ente, contratti = [], {}, []
nell_ente = defaultdict(list)
contratti_gestore, enti_gestore = defaultdict(list), defaultdict(set)
for r in perimetro:
    codice = r["codice_amministrazione"]
    if codice not in posto_ente:
        posto_ente[codice] = len(enti)
        nome = nomi_enti.get(codice, r["nome_amministrazione"])
        enti.append({
            "nome": nome, "slug": slug(re.sub(r"^Comune di ", "", nome)),
            "tipo": "comuni" if r["comune_istat"] else "enti",
            "regione": luogo(r["regione"]), "provincia": luogo(r["provincia"]), "contratti": 0,
        })
    e = posto_ente[codice]
    enti[e]["contratti"] += 1
    gara, lotto = codici.ometti(r["oggetto_gara"]).strip(), codici.ometti(r["oggetto_lotto"]).strip()
    durata, importo = durate[r["cig"]], numero(r["importo_lotto"])
    aggiudicato = r["esito_anac"] == "AGGIUDICATA" or pieno(r["esito_archivio_aggiudicazioni"])
    visti = {k: s for k, s in soggetti[r["cig"]] if s.get("ruolo") != "ausiliaria"}
    for chiave, s in visti.items():
        nell_ente[e].append((chiave, s))
        if "g" in s:
            contratti_gestore[s["g"]].append(int(r["anno"]))
            enti_gestore[s["g"]].add(e)
    contratto = {
        "cig": r["cig"], "anno": int(r["anno"]), "mese": int(r["mese"]), "ente": e,
        "oggetto": lotto, "gara": gara if gara != lotto else "",
        "importo": importo, "notaImporto": r["nota_importo"],
        "tariffa": r["indizio_tariffa"].split(":")[0], "doppione": r["nota_doppione"],
        "procedura": gruppo_procedura(r["procedura"]), "dicitura": r["procedura"],
        "esito": "aggiudicato" if aggiudicato else "proposta" if r["esito_anac"] else "",
        "soggetti": [s for _, s in soggetti[r["cig"]]],
        "durata": pieno(durata["durata"]),
        "passo": durata["passo_oggetto"] if pieno(durata["durata"]) else "",
        "periodo": "" if pieno(durata["durata"]) else pieno(durata["periodo_indicato"]),
        "durataAnac": None if pieno(durata["durata"]) or not pieno(durata["durata_prevista_anac_giorni"])
        else int(float(durata["durata_prevista_anac_giorni"])),
        "opzione": pieno(durata["opzione_nell_oggetto"]),
        "refuso": [refusi[r["cig"]]["valore"], refusi[r["cig"]]["motivo"]] if r["cig"] in refusi else [],
        "struttura": STRUTTURE.get(r["struttura_indicata"], ""), "cattura": r["parola_cattura"] if r["cattura_nell_oggetto"] == "sì" else "",
        "riscontro": next(v for testo, v in RISCONTRI if testo in r["riscontro"]),
        "documento": r["documento"], "fonte": indirizzo(r["fonte"]),
        # il luogo si scrive sul contratto soltanto quando non è quello della sua amministrazione
        "regione": "" if luogo(r["regione"]) == enti[e]["regione"] else luogo(r["regione"]) or "n.d.",
        "provincia": "" if luogo(r["provincia"]) == enti[e]["provincia"] else luogo(r["provincia"]) or "n.d.",
    }
    contratti.append(togli_vuoti(contratto))

for i, g in enumerate(gestori):
    anni = contratti_gestore[i]
    g.update(contratti=len(anni), enti=len(enti_gestore[i]), da=min(anni), a=max(anni))
for i, e in enumerate(enti):
    conti, ultimo = Counter(k for k, _ in nell_ente[i]), dict(nell_ente[i])
    e["soggetti"] = [{k: v for k, v in ultimo[c].items() if k != "ruolo"} | {"contratti": n} for c, n in conti.most_common()]

generici = leggi("canili-oggetto-generico.csv")
regioni = {}
for c, r in zip(contratti, perimetro):
    if not luogo(r["regione"]):
        continue
    q = regioni.setdefault(luogo(r["regione"]), {"contratti": 0, "da40": 0, "senzaEsito": 0, "enti": set()})
    q["contratti"] += 1
    q["da40"] += (c.get("importo") or 0) >= 40000
    q["senzaEsito"] += "esito" not in c
    q["enti"].add(c["ente"])
generici_per_regione = Counter(luogo(r["regione"]) for r in generici)
regioni = [{"nome": k, "slug": slug(k), **v, "enti": len(v["enti"]), "generici": generici_per_regione[k]} for k, v in sorted(regioni.items())]
province = [{"nome": p, "slug": slug(p)} for p in sorted({luogo(r["provincia"]) for r in perimetro} - {""})]


# --- elenchi fuori dai totali ---
def esito_senza(r):
    e = r["esito_anac"] or pieno(r["esito_archivio_aggiudicazioni"])
    if e in ("AGGIUDICATA", ""):
        return "atto"
    if e == "DESERTA":
        return "deserta"
    if e.startswith("ANNULLATA"):
        return "annullata"
    if e.startswith("SENZA ESITO"):
        return "irregolare"
    return "senza_vincitore" if e.startswith("NON È") else "non_aggiudicata"


def voce(r, senza=False):
    codice = r["codice_amministrazione"]
    gara, lotto = codici.ometti(r["oggetto_gara"]).strip(), codici.ometti(r["oggetto_lotto"]).strip()
    return togli_vuoti({
        "cig": r["cig"], "anno": int(r["anno"]), "mese": int(r["mese"]),
        "nome": nomi_enti.get(codice, r["nome_amministrazione"]), "ente": posto_ente.get(codice),
        "importo": numero(r["importo_lotto"]), "oggetto": lotto, "gara": gara if gara != lotto else "",
        "stato": esito_senza(r) if senza else gruppo_procedura(r["procedura"]), "dicitura": r["procedura"],
        "notaImporto": r.get("nota_importo"), "esitoAnac": r["esito_anac"], "notaEsito": r.get("nota_esito"),
        "ricerca": r.get("ricerca_atto"), "documento": r.get("documento"), "fonte": indirizzo(r.get("fonte")),
    })


def motivo(testo):
    return maiuscola(re.sub(r"^(era incluso|incerto escluso|era in sola cattura|non è cattura né ricovero): ", "", testo))


nei_totali = {c["cig"] for c in contratti}
recenti = lambda righe: sorted(righe, key=lambda v: (-v["anno"], -v["mese"]))
elenchi = {
    "senza-aggiudicazione": recenti(voce(r, True) for r in leggi("canili-senza-aggiudicazione.csv")),
    "oggetto-generico": recenti(voce(r) for r in generici),
    "sola-cattura": recenti(voce(r) for r in leggi("canili-sola-cattura.csv")),
    "esclusi": [
        togli_vuoti({
            "cig": r["cig"], "motivo": motivo(r["motivo"]), "fonte": indirizzo(r["fonte"]),
            "resta": r["cig_che_resta"] if r["cig_che_resta"] in nei_totali else "",
        }) for r in leggi("canili-esclusi.csv", ",")
    ],
}

# --- file letti dal browser ---
per_provincia = Counter(luogo(r["provincia"]) for r in perimetro)
contratti_provincia = [per_provincia[p["nome"]] for p in province]
ricerca = {
    "enti": [[e["nome"], e["provincia"], e["contratti"], f"/{e['tipo']}/{e['slug']}"] for e in enti],
    "gestori": [[g["etichetta"], g["contratti"], f"/gestori/{g['slug']}"] for g in gestori],
    "province": [[p["nome"], n, f"/province/{p['slug']}"] for p, n in zip(province, contratti_provincia)],
}
per_data = sorted(contratti, key=lambda c: (c["anno"], c["mese"]))
punti = {
    "cig": "".join(c["cig"] for c in per_data),
    "ente": [c["ente"] for c in per_data],
    "data": [(c["anno"] - 2000) * 12 + c["mese"] - 1 for c in per_data],
    # 0 con aggiudicatario, 1 con aggiudicatario e nome omesso (ditte e professionisti), 2 non riportato da ANAC
    "stato": "".join("2" if not c.get("soggetti") else "1" if any(s.get("omesso") == "ditta" for s in c["soggetti"]) else "0" for c in per_data),
}

# --- controlli: i conteggi rifatti qui contro quelli scritti nei testi ---
quanti = lambda condizione: sum(1 for c in contratti if condizione(c))
conteggi = {
    "contratti": len(contratti), "amministrazioni": len(enti), "comuni": sum(e["tipo"] == "comuni" for e in enti),
    "contratti_40": quanti(lambda c: (c.get("importo") or 0) >= 40000),
    "dir": quanti(lambda c: c["procedura"] == "diretto"), "neg": quanti(lambda c: c["procedura"] == "negoziata"),
    "ape": quanti(lambda c: c["procedura"] == "aperta"), "alt": quanti(lambda c: c["procedura"] == "altra"),
    "senza_esito": quanti(lambda c: "esito" not in c), "senza_aggiudicatario": quanti(lambda c: "soggetti" not in c),
    "senza_entrambi": quanti(lambda c: "esito" not in c and "soggetti" not in c),
    "importi_nd": quanti(lambda c: "importo" not in c), "indizi": quanti(lambda c: "tariffa" in c),
    "con_cattura": quanti(lambda c: "cattura" in c), "st_nd": quanti(lambda c: "struttura" not in c),
    "cattura_altra_parola": quanti(lambda c: c.get("cattura", "cattura") not in ("cattura", "accalappiamento")),
    "st_rif": quanti(lambda c: c.get("struttura") == "rifugio"), "st_ent": quanti(lambda c: c.get("struttura") == "entrambi"),
    "st_san": quanti(lambda c: c.get("struttura") == "sanitario"), "sotto_2024": quanti(lambda c: c["anno"] == 2024 and "importo" in c and c["importo"] < 40000),
    "senza_agg_ante2024": quanti(lambda c: c["anno"] < 2024 and "soggetti" not in c),
    "nota_dop": quanti(lambda c: "doppione" in c), "con_durata": quanti(lambda c: "durata" in c),
    "periodo_nd": quanti(lambda c: "periodo" in c), "proc_anac": len({c["dicitura"] for c in contratti}),
    "omessi": quanti(lambda c: any(s.get("omesso") == "ditta" for s in c.get("soggetti", []))),
    "con_insegna": quanti(lambda c: any(s.get("omesso") == "ditta" and "insegna" in s for s in c.get("soggetti", []))),
    "pag_gestori": len(gestori), "righe_agg": len(aggiudicatari), "province": len(province),
    "senza_agg": len(elenchi["senza-aggiudicazione"]), "generici": len(generici),
    "cattura": len(elenchi["sola-cattura"]), "esclusi": len(elenchi["esclusi"]), "refusi": len(refusi),
    "cig_elenchi": len(nei_totali | {v["cig"] for l in elenchi.values() for v in l}),
    "gest_uniti": sum("unito" in g for g in gestori), "uniti": sum("refuso" in g for g in gestori),
    "riammessi_file": len(leggi("canili-riammessi.csv")), "gest_uniti_file": len(uniti),
    **{f"ris{i}": quanti(lambda c, v=v: c["riscontro"] == v) for i, (_, v) in enumerate(RISCONTRI, 1)},
}
stati = Counter(v["stato"] for v in elenchi["senza-aggiudicazione"])
for chiave, stato in {"sa_des": "deserta", "sa_ann": "annullata", "sa_irr": "irregolare", "sa_nov": "senza_vincitore", "sa_non": "non_aggiudicata", "sa_atto": "atto"}.items():
    conteggi[chiave] = stati[stato]
errori = [f"{k}: contati {v}, nei testi {cifre[k]}" for k, v in conteggi.items() if str(v) != cifre[k].replace(".", "")]
errori += [f"{g['nome']}: contati {g['contratti']}, in nomi-gestori.csv {nomi_gestori[g['codice']]['contratti']}"
           for g in gestori if g["contratti"] != int(nomi_gestori[g["codice"]]["contratti"])]
if set(durate) != nei_totali:
    errori.append("durata-contratti.csv non ha gli stessi CIG del perimetro")
for nome, righe in {"enti": [f"{e['tipo']}/{e['slug']}" for e in enti], "gestori": [g["slug"] for g in gestori]}.items():
    errori += [f"{nome}: due pagine con lo stesso indirizzo, {s}" for s, n in Counter(righe).items() if n > 1]
disegno = json.loads((SITO / "public/punti.json").read_text())
if len(disegno["p"]) != 2 * len(contratti):
    errori.append(f"il cane ha {len(disegno['p']) // 2} punti e i contratti sono {len(contratti)}: rilanciare script/punti.py")

da_scrivere = {
    "dati/contratti.json": contratti, "dati/enti.json": enti, "dati/gestori.json": gestori,
    "dati/regioni.json": regioni, "dati/province.json": province,
    **{f"dati/elenco-{k}.json": v for k, v in elenchi.items()},
    "dati/cifre.json": {"struttura": str(quanti(lambda c: "struttura" in c))} | {k: re.sub(r"\[([^\]]*)\]", r"\1", str(v)) for k, v in cifre.items()},
    "public/ricerca.json": ricerca, "public/contratti.json": punti,
}
testi = {}
for nome, oggetto in da_scrivere.items():
    if isinstance(oggetto, list):
        testi[nome] = "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in oggetto) + "\n]\n"
    else:
        testi[nome] = json.dumps(oggetto, ensure_ascii=False, separators=(",", ":")) + "\n"
for nome, testo in list(testi.items()) + [(n, (DATI / n).read_text(encoding="utf-8-sig")) for n in DA_SCARICARE]:
    if codici.trova(testo):
        errori.append(f"{nome}: {len(codici.trova(testo))} codici fiscali di persona")
if errori:
    sys.exit("Dati non scritti:\n  " + "\n  ".join(errori))

for nome, testo in testi.items():
    (SITO / nome).write_text(testo, encoding="utf-8")
for nome in DA_SCARICARE:
    shutil.copyfile(DATI / nome, SITO / "public/dati" / nome)
print(f"{len(contratti)} contratti, {len(enti)} amministrazioni, {len(gestori)} gestori, {len(province)} province, {len(regioni)} regioni")
print(f"{len(conteggi)} conteggi rifatti dai CSV e uguali a quelli dei testi; nessun codice fiscale di persona")
