// Dopo `next build` toglie dall'esportazione (out/) quello che a questo sito non serve.
//
// Le pagine sono già complete nell'HTML e nessun componente gira nel browser: il poco che si
// muove sta in public/js. Next aggiunge comunque a ogni pagina React, il suo codice e una
// seconda copia del contenuto, e accanto a ogni pagina i file .txt per la navigazione interna.
// Qui si tolgono: le pagine pesano meno della metà e i file scendono da sei per pagina a uno.
//
// Se un giorno servirà un componente che gira nel browser ("use client"), questo passaggio va
// tolto: il controllo qui sotto ferma la build e lo ricorda.
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function file(cartella) {
  return readdirSync(cartella, { recursive: true })
    .map((nome) => join(cartella, nome))
    .filter((percorso) => statSync(percorso).isFile());
}

const interattivi = ["app", "componenti", "lib"].flatMap(file).filter((p) => /^\s*["']use client["']/m.test(readFileSync(p, "utf8")));
if (interattivi.length) {
  console.error(`"use client" in ${interattivi.join(", ")}: con pulisci-export.mjs non funzionerebbe.`);
  process.exit(1);
}

const prima = file("out");
let tolti = 0;
let peso = 0;
let pesoPrima = 0;
for (const percorso of prima) {
  const diNext = percorso.startsWith(join("out", "_next")) && !/\.(css|woff2|svg|webp)$/.test(percorso);
  // Next scrive «Pagina non trovata» due volte: Cloudflare usa 404.html
  const doppia = percorso === join("out", "_not-found.html");
  if (diNext || doppia || (percorso.endsWith(".txt") && percorso !== join("out", "robots.txt"))) {
    rmSync(percorso);
    tolti++;
  } else if (percorso.endsWith(".html")) {
    const pagina = readFileSync(percorso, "utf8");
    const pulita = pagina
      .replace(/<script\b(?![^>]*(?:\bsrc="\/js\/|\btype="application\/ld\+json"))[^>]*>[\s\S]*?<\/script>/g, "")
      .replace(/<link\b[^>]*\bas="script"[^>]*>/g, "");
    writeFileSync(percorso, pulita);
    pesoPrima += pagina.length;
    peso += pulita.length;
  }
}
for (const cartella of readdirSync("out", { recursive: true }).map((n) => join("out", n)).sort((a, b) => b.length - a.length)) {
  if (statSync(cartella).isDirectory() && !readdirSync(cartella).length) rmSync(cartella, { recursive: true });
}
console.log(`Pulizia: tolti ${tolti} file su ${prima.length}; HTML da ${(pesoPrima / 1e6).toFixed(1)} a ${(peso / 1e6).toFixed(1)} MB.`);
