/* AURA GT - scroll-driven frame-sequence engine (scrollytelling) */
(() => {
  const SEQS = {
    hero:    { frames: 120, dir: 'frames/hero',    canvas: document.getElementById('canvas-hero') },
    explode: { frames: 72,  dir: 'frames/explode', canvas: document.getElementById('canvas-explode') }
  };
  const pad = n => String(n).padStart(3, '0');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {};
  for (const key of Object.keys(SEQS)) {
    state[key] = { images: [], loaded: 0, current: 0, target: 0, ready: false };
  }

  const loaderFill = document.getElementById('loader-fill');
  const loaderPct = document.getElementById('loader-pct');
  const loader = document.getElementById('loader');

  function loadSeq(key, onProgress) {
    const seq = SEQS[key], st = state[key];
    return new Promise(resolve => {
      let done = 0;
      for (let i = 0; i < seq.frames; i++) {
        const img = new Image();
        img.src = `${seq.dir}/f-${pad(i)}.webp`;
        img.onload = img.onerror = () => {
          done++; st.loaded = done;
          if (onProgress) onProgress(done / seq.frames);
          if (done === seq.frames) { st.ready = true; resolve(); }
        };
        st.images[i] = img;
      }
    });
  }

  function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
  }

  function draw(key, idx) {
    const seq = SEQS[key], st = state[key];
    const img = st.images[idx];
    if (!img || !img.complete || !img.naturalWidth) return;
    const canvas = seq.canvas;
    fitCanvas(canvas);
    const ctx = canvas.getContext('2d');
    const cw = canvas.width, ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // cover fit, softened on portrait screens so the subject stays in frame
    let scale = Math.max(cw / iw, ch / ih);
    if (cw < ch) scale = Math.min(scale, (cw / iw) * 1.35);
    const dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  // scroll progress of a track section: 0 when its stage hits viewport top, 1 at track end
  function trackProgress(trackEl) {
    const rect = trackEl.getBoundingClientRect();
    const total = trackEl.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    const p = -rect.top / total;
    return Math.max(0, Math.min(1, p));
  }

  const tracks = {};
  document.querySelectorAll('.track').forEach(t => { tracks[t.dataset.seq] = t; });

  const overlayHero = document.querySelector('.overlay-hero');
  const overlayExplode = document.querySelector('.overlay-explode');
  const scrollHint = document.querySelector('.scroll-hint');

  function tick() {
    for (const key of Object.keys(SEQS)) {
      const st = state[key];
      if (!st.ready) continue;
      const seq = SEQS[key];
      const p = reduced ? 0 : trackProgress(tracks[key]);
      st.target = p * (seq.frames - 1);
      // ease toward target for butter-smooth motion
      st.current += (st.target - st.current) * 0.14;
      if (Math.abs(st.target - st.current) < 0.01) st.current = st.target;
      draw(key, Math.round(st.current));

      if (key === 'hero') {
        // headline fades out across first 30% of the drive
        const fade = 1 - Math.min(1, p / 0.3);
        overlayHero.style.opacity = fade;
        overlayHero.style.transform = `translateY(${p * -60}px)`;
        scrollHint.style.opacity = 1 - Math.min(1, p / 0.08);
      } else {
        // "Every part, designed." fades in mid-sequence
        const o = Math.max(0, Math.min(1, (p - 0.35) / 0.25));
        overlayExplode.style.opacity = o;
        overlayExplode.style.transform = `translateY(${(1 - o) * 40}px)`;
      }
    }
    requestAnimationFrame(tick);
  }

  // boot: hero frames with progress, then explode in background
  loadSeq('hero', f => {
    const pct = Math.round(f * 100);
    loaderFill.style.width = pct + '%';
    loaderPct.textContent = pct + '%';
  }).then(() => {
    loader.classList.add('done');
    draw('hero', 0);
    requestAnimationFrame(tick);
    loadSeq('explode').then(() => draw('explode', 0));
  });

  window.addEventListener('resize', () => {
    for (const key of Object.keys(SEQS)) {
      if (state[key].ready) draw(key, Math.round(state[key].current));
    }
  });
})();
