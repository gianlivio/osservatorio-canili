/* I cani che si incontrano scorrendo. Ognuno compare a modo suo; con «riduci movimento» restano fotografie.
   Ogni disegno gira soltanto mentre si vede. */
(() => {
  const { $, $$, limita, quieto } = Sito;
  const morbido = (u) => u * u * (3 - 2 * u);

  /* Chiama passo(t) a ogni fotogramma finché risponde true e il pezzo è nello schermo */
  const motore = (pezzo, passo, margine = "0px") => {
    let giro = 0;
    let visto = false;
    const gira = (t) => {
      giro = 0;
      if (visto && passo(t)) giro = requestAnimationFrame(gira);
    };
    const sveglia = () => visto && (giro ||= requestAnimationFrame(gira));
    new IntersectionObserver(
      ([v]) => {
        visto = v.isIntersecting;
        sveglia();
      },
      { rootMargin: margine },
    ).observe(pezzo);
    return sveglia;
  };
  const quandoSiVede = (pezzo, quanto, fai) => {
    const occhio = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        occhio.disconnect();
        fai();
      },
      { threshold: quanto },
    );
    occhio.observe(pezzo);
  };
  const pronte = (immagini) => Promise.all(immagini.map((i) => i.decode().catch(() => {})));

  /* --- i cinque piccoli: si acquattano mentre la pallina cade e saltano quando arriva; il quinto esce per ultimo --- */
  const piccoli = $(".piccoli");
  if (piccoli && !quieto) {
    const quattro = $(".quattro", piccoli);
    const quinto = $(".quinto", piccoli);
    const FUORI = 0.6; // del quinto si vede poco più di metà
    let su = -1e4;
    let spinta = 0;
    let acquattati = 0;
    let usciti = false;
    let coraggio = 0;
    let coraggioMeta = 0;
    const posa = () => {
      const y = Math.max(su, -quattro.offsetHeight * 1.1);
      const alto = 1 + limita(spinta * 0.008, -0.1, 0.1) - acquattati * 0.09;
      quattro.style.transform = `translateY(${(-y).toFixed(1)}px) scale(${(2 - alto).toFixed(4)},${alto.toFixed(4)})`;
      quinto.style.transform = `translateY(${((1 - coraggio) * 100).toFixed(1)}%) rotate(${((1 - coraggio) * 8).toFixed(1)}deg)`;
    };
    const sveglia = motore(piccoli.parentNode, () => {
      if (usciti) {
        spinta = (spinta - su * 0.045) * 0.87;
        su += spinta;
      }
      coraggio += (coraggioMeta - coraggio) * (coraggioMeta < coraggio ? 0.2 : 0.045);
      posa();
      return Math.abs(spinta) > 0.05 || (usciti && Math.abs(su) > 0.1) || Math.abs(coraggioMeta - coraggio) > 0.002;
    });
    const salta = (forza) => {
      if (!usciti) return;
      spinta += forza;
      sveglia();
    };
    let attesa;
    const nascondi = () => {
      coraggioMeta = 0.12;
      clearTimeout(attesa);
      attesa = setTimeout(() => {
        coraggioMeta = FUORI;
        sveglia();
      }, 1500);
      sveglia();
    };
    posa();
    quandoSiVede(piccoli, 0.35, () => {
      usciti = true;
      su = -quattro.offsetHeight * 1.05;
      sveglia();
    });
    quattro.addEventListener("pointerenter", () => Math.abs(su) < 2 && salta(5));
    quattro.addEventListener("click", () => Math.abs(su) < 8 && salta(11));
    quinto.addEventListener("pointerenter", () => coraggioMeta === FUORI && nascondi());
    quinto.addEventListener("click", () => coraggioMeta === FUORI && nascondi());
    Sito.piccoli = {
      guarda(quanto) {
        acquattati = quanto;
        sveglia();
      },
      arrivata() {
        salta(11);
        setTimeout(() => {
          coraggioMeta = FUORI;
          sveglia();
        }, 900);
      },
    };
  }

  /* --- i due della soglia: entrano a fasce da destra e da sinistra, dietro le lettere del titolo --- */
  const soglia = $(".soglia");
  if (soglia && !quieto) {
    const immagini = $$("img", soglia);
    const titolo = soglia.parentNode;
    const tela = document.createElement("canvas");
    const cx = tela.getContext("2d");
    const intera = document.createElement("canvas");
    const FASCE = 17;
    const fasce = Array.from({ length: FASCE }, (_, i) => ({
      verso: i % 2 ? 1 : -1,
      x: (i % 2 ? 1 : -1) * (0.75 + ((i * 7) % 5) * 0.11), // in larghezze della pagina
      v: 0,
      parte: 90 * ((i * 5) % FASCE) * 0.55,
    }));
    let inizio = 0;
    let L = 0;
    let H = 0;
    let scala = 1;
    let mano = null;
    const misura = () => {
      scala = Math.min(2, devicePixelRatio || 1);
      L = soglia.clientWidth;
      H = soglia.clientHeight;
      for (const c of [tela, intera]) {
        c.width = Math.round(L * scala);
        c.height = Math.round(H * scala);
      }
      const ci = intera.getContext("2d");
      for (const i of immagini) {
        const o = i.parentNode;
        if (o.offsetWidth) ci.drawImage(i, o.offsetLeft * scala, o.offsetTop * scala, o.offsetWidth * scala, o.offsetHeight * scala);
      }
    };
    const disegna = () => {
      cx.clearRect(0, 0, tela.width, tela.height);
      const alta = intera.height / FASCE;
      fasce.forEach((f, i) => {
        const y = Math.round(i * alta);
        const h = Math.round((i + 1) * alta) - y;
        cx.drawImage(intera, 0, y, intera.width, h, Math.round(f.x * L * scala), y, intera.width, h);
      });
    };
    const sveglia = motore(soglia, (t) => {
      inizio ||= t;
      let fermi = true;
      const alta = H / FASCE;
      fasce.forEach((f, i) => {
        if (t - inizio < f.parte) return (fermi = false);
        const vicina = mano === null ? 0 : limita(1 - Math.abs((i + 0.5) * alta - mano) / (H * 0.24));
        const meta = (f.verso * morbido(vicina) * Math.min(60, L * 0.05)) / L;
        f.v = (f.v + (meta - f.x) * 0.028) * 0.79;
        f.x += f.v;
        if (Math.abs(meta - f.x) * L < 0.3 && Math.abs(f.v) * L < 0.05) {
          f.x = meta;
          f.v = 0;
        } else fermi = false;
      });
      disegna();
      return !fermi;
    });
    pronte(immagini).then(() => {
      misura();
      soglia.append(tela);
      soglia.classList.add("a-fasce");
      new ResizeObserver(() => {
        misura();
        disegna();
        sveglia();
      }).observe(soglia);
    });
    titolo.addEventListener("pointermove", (e) => {
      const r = soglia.getBoundingClientRect();
      const sopra = immagini.some((i) => {
        const q = i.getBoundingClientRect();
        return e.clientX > q.left - 30 && e.clientX < q.right + 30 && e.clientY > q.top && e.clientY < q.bottom;
      });
      mano = sopra ? e.clientY - r.top : null;
      sveglia();
    });
    titolo.addEventListener("pointerleave", () => {
      mano = null;
      sveglia();
    });
  }

  /* --- il bianco: dietro un vetro appannato, che lo scorrimento pulisce; la mano pulisce dove passa --- */
  const vetro = $(".vetro");
  if (vetro && !quieto) {
    const foto = $("img", vetro);
    const GRANA = 3; // il velo si disegna piccolo e si allarga: i bordi vengono sfumati da soli
    const nuova = () => document.createElement("canvas");
    const [tela, velo, dita] = [nuova(), nuova(), nuova()];
    const [cx, cd] = [tela.getContext("2d"), dita.getContext("2d")];
    let L = 0;
    let H = 0;
    let passata = 0;
    let caldo = 0; // fino a quando resta il segno della mano
    let prima = null;
    let strada = [];
    const misura = () => {
      const q = foto.getBoundingClientRect();
      const r = vetro.getBoundingClientRect();
      L = Math.ceil(r.width / GRANA);
      H = Math.ceil(r.height / GRANA);
      for (const c of [tela, velo, dita]) {
        c.width = L;
        c.height = H;
      }
      const box = [(q.left - r.left) / GRANA, (q.top - r.top) / GRANA, q.width / GRANA, q.height / GRANA];
      // sfocatura senza filtri, che Safari non ha: si rimpicciolisce molto e si riallarga in due tempi
      const cv = velo.getContext("2d");
      const poco = nuova();
      const cp = poco.getContext("2d");
      const k = 9;
      poco.width = Math.ceil(L / k);
      poco.height = Math.ceil(H / k);
      cp.fillStyle = "#F1ECE0";
      cp.fillRect(0, 0, poco.width, poco.height);
      cp.imageSmoothingQuality = "high";
      cp.drawImage(foto, ...box.map((v) => v / k));
      const mezza = nuova();
      mezza.width = Math.ceil(L / 3);
      mezza.height = Math.ceil(H / 3);
      mezza.getContext("2d").drawImage(poco, 0, 0, mezza.width, mezza.height);
      cv.drawImage(mezza, 0, 0, L, H);
      const luce = cv.createLinearGradient(0, 0, L * 0.5, H);
      luce.addColorStop(0, "rgba(222,222,214,.74)");
      luce.addColorStop(1, "rgba(200,201,195,.82)");
      cv.fillStyle = luce;
      cv.fillRect(0, 0, L, H);
      // la passata: cinque tratti da un lato all'altro del cane, dall'alto in basso
      const [x, y, w, h] = box;
      const TRATTI = 5;
      strada = [];
      for (let i = 0; i <= TRATTI * 24; i++) {
        const u = i / 24;
        const n = Math.min(TRATTI - 1, Math.floor(u));
        const a = morbido(u - n);
        strada.push([x + w * (n % 2 ? 0.94 - a * 0.88 : 0.06 + a * 0.88), y + h * (0.06 + (u / TRATTI) * 0.9) + Math.sin(u * 5) * h * 0.012]);
      }
      strada.grossa = h * 0.275;
    };
    const tratto = (c, punti, grossa) => {
      c.lineCap = c.lineJoin = "round";
      c.lineWidth = grossa;
      c.beginPath();
      punti.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
      c.stroke();
    };
    const meta = () => {
      const r = vetro.getBoundingClientRect();
      return limita((innerHeight * 0.86 - r.top - r.height * 0.3) / (innerHeight * 0.5));
    };
    let ultimo = 0;
    const sveglia = motore(vetro, (t) => {
      if (!strada.length) return false;
      if (t - ultimo < 15) return true;
      ultimo = t;
      const m = Math.max(meta(), passata); // quello che è pulito resta pulito
      passata += (m - passata) * 0.09;
      if (m - passata < 0.001) passata = m;
      if (caldo) {
        cd.globalCompositeOperation = "destination-out";
        cd.fillStyle = `rgba(0,0,0,${t > caldo ? 0.05 : 0.004})`;
        if (t > caldo - 2500) cd.fillRect(0, 0, L, H);
        if (t > caldo + 2500) {
          cd.clearRect(0, 0, L, H);
          caldo = 0;
        }
      }
      cx.globalCompositeOperation = "copy";
      cx.drawImage(velo, 0, 0);
      cx.globalCompositeOperation = "destination-out";
      const fin = Math.floor(passata * (strada.length - 1));
      if (fin > 0) {
        tratto(cx, strada.slice(0, fin + 1), strada.grossa);
        // qualche goccia scende da dove il panno ha girato
        for (const [dove, lunga] of [[0.19, 0.3], [0.41, 0.24], [0.62, 0.2], [0.8, 0.13]]) {
          const q = limita((passata - dove) / 0.3);
          const [a, b] = strada[Math.floor(dove * (strada.length - 1))];
          const giu = b + strada.grossa * 0.4;
          if (q) tratto(cx, [[a, giu], [a, giu + H * lunga * morbido(q)]], 1.6);
        }
      }
      if (caldo) cx.drawImage(dita, 0, 0);
      return caldo > 0 || passata < m;
    });
    pronte([foto]).then(() => {
      misura();
      vetro.append(tela);
      new ResizeObserver(() => {
        misura();
        sveglia();
      }).observe(vetro);
      addEventListener("scroll", sveglia, { passive: true });
      sveglia();
    });
    vetro.addEventListener("pointermove", (e) => {
      const r = vetro.getBoundingClientRect();
      const qui = [(e.clientX - r.left) / GRANA, (e.clientY - r.top) / GRANA];
      cd.globalCompositeOperation = "source-over";
      cd.strokeStyle = "#000";
      tratto(cd, [prima ?? qui, qui], 54 / GRANA);
      prima = qui;
      caldo = performance.now() + 5000;
      sveglia();
    });
    vetro.addEventListener("pointerleave", () => (prima = null));
  }

  /* --- chi dorme: la riga cede sotto il peso, poi respira con lui --- */
  const sonno = $(".sonno");
  if (sonno) {
    const letto = $(".branda", sonno);
    const cane = $(".cuscino", sonno);
    const riga = $("path", sonno);
    let L = 0;
    let base = 0;
    let X = 0;
    let W = 0;
    let cede = quieto ? 1 : 0;
    let v = 0;
    let sale = quieto ? 1 : 0;
    let inizio = 0;
    let fiato = 0;
    let onda = null;
    let sospiro = 0;
    const misura = () => {
      L = sonno.clientWidth;
      W = cane.offsetWidth;
      X = L - W;
      base = sonno.clientHeight - 62;
    };
    const posa = (t) => {
      const fondo = Math.min(44, W * 0.085);
      const su = morbido(limita(sale));
      const profilo = (x) => {
        const u = limita((x - (X - W * 0.45)) / (W * 0.85));
        let y = morbido(u) * (1 - 0.25 * morbido(limita((x - (X + W * 0.5)) / (W * 0.5)))) * (fondo * cede + fiato * 2.2);
        if (onda) {
          const eta = (t - onda.t) / 1000;
          const d = Math.abs(x - onda.x);
          y += 9 * Math.exp(-eta * 1.9) * Math.exp(-d / 420) * Math.sin(eta * 15 - d / 34) * limita((eta * 900 - d) / 60);
        }
        return base + y;
      };
      let d = "";
      for (let i = 0; i <= 96; i++) d += `${i ? "L" : "M"}${((L * i) / 96).toFixed(1)} ${profilo((L * i) / 96).toFixed(2)}`;
      riga.setAttribute("d", d);
      letto.style.clipPath = `path("${d}L${L} -900L0 -900Z")`;
      const giu = (1 - su) * cane.offsetHeight + fondo * cede * 0.9;
      cane.style.transform = `translateY(${giu.toFixed(2)}px) scale(${(1 + fiato * 0.002).toFixed(4)},${(1 + fiato * 0.011).toFixed(4)})`;
    };
    const sveglia = motore(sonno, (t) => {
      if (quieto || !inizio) {
        posa(t);
        return false;
      }
      const s = (t - inizio) / 1000;
      sale = s / 1.3;
      // il peso arriva quando il cane è salito quasi tutto
      if (s > 0.95) {
        v = (v + (1 - cede) * 0.02) * 0.93;
        cede += v;
      }
      const ritmo = Math.sin((s - 2) * 1.35);
      const lungo = sospiro ? Math.sin(limita((t - sospiro) / 3200) * Math.PI) : 0;
      fiato = morbido(limita((s - 2) / 2)) * ritmo + lungo * 2.4;
      if (onda && t - onda.t > 3500) onda = null;
      if (sospiro && t - sospiro > 3200) sospiro = 0;
      posa(t);
      return true;
    });
    pronte([$("img", sonno)]).then(() => {
      new ResizeObserver(() => {
        misura();
        posa(performance.now());
      }).observe(sonno);
      if (quieto) return;
      quandoSiVede(sonno, 0.45, () => {
        inizio = performance.now();
        sveglia();
      });
    });
    if (!quieto) {
      const tocca = (e) => {
        if (!inizio || onda) return;
        onda = { x: e.clientX - sonno.getBoundingClientRect().left, t: performance.now() };
        sospiro ||= onda.t;
      };
      sonno.addEventListener("pointerdown", tocca);
      cane.addEventListener("pointerenter", tocca);
    }
  }
})();
