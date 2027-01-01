/* I giochi della pagina iniziale. Dipendono dalla mano e dallo scorrimento, mai dal valore di un dato. */
(() => {
  const { $, $$, limita, palla, quieto, tocco } = Sito;
  const MESI = [
    "gennaio",
    "febbraio",
    "marzo",
    "aprile",
    "maggio",
    "giugno",
    "luglio",
    "agosto",
    "settembre",
    "ottobre",
    "novembre",
    "dicembre",
  ];
  const liscio = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2),
    mezzo = (v) => v * v * (3 - 2 * v);
  const home = $("#home");

  /* --- il titolo: orme calde che si vedono soltanto dentro l'inchiostro --- */
  const h1 = $(".sopra h1");
  if (h1 && !quieto) {
    const cv = document.createElement("canvas");
    cv.className = "orme";
    cv.setAttribute("aria-hidden", "true");
    h1.append(cv);
    const cx = cv.getContext("2d");
    const L = 3;
    let W = 0,
      H = 0,
      A,
      B,
      im,
      vivo = 0,
      ult = 0,
      visto = true,
      fila = [],
      prima = null,
      pie = 1,
      manoT = -1e5;
    /* tavolozza: dal nero al viola, al rosso, all'arancio, al giallo; nessun canale supera la carta, così fuori dalle lettere non si vede niente */
    const T = [
        [0, 0, 0, 0],
        [0.16, 58, 14, 74],
        [0.38, 172, 30, 74],
        [0.62, 238, 92, 32],
        [0.84, 241, 178, 52],
        [1, 241, 226, 150],
      ],
      LUT = new Uint8ClampedArray(256 * 3);
    for (let i = 0; i < 256; i++) {
      const v = i / 255;
      let k = 1;
      while (k < T.length - 1 && T[k][0] < v) k++;
      const a = T[k - 1],
        b = T[k],
        u = limita((v - a[0]) / (b[0] - a[0]));
      for (let j = 0; j < 3; j++) LUT[i * 3 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * u;
    }
    const misura = () => {
      const w = Math.ceil(h1.offsetWidth / L),
        h = Math.ceil(h1.offsetHeight / L);
      if ((w === W && h === H) || !w) return;
      W = cv.width = w;
      H = cv.height = h;
      A = new Float32Array(W * H);
      B = new Float32Array(W * H);
      im = cx.createImageData(W, H);
      for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
      cx.putImageData(im, 0, 0);
    };
    const macchia = (x, y, rx, ry, an, f) => {
      const c = Math.cos(an),
        s = Math.sin(an),
        R = Math.max(rx, ry) * 1.5;
      for (let j = Math.max(0, (y - R) | 0); j < Math.min(H, y + R + 1); j++)
        for (let i = Math.max(0, (x - R) | 0); i < Math.min(W, x + R + 1); i++) {
          const dx = i - x,
            dy = j - y,
            u = (dx * c + dy * s) / rx,
            v = (-dx * s + dy * c) / ry,
            d = u * u + v * v;
          if (d < 2.2) {
            const k = j * W + i;
            A[k] = Math.min(1.15, Math.max(A[k], f * (1 - mezzo(limita((d - 0.55) / 1.6)))));
          }
        }
    };
    /* un'orma: il cuscinetto e quattro dita, rivolta verso an; g è la grandezza in celle */
    const orma = (x, y, an, g, f = 1.12) => {
      const c = Math.cos(an),
        s = Math.sin(an),
        p = (u, v, a, b, r) => macchia(x + (u * c - v * s) * g, y + (u * s + v * c) * g, a * g, b * g, an + r, f);
      p(-0.28, 0, 0.34, 0.44, 0);
      p(0.3, -0.52, 0.25, 0.17, -0.35);
      p(0.58, -0.19, 0.28, 0.18, -0.1);
      p(0.58, 0.19, 0.28, 0.18, 0.1);
      p(0.3, 0.52, 0.25, 0.17, 0.35);
      sveglia();
    };
    const giro = (t) => {
      if (!visto || !vivo) {
        vivo = 0;
        return;
      }
      requestAnimationFrame(giro);
      if (t - ult < 30) return;
      ult = t;
      while (fila.length && fila[0].t < t) {
        const o = fila.shift();
        orma(o.x, o.y, o.a, o.g);
      }
      let max = 0;
      const d = im.data;
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const k = j * W + i,
            n = A[k],
            m = ((i ? A[k - 1] : n) + (i < W - 1 ? A[k + 1] : n) + (j ? A[k - W] : n) + (j < H - 1 ? A[k + W] : n)) / 4,
            v = (n + (m - n) * 0.1) * 0.9835 - 0.0016;
          B[k] = v > 0 ? v : 0;
          if (v > max) max = v;
          const q = Math.min(255, (B[k] * 255) | 0) * 3;
          d[k * 4] = LUT[q];
          d[k * 4 + 1] = LUT[q + 1];
          d[k * 4 + 2] = LUT[q + 2];
        }
      [A, B] = [B, A];
      cx.putImageData(im, 0, 0);
      if (max < 0.004 && !fila.length) vivo = 0;
    };
    const sveglia = () => {
      if (!vivo && visto) {
        vivo = 1;
        requestAnimationFrame(giro);
      }
    };
    /* nessuno tocca il titolo: un cane lo attraversa da solo, verso la ricerca */
    const passeggia = () => {
      misura();
      if (!visto || fila.length || performance.now() - manoT < 5000) return;
      const t = performance.now(),
        riga = $$(".alza", h1)[1],
        y0 = (riga.offsetTop + riga.offsetHeight * 0.44) / L,
        w = riga.firstChild.getBoundingClientRect && W,
        g = H * 0.135,
        n = Math.round(w / (g * 1.25));
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          z = i % 2 ? 1 : -1;
        fila.push({ t: t + i * 165, x: u * w, y: y0 + z * g * 0.62 + Math.sin(u * 5) * g * 0.3, a: Math.cos(u * 5) * 0.16, g });
      }
      vivo = vivo || 0;
      sveglia();
    };
    h1.addEventListener("pointermove", (e) => {
      misura();
      const r = cv.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * W,
        y = ((e.clientY - r.top) / r.height) * H;
      manoT = performance.now();
      fila = [];
      if (!prima) {
        prima = [x, y];
        return;
      }
      const dx = x - prima[0],
        dy = y - prima[1],
        d = Math.hypot(dx, dy),
        g = H * 0.12;
      if (d > g * 1.15) {
        const a = Math.atan2(dy, dx);
        pie = -pie;
        orma(x - Math.sin(a) * pie * g * 0.5, y + Math.cos(a) * pie * g * 0.5, a, g);
        prima = [x, y];
      }
    });
    h1.addEventListener("pointerleave", () => (prima = null));
    new IntersectionObserver((e) => {
      visto = e[0].isIntersecting;
      if (visto && fila.length) sveglia();
    }).observe(h1);
    document.fonts.ready.then(() => {
      misura();
      setTimeout(passeggia, 500);
    });
    addEventListener("resize", misura);
  }

  /* --- la pallina: sta sulla ricerca, poi scende di mensola in mensola con la pagina --- */
  const cassa = $(".cerca"),
    cane = $(".cane"),
    tela = $(".tela"),
    branco = $(".branco"),
    M = $$(".mensola", home),
    orlo = $(".orlo", home);
  if (branco && !quieto) {
    const A = palla("qui tocca"),
      B = palla();
    home.append(A);
    tela.append(B);
    let R = 22,
      V = [],
      xh = 0,
      vx = 0,
      alt = 0,
      vy = 0,
      s = scrollY,
      g = 0,
      caduta = false,
      righe = [],
      attiva = null,
      xPrima = null,
      arrivata = false;
    const su = (e) => {
      let y = 0;
      for (; e && e !== home; e = e.offsetParent) y += e.offsetTop;
      return y;
    };
    const misura = () => {
      R = parseFloat(getComputedStyle(home).getPropertyValue("--R")) || 22;
      const w = home.clientWidth,
        vh = innerHeight,
        c0 = su(cassa),
        cl = cassa.offsetLeft || parseFloat(getComputedStyle(cassa).marginLeft),
        pad = cl,
        off = home.getBoundingClientRect().top + scrollY;
      const sx = pad / 2,
        dx = w - pad / 2,
        bT = su(branco),
        bH = branco.offsetHeight,
        tH = tela.offsetHeight,
        fl = parseFloat(getComputedStyle(tela, "::after").bottom) || 56,
        tel = tH - fl - 2;
      /* ogni mensola: y della riga, da dove a dove rotola, a quale scorrimento arriva e riparte */
      const yB = bT + bH - fl - 2,
        S = [];
      S.push({ y: c0, a: null, b: sx, i: -1, f: Math.max(60, c0 + off - vh * 0.34) });
      S.push({ tela: 1, y: tel, y0: bT + tel, a: sx, b: dx, i: bT + off - vh * 0.12, f: yB + off - vh * 0.42 });
      const m = su(M[0]);
      S.push({ y: m, a: dx, b: sx, i: m + off - vh * 0.78, f: m + off - vh * 0.2 });
      const o = su(orlo) + orlo.offsetHeight - 2,
        max = document.documentElement.scrollHeight - vh,
        img = $(".cani", orlo);
      S.push({
        y: o,
        a: sx,
        b: w - pad - 30 - img.offsetWidth - R * 0.7,
        i: Math.min(o + off - vh * 0.86, max - vh * 0.45),
        f: Math.min(max - 4, o + off - vh * 0.45), // sul telefono il piè di pagina è alto: arriva mentre i cani si vedono
      });
      V = S;
      V.off = off;
      V.bT = bT;
      V.bH = bH;
      V.tH = tH;
      V.tel = tel;
      V.yB = yB;
      V.vh = vh;
      V.sxCane = w - pad - 26 - cane.offsetWidth;
      V.cl = cl;
      if (!xh) xh = V.cl + (V.sxCane - V.cl) * 0.72;
      xh = limita(xh, V.cl + R, V.sxCane);
      righe = $$(".rul a", home).map((a) => {
        const y = su(a);
        return [y, y + a.offsetHeight, a];
      });
      muovi();
    };
    const salto = (u, n = 2.5, d = 0.34, k = 2.6) =>
      u < d ? R * k * Math.pow(1 - u / d, 2) * Math.abs(Math.sin((Math.PI * n * u) / d)) : 0;
    const posa = (e, x, y) => {
      e.style.transform = `translate(${x.toFixed(1)}px,${(y - R + 1).toFixed(1)}px) rotate(${(x / R).toFixed(3)}rad)`;
    };
    /* sul telefono la riga che la pallina sta passando si segna con un filo; non si apre, perché nessuno l'ha scelta */
    const accendi = (r) => {
      if (r === attiva) return;
      attiva?.classList.remove("passa");
      attiva = r;
      r?.classList.add("passa");
    };
    const muovi = () => {
      if (!V.length) return;
      let k = V.findIndex((m, i) => s < (V[i + 1]?.i ?? 1e9));
      if (k < 0) k = V.length - 1;
      const m = V[k],
        n = V[k + 1];
      let x,
        y,
        t = 0,
        nella = false;
      if (s <= m.f || !n) {
        const u = limita((s - m.i) / (m.f - m.i));
        if (k === 0) {
          const q = limita(s / m.f);
          x = xh + (m.b - xh) * mezzo(q) * 1;
          y = m.y - alt * (1 - limita(s / 40));
          t = s < 30 ? 1 : 0;
          if (x < V.cl) {
            const z = (V.cl - x) / (V.cl - m.b);
            y += z * z * R * 1.2;
          }
        } else if (m.tela) {
          nella = true;
          const r1 = mezzo(limita(u / 0.3)),
            r2 = mezzo(limita((u - 0.5) / 0.5)),
            piedi = Sito.piedi || 0.6 * innerWidth;
          x = m.a + (piedi - m.a) * r1 + (m.b - piedi) * r2;
          y = m.y - salto(u, 2.5, 0.1, 2.6);
        } else {
          x = m.a + (m.b - m.a) * (n ? mezzo(u) : Math.sin((u * Math.PI) / 2));
          y = m.y - salto(u);
        }
      } else {
        const u = limita((s - m.f) / (n.i - m.f)),
          y0 = (m.tela ? V.yB : m.y) + (k === 0 ? R * 1.2 : 0),
          y1 = n.tela ? n.y0 : n.y;
        x = m.b + (n.a - m.b) * u;
        const D = y1 - y0;
        y = y0 + D * (D < V.vh * 1.1 ? 0.35 * u + 0.65 * u * u : 0.86 * u + 0.14 * u * u * u);
        if (n.tela && s >= V.bT + V.off) y = Math.min(y, s - V.off + V.tel);
      }
      if (nella) {
        B.classList.add("qui");
        A.classList.remove("qui");
        posa(B, x, y);
      } else {
        A.classList.add("qui");
        B.classList.remove("qui");
        posa(A, x, y);
      }
      A.classList.toggle("tocca", !!t);
      const r = nella ? null : righe.find((z) => y > z[0] && y <= z[1]);
      accendi(tocco && (k === 2 || m.tela) ? r?.[2] || null : null);
      /* i piccoli si acquattano mentre la pallina scende verso di loro, e saltano quando arriva */
      if (k >= 2) {
        const qui = k === 3 && s >= m.f - 2;
        Sito.piccoli?.guarda(qui || k < 3 ? 0 : limita((s - m.i) / (m.f - m.i)));
        if (qui && !arrivata) Sito.piccoli?.arrivata();
        arrivata = qui;
      }
    };
    const passo = () => {
      g = 0;
      const d = scrollY - s;
      s = Math.abs(d) > innerHeight * 1.6 ? scrollY : s + d * 0.2;
      if (Math.abs(scrollY - s) < 0.3) s = scrollY;
      /* in cima la pallina è libera: rimbalza, rotola, batte contro il cane */
      if (s < 400) {
        vx *= 0.982;
        xh += vx;
        if (Math.abs(vx) < 0.04) vx = 0;
        if (xh < V.cl + R) {
          xh = V.cl + R;
          vx = Math.abs(vx) * 0.6;
        }
        if (xh > V.sxCane + R * 0.4) {
          xh = V.sxCane + R * 0.4;
          vx = -Math.abs(vx) * 0.75;
          Sito.cane?.colpo();
        }
        if (caduta) {
          vy -= 0.95;
          alt += vy;
          if (alt <= 0) {
            alt = 0;
            vy = -vy * 0.58;
            if (vy < 1.6) {
              vy = 0;
              caduta = false;
            }
          }
        }
        if (vx || caduta) Sito.cane?.segui(cassa.getBoundingClientRect().left - V.cl + xh, alt);
      }
      muovi();
      if (s !== scrollY || vx || caduta) sveglia();
    };
    const sveglia = () => {
      if (!g) g = requestAnimationFrame(passo);
    };
    addEventListener("scroll", sveglia, { passive: true });
    addEventListener("resize", misura);
    new ResizeObserver(() => misura()).observe(home);
    const calcia = (dx, f) => {
      vx = dx;
      vy = f;
      caduta = true;
      sveglia();
    };
    $(".hero").addEventListener("pointermove", (e) => {
      if (tocco || s > 40) return;
      const r = A.getBoundingClientRect(),
        dx = r.left + R - e.clientX,
        dy = r.top + R - e.clientY,
        d = Math.hypot(dx, dy);
      if (d < R * 1.9 && Math.abs(vx) < 3 && xPrima !== null) {
        const sp = limita(Math.abs(e.clientX - xPrima), 2, 16);
        calcia(Math.sign(dx || 1) * (3.5 + sp * 0.75), 4 + sp * 0.25);
      }
      xPrima = e.clientX;
    });
    A.addEventListener("click", () => calcia((xh > (V.cl + V.sxCane) / 2 ? -1 : 1) * (7 + Math.random() * 5), 12));
    document.fonts.ready.then(() => {
      misura();
      if (scrollY < 40) {
        alt = cassa.getBoundingClientRect().top + 60;
        vy = 0;
        caduta = false;
        muovi();
        setTimeout(() => {
          caduta = true;
          vx = 1.6;
          sveglia();
        }, 650);
      }
    });
  }

  /* --- un punto per contratto: si raccolgono in un cane, poi rispondono al titolo: chi li gestisce, per quanti ANAC lo riporta.
     Il gruppo dipende soltanto da «stato»: 0 con aggiudicatario, 1 con aggiudicatario e nome omesso, 2 non riportato --- */
  if (branco) {
    const cv = $("canvas", tela),
      cx = cv.getContext("2d"),
      chi = $(".chi-e", tela),
      D = $$(".dida span", tela),
      E = $$(".gruppo", tela),
      li = $$(".cif li", branco);
    let n = 0,
      fila = [[], [], []],
      insieme = [];
    let W = 0,
      H = 0,
      dpr = 1,
      P = null,
      C = null,
      vis = false,
      g = 0,
      G = 0,
      Q = 0,
      N = 0,
      mx = -1e4,
      my = -1e4,
      forza = 0,
      cX,
      cY,
      kX,
      kY,
      aX,
      aY,
      oX,
      oY,
      stampi = {},
      rD,
      fa,
      X,
      Y,
      rc = 1.5,
      rg = 2.2,
      sotto = -1,
      sporco = true;
    let s1 = [],
      s2 = [];
    const migliaia = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ".");
    let sem = 11;
    const caso = () => {
      sem = (sem * 16807) % 2147483647;
      return sem / 2147483647;
    };
    const misura = () => {
      if (!P) return;
      W = cv.clientWidth;
      H = cv.clientHeight;
      if (!W) return;
      dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr;
      cv.height = H * dpr;
      const pad = parseFloat(getComputedStyle($(".cif", branco)).paddingLeft) || 24,
        stretto = innerWidth <= 760;
      const libW = W - (stretto ? pad * 2 : pad + 30),
        k = Math.min((H * (stretto ? 0.94 : 0.8)) / P.h, (libW * 0.96) / P.w),
        x0 = stretto ? (W - P.w * k) / 2 : W - pad - P.w * k - (libW - P.w * k) * 0.32,
        y0 = H - P.h * k;
      rc = Math.max(stretto ? 0.85 : 1.05, 1.5 * k);
      sem = 11;
      for (let i = 0; i < n; i++) {
        kX[i] = x0 + (P.p[i * 2] / 10) * k;
        kY[i] = y0 + (P.p[i * 2 + 1] / 10) * k - rc;
        fa[i] = caso() * 6.283;
        cX[i] = caso() * W * (stretto ? 1 : 0.98) + (stretto ? 0 : W * 0.02);
        cY[i] = caso() * H;
        rD[i] = limita(Math.hypot((kX[i] - x0) / (P.w * k) - 0.5, (kY[i] - y0) / (P.h * k) - 0.5) * 0.8 + caso() * 0.35);
      }
      /* tre gruppi, stesso passo e punti uguali: l'area dice quanti sono. Sotto resta una corsia per la pallina */
      const R = parseFloat(getComputedStyle(home).getPropertyValue("--R")) || 22,
        et = stretto ? 23 : 42,
        fondo = H - R * 2 - (stretto ? 6 : 12),
        alto = fondo - et * 3 - (stretto ? 4 : H * 0.06),
        largo = libW * (stretto ? 1 : 0.98),
        alte = (col) => fila.reduce((s, f) => s + Math.ceil(f.length / col), 0);
      let COL = 1,
        c = 0;
      for (let k = 30; k < 200; k++) {
        const p = Math.min(largo / k, alto / alte(k));
        if (p > c) [c, COL] = [p, k];
      }
      const gx = stretto ? (W - c * COL) / 2 : W - pad - c * COL;
      rg = c * 0.34;
      let y = fondo - alte(COL) * c - et * 3;
      const cima = fila.map((f) => {
        const q = y + et;
        y = q + Math.ceil(f.length / COL) * c;
        return q;
      });
      fila.forEach((f, s) => {
        E[s].style.transform = `translate(${cv.offsetLeft + gx}px,${cima[s] - (stretto ? 20 : 34)}px)`;
        f.forEach((i, j) => {
          oX[i] = aX[i] = gx + ((j % COL) + 0.5) * c;
          oY[i] = aY[i] = cima[s] + (((j / COL) | 0) + 0.5) * c;
          if (s !== 1) return;
          /* finché non si staccano, i nomi omessi continuano il gruppo di chi ha un aggiudicatario */
          const q = fila[0].length + j;
          aX[i] = gx + ((q % COL) + 0.5) * c;
          aY[i] = cima[0] + (((q / COL) | 0) + 0.5) * c;
        });
      });
      stampi = {};
      Sito.piedi = cv.offsetLeft + x0 + P.w * k * 0.07 - (stretto ? 8 : 16);
      sporco = true;
      sveglia();
    };
    /* i gruppi sono già formati, e gli anelli già vuoti, quando la loro cifra si legge */
    const bersagli = () => {
      const vh = innerHeight,
        y = (e) => e.getBoundingClientRect().top / vh,
        tra = (v, da, a) => limita((da - v) / (da - a)),
        b =
          innerWidth <= 760
            ? [tra(y(branco), 0.62, -0.33), tra(y(li[3]), 1.14, 0.76), tra(y(li[4]), 0.98, 0.7)]
            : [tra(y(branco), 0.62, -0.33), tra(y(li[3]), 0.9, 0.2), tra(y(li[4]), 0.6, 0.12)];
      return quieto ? [1, Math.round(b[1]), Math.round(b[2])] : b;
    };
    const spr = (r, vuoto) => {
      const k = vuoto + " " + r.toFixed(2);
      if (stampi[k]) return stampi[k];
      if (Object.keys(stampi).length > 60) stampi = {};
      const c = document.createElement("canvas"),
        d = Math.ceil((r + 1.5) * 2 * dpr);
      c.width = c.height = d;
      const x = c.getContext("2d");
      x.scale(dpr, dpr);
      x.translate(d / 2 / dpr, d / 2 / dpr);
      x.beginPath();
      x.arc(0, 0, vuoto ? r * 1.12 - 0.3 : r, 0, 6.3);
      if (vuoto) {
        x.strokeStyle = "#121212";
        x.lineWidth = Math.min(1.1, r * 0.55);
        x.stroke();
      } else {
        x.fillStyle = "#121212";
        x.fill();
      }
      return (stampi[k] = [c, d / dpr]);
    };
    const disegna = (t) => {
      const fer = G >= 0.999,
        T = t / 1000,
        e = 0.55,
        r = rc + (rg - rc) * mezzo(Q),
        [p1, d1] = spr(r, 0),
        [p0, d0] = spr(r, 1),
        h1 = d1 / 2,
        h0 = d0 / 2,
        svuota = mezzo(limita((Q - 0.3) / 0.45));
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      const R = Math.min(70, W * 0.12),
        mano = forza > 0.01 && Q < 0.02;
      sotto = -1;
      let best = 16 * 16;
      for (let i = 0; i < n; i++) {
        let x = kX[i],
          y = kY[i];
        if (!fer) {
          const u = liscio(limita(G * (1 + e) - rD[i] * e)),
            s = Math.sin(u * Math.PI),
            vx = cX[i] + Math.sin(T * 0.5 + fa[i]) * 16,
            vy = cY[i] + Math.cos(T * 0.42 + fa[i] * 1.7) * 16,
            dx = x - vx,
            dy = y - vy;
          x = vx + dx * u - dy * s * 0.16;
          y = vy + dy * u + dx * s * 0.16;
        }
        if (Q > 0) {
          /* si allentano tutti insieme, per poco, e si posano nel loro gruppo */
          const u = limita(Q * 1.3 - (fa[i] / 6.283) * 0.3),
            w = liscio(u),
            s = Math.sin(u * Math.PI) * 0.1,
            m = s1[i] ? mezzo(N) : 0;
          x += (aX[i] + (oX[i] - aX[i]) * m - x) * w + (cX[i] - kX[i]) * s;
          y += (aY[i] + (oY[i] - aY[i]) * m - y) * w + (cY[i] - kY[i]) * s;
        }
        if (fer) {
          const dx = x - mx,
            dy = y - my,
            d = dx * dx + dy * dy;
          if (d < best) {
            best = d;
            sotto = i;
          }
          if (mano && d < R * R && d > 0.01) {
            const q = Math.sqrt(d),
              f = 1 - q / R;
            x += (dx / q) * f * f * 20 * forza;
            y += (dy / q) * f * f * 20 * forza;
          }
        }
        X[i] = x;
        Y[i] = y;
        if (!s2[i] || svuota < 1) {
          cx.globalAlpha = s2[i] ? 1 - svuota : 1;
          cx.drawImage(p1, x - h1, y - h1, d1, d1);
        }
        if (s2[i] && svuota > 0) {
          cx.globalAlpha = svuota;
          cx.drawImage(p0, x - h0, y - h0, d0, d0);
        }
      }
      cx.globalAlpha = 1;
      if (sotto >= 0 && (Q < 0.02 || (Q > 0.98 && (N < 0.02 || N > 0.98)))) {
        const x = X[sotto],
          y = Y[sotto];
        cx.fillStyle = "#FFD23F";
        cx.strokeStyle = "#121212";
        const segna = (i, r, l) => {
          cx.beginPath();
          cx.arc(X[i], Y[i], r, 0, 6.3);
          cx.fill();
          cx.lineWidth = l;
          cx.stroke();
        };
        for (const i of insieme[C[sotto].k]) segna(i, Q < 0.5 ? (tocco ? 3.4 : 4.6) : r * 1.45, Q < 0.5 ? 1.5 : 1);
        segna(sotto, Math.max(6, r * 2), 2);
        const c = C[sotto];
        const t = insieme[c.k].length;
        chi.textContent = `${c.e} · ${t === 1 ? "1 contratto" : t + " contratti"}\n${c.m}${s2[sotto] ? chi.dataset.nd : ""}${tocco ? "\n" + chi.dataset.ancora : ""}`;
        const cw = chi.offsetWidth,
          bx = cv.offsetLeft + x;
        chi.style.transform = `translate(${Math.max(8, Math.min(bx - cw / 2, tela.clientWidth - cw - 10))}px,${y - chi.offsetHeight - 16 < 4 ? y + 18 : y - chi.offsetHeight - 16}px)`;
        chi.classList.add("su");
        cv.classList.add("mano");
      } else {
        sotto = -1;
        chi.classList.remove("su");
        cv.classList.remove("mano");
      }
    };
    const giro = (t) => {
      g = 0;
      if (!vis || !W) return;
      const b = bersagli(),
        f = quieto ? 1 : 0.14;
      let m = 0;
      const v = (a, z) => {
        const d = z - a;
        if (Math.abs(d) < 0.0006) return z;
        m = 1;
        return a + d * f;
      };
      G = v(G, b[0]);
      Q = v(Q, b[1]);
      N = v(N, b[2]);
      const fz = mx > -999 && !tocco ? 1 : 0;
      if (Math.abs(fz - forza) > 0.01) {
        forza += (fz - forza) * 0.18;
        m = 1;
      } else forza = fz;
      const fase = N > 0.6 ? 3 : Q > 0.5 ? 2 : G > 0.98 ? 1 : 0;
      D.forEach((e, i) => e.classList.toggle("no", i !== fase));
      if (n) {
        E[0].classList.toggle("su", Q > 0.8);
        E[1].classList.toggle("su", N > 0.6);
        E[2].classList.toggle("su", Q > 0.8);
      }
      if (m || sporco || (G < 0.999 && !quieto)) {
        disegna(t);
        sporco = false;
        sveglia();
      }
    };
    const sveglia = () => {
      if (!g && vis) g = requestAnimationFrame(giro);
    };
    /* i punti del cane, e il contratto di ciascuno; se non arrivano, le cifre accanto si leggono lo stesso */
    const carica = () => {
      carica.f ||= Promise.all([
        fetch("/punti.json").then((r) => r.json()),
        fetch("/contratti.json").then((r) => r.json()),
        Sito.ricerca(),
      ])
        .then(([p, c, { enti }]) => {
          n = p.p.length / 2;
          [cX, cY, kX, kY, aX, aY, oX, oY, rD, fa, X, Y] = Array.from({ length: 12 }, () => new Float32Array(n));
          /* ai punti si dà un ordine a strisce, così quando si mettono in fila si muovono come un tessuto */
          const a = Array.from({ length: n }, (_, i) => [p.p[i * 2], p.p[i * 2 + 1]]).sort((x, y) => x[1] - y[1]),
            o = [];
          for (let r = 0; r < n; r += 71) o.push(...a.slice(r, r + 71).sort((x, y) => x[0] - y[0]));
          p.p = o.flat();
          P = p;
          C = c.ente.map((e, i) => ({
            cig: c.cig.slice(i * 10, i * 10 + 10),
            e: enti[e][0].replace(/^Comune di /, ""),
            url: enti[e][3],
            m: MESI[c.data[i] % 12] + " " + (2000 + Math.floor(c.data[i] / 12)),
            k: e,
          }));
          s1 = Array.from(c.stato, (s) => s === "1");
          s2 = Array.from(c.stato, (s) => s === "2");
          C.forEach((c, i) => (insieme[c.k] ||= []).push(i));
          /* in ogni gruppo le amministrazioni sono in ordine alfabetico: quelle di uno stesso ente stanno vicine */
          const nome = C.map((c) => Sito.normale(c.e));
          Array.from({ length: n }, (_, i) => i)
            .sort((a, b) => nome[a].localeCompare(nome[b]) || C[a].k - C[b].k || a - b)
            .forEach((i) => fila[+c.stato[i]].push(i));
          /* chi ha il nome omesso ha un aggiudicatario: la prima cifra comprende la seconda */
          E.forEach((e, s) => ($("b", e).textContent = migliaia(fila[s].length + (s ? 0 : fila[1].length))));
          misura();
        })
        .catch(() => {});
    };
    new IntersectionObserver(
      (e) => {
        vis = e[0].isIntersecting;
        if (vis) {
          carica();
          sveglia();
        }
      },
      { rootMargin: "60% 0px" },
    ).observe(branco);
    addEventListener("scroll", sveglia, { passive: true });
    new ResizeObserver(misura).observe(cv);
    const qui = (e) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      sporco = true;
      sveglia();
    };
    tela.addEventListener("pointermove", qui);
    tela.addEventListener("pointerdown", qui);
    tela.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse") return;
      mx = my = -1e4;
      sporco = true;
      sveglia();
    });
    let scelto = -1;
    const apri = () => {
      if (sotto >= 0 && C) location.href = C[sotto].url + "#c-" + C[sotto].cig;
    };
    cv.addEventListener("click", () => {
      if (!tocco) return apri();
      setTimeout(() => {
        if (sotto >= 0 && sotto === scelto) apri();
        else scelto = sotto;
      }, 90);
    });
    if (tocco)
      addEventListener(
        "scroll",
        () => {
          if (mx > -999) {
            mx = my = -1e4;
            scelto = -1;
            sporco = true;
            sveglia();
          }
        },
        { passive: true },
      );
  }
})();
