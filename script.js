/* =========================================================
   CV Marketing Digital — interactions
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Reveal au scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
          triggerContent(e.target);
        }
      });
    }, { threshold: 0.16 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => { el.classList.add('in'); triggerContent(el); });
  }

  // Déclenche les animations internes selon le bloc entrant
  function triggerContent(node) {
    node.querySelectorAll('.kpi__num').forEach(animateCounter);
    if (node.querySelector('.skill')) animateSkills(node);
  }

  /* ---------- 2. Compteurs KPI ---------- */
  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target   = parseFloat(el.dataset.count) || 0;
    const suffix   = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const dur      = 1400;
    const start    = performance.now();

    function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const val = target * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    if (reduceMotion) { el.textContent = target.toFixed(decimals) + suffix; return; }
    requestAnimationFrame(step);
  }

  /* ---------- 3. Barres de compétences ---------- */
  function animateSkills(scope) {
    scope.querySelectorAll('.skill').forEach((skill) => {
      if (skill.dataset.done) return;
      skill.dataset.done = '1';
      const level = Math.max(0, Math.min(100, parseInt(skill.dataset.level, 10) || 0));
      const fill  = skill.querySelector('.bar i');
      const valEl = skill.querySelector('.skill__val');

      requestAnimationFrame(() => { fill.style.width = level + '%'; });

      if (reduceMotion) { valEl.textContent = level + '%'; return; }
      const dur = 1300, start = performance.now();
      (function count(now) {
        const p = Math.min((now - start) / dur, 1);
        valEl.textContent = Math.round(level * p) + '%';
        if (p < 1) requestAnimationFrame(count);
      })(performance.now());
    });
  }

  /* ---------- 4. Courbe de croissance (signature) ---------- */
  const linePath = document.getElementById('linePath');
  const areaPath = document.getElementById('areaPath');
  const dot      = document.getElementById('dot');
  const deltaEl  = document.getElementById('chartDelta');

  if (linePath && areaPath) {
    const W = 260, H = 120, pad = 8;
    // Points normalisés (tendance croissante avec variation)
    const raw = [0.15, 0.28, 0.22, 0.4, 0.52, 0.48, 0.66, 0.74, 0.9];
    const n = raw.length;
    const pts = raw.map((v, i) => {
      const x = pad + (i / (n - 1)) * (W - pad * 2);
      const y = H - pad - v * (H - pad * 2);
      return [x, y];
    });

    // Courbe lissée (Catmull-Rom -> Bézier)
    function smoothPath(p) {
      let d = `M ${p[0][0]},${p[0][1]}`;
      for (let i = 0; i < p.length - 1; i++) {
        const p0 = p[i === 0 ? 0 : i - 1];
        const p1 = p[i];
        const p2 = p[i + 1];
        const p3 = p[i + 2 < p.length ? i + 2 : i + 1];
        const c1x = p1[0] + (p2[0] - p0[0]) / 6;
        const c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const c2x = p2[0] - (p3[0] - p1[0]) / 6;
        const c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
      }
      return d;
    }

    const lineD = smoothPath(pts);
    linePath.setAttribute('d', lineD);
    areaPath.setAttribute('d', lineD + ` L ${pts[n-1][0]},${H} L ${pts[0][0]},${H} Z`);

    const last = pts[n - 1];
    dot.setAttribute('cx', last[0]);
    dot.setAttribute('cy', last[1]);

    // Animation de tracé
    if (!reduceMotion) {
      const len = linePath.getTotalLength();
      linePath.style.strokeDasharray = len;
      linePath.style.strokeDashoffset = len;
      areaPath.style.opacity = 0;
      dot.style.opacity = 0;

      const chartWrap = document.querySelector('.hero__chart');
      const drawObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          linePath.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(.4,.8,.2,1)';
          linePath.style.strokeDashoffset = 0;
          setTimeout(() => {
            areaPath.style.transition = 'opacity .8s ease';
            areaPath.style.opacity = 1;
            dot.style.transition = 'opacity .5s ease';
            dot.style.opacity = 1;
          }, 900);
          animateDelta();
          drawObserver.disconnect();
        });
      }, { threshold: 0.3 });
      drawObserver.observe(chartWrap);
    } else {
      deltaEl.textContent = '+68%';
    }

    function animateDelta() {
      const target = 68, dur = 1600, start = performance.now();
      (function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        deltaEl.textContent = '+' + Math.round(target * p) + '%';
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    }
  }

  /* ---------- 5. Tilt léger sur les cartes vision ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(700px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- 6. Bouton PDF ---------- */
  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', (e) => { e.preventDefault(); window.print(); });
  }
})();
