/* Comune a tutte le pagine: menu, comparse, schede, righe che si aprono, lettura, ricerca, filtri.
   Ogni pagina è già completa nell'HTML; qui c'è soltanto quello che si muove. */
const Sito = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const tocco = matchMedia("(hover:none)").matches;
  const normale = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

  /* Un elemento alla volta, quando entra nello schermo */
  const occhio = new IntersectionObserver(
    (voci) => {
      let k = 0;
      for (const v of voci) {
        if (!v.isIntersecting) continue;
        v.target.style.setProperty("--i", Math.min(k++, 8));
        v.target.classList.add("su");
        occhio.unobserve(v.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  for (const e of $$(".v,.anno,.c,.orlo")) occhio.observe(e);

  const PALLA =
    '<svg viewBox="-22 -22 44 44"><circle r="20.5" fill="#FFD23F" stroke="#121212" stroke-width="2.4"/><path d="M-13-15.8C-5-8-5 8-13 15.8M13-15.8C5-8 5 8 13 15.8" fill="none" stroke="#121212" stroke-width="2"/></svg>';
  const palla = (classe = "") => {
    const e = document.createElement("div");
    e.className = `palla ${classe}`;
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = PALLA;
    return e;
  };

  /* L'indice della ricerca si scarica una volta, quando serve */
  let indice;
  const ricerca = () => (indice ??= fetch("/ricerca.json").then((r) => r.json()));

  return { $, $$, limita, quieto, tocco, normale, palla, ricerca, cane: null, piedi: 0 };
})();

/* Il menu sul telefono scende dalla riga */
(() => {
  const { $ } = Sito;
  const testata = $(".top");
  const bottone = $(".menu");
  const chiuso = bottone.textContent;
  bottone.addEventListener("click", () => {
    const aperto = testata.classList.toggle("giu");
    bottone.setAttribute("aria-expanded", aperto);
    bottone.textContent = aperto ? bottone.dataset.aperto : chiuso;
  });
})();

/* Le schede dei contratti. Un indirizzo che finisce con #c-CIG apre la sua. */
(() => {
  const { $ } = Sito;
  const apri = (riga, aperta) => {
    riga.classList.toggle("aperta", aperta);
    $(".r", riga).setAttribute("aria-expanded", riga.classList.contains("aperta"));
  };
  document.addEventListener("click", (e) => {
    const bottone = e.target.closest?.(".r");
    if (bottone) apri(bottone.parentNode);
  });
  const vai = () => {
    const riga = /^#c-\w{10}$/.test(location.hash) && $(location.hash);
    if (!riga) return;
    riga.classList.add("su");
    riga.closest(".anno").classList.add("su");
    apri(riga, true);
    riga.scrollIntoView({ block: "center" });
  };
  addEventListener("hashchange", vai);
  vai();
})();

/* La riga si apre dal lato da cui arriva la mano, e si chiude dal lato da cui se ne va */
(() => {
  if (Sito.tocco) return;
  for (const tipo of ["pointerover", "pointerout"]) {
    document.addEventListener(tipo, (e) => {
      const a = e.target.closest?.(".rul a,.porte a,.ris li a");
      if (!a || a.contains(e.relatedTarget)) return;
      const r = a.getBoundingClientRect();
      a.classList.add("scatto");
      a.style.setProperty("--oy", e.clientY < r.top + r.height / 2 ? "0%" : "100%");
      a.style.setProperty("--ox", "50%");
      a.style.setProperty("--sx", 1);
      a.style.setProperty("--sy", 0);
      void a.offsetWidth;
      a.classList.remove("scatto");
      a.classList.toggle("dentro", tipo === "pointerover");
    });
  }
})();

/* La lettura: nelle pagine lunghe la pallina sta sulla punta della riga, e l'indice segue */
(() => {
  const { $, $$, limita, quieto, palla } = Sito;
  const letto = $(".letto");
  if (!letto) return;
  const articolo = $(".art");
  const titoli = $$("h2[id]", articolo);
  const voci = new Map($$(".ind a").map((a) => [a.hash.slice(1), a]));
  const pallina = palla();
  letto.innerHTML = "<i></i>";
  letto.append(pallina);
  let v = 0;
  let meta = 0;
  let giro = 0;
  const passo = () => {
    v += (meta - v) * (quieto ? 1 : 0.16);
    if (Math.abs(meta - v) < 0.0002) v = meta;
    const x = 12 + v * (innerWidth - 24);
    letto.style.setProperty("--p", x / innerWidth);
    pallina.style.transform = `translateX(${x}px) rotate(${x / 10}rad)`;
    giro = v === meta ? 0 : requestAnimationFrame(passo);
  };
  const scorri = () => {
    const r = articolo.getBoundingClientRect();
    const su = r.top + scrollY;
    const fine = Math.min(su + r.height, document.documentElement.scrollHeight) - innerHeight;
    meta = limita((scrollY - su * 0.2) / (fine - su * 0.2));
    giro ||= requestAnimationFrame(passo);
    const qui = titoli.findLast((h) => h.getBoundingClientRect().top < innerHeight * 0.3);
    voci.forEach((a, id) => (id === qui?.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", scorri, { passive: true });
  addEventListener("resize", scorri);
  scorri();
})();

/* La ricerca di un Comune, un gestore o una provincia */
(() => {
  const { $, normale, ricerca } = Sito;
  const campo = $("#q");
  if (!campo) return;
  const uscita = $(".ris");
  const [COMUNE, ENTE, GESTORE, PROVINCIA] = uscita.dataset.tipi.split("|");
  const conto = (n) => (n === 1 ? "1 contratto" : `${String(n).replace(/\B(?=(\d{3})+$)/g, ".")} contratti`);
  let voci;
  const carica = async () => {
    if (voci) return voci;
    const { enti, gestori, province } = await ricerca();
    voci = [
      ...enti.map(([nome, provincia, n, url]) => ({
        nome: nome.replace(/^Comune di /, ""),
        tipo: url.startsWith("/comuni/") ? COMUNE : ENTE,
        provincia,
        n,
        url,
      })),
      ...gestori.map(([nome, n, url]) => ({ nome, tipo: GESTORE, provincia: "", n, url })),
      ...province.map(([nome, n, url]) => ({ nome, tipo: PROVINCIA, provincia: "", n, url })),
    ];
    for (const v of voci) v.chiave = normale(v.nome);
    return voci;
  };
  const peso = (chiave, q) =>
    chiave === q ? 0 : chiave.startsWith(q) ? 1 : ` ${chiave}`.includes(` ${q}`) ? 2 : chiave.includes(q) ? 3 : 9;
  const span = (classe, testo) => Object.assign(document.createElement("span"), { className: classe, textContent: testo });
  const mostra = async () => {
    await carica();
    const testo = campo.value.trim();
    const q = normale(testo).replace(/^comune (di )?(?=.)/, "");
    const trovate = !q
      ? []
      : voci
          .map((v) => [peso(v.chiave, q), v])
          .filter(([p]) => p < 9)
          .sort(([p, a], [r, b]) => p - r || a.chiave.length - b.chiave.length || a.chiave.localeCompare(b.chiave))
          .slice(0, 6);
    const righe = trovate.map(([, v], i) => {
      const li = document.createElement("li");
      const a = Object.assign(document.createElement("a"), { href: v.url });
      li.style.setProperty("--i", i);
      const luogo = v.provincia && v.provincia !== v.nome ? `, ${v.provincia}` : "";
      a.append(span("a", v.nome), span("b", `${v.tipo}${luogo} · ${conto(v.n)}`));
      li.append(a);
      return li;
    });
    if (!righe.length && testo) {
      const niente = uscita.dataset.niente.replace("{testo}", () => testo);
      righe.push(Object.assign(document.createElement("li"), { className: "vuoto", textContent: niente }));
    }
    uscita.replaceChildren(...righe);
    campo.dispatchEvent(new Event("risultati"));
  };
  let attesa;
  campo.addEventListener("focus", carica, { once: true });
  campo.addEventListener("input", () => {
    clearTimeout(attesa);
    attesa = setTimeout(mostra, 90);
  });
  // chi preme Invio subito dopo l'ultima lettera aspetta i risultati di quello che ha scritto
  campo.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearTimeout(attesa);
    await mostra();
    $("a", uscita)?.click();
  });
})();

/* Il filtro degli elenchi: le righe sono già nella pagina, si nascondono quelle che non c'entrano */
(() => {
  const { $, $$, normale } = Sito;
  const elenco = $("[data-elenco]");
  if (!elenco) return;
  const campo = $("#f");
  const conto = $(".quanti");
  const gruppi = $$(".anno", elenco);
  const righe = $$(".c,.esc li", elenco).map((li) => {
    const scheda = $(".scheda .ogg", li);
    const chiave = scheda ? `${$(".chi .a", li).textContent} ${li.id.slice(2)} ${scheda.textContent}` : li.textContent;
    return { li, chiave: normale(chiave) };
  });
  const filtra = () => {
    const q = normale(campo.value);
    let n = 0;
    for (const r of righe) {
      r.li.hidden = !r.chiave.includes(q);
      if (!r.li.hidden) n++;
    }
    for (const g of gruppi) g.hidden = !$(".c:not([hidden])", g);
    $(".niente").hidden = n > 0;
    conto.textContent = q ? conto.dataset.modello.replace("{n}", n).replace("{tutti}", righe.length) : righe.length;
  };
  let attesa;
  campo.addEventListener("input", () => {
    clearTimeout(attesa);
    attesa = setTimeout(filtra, 120);
  });
  campo.form.addEventListener("submit", (e) => e.preventDefault());
  if (campo.value) filtra();
})();
