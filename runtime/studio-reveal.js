window.__NK24_LAZY_REVEAL__ = function(ctx, instant = false) {
  const { findActiveShell, getState, clearRevealRaf } = ctx;

  function triggerSketchBloomReveal(instant = false) {
    const st = getState();
    const shell = findActiveShell();
    const canvas = document.getElementById('agy-sketch-reveal-canvas');
    const mediaWrap = document.getElementById('agy-live-media-wrap');
    const videoEl = document.getElementById('agy-live-bg-video');
    const imgEl = document.getElementById('agy-live-bg-img');

    clearRevealRaf();

    const resumeBgVideo = () => {
      if (st.wpEnabled && st.wpMode === 'video' && videoEl && videoEl.style.display !== 'none' && !document.hidden) {
        videoEl.play().catch(() => {});
      }
    };

    if (!st.wpEnabled) {
      if (shell) shell.classList.remove('agy-revealing');
      if (canvas) canvas.style.display = 'none';
      return;
    }

    if (instant || !st.sketchReveal) {
      if (shell) shell.classList.remove('agy-revealing');
      if (mediaWrap) {
        mediaWrap.style.opacity = '1';
        mediaWrap.style.clipPath = 'none';
      }
      if (canvas) canvas.style.display = 'none';
      resumeBgVideo();
      return;
    }

    const activeMedia =
      st.wpMode === 'video' && videoEl && videoEl.style.display !== 'none'
        ? videoEl
        : (imgEl && imgEl.style.display !== 'none' ? imgEl : null);
    if (!activeMedia || !canvas) {
      if (shell) shell.classList.remove('agy-revealing');
      if (mediaWrap) {
        mediaWrap.style.opacity = '1';
        mediaWrap.style.clipPath = 'none';
      }
      resumeBgVideo();
      return;
    }

    // Hold video playback still until the black -> white global bloom completes
    const isVideo = st.wpMode === 'video' && videoEl && videoEl.style.display !== 'none';
    if (isVideo) {
      try {
        videoEl.pause();
      } catch {}
    }

    const rect = shell.getBoundingClientRect();
    const viewW = Math.max(320, Math.round(rect.width || window.innerWidth));
    const viewH = Math.max(240, Math.round(rect.height || window.innerHeight));
    const cw = Math.max(220, Math.round(viewW * 0.45));
    const ch = Math.max(140, Math.round(viewH * 0.45));
    canvas.width = cw;
    canvas.height = ch;

    const c2d = canvas.getContext('2d');
    if (!c2d) {
      if (shell) shell.classList.remove('agy-revealing');
      resumeBgVideo();
      return;
    }

    canvas.style.display = 'block';
    canvas.style.opacity = '1';
    if (shell) shell.classList.add('agy-revealing');
    if (mediaWrap) {
      mediaWrap.style.opacity = '1';
      mediaWrap.style.clipPath = 'none';
    }

    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const maxR = Math.hypot(cx, cy) * 1.25;
    const STEPS = 72;

    // Organic ink/watercolor lobes spreading white over black
    const lobes = [
      { ox: 0, oy: 0, delay: 0.0, speed: 1.0, seed: 1.3 },
      { ox: -cw * 0.16, oy: -ch * 0.09, delay: 0.08, speed: 0.92, seed: 2.9 },
      { ox: cw * 0.17, oy: ch * 0.10, delay: 0.13, speed: 0.90, seed: 4.4 },
      { ox: -cw * 0.10, oy: ch * 0.16, delay: 0.18, speed: 0.85, seed: 6.1 },
      { ox: cw * 0.12, oy: -ch * 0.15, delay: 0.22, speed: 0.83, seed: 7.7 }
    ];

    function traceOrganicLobe(lx, ly, baseR, p, seed) {
      c2d.beginPath();
      for (let i = 0; i <= STEPS; i++) {
        const theta = (i / STEPS) * Math.PI * 2;
        const wave =
          Math.sin(theta * 4 + seed + p * 1.3) * 0.10 +
          Math.cos(theta * 9 - seed * 1.6 + p * 0.8) * 0.055 +
          Math.sin(theta * 14 + seed * 2.1) * 0.028;
        const r = Math.max(2, baseR * (1 + wave));
        const x = lx + Math.cos(theta) * r;
        const y = ly + Math.sin(theta) * r;
        if (i === 0) c2d.moveTo(x, y);
        else c2d.lineTo(x, y);
      }
      c2d.closePath();
    }

    const duration = 3200; // 0..0.62: black -> full white bloom, 0.62..1.0: white fades into moving video
    const split = 0.62;
    const startMs = performance.now();
    const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    let videoStarted = false;

    function frame(now) {
      const elapsed = now - startMs;
      const p = Math.min(1, elapsed / duration);

      c2d.globalCompositeOperation = 'source-over';
      c2d.clearRect(0, 0, cw, ch);

      if (p < split) {
        // Phase 1: Pure black base, then organic white bloom spreads globally
        const bp = p / split;
        c2d.fillStyle = '#000000';
        c2d.fillRect(0, 0, cw, ch);

        for (const lb of lobes) {
          const lp = Math.max(0, Math.min(1, (bp - lb.delay) / (1 - lb.delay)));
          if (lp <= 0) continue;
          const r = easeInOutCubic(lp) * maxR * lb.speed;
          const g = c2d.createRadialGradient(cx + lb.ox, cy + lb.oy, r * 0.45, cx + lb.ox, cy + lb.oy, r * 1.08);
          g.addColorStop(0, 'rgba(255, 255, 255, 1)');
          g.addColorStop(0.75, 'rgba(255, 255, 255, 0.92)');
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          c2d.fillStyle = g;
          traceOrganicLobe(cx + lb.ox, cy + lb.oy, r, bp, lb.seed);
          c2d.fill();
        }
      } else {
        // Phase 2: Full white reached -> start moving video, then dissolve white smoothly
        if (!videoStarted) {
          videoStarted = true;
          if (shell) shell.classList.remove('agy-revealing');
          resumeBgVideo();
        }
        const fp = (p - split) / (1 - split);
        const whiteAlpha = Math.max(0, 1 - easeInOutCubic(fp));
        if (whiteAlpha > 0.005) {
          c2d.fillStyle = `rgba(255, 255, 255, ${whiteAlpha.toFixed(3)})`;
          c2d.fillRect(0, 0, cw, ch);
        }
      }

      if (p < 1) {
        window.__AGY_REVEAL_RAF__ = requestAnimationFrame(frame);
      } else {
        window.__AGY_REVEAL_RAF__ = 0;
        if (!videoStarted) resumeBgVideo();
        if (shell) shell.classList.remove('agy-revealing');
        canvas.style.display = 'none';
      }
    }

    window.__AGY_REVEAL_RAF__ = requestAnimationFrame(frame);
  }

  return triggerSketchBloomReveal(instant);
};
