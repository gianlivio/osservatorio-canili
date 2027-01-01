/* Il cane dietro la riga della ricerca: una molla, che si ferma quando arriva.
   Segue la mano, si scalda dove lo si sfiora, si abbassa se lo si tocca, si alza quando si scrive. */
(() => {
  const { $, limita, quieto, tocco } = Sito;
  const scena = $(".sopra");
  const cane = $(".cane");
  const titolo = $("h1", scena);
  const campo = $("#q");
  const RIPOSO = 0.6;
  // quanta parte della foto può uscire: il muso è tagliato al mento, il bianco ha anche il corpo
  const SCALA = Number(cane.dataset.scala);
  const ATTESA = Number(cane.dataset.attesa);
  const calore = Sito.termo($(".termo", cane));
  let alto = 0;
  let spinta = 0;
  let meta = 0;
  let angolo = 0;
  let angoloMeta = 0;
  let inMoto = false;
  let attento = false;
  let arrivato = quieto;

  const posa = () => {
    // inclinandosi non deve scoprire il taglio della foto
    const sotto = Math.max(0, (1 - alto) * cane.offsetHeight);
    const gradi = (Math.asin(Math.min(1, sotto / (cane.offsetWidth / 2))) * 180) / Math.PI;
    cane.style.transform = `translateY(${Math.max(0, 1 - alto) * 100}%) rotate(${limita(angolo, -gradi, gradi)}deg)`;
  };
  const passo = () => {
    spinta = (spinta + (meta - alto) * 0.03) * 0.83;
    alto += spinta;
    angolo += (angoloMeta - angolo) * 0.07;
    posa();
    inMoto = Math.abs(spinta) > 0.0004 || Math.abs(meta - alto) > 0.002 || Math.abs(angoloMeta - angolo) > 0.03;
    if (inMoto) requestAnimationFrame(passo);
  };
  const parti = () => {
    if (inMoto) return;
    inMoto = true;
    requestAnimationFrame(passo);
  };
  const vai = (quanto, gradi = angoloMeta) => {
    if (!arrivato) return;
    // non passa mai sopra il titolo
    const t = titolo.getBoundingClientRect();
    const s = scena.getBoundingClientRect();
    meta = Math.min(1, quanto * SCALA);
    if (t.right > s.left + cane.offsetLeft) meta = Math.min(meta, (s.bottom - t.bottom) / cane.offsetHeight + (SCALA > 1 ? 0 : 0.1));
    angoloMeta = gradi;
    if (!quieto) return parti();
    alto = meta;
    angolo = 0;
    posa();
  };
  const ascolta = () => (campo.value ? 0.9 : 0.68);
  const riposa = () => vai(attento ? ascolta() : RIPOSO, 0);

  if (quieto) vai(RIPOSO, 0);
  else {
    setTimeout(() => {
      arrivato = true;
      calore.arriva();
      vai(0.68);
      setTimeout(() => attento || riposa(), 1900);
    }, ATTESA);
  }

  const testa = $(".hero");
  let giu = false;
  cane.addEventListener("click", () => {
    giu = true;
    vai(0.08);
    setTimeout(() => {
      giu = false;
      riposa();
    }, 1100);
  });
  if (!tocco) {
    testa.addEventListener("pointermove", (e) => {
      if (giu) return;
      const s = scena.getBoundingClientRect();
      const dx = e.clientX - (cane.offsetLeft + cane.offsetWidth / 2);
      const dy = s.bottom - e.clientY;
      const sulCane = Math.abs(dx) < cane.offsetWidth * 0.42 && dy > 0 && dy < cane.offsetHeight * alto;
      const gradi = limita(dx / 90, -7, 7);
      if (attento) vai(ascolta(), gradi);
      else if (sulCane) vai(0.66, gradi);
      else vai(Math.max(0.3, 0.66 - Math.hypot(dx, dy) / 2600), gradi);
    });
  }
  testa.addEventListener("pointerleave", riposa);
  campo.addEventListener("focus", () => {
    attento = true;
    riposa();
  });
  campo.addEventListener("blur", () => {
    attento = false;
    riposa();
  });
  campo.addEventListener("risultati", riposa);

  let attesa;
  Sito.cane = {
    /* segue la pallina: x nello schermo, altezza sopra la ricerca */
    segui(x, altezza) {
      if (attento || giu) return;
      const c = cane.getBoundingClientRect();
      const dx = x - c.left - c.width / 2;
      vai(Math.min(0.78, 0.5 + altezza / 900 + Math.max(0, 0.2 - Math.abs(dx) / 3000)), limita(dx / 60, -9, 9));
      clearTimeout(attesa);
      attesa = setTimeout(riposa, 2600);
    },
    /* la pallina gli è finita addosso */
    colpo() {
      spinta += 0.05;
      parti();
    },
  };
})();
