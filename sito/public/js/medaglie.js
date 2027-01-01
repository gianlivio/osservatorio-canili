/* Il titolo dei gestori: medagliette da collare infilate in un cordino. Scorrono dentro da destra, si urtano, dondolano;
   la mano le spinge, un tocco le fa girare. Con «riduci movimento» restano appese e ferme. */
(() => {
  const { $, $$, limita, quieto } = Sito;
  const titolo = $(".appeso");
  const pezzi = $$(".med", titolo);
  const facce = pezzi.map((e) => $(".disco", e));
  const filo = $(".filo path", titolo);
  const n = pezzi.length;
  let D = 0; // diametro
  let passo = 0; // da un foro all'altro
  let braccio = 0; // dal cordino al centro del disco
  let inizioX = 0;
  let L = 0;
  const m = pezzi.map(() => ({ x: 0, vx: 0, a: 0, va: 0, g: 0, vg: 0, y: 0, vy: 0, dentro: quieto }));
  const pancia = (x) => 4 * D * 0.13 * (x / L) * (1 - x / L);

  const misura = () => {
    const r = titolo.parentNode.getBoundingClientRect();
    D = facce[0].offsetWidth;
    L = r.width;
    const posti = pezzi.map((e) => e.offsetLeft + e.offsetWidth / 2);
    passo = posti[1] - posti[0];
    inizioX = posti[0];
    braccio = D * 0.68;
  };
  const posa = () => {
    let d = `M0 0`;
    const nodi = [[0, 0]];
    m.forEach((q, i) => {
      const x = inizioX + i * passo + q.x;
      const y = pancia(limita(x, 0, L)) + q.y;
      if (x < L) nodi.push([x, y]);
      pezzi[i].style.transform = `translate(${q.x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-q.a).toFixed(4)}rad)`;
      // il giro su sé stessa: il disco si stringe, mostra il taglio, poi l'altra faccia
      const c = Math.cos(q.g);
      facce[i].style.setProperty("--largo", Math.max(0.02, Math.abs(c)).toFixed(3));
      facce[i].style.setProperty("--taglio", `${(-Math.sin(q.g) * Math.sign(c) * D * 0.055).toFixed(2)}px`);
      facce[i].classList.toggle("rovescio", c < 0);
      // la luce sta ferma e la medaglietta no: il riflesso scorre
      facce[i].style.setProperty("--luce", `${(50 + Math.sin(q.g + 0.5) * 60 + q.a * 130).toFixed(1)}%`);
    });
    nodi.push([L, 0]);
    for (let i = 1; i < nodi.length; i++) {
      const [a, b] = [nodi[i - 1], nodi[i]];
      const c = (b[0] - a[0]) * 0.4;
      // tangenti orizzontali ai fori, morbide agli estremi
      d += `C${(a[0] + c).toFixed(1)} ${(a[1] + (i === 1 ? c * 0.12 : 0)).toFixed(1)} ${(b[0] - c).toFixed(1)} ${(b[1] + (i === nodi.length - 1 ? c * 0.12 : 0)).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    }
    filo.setAttribute("d", d);
  };

  document.fonts.ready.then(() => {
    misura();
    titolo.classList.add("pronto");
    new ResizeObserver(() => {
      misura();
      posa();
    }).observe(titolo);
    if (quieto) return posa();

    let giro = 0;
    let visto = true;
    let inizio = 0;
    let prima = 0;
    for (const q of m) q.x = L;
    const fai = () => {
      for (const [i, q] of m.entries()) {
        if (!q.dentro) continue;
        // il foro scorre sul cordino fino al suo posto, e frenando fa dondolare il disco
        const v = q.vx;
        q.vx = (q.vx - q.x * 0.006) * 0.905;
        q.x += q.vx;
        q.va += -((q.vx - v) / braccio) * Math.cos(q.a) * 0.6 - 0.0105 * Math.sin(q.a);
        q.va *= 0.983;
        q.a += q.va;
        if (Math.abs(q.a) > 1.15) {
          q.a = 1.15 * Math.sign(q.a);
          q.va *= -0.3;
        }
        q.vg = (q.vg - 0.011 * Math.sin(q.g)) * 0.972;
        q.g += q.vg;
        const vicini = ((m[i - 1]?.y ?? 0) + (m[i + 1]?.y ?? 0)) / 2;
        q.vy = (q.vy + (vicini - q.y) * 0.12 - q.y * 0.05) * 0.93;
      }
      for (const q of m) q.y += q.vy;
      // gli urti: stesso peso, si scambiano la velocità
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < n - 1; i++) {
          const [p, q] = [m[i], m[i + 1]];
          if (!p.dentro || !q.dentro) continue;
          const spazio = passo + q.x - p.x + braccio * (Math.sin(q.a) - Math.sin(p.a)) - D;
          if (spazio >= 0) continue;
          const sposta = -spazio / braccio / 2;
          p.a -= sposta;
          q.a += sposta;
          const urto = p.va - q.va;
          if (urto > 0) {
            p.va -= urto * 0.9;
            q.va += urto * 0.9;
            if (urto > 0.012) {
              p.vg -= urto * 0.5;
              q.vg += urto * 0.9;
            }
          }
        }
    };
    const passa = (t) => {
      giro = 0;
      if (!visto) return;
      inizio ||= t;
      m.forEach((q, i) => {
        if (q.dentro || t - inizio < 350 + i * 130) return;
        q.dentro = true;
        q.x = L - inizioX - i * passo + D;
        q.a = 0.5;
      });
      // stesso passo a 60 e a 120 fotogrammi
      let volte = prima ? Math.min(4, Math.round((t - prima) / 8.33)) : 2;
      if (!volte && !prima) volte = 1;
      if (volte) prima = t;
      resto += volte;
      for (; resto >= 2; resto -= 2) fai();
      posa();
      if (m.some((q) => !q.dentro || Math.abs(q.va) + Math.abs(q.vg) > 0.0006 || Math.abs(Math.sin(q.a)) + Math.abs(Math.sin(q.g / 2)) > 0.006 || Math.abs(q.x) > 0.3 || Math.abs(q.vy) > 0.02)) giro = requestAnimationFrame(passa);
      else prima = 0;
    };
    let resto = 0;
    const sveglia = () => {
      if (giro || !visto) return;
      prima = 0;
      giro = requestAnimationFrame(passa);
    };
    new IntersectionObserver(([v]) => {
      visto = v.isIntersecting;
      sveglia();
    }).observe(titolo);

    let mano = null;
    titolo.addEventListener("pointermove", (e) => {
      const r = titolo.getBoundingClientRect();
      const qui = [e.clientX - r.left, e.clientY - r.top];
      if (mano) {
        const dx = limita(qui[0] - mano[0], -60, 60);
        const dy = limita(qui[1] - mano[1], -60, 60);
        m.forEach((q, i) => {
          const x = inizioX + i * passo + q.x + braccio * Math.sin(q.a);
          const y = pancia(x) + braccio * Math.cos(q.a);
          const d = Math.hypot(qui[0] - x, qui[1] - y) / (D * 0.5);
          if (d > 1) return;
          q.va = limita(q.va + (dx / D) * 0.055, -0.16, 0.16);
          q.vg = limita(q.vg + (Math.abs(dy) / D) * 0.05 * Math.sign(qui[0] - x), -0.4, 0.4);
        });
        sveglia();
      }
      mano = qui;
    });
    titolo.addEventListener("pointerleave", () => (mano = null));
    pezzi.forEach((e, i) =>
      e.addEventListener("click", (c) => {
        const r = e.getBoundingClientRect();
        m[i].vg += c.clientX < r.left + r.width / 2 ? -0.42 : 0.42;
        m[i].vy += 3;
        sveglia();
      }),
    );
    // scorrendo la pagina il cordino sobbalza
    let y = scrollY;
    addEventListener(
      "scroll",
      () => {
        const d = limita((scrollY - y) / 60, -1, 1);
        y = scrollY;
        m.forEach((q, i) => {
          q.va += d * 0.008 * (i % 2 ? 1 : -1);
          q.vy -= d * 0.5;
        });
        sveglia();
      },
      { passive: true },
    );
    posa();
    sveglia();
  });
})();
