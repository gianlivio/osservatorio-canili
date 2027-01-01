/* Il cane dietro la riga della ricerca: una molla, che si ferma quando arriva.
   Guarda la mano, si abbassa se lo si tocca, si alza quando si scrive. */
(() => {
  const { $, limita, quieto, tocco } = Sito;
  const scena = $(".sopra");
  const cane = $(".cane");
  const titolo = $("h1", scena);
  const campo = $("#q");
  const RIPOSO = 0.6;
  let alto = 0;
  let spinta = 0;
  let meta = RIPOSO;
  let angolo = 0;
  let angoloMeta = 0;
  let inMoto = false;
  let attento = false;

  const posa = () => (cane.style.transform = `translateY(${(1 - alto) * 100}%) rotate(${angolo}deg)`);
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
    // non passa mai sopra il titolo
    const t = titolo.getBoundingClientRect();
    const s = scena.getBoundingClientRect();
    if (t.right > s.left + cane.offsetLeft) quanto = Math.min(quanto, (s.bottom - t.bottom) / cane.offsetHeight + 0.1);
    meta = quanto;
    angoloMeta = gradi;
    if (!quieto) return parti();
    alto = quanto;
    angolo = 0;
    posa();
  };
  const ascolta = () => (campo.value ? 0.9 : 0.68);
  const riposa = () => vai(attento ? ascolta() : RIPOSO, 0);

  if (quieto) vai(RIPOSO, 0);
  else {
    setTimeout(() => {
      vai(0.68);
      setTimeout(() => attento || riposa(), 1900);
    }, 900);
  }

  const testa = $(".hero");
  if (tocco) {
    cane.addEventListener("click", () => {
      vai(0.08);
      setTimeout(riposa, 1100);
    });
  } else {
    testa.addEventListener("pointermove", (e) => {
      const s = scena.getBoundingClientRect();
      const dx = e.clientX - (cane.offsetLeft + cane.offsetWidth / 2);
      const dy = s.bottom - e.clientY;
      const sulCane = Math.abs(dx) < cane.offsetWidth * 0.42 && dy > 0 && dy < cane.offsetHeight * alto;
      const gradi = limita(dx / 90, -7, 7);
      if (attento) vai(ascolta(), gradi);
      else if (sulCane) vai(0.1, 0);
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
      if (attento) return;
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
