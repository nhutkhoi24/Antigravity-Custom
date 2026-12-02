window.__NK24_LAZY_INTRO__ = function(ctx, forceReplay = false) {
  const {
    getState,
    resolveMediaUrl,
    clearBootTimers,
    stopBootAudio,
    teardownBootOverlay,
    scheduleRevealWhenReady,
  } = ctx;

  function mountBootSequence(forceReplay = false) {
    const st = getState();
    if (!forceReplay && !st.bootIntro) {
      return;
    }
    window.__AGY_BOOT_PLAYED__ = true;
    teardownBootOverlay();

    if (window.__AGY_BOOT_RAF__) {
      cancelAnimationFrame(window.__AGY_BOOT_RAF__);
      window.__AGY_BOOT_RAF__ = 0;
    }

    const introVideoUrl = resolveMediaUrl('assets/intro-anime.mp4');

    const bootStyle = document.createElement('style');
    bootStyle.id = 'agy-boot-styles';
    bootStyle.textContent = `
      #agy-boot-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        background: #000000;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        user-select: none;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay.done {
        opacity: 0;
        pointer-events: none;
      }
      #agy-boot-overlay.done.instant {
        display: none;
        transition: none;
      }

      #agy-boot-overlay .bw-video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        z-index: 1;
        filter: grayscale(100%) contrast(1.25) brightness(0.68);
        opacity: 0;
        transform: scale(1.06);
        transition: opacity 0.8s ease, transform 4.5s cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: none;
      }
      #agy-boot-overlay .bw-video.ready {
        opacity: 0.82;
        transform: scale(1);
      }

      #agy-boot-overlay .bw-vignette {
        position: absolute;
        inset: 0;
        z-index: 2;
        background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0.18) 25%, rgba(0,0,0,0.86) 100%);
        pointer-events: none;
      }

      #agy-boot-overlay .bw-letterbox-top,
      #agy-boot-overlay .bw-letterbox-bot {
        position: absolute;
        left: 0;
        right: 0;
        height: 36px;
        background: #000000;
        z-index: 12;
        pointer-events: none;
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay .bw-letterbox-top { top: 0; border-bottom: 1px solid rgba(255,255,255,0.08); }
      #agy-boot-overlay .bw-letterbox-bot { bottom: 0; border-top: 1px solid rgba(255,255,255,0.08); }
      #agy-boot-overlay.done .bw-letterbox-top { transform: translateY(-100%); }
      #agy-boot-overlay.done .bw-letterbox-bot { transform: translateY(100%); }

      #agy-boot-overlay .bw-top-tag {
        position: absolute;
        top: 11px;
        left: 28px;
        z-index: 15;
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.32em;
        color: rgba(255, 255, 255, 0.52);
        text-transform: uppercase;
        opacity: 0;
        animation: bwTagFade 3.8s ease 0.1s forwards;
      }
      @keyframes bwTagFade {
        0% { opacity: 0; }
        18% { opacity: 1; }
        84% { opacity: 1; }
        100% { opacity: 0; }
      }

      #agy-boot-overlay .bw-skip {
        position: absolute;
        bottom: 48px;
        right: 28px;
        z-index: 20;
        background: rgba(12, 12, 14, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 999px;
        color: rgba(255, 255, 255, 0.74);
        padding: 5px 14px;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.16em;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      #agy-boot-overlay .bw-skip:hover {
        color: #000000;
        background: #ffffff;
        border-color: #ffffff;
      }

      #agy-boot-overlay .bw-center {
        position: relative;
        z-index: 8;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 24px 32px;
      }

      #agy-boot-overlay .bw-emblem {
        width: 78px;
        height: 78px;
        margin-bottom: 18px;
        opacity: 0;
        transform: scale(0.86);
        animation: bwEmblemIn 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards;
        filter: drop-shadow(0 0 22px rgba(255, 255, 255, 0.42));
      }
      @keyframes bwEmblemIn {
        to { opacity: 1; transform: scale(1); }
      }
      #agy-boot-overlay .bw-rib {
        stroke-dasharray: 260;
        stroke-dashoffset: 260;
      }
      #agy-boot-overlay .bw-rib-1 { animation: bwDraw 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards; }
      #agy-boot-overlay .bw-rib-2 { animation: bwDraw 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.42s forwards; }
      #agy-boot-overlay .bw-rib-3 { animation: bwDraw 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0.60s forwards; }
      @keyframes bwDraw { to { stroke-dashoffset: 0; } }

      #agy-boot-overlay .bw-title {
        font-size: clamp(28px, 4.6vw, 54px);
        font-weight: 900;
        letter-spacing: 0.44em;
        padding-left: 0.44em;
        color: #ffffff;
        text-shadow: 0 2px 28px rgba(0, 0, 0, 0.9), 0 0 32px rgba(255, 255, 255, 0.38);
        opacity: 0;
        animation: bwTitleIn 1.35s cubic-bezier(0.22, 1, 0.36, 1) 0.75s forwards;
      }
      @keyframes bwTitleIn {
        from { opacity: 0; letter-spacing: 0.64em; padding-left: 0.64em; filter: blur(6px); }
        to { opacity: 1; letter-spacing: 0.28em; padding-left: 0.28em; filter: blur(0px); }
      }

      #agy-boot-overlay .bw-bar {
        width: 180px;
        height: 2px;
        margin: 14px 0 12px 0;
        background: linear-gradient(90deg, transparent, #ffffff, transparent);
        box-shadow: 0 0 14px rgba(255, 255, 255, 0.75);
        transform: scaleX(0);
        animation: bwBarIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) 1.05s forwards;
      }
      @keyframes bwBarIn { to { transform: scaleX(1); } }

      #agy-boot-overlay .bw-sub {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.38em;
        padding-left: 0.38em;
        color: rgba(244, 244, 245, 0.9);
        text-transform: uppercase;
        text-shadow: 0 2px 16px rgba(0, 0, 0, 0.95);
        opacity: 0;
        animation: bwSubIn 0.8s ease 1.3s forwards;
      }
      @keyframes bwSubIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(bootStyle);

    const overlay = document.createElement('div');
    overlay.id = 'agy-boot-overlay';
    overlay.innerHTML = `
      <video class="bw-video" id="agy-bw-video" autoplay muted loop playsinline preload="auto"></video>
      <div class="bw-vignette"></div>
      <div class="bw-letterbox-top"></div>
      <div class="bw-letterbox-bot"></div>
      <div class="bw-top-tag">MONOCHROME ANIME &middot; NHUTKHOI24</div>

      <div class="bw-center">
        <svg class="bw-emblem" viewBox="0 0 120 120" fill="none">
          <path class="bw-rib bw-rib-1" d="M20 104 L60 16" stroke="#ffffff" stroke-width="14" stroke-linecap="round" />
          <path class="bw-rib bw-rib-2" d="M60 16 L100 104" stroke="#d4d4d8" stroke-width="14" stroke-linecap="round" />
          <path class="bw-rib bw-rib-3" d="M36 74 L84 74" stroke="#ffffff" stroke-width="10" stroke-linecap="round" />
        </svg>
        <div class="bw-title">ANTIGRAVITY MOD</div>
        <div class="bw-bar"></div>
        <div class="bw-sub">BY NHUTKHOI24</div>
      </div>

      <button class="bw-skip" id="agy-boot-skip" type="button">SKIP [ESC]</button>
    `;
    document.body.appendChild(overlay);

    const vid = document.getElementById('agy-bw-video');
    if (vid && introVideoUrl) {
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.src = introVideoUrl;
      const showVid = () => {
        vid.classList.add('ready');
        vid.play().catch(() => {});
      };
      vid.onloadeddata = showVid;
      vid.oncanplay = showVid;
      vid.play().catch(() => {});
    }

    function playCinemaChime() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ac = window.__AGY_BOOT_AUDIOCONTEXT__ || new AudioCtx();
        window.__AGY_BOOT_AUDIOCONTEXT__ = ac;
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        const now = ac.currentTime;
        const hit = (offset, fStart, fEnd, dur, peak) => {
          const osc = ac.createOscillator();
          const sub = ac.createOscillator();
          const filter = ac.createBiquadFilter();
          const gain = ac.createGain();
          osc.type = 'triangle';
          sub.type = 'sine';
          osc.frequency.setValueAtTime(fStart, now + offset);
          osc.frequency.exponentialRampToValueAtTime(fEnd, now + offset + dur);
          sub.frequency.setValueAtTime(fStart * 0.5, now + offset);
          sub.frequency.exponentialRampToValueAtTime(fEnd * 0.5, now + offset + dur);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(480, now + offset);
          filter.frequency.exponentialRampToValueAtTime(95, now + offset + dur);
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.linearRampToValueAtTime(peak, now + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
          osc.connect(filter);
          sub.connect(filter);
          filter.connect(gain);
          gain.connect(ac.destination);
          osc.start(now + offset);
          sub.start(now + offset);
          osc.stop(now + offset + dur + 0.03);
          sub.stop(now + offset + dur + 0.03);
        };
        hit(0.08, 114, 60, 0.24, 0.18);
        hit(0.32, 146, 48, 1.45, 0.24);
      } catch {}
    }

    function finishBoot(instant = false) {
      clearBootTimers();
      window.__AGY_BOOT_FINISHED__ = true;
      if (vid) {
        try { vid.pause(); } catch {}
      }
      if (instant) {
        stopBootAudio();
        overlay.classList.add('done', 'instant');
        scheduleRevealWhenReady(false);
        return;
      }
      overlay.classList.add('done');
      scheduleRevealWhenReady(false);
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
        if (vid) {
          vid.removeAttribute('src');
          vid.load();
        }
        overlay.style.display = 'none';
      }, 680));
    }

    playCinemaChime();

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      finishBoot(false);
    }, 4200));

    document.getElementById('agy-boot-skip').addEventListener('click', () => finishBoot(true));

    window.__AGY_BOOT_KEYDOWN__ = (e) => {
      if (overlay.classList.contains('done')) return;
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        finishBoot(true);
      }
    };
    window.addEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
  }

  return mountBootSequence(forceReplay);
};
