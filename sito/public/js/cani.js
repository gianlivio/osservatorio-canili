/* I cani che si incontrano scorrendo. Ognuno compare a modo suo; con «riduci movimento» restano fotografie.
   Ogni disegno gira soltanto mentre si vede. Chi si muove da solo si ferma entro cinque secondi
   (WCAG 2.2.2) e riparte quando lo cerca la mano. */
(() => {
  const { $, limita, quieto } = Sito;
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

  /* --- i due della soglia: si affacciano, poi seguono la mano con il muso e inclinano la testa.
     La foto è una sola: una lente disegnata dalla scheda grafica sposta la testa e lascia fermo il corpo --- */
  const soglia = $(".soglia");
  if (soglia && !quieto) {
    // misure in pixel della foto: centro e raggi della testa, collo, naso, orecchie; poi i tempi di ciascuno
    const TESTE = {
      chiaro: { testa: [125, 88, 122, 96], collo: [125, 178], naso: [108, 106], orecchie: [34, 112, 220, 112], parte: 500, verso: -1 },
      bruno: { testa: [95, 76, 104, 84], collo: [102, 152], naso: [85, 114], orecchie: [36, 26, 168, 44], parte: 1250, verso: 1 },
    };
    const VERTICI = "attribute vec2 a;varying vec2 p;uniform vec2 foto;void main(){p=vec2(a.x*1.6-.3,1.-a.y*1.3)*foto;gl_Position=vec4(a*2.-1.,0,1);}";
    const COLORI = `precision highp float;varying vec2 p;uniform sampler2D t;uniform vec2 foto,collo,naso,guarda;
uniform vec4 testa,orecchie;uniform float piega,scossa,fiato;
vec2 gira(vec2 q,vec2 c,float a){float s=sin(a),k=cos(a);q-=c;return c+vec2(k*q.x+s*q.y,-s*q.x+k*q.y);}
float colle(vec2 q,vec2 c,float r){vec2 d=(q-c)/r;return exp(-dot(d,d));}
void main(){
  float peso=1.-smoothstep(.72,1.62,length((p-testa.xy)/testa.zw));
  vec2 q=gira(p,collo,piega*peso);
  float r=testa.z;
  q-=guarda*r*(.1*peso+.23*colle(q,naso,r*.55));
  q=gira(q,orecchie.xy+vec2(r*.28,-r*.1),scossa*colle(q,orecchie.xy,r*.36));
  q=gira(q,orecchie.zw+vec2(-r*.28,-r*.1),scossa*colle(q,orecchie.zw,r*.36));
  float petto=colle(q,vec2(foto.x*.5,foto.y*.72),foto.y*.3);
  q.x-=(q.x-foto.x*.5)*fiato*petto;
  vec2 u=q/foto;
  vec2 dentro=step(vec2(0.),u)*step(u,vec2(1.));
  gl_FragColor=texture2D(t,u)*dentro.x*dentro.y;
}`;
    const lente = (foto, m) => {
      const tela = document.createElement("canvas");
      const gl = tela.getContext("webgl", { premultipliedAlpha: true, antialias: false });
      if (!gl) return null;
      const programma = gl.createProgram();
      for (const [tipo, testo] of [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, COLORI]]) {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, testo);
        gl.compileShader(s);
        gl.attachShader(programma, s);
      }
      gl.linkProgram(programma);
      if (!gl.getProgramParameter(programma, gl.LINK_STATUS)) return null;
      gl.useProgram(programma);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(gl.getAttribLocation(programma, "a"), 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto);
      for (const [che, come] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, che, come);
      const u = (nome) => gl.getUniformLocation(programma, nome);
      gl.uniform2f(u("foto"), foto.naturalWidth, foto.naturalHeight);
      gl.uniform4f(u("testa"), ...m.testa);
      gl.uniform4f(u("orecchie"), ...m.orecchie);
      gl.uniform2f(u("collo"), ...m.collo);
      gl.uniform2f(u("naso"), ...m.naso);
      const [guarda, piega, scossa, fiato] = ["guarda", "piega", "scossa", "fiato"].map(u);
      return {
        tela,
        disegna(c) {
          const scala = Math.min(2, devicePixelRatio || 1);
          const [L, H] = [Math.round(tela.clientWidth * scala), Math.round(tela.clientHeight * scala)];
          if (tela.width !== L || tela.height !== H) {
            tela.width = L;
            tela.height = H;
          }
          gl.viewport(0, 0, L, H);
          gl.uniform2f(guarda, c.x.v, c.y.v);
          gl.uniform1f(piega, c.piega.v);
          gl.uniform1f(scossa, limita(-c.piega.d * 5 - c.x.d * 2, -0.45, 0.45));
          gl.uniform1f(fiato, c.fiato);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        },
      };
    };
    const molla = (v = 0) => ({ v, d: 0, meta: v });
    const tira = (m, forza, freno) => {
      m.d = (m.d + (m.meta - m.v) * forza) * freno;
      m.v += m.d;
    };
    const cani = [];
    let inizio = 0;
    let mano = null;
    let manoT = -1e5;
    let chiamati = -1e5;
    let vita = 1; // il respiro: si spegne quando i cani riposano
    const VEGLIA = 3900; // dopo questo tempo senza la mano tornano dritti e si fermano
    const sveglia = motore(soglia, (t) => {
      inizio ||= t;
      const libera = t - manoT > VEGLIA;
      const riposo = t - Math.max(inizio, manoT, chiamati) > VEGLIA;
      vita += ((riposo ? 0 : 1) - vita) * 0.09;
      let fermi = riposo && vita < 0.02;
      if (fermi) vita = 0;
      cani.forEach((c, i) => {
        const s = t - inizio - c.m.parte;
        // prima gli occhi sopra la riga, un'occhiata di qua e di là, poi tutto il cane
        c.su.meta = s < 0 ? 0 : s < 1700 - i * 500 ? 0.36 : 1;
        tira(c.su, 0.03, 0.82);
        let [x, y, piega] = [0, 0, 0];
        if (s < 1700) x = s < 800 ? -0.9 : 0.9;
        else if (!libera && mano) {
          const q = c.posto.getBoundingClientRect();
          x = limita((mano[0] - q.left - q.width * 0.4) / 420, -1, 1);
          y = limita((mano[1] - q.top - q.height * 0.25) / 380, -0.7, 1);
          const vicino = limita(1 - Math.hypot(mano[0] - q.left - q.width * 0.4, mano[1] - q.top - q.height * 0.25) / 330);
          piega = x * 0.1 + morbido(vicino) * 0.32 * c.m.verso;
        } else {
          // da soli: inclinano la testa una volta, uno dopo l'altro, poi restano a guardare
          if (s + i * 180 > 1900 && t - inizio < VEGLIA) piega = 0.33 * c.m.verso;
          x = -0.25;
          y = limita(scrollY / 260);
        }
        const chiamato = t - chiamati - i * 140;
        if (chiamato > 0 && chiamato < 1300) piega = 0.42 * c.m.verso;
        c.x.meta = x;
        c.y.meta = y;
        c.piega.meta = piega;
        tira(c.x, 0.03, 0.8);
        tira(c.y, 0.03, 0.8);
        tira(c.piega, 0.035, 0.81);
        c.fiato = 0.014 * vita * Math.sin(t / 620 + i * 2);
        fermi &&= [c.su, c.x, c.y, c.piega].every((m) => Math.abs(m.meta - m.v) < 0.004 && Math.abs(m.d) < 0.001);
        c.posto.style.transform = `translateY(${(Math.max(0, 1 - c.su.v) * 100).toFixed(2)}%)`;
        c.lente.disegna(c);
      });
      return !fermi;
    });
    const posti = Object.keys(TESTE).map((nome) => $(`.${nome}`, soglia));
    pronte(posti.map((e) => $("img", e))).then(() => {
      for (const posto of posti) {
        const m = TESTE[posto.className];
        const l = lente($("img", posto), m);
        if (!l) continue;
        $("img", posto).style.visibility = "hidden";
        posto.append(l.tela);
        posto.style.transform = "translateY(100%)";
        cani.push({ m, posto, lente: l, su: molla(), x: molla(), y: molla(), piega: molla(), fiato: 0 });
        posto.addEventListener("click", () => {
          chiamati = performance.now();
          sveglia();
        });
      }
      soglia.classList.add("pronta");
      if (cani.length) sveglia();
    });
    const segui = (e) => {
      mano = [e.clientX, e.clientY];
      manoT = performance.now();
      if (cani.length) sveglia();
    };
    // lo sguardo segue la pagina che scorre
    for (const quando of ["scroll", "resize"]) addEventListener(quando, () => cani.length && sveglia(), { passive: true });
    addEventListener("pointermove", segui, { passive: true });
    addEventListener("pointerdown", segui, { passive: true });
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

  /* --- chi dorme: la riga cede sotto il peso, respira con lui una volta e si ferma; se lo si tocca, sospira --- */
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
      if (!L) return false;
      if (quieto || !inizio) {
        posa(t);
        return false;
      }
      const s = Math.max(0, t - inizio) / 1000;
      sale = s / 1.3;
      // il peso arriva quando il cane è salito quasi tutto
      if (s > 0.95) {
        v = (v + (1 - cede) * 0.02) * 0.93;
        cede += v;
      }
      const respiro = Math.sin(limita((s - 2) / 2.6) * Math.PI) ** 2;
      const lungo = sospiro ? Math.sin(limita((t - sospiro) / 3200) * Math.PI) : 0;
      fiato = respiro + lungo * 2.4;
      if (onda && t - onda.t > 3500) onda = null;
      if (sospiro && t - sospiro > 3200) sospiro = 0;
      const fermo = s > 4.6 && !onda && !sospiro && Math.abs(1 - cede) < 0.002 && Math.abs(v) < 0.0005;
      if (fermo) cede = 1;
      posa(t);
      return !fermo;
    });
    pronte([$("img", sonno)]).then(() => {
      new ResizeObserver(() => {
        misura();
        posa(performance.now());
      }).observe(sonno);
      sonno.classList.add("pronta");
      if (quieto) return;
      quandoSiVede(sonno, 0.45, () => {
        inizio = performance.now() + 500; // prima sale il titolo
        sveglia();
      });
    });
    if (!quieto) {
      // il titolo passa davanti al cane e si prende la mano: si guarda dov'è, non che cosa tocca
      let sopra = false;
      const tocca = (e) => {
        const q = cane.getBoundingClientRect();
        const prima = sopra;
        sopra = e.type !== "pointerleave" && e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom;
        if (!sopra || (prima && e.type === "pointermove") || !inizio || onda) return;
        onda = { x: e.clientX - sonno.getBoundingClientRect().left, t: performance.now() };
        sospiro ||= onda.t;
        sveglia();
      };
      for (const quando of ["pointermove", "pointerdown", "pointerleave"]) sonno.parentNode.addEventListener(quando, tocca);
    }
  }
})();
