/* Il calore dei cani. Arrivano come li vedrebbe una termocamera, con i colori delle orme del titolo,
   e raffreddandosi diventano fotografia. Poi la mano riscalda il punto che tocca. */
Sito.termo = (() => {
  const { $, limita, quieto } = Sito;
  const COLORI = [
    [0, 30, 10, 60],
    [0.3, 74, 18, 92],
    [0.5, 172, 30, 74],
    [0.72, 238, 92, 32],
    [0.9, 241, 178, 52],
    [1, 241, 226, 150],
  ];
  const tinte = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    const k = Math.max(1, COLORI.findIndex((c) => c[0] >= v));
    const [a, b] = [COLORI[k - 1], COLORI[k]];
    const u = limita((v - a[0]) / (b[0] - a[0]));
    for (let j = 0; j < 3; j++) tinte[i * 3 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * u;
  }
  const L = 150;

  /* Tre medie mobili per verso: una sfocatura di 9 pixel senza i filtri della tela, che Safari non ha */
  const sfoca = (v, W, H) => {
    const R = 8;
    const riga = (da, a, parti, passo, n) => {
      let somma = 0;
      for (let i = -R; i < n; i++) {
        if (i + R < n) somma += da[parti + (i + R) * passo];
        if (i - R - 1 >= 0) somma -= da[parti + (i - R - 1) * passo];
        if (i >= 0) a[parti + i * passo] = somma / (2 * R + 1);
      }
    };
    const altro = new Float32Array(v.length);
    for (let k = 0; k < 3; k++) {
      for (let y = 0; y < H; y++) riga(v, altro, y * W, 1, W);
      for (let x = 0; x < W; x++) riga(altro, v, x, W, H);
    }
    return v;
  };

  return (pezzo) => {
    if (quieto) return { arriva() {} };
    const foto = $("img", pezzo);
    const tela = document.createElement("canvas");
    const cx = tela.getContext("2d", { willReadFrequently: true });
    let W = 0;
    let H = 0;
    let corpo; // quanto è caldo ogni punto: di più all'interno, negli occhi e nelle narici
    let calore;
    let quadro;
    let ultimo = 0;
    let giro = 0;
    const pronta = foto.decode().then(() => {
      W = tela.width = L;
      H = tela.height = Math.round((L * foto.naturalHeight) / foto.naturalWidth);
      cx.drawImage(foto, 0, 0, W, H);
      const d = cx.getImageData(0, 0, W, H).data;
      cx.clearRect(0, 0, W, H);
      corpo = new Float32Array(W * H);
      calore = new Float32Array(W * H);
      // com'è la foto attorno a ogni punto: quanto è piena e quanto è chiara
      const pieno = sfoca(Float32Array.from(corpo, (_, i) => d[i * 4 + 3]), W, H);
      const chiaro = sfoca(Float32Array.from(corpo, (_, i) => (d[i * 4] * d[i * 4 + 3]) / 255), W, H);
      for (let i = 0; i < corpo.length; i++) {
        const vicino = pieno[i] / 255;
        const scuro = ((vicino > 0.004 ? chiaro[i] / vicino : 0) - d[i * 4]) / 255;
        corpo[i] = limita(0.12 + vicino ** 2 * 0.56 + scuro * 1.5 + (1 - d[i * 4] / 255) * 0.16);
      }
      quadro = cx.createImageData(W, H);
      tela.style.maskImage = tela.style.webkitMaskImage = `url("${foto.currentSrc}")`;
      pezzo.append(tela);
    });
    const passo = (t) => {
      giro = requestAnimationFrame(passo);
      if (t - ultimo < 30) return;
      ultimo = t;
      const d = quadro.data;
      let resta = 0;
      for (let i = 0; i < calore.length; i++) {
        const c = calore[i];
        if (!c) {
          d[i * 4 + 3] = 0;
          continue;
        }
        const v = Math.min(1, c) * corpo[i];
        const q = Math.min(255, (v * 255) | 0) * 3;
        d[i * 4] = tinte[q];
        d[i * 4 + 1] = tinte[q + 1];
        d[i * 4 + 2] = tinte[q + 2];
        d[i * 4 + 3] = 235 * limita(v * 3.2 - 0.12);
        // i bordi si raffreddano prima
        calore[i] = Math.max(0, c * (0.966 + corpo[i] * 0.016) - 0.0022);
        resta = Math.max(resta, calore[i]);
      }
      cx.putImageData(quadro, 0, 0);
      if (!resta) {
        cancelAnimationFrame(giro);
        giro = 0;
      }
    };
    const sveglia = () => (giro ||= requestAnimationFrame(passo));
    const tocca = (e) => {
      if (!calore) return;
      const r = tela.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      const y = ((e.clientY - r.top) / r.height) * H;
      const R = W * 0.16;
      for (let j = Math.max(0, (y - R) | 0); j < Math.min(H, y + R); j++)
        for (let i = Math.max(0, (x - R) | 0); i < Math.min(W, x + R); i++) {
          const u = 1 - Math.hypot(i - x, j - y) / R;
          if (u > 0) calore[j * W + i] = Math.max(calore[j * W + i], Math.min(1.25, u * 2));
        }
      sveglia();
    };
    pezzo.addEventListener("pointermove", tocca);
    pezzo.addEventListener("pointerdown", tocca);
    return {
      arriva: () =>
        pronta
          .then(() => {
            calore.fill(1.5); // un po' di scorta: resta caldo mentre sale
            sveglia();
          })
          .catch(() => {}),
    };
  };
})();
