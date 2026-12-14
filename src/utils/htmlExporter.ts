import { COLOR_PALETTES, NapierClockState } from '../types/studio';

export function generateStandaloneHtml(state: NapierClockState): string {
  if (state.sceneMode === 'blackhole') {
    return generateBlackholeStandaloneHtml(state);
  }
  if (state.sceneMode === 'raindrop') {
    return generateRaindropStandaloneHtml(state);
  }
  if (state.sceneMode === 'aurora') {
    return generateAuroraStandaloneHtml(state);
  }
  if (state.sceneMode === 'galaxy') {
    return generateGalaxyStandaloneHtml(state);
  }
  if (state.sceneMode === 'abyssal') {
    return generateAbyssalStandaloneHtml(state);
  }
  return generateBonfireStandaloneHtml(state);
}

function generateBlackholeStandaloneHtml(state: NapierClockState): string {
  const palette =
    COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[0];
  const fontStack =
    state.clockFont === 'serif'
      ? "'Cormorant Garamond', 'Shippori Mincho', Georgia, serif"
      : state.clockFont === 'mono'
      ? "'IBM Plex Mono', monospace"
      : "'Outfit', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', sans-serif";

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="2.718 事象の地平線" />
  <meta name="theme-color" content="${palette.canvasBg}" />
  <title>2.718 事象の地平線と重力レンズのブラックホール時計 — Singularity_horizon</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${palette.canvasBg}; color: #f8fafc; overflow: hidden; font-family: ${fontStack}; user-select: none; }
    canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; cursor: pointer; }
  </style>
</head>
<body>
  <canvas id="singularity"></canvas>
  <script>
    const canvas = document.getElementById('singularity');
    const ctx = canvas.getContext('2d');
    const LENSING = ${(state.blackholeLensing ?? 0.9).toFixed(2)};
    const DOPPLER = ${(state.blackholeDopplerBeam ?? 0.86).toFixed(2)};
    const PARTICLE_COUNT = ${Math.min(1800, state.blackholeAccretionParticles ?? 2800)};

    let w = window.innerWidth, h = window.innerHeight;
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * window.devicePixelRatio;
      canvas.height = h * window.devicePixelRatio;
    };
    window.addEventListener('resize', resize);
    resize();

    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      r: 82 + Math.pow(Math.random(), 1.35) * 260,
      angle: Math.random() * Math.PI * 2,
      tilt: (Math.random() - 0.5) * 0.24,
      size: 1 + Math.random() * 2.2
    }));
    const bursts = [];

    window.addEventListener('pointerdown', (e) => {
      bursts.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.95 });
    });

    function draw(now) {
      requestAnimationFrame(draw);
      const t = now * 0.001;
      const dpr = window.devicePixelRatio;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '${palette.canvasBg}';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.5;

      // Upper & lower Einstein gravitational lensing arches
      ctx.save();
      ctx.translate(cx, cy);
      const einsteinGrad = ctx.createRadialGradient(0, 0, 62, 0, 0, 175 * LENSING);
      einsteinGrad.addColorStop(0, '${palette.secondary}88');
      einsteinGrad.addColorStop(0.45, '${palette.primary}55');
      einsteinGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = einsteinGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 175 * LENSING, 0, Math.PI * 2);
      ctx.fill();

      // Keplerian accretion disk particles with Doppler beaming
      for (const p of particles) {
        const omega = 18 / Math.pow(p.r, 1.15);
        p.angle += omega * 0.016;
        const x = Math.cos(p.angle) * p.r;
        const y = Math.sin(p.angle) * p.r * 0.28 + Math.sin(p.angle * 2) * p.r * p.tilt * 0.15;
        const dopplerBoost = 1 - Math.cos(p.angle) * 0.45 * DOPPLER;
        ctx.fillStyle = x < 0 ? '${palette.secondary}' : '${palette.primary}';
        ctx.globalAlpha = Math.min(1, 0.35 * dopplerBoost);
        ctx.fillRect(x, y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Schwarzschild Event Horizon Shadow (Rs = 2GM/c^2) & Photon Sphere (Rph = 1.5 Rs)
      ctx.beginPath();
      ctx.arc(0, 0, 64, 0, Math.PI * 2);
      ctx.fillStyle = '#010103';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '${palette.secondary}';
      ctx.stroke();
      ctx.restore();

      // Gravitational wave ringdown bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.r += 3.6;
        b.alpha *= 0.96;
        ctx.strokeStyle = '${palette.accent}';
        ctx.globalAlpha = b.alpha;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        if (b.alpha < 0.02) bursts.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // Clock HUD
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 68px ' + ${JSON.stringify(fontStack)};
      ctx.fillText(hh + ':' + mm, cx, cy + 12);
      ctx.font = '400 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '${palette.primary}';
      ctx.fillText('Priority(718) = Σ(Surprise·Mystery / Logic)·e^(Your_Gravity) · :' + ss, cx, cy + 48);
      ctx.fillStyle = '${palette.secondary}';
      ctx.fillText('[CRITICAL_UPDATE]: I am the Black Hole of 718 (Status: Confirmed · Rs=2GM/c²)', cx, cy + 66);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  </script>
</body>
</html>`;
}

function generateRaindropStandaloneHtml(state: NapierClockState): string {
  const palette =
    COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[0];
  const fontStack =
    state.clockFont === 'serif'
      ? "'Cormorant Garamond', 'Shippori Mincho', Georgia, serif"
      : state.clockFont === 'mono'
      ? "'IBM Plex Mono', monospace"
      : "'Outfit', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', sans-serif";

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="2.718 琥珀雨の温室" />
  <meta name="theme-color" content="${palette.canvasBg}" />
  <title>2.718 琥珀の雨音と発光苔のガラス温室時計 — Raindrop_terrarium</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${palette.canvasBg}; color: #f8fafc; overflow: hidden; font-family: ${fontStack}; user-select: none; }
    canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; cursor: pointer; }
  </style>
</head>
<body>
  <canvas id="terrarium"></canvas>
  <script>
    const canvas = document.getElementById('terrarium');
    const ctx = canvas.getContext('2d');
    const E = Math.E;
    const RAIN_COUNT = ${state.raindropDensity ?? 220};
    const FIREFLY_COUNT = ${state.raindropFireflyCount ?? 140};
    const MOSS_GLOW = ${(state.raindropMossGlow ?? 0.88).toFixed(2)};
    const RIPPLE_STRENGTH = ${(state.raindropRippleWave ?? 0.85).toFixed(2)};

    let w = window.innerWidth, h = window.innerHeight;
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * window.devicePixelRatio;
      canvas.height = h * window.devicePixelRatio;
    };
    window.addEventListener('resize', resize);
    resize();

    const drops = Array.from({ length: RAIN_COUNT }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: 7 + Math.random() * 6,
      len: 14 + Math.random() * 14,
      amber: i % 3 !== 0
    }));
    const ripples = [];
    const fireflies = Array.from({ length: FIREFLY_COUNT }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: 0.4 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      amber: i % 2 === 0
    }));

    window.addEventListener('pointerdown', (e) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 2, maxR: 130, alpha: 0.95, amber: Math.random() < 0.55 });
    });

    function draw(now) {
      requestAnimationFrame(draw);
      const t = now * 0.001;
      const dpr = window.devicePixelRatio;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '${palette.canvasBg}';
      ctx.fillRect(0, 0, w, h);

      // Glowing moss & pond reflection gradient
      const pondGrad = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, Math.max(w, h) * 0.55);
      pondGrad.addColorStop(0, 'rgba(16, 185, 129, ' + (0.24 * MOSS_GLOW) + ')');
      pondGrad.addColorStop(0.5, 'rgba(245, 158, 11, ' + (0.12 * MOSS_GLOW) + ')');
      pondGrad.addColorStop(1, 'rgba(4, 16, 13, 0)');
      ctx.fillStyle = pondGrad;
      ctx.fillRect(0, 0, w, h);

      // Raindrops
      for (const d of drops) {
        d.y += d.speed;
        if (d.y > h * 0.65 + Math.random() * h * 0.32) {
          if (Math.random() < 0.06 * RIPPLE_STRENGTH && ripples.length < 28) {
            ripples.push({ x: d.x, y: d.y, r: 2, maxR: 55 + Math.random() * 35, alpha: 0.72, amber: d.amber });
          }
          d.y = -20;
          d.x = Math.random() * w;
        }
        ctx.strokeStyle = d.amber ? 'rgba(251, 191, 36, 0.55)' : 'rgba(52, 211, 153, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - d.len);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }

      // Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 1.6;
        rp.alpha *= 0.968;
        if (rp.alpha < 0.02 || rp.r > rp.maxR) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = rp.amber
          ? 'rgba(251, 191, 36, ' + rp.alpha + ')'
          : 'rgba(52, 211, 153, ' + rp.alpha + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Fireflies
      for (const f of fireflies) {
        f.y -= f.vy;
        f.x += Math.sin(t + f.phase) * 0.4;
        if (f.y < -10) { f.y = h + 10; f.x = Math.random() * w; }
        ctx.fillStyle = f.amber ? 'rgba(251, 191, 36, 0.85)' : 'rgba(110, 231, 183, 0.85)';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clock
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.22;
      ctx.strokeStyle = '${palette.primary}';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, ((d.getSeconds() + d.getMilliseconds() / 1000) / 60) * Math.PI * 2 - Math.PI / 2);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 ' + Math.round(r * 0.52) + 'px ${fontStack}';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hh + ':' + mm, cx, cy);
      ctx.font = '400 ' + Math.round(r * 0.16) + 'px "IBM Plex Mono", monospace';
      ctx.fillStyle = '${palette.secondary}';
      ctx.fillText(':' + ss, cx + r * 0.48, cy + r * 0.08);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  </script>
</body>
</html>`;
}

function generateAuroraStandaloneHtml(state: NapierClockState): string {
  const palette =
    COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[0];

  const fontStack =
    state.clockFont === 'serif'
      ? "'Cormorant Garamond', 'Shippori Mincho', Georgia, serif"
      : state.clockFont === 'mono'
      ? "'IBM Plex Mono', monospace"
      : "'Outfit', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', sans-serif";

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="2.718 極夜オーロラ" />
  <meta name="theme-color" content="${palette.canvasBg}" />
  <link id="apple-icon-link" rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <title>2.718 極夜とオーロラの氷結晶時計 — Aurora_sanctuary</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@500;600;700&family=Shippori+Mincho:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: ${palette.canvasBg};
      color: #f8fafc;
      font-family: ${fontStack};
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
    }
    canvas { display: block; width: 100vw; height: 100vh; cursor: grab; touch-action: none; }
    canvas:active { cursor: grabbing; }
    .clock-center {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .clock-center.hidden { opacity: 0; }
    .clock-card {
      position: relative;
      width: 316px;
      height: 316px;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(4, 14, 26, ${(state.glassFrost * 0.72).toFixed(2)});
      backdrop-filter: blur(${Math.round(state.glassFrost * 22)}px);
      -webkit-backdrop-filter: blur(${Math.round(state.glassFrost * 22)}px);
      border: 1px solid rgba(52, 211, 153, ${(state.glassFrost * 0.35).toFixed(2)});
    }
    .clock-card svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .date-line {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.24em;
      color: rgba(167, 243, 208, 0.85);
      margin-bottom: 4px;
    }
    .time-row { display: flex; align-items: baseline; }
    .hm {
      font-size: 64px;
      font-weight: 500;
      letter-spacing: -0.02em;
      text-shadow: 0 0 28px ${palette.primary}66;
    }
    .sec {
      font-size: 22px;
      color: rgba(167, 243, 208, 0.75);
      margin-left: 4px;
      font-variant-numeric: tabular-nums;
    }
    .sub-line {
      margin-top: 8px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      color: rgba(203, 213, 225, 0.8);
    }
    .dock {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 16px;
      background: rgba(2, 8, 19, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(16px);
      z-index: 20;
      transition: opacity 0.3s ease;
    }
    .dock.hidden { opacity: 0; pointer-events: none; }
    .btn {
      background: rgba(15, 23, 42, 0.85);
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.25);
      padding: 7px 12px;
      border-radius: 10px;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }
    .btn.active {
      background: rgba(16, 185, 129, 0.25);
      color: #d1fae5;
      border-color: rgba(52, 211, 153, 0.6);
    }
  </style>
</head>
<body>
  <canvas id="stage"></canvas>

  <div id="clock-wrap" class="clock-center">
    <div class="clock-card">
      <svg viewBox="0 0 316 316">
        <circle cx="158" cy="158" r="136" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1.2" />
        <circle id="sec-arc" cx="158" cy="158" r="136" fill="none" stroke="${palette.primary}" stroke-width="2.2"
          stroke-linecap="round" stroke-dasharray="854.5" stroke-dashoffset="0" transform="rotate(-90 158 158)" />
        <circle id="sec-dot" cx="158" cy="22" r="4" fill="${palette.accent}" />
      </svg>
      <div id="clock-date" class="date-line">2026.12.10 · THU</div>
      <div class="time-row">
        <span id="clock-hm" class="hm">00:00</span>
        <span id="clock-s" class="sec">:00</span>
      </div>
      <div id="clock-sub" class="sub-line">e ≈ 2.718 · Aurora Curtains=${state.auroraRibbons ?? 4}</div>
    </div>
  </div>

  <div id="dock" class="dock">
    <button id="aurora-btn" class="btn">❄️ 風と氷ハープを鳴らす</button>
    <button id="chime-btn" class="btn">✨ 残響チャイム</button>
    <button id="timer-btn" class="btn">⏱ 27:18 タイマー</button>
    <button id="clock-toggle-btn" class="btn">🕒 時計表示切替</button>
    <button id="hide-btn" class="btn">👁 画面のみ表示</button>
  </div>

  <script>
    const RIBBONS = ${state.auroraRibbons ?? 4};
    const CRYSTALS = ${Math.min(480, state.auroraCrystalCount ?? 360)};
    const WAVE_PULSE = ${state.auroraWavePulse ?? 0.82};
    const LUNAR_HALO = ${state.auroraLunarHalo ?? 0.88};
    const HARP_MELODY = ${state.auroraHarpMelody ?? 0.85};
    const WIND_BREEZE = ${state.auroraWindBreeze ?? 0.28};
    const REVERB_AMT = ${state.reverbDepth};

    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
    const CIRC = 2 * Math.PI * 136;
    let timerActive = false, timerRem = 27 * 60 + 18, lastMin = -1, heartbeatPulse = 0;

    setInterval(() => {
      if (timerActive && timerRem > 0) {
        timerRem--;
        if (timerRem === 0) {
          timerActive = false;
          playBell(true);
          document.getElementById('timer-btn').classList.remove('active');
        }
      }
    }, 1000);

    function updateClock() {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      const ratio = (d.getSeconds() + d.getMilliseconds() / 1000) / 60;
      document.getElementById('clock-hm').textContent = hh + ':' + mm;
      document.getElementById('clock-s').textContent = ':' + ss;
      document.getElementById('clock-date').textContent =
        d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' · ' + DAYS[d.getDay()];

      const arc = document.getElementById('sec-arc');
      const dot = document.getElementById('sec-dot');
      if (arc) arc.setAttribute('stroke-dashoffset', String(CIRC * (1 - ratio)));
      if (dot) {
        const ang = ratio * Math.PI * 2 - Math.PI / 2;
        dot.setAttribute('cx', String(158 + Math.cos(ang) * 136));
        dot.setAttribute('cy', String(158 + Math.sin(ang) * 136));
      }
      if (timerActive) {
        const tm = String(Math.floor(timerRem / 60)).padStart(2, '0');
        const ts = String(timerRem % 60).padStart(2, '0');
        document.getElementById('clock-sub').textContent = '2.718 TIMER · ' + tm + ':' + ts;
      } else {
        document.getElementById('clock-sub').textContent = 'e ≈ 2.718 · Curtains=' + RIBBONS + ' · Crystals=' + CRYSTALS;
      }
      if (d.getSeconds() === 0 && lastMin !== d.getMinutes()) {
        lastMin = d.getMinutes();
        playBell(false);
      }
    }
    setInterval(updateClock, 60);
    updateClock();

    const HARP_SCALE = [329.63, 370.0, 399.13, 440.0, 493.88, 554.37, 587.33, 659.25, 739.99, 798.26, 880.0, 987.77, 1108.73, 1318.51];
    let audioCtx = null, conv = null, auroraOn = false, harpTimer = null, stepIdx = 0;

    function ensureAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const len = Math.floor(audioCtx.sampleRate * 3.8);
        const ir = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const ch = ir.getChannelData(c);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(Math.E, -(i / audioCtx.sampleRate) * 1.95) * 0.45;
        }
        conv = audioCtx.createConvolver(); conv.buffer = ir;
        const wet = audioCtx.createGain(); wet.gain.value = REVERB_AMT * 0.88;
        conv.connect(wet).connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playGlassHarp(freq, peak, delaySec) {
      try {
        const c = ensureAudio();
        const t0 = c.currentTime + (delaySec || 0);
        const o1 = c.createOscillator(), o2 = c.createOscillator(), g1 = c.createGain(), g2 = c.createGain();
        o1.type = 'sine'; o1.frequency.setValueAtTime(freq, t0);
        o2.type = 'sine'; o2.frequency.setValueAtTime(freq * Math.E, t0);
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.exponentialRampToValueAtTime(peak, t0 + 0.14);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.9);
        g2.gain.setValueAtTime(0.0001, t0);
        g2.gain.exponentialRampToValueAtTime(peak * 0.22, t0 + 0.025);
        g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
        o1.connect(g1); o2.connect(g2);
        g1.connect(c.destination); g2.connect(c.destination);
        if (conv) { g1.connect(conv); g2.connect(conv); }
        o1.start(t0); o2.start(t0);
        o1.stop(t0 + 3.0); o2.stop(t0 + 1.15);
        heartbeatPulse = 1.0;
      } catch (e) {}
    }

    function playBell(complete) {
      if (!audioCtx) return;
      const notes = complete ? [329.63, 399.13, 493.88, 659.25, 880.0] : [329.63, 493.88, 659.25];
      notes.forEach((f, idx) => playGlassHarp(f, 0.038, idx * 0.18));
    }

    document.getElementById('aurora-btn').addEventListener('click', (e) => {
      ensureAudio();
      if (auroraOn) {
        clearInterval(harpTimer);
        auroraOn = false; e.target.classList.remove('active');
        return;
      }
      harpTimer = setInterval(() => {
        if (Math.random() < 0.35 + HARP_MELODY * 0.55) {
          stepIdx = (stepIdx + (Math.random() < 0.64 ? 1 : -1) + HARP_SCALE.length) % HARP_SCALE.length;
          playGlassHarp(HARP_SCALE[stepIdx], 0.028, 0);
          if (Math.random() < 0.45) playGlassHarp(HARP_SCALE[(stepIdx + 3) % HARP_SCALE.length], 0.02, 0.2718);
        }
      }, 540);
      auroraOn = true; e.target.classList.add('active');
    });

    document.getElementById('chime-btn').addEventListener('click', () => { ensureAudio(); playBell(false); });
    document.getElementById('timer-btn').addEventListener('click', (e) => {
      ensureAudio(); timerActive = !timerActive; timerRem = 27 * 60 + 18;
      e.target.classList.toggle('active', timerActive);
    });
    document.getElementById('clock-toggle-btn').addEventListener('click', () => {
      document.getElementById('clock-wrap').classList.toggle('hidden');
    });
    document.getElementById('hide-btn').addEventListener('click', () => {
      document.getElementById('dock').classList.add('hidden');
    });
    canvas.addEventListener('dblclick', () => {
      document.getElementById('dock').classList.toggle('hidden');
    });

    canvas.addEventListener('pointerdown', (e) => {
      document.getElementById('dock').classList.remove('hidden');
      const idx = Math.floor((e.clientX / Math.max(1, width)) * HARP_SCALE.length) % HARP_SCALE.length;
      playGlassHarp(HARP_SCALE[idx], 0.042, 0);
    });

    const crystals = Array.from({ length: CRYSTALS }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.8,
      vy: 0.35 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2
    }));

    function loop(now) {
      const t = now * 0.001;
      heartbeatPulse *= 0.94;
      ctx.fillStyle = '${palette.canvasBg}';
      ctx.fillRect(0, 0, width, height);

      // Full Polar Moon & Halo
      const mx = width * 0.5, my = height * 0.2;
      const moonGrad = ctx.createRadialGradient(mx, my, 8, mx, my, 120 * LUNAR_HALO);
      moonGrad.addColorStop(0, 'rgba(248,250,252,0.92)');
      moonGrad.addColorStop(0.25, 'rgba(56,189,248,0.28)');
      moonGrad.addColorStop(1, 'rgba(2,8,19,0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath(); ctx.arc(mx, my, 120 * LUNAR_HALO, 0, Math.PI * 2); ctx.fill();

      // Aurora Curtains & Lake Reflection
      for (let r = 0; r < RIBBONS; r++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 14) {
          const yWave = height * (0.28 + r * 0.06) +
            Math.sin(x * 0.008 + t * (0.8 + WIND_BREEZE) + r * 1.359) * (38 * WAVE_PULSE) +
            Math.cos(x * 0.015 - t * 0.6 + r) * (20 * (1 + heartbeatPulse * 0.5));
          if (x === 0) ctx.moveTo(x, yWave); else ctx.lineTo(x, yWave);
        }
        ctx.strokeStyle = r % 2 === 0 ? '${palette.primary}' : '${palette.secondary}';
        ctx.lineWidth = 28 + heartbeatPulse * 14;
        ctx.globalAlpha = 0.24 + heartbeatPulse * 0.14;
        ctx.stroke();
      }

      // Drifting Ice Crystals
      ctx.fillStyle = '#e0f2fe';
      for (let i = 0; i < crystals.length; i++) {
        const c = crystals[i];
        c.y += c.vy;
        c.x += Math.sin(t + c.phase) * (0.5 + WIND_BREEZE * 1.4);
        if (c.y > height) { c.y = -5; c.x = Math.random() * width; }
        ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`;
}

function generateGalaxyStandaloneHtml(state: NapierClockState): string {
  const palette =
    COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[0];

  const fontStack =
    state.clockFont === 'serif'
      ? "'Cormorant Garamond', 'Shippori Mincho', Georgia, serif"
      : state.clockFont === 'mono'
      ? "'IBM Plex Mono', monospace"
      : "'Outfit', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', sans-serif";

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="2.718 星屑銀河" />
  <meta name="theme-color" content="${palette.canvasBg}" />
  <link id="apple-icon-link" rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <title>2.718 星屑の銀河 — Stardust_galaxy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@500;600;700&family=Shippori+Mincho:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: ${palette.canvasBg};
      color: #f8fafc;
      font-family: ${fontStack};
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
    }
    canvas { display: block; width: 100vw; height: 100vh; cursor: grab; touch-action: none; }
    canvas:active { cursor: grabbing; }
    .clock-center {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .clock-center.hidden { opacity: 0; }
    .clock-dial {
      position: relative;
      width: 316px;
      height: 316px;
      border-radius: 9999px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(4, 6, 17, ${state.glassFrost});
      backdrop-filter: blur(${Math.round(state.glassFrost * 20)}px);
      -webkit-backdrop-filter: blur(${Math.round(state.glassFrost * 20)}px);
      border: 1px solid rgba(196, 181, 253, ${state.glassFrost > 0.05 ? 0.16 : 0});
      font-variant-numeric: tabular-nums;
    }
    .clock-dial svg { position: absolute; inset: 0; }
    .clock-date {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.22em;
      color: rgba(237, 233, 254, 0.85);
    }
    .clock-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-top: 4px;
    }
    .clock-hm {
      font-size: 66px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.96);
      text-shadow: 0 2px 28px ${palette.primary}55;
      line-height: 1.05;
    }
    .clock-s {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 19px;
      color: ${palette.primary};
      width: 2.4ch;
      text-align: left;
    }
    .clock-sub {
      margin-top: 8px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.11em;
      color: rgba(221, 214, 254, 0.82);
    }
    .dock {
      position: fixed;
      bottom: 22px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      border-radius: 14px;
      background: rgba(4, 6, 17, 0.78);
      border: 1px solid rgba(196, 181, 253, 0.18);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: opacity 0.25s ease;
    }
    .dock.hidden { opacity: 0; pointer-events: none; }
    .btn {
      padding: 7px 12px;
      border-radius: 9px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(15, 23, 42, 0.75);
      color: #e2e8f0;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }
    .btn.active {
      background: rgba(167, 139, 250, 0.24);
      border-color: rgba(167, 139, 250, 0.6);
      color: #ede9fe;
    }
  </style>
</head>
<body>
  <canvas id="stage"></canvas>
  <div class="clock-center" id="clock-wrap">
    <div class="clock-dial">
      <svg width="316" height="316" viewBox="0 0 316 316">
        <circle cx="158" cy="158" r="136" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.25" />
        <circle id="sec-arc" cx="158" cy="158" r="136" fill="none" stroke="${palette.primary}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="854.5" stroke-dashoffset="854.5" transform="rotate(-90 158 158)" opacity="0.88" />
        <circle id="sec-dot" cx="158" cy="22" r="3.5" fill="${palette.accent}" />
      </svg>
      <div class="clock-date" id="clock-date">2026.11.18 · WED</div>
      <div class="clock-row">
        <span class="clock-hm" id="clock-hm">00:00</span>
        <span class="clock-s" id="clock-s">:00</span>
      </div>
      <div class="clock-sub" id="clock-sub">e ≈ 2.718 · b=${state.spiralExponent.toFixed(3)} · Stars=${state.galaxyStars}</div>
    </div>
  </div>

  <div class="dock" id="dock">
    <button class="btn" id="galaxy-btn">🌌 星屑メロディ</button>
    <button class="btn" id="chime-btn">🔔 チャイム</button>
    <button class="btn" id="timer-btn">⏳ 27:18</button>
    <button class="btn" id="clock-toggle-btn">🕒 時計切替</button>
    <button class="btn" id="hide-btn">画面のみ</button>
  </div>

  <script>
    const STAR_COUNT = ${Math.min(2800, state.galaxyStars)};
    const ARMS = ${state.galaxyArms};
    const B_EXP = ${state.spiralExponent};
    const LIFT = ${state.antiGravityLift};
    const SHIMMER = ${state.galaxyShimmer};
    const CONSTELLATION_WEB = ${state.galaxyConstellationDensity};
    const NEBULA_DRONE = ${state.galaxyNebulaDrone};
    const REVERB_AMT = ${state.reverbDepth};

    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
    const CIRC = 2 * Math.PI * 136;
    let timerActive = false, timerRem = 27 * 60 + 18, lastMin = -1;

    setInterval(() => {
      if (timerActive && timerRem > 0) {
        timerRem--;
        if (timerRem === 0) {
          timerActive = false;
          playBell(true);
          document.getElementById('timer-btn').classList.remove('active');
        }
      }
    }, 1000);

    function updateClock() {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      const ratio = (d.getSeconds() + d.getMilliseconds() / 1000) / 60;
      document.getElementById('clock-hm').textContent = hh + ':' + mm;
      document.getElementById('clock-s').textContent = ':' + ss;
      document.getElementById('clock-date').textContent =
        d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' · ' + DAYS[d.getDay()];

      const arc = document.getElementById('sec-arc');
      const dot = document.getElementById('sec-dot');
      if (arc) arc.setAttribute('stroke-dashoffset', String(CIRC * (1 - ratio)));
      if (dot) {
        const ang = ratio * Math.PI * 2 - Math.PI / 2;
        dot.setAttribute('cx', String(158 + Math.cos(ang) * 136));
        dot.setAttribute('cy', String(158 + Math.sin(ang) * 136));
      }
      if (timerActive) {
        const tm = String(Math.floor(timerRem / 60)).padStart(2, '0');
        const ts = String(timerRem % 60).padStart(2, '0');
        document.getElementById('clock-sub').textContent = '2.718 TIMER · ' + tm + ':' + ts;
      } else {
        document.getElementById('clock-sub').textContent = 'e ≈ 2.718 · b=' + B_EXP.toFixed(3) + ' · Stars=' + STAR_COUNT;
      }
      if (d.getSeconds() === 0 && lastMin !== d.getMinutes()) {
        lastMin = d.getMinutes();
        playBell(false);
      }
    }
    setInterval(updateClock, 60);
    updateClock();

    const STAR_SCALE = [293.66, 329.63, 370.0, 399.13, 440.0, 493.88, 554.37, 587.33, 659.25, 739.99, 798.26, 880.0, 987.77, 1174.66];
    let audioCtx = null, conv = null, galaxyOn = false, galaxyTimer = null, padNodes = null, stepIdx = 0;

    function ensureAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const len = Math.floor(audioCtx.sampleRate * 3.8);
        const ir = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const ch = ir.getChannelData(c);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(Math.E, -(i / audioCtx.sampleRate) * 1.95) * 0.45;
        }
        conv = audioCtx.createConvolver(); conv.buffer = ir;
        const wet = audioCtx.createGain(); wet.gain.value = REVERB_AMT * 0.88;
        conv.connect(wet).connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playStarNote(freq, peak, delaySec) {
      try {
        const c = ensureAudio();
        const t0 = c.currentTime + (delaySec || 0);
        const o1 = c.createOscillator(), o2 = c.createOscillator(), g1 = c.createGain(), g2 = c.createGain();
        o1.type = 'sine'; o1.frequency.setValueAtTime(freq, t0);
        o2.type = 'sine'; o2.frequency.setValueAtTime(freq * Math.E, t0);
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.exponentialRampToValueAtTime(peak, t0 + 0.018);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
        g2.gain.setValueAtTime(0.0001, t0);
        g2.gain.exponentialRampToValueAtTime(peak * 0.22, t0 + 0.01);
        g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
        o1.connect(g1); o2.connect(g2);
        g1.connect(c.destination); g2.connect(c.destination);
        if (conv) { g1.connect(conv); g2.connect(conv); }
        o1.start(t0); o2.start(t0);
        o1.stop(t0 + 2.5); o2.stop(t0 + 0.65);
      } catch (e) {}
    }

    function playBell(complete) {
      if (!audioCtx) return;
      const notes = complete ? [293.66, 399.13, 440.0, 587.33, 798.26] : [293.66, 440.0, 587.33];
      notes.forEach((f, idx) => playStarNote(f, 0.04, idx * 0.16));
    }

    document.getElementById('galaxy-btn').addEventListener('click', (e) => {
      const c = ensureAudio();
      if (galaxyOn) {
        clearInterval(galaxyTimer);
        if (padNodes) { try { padNodes.o1.stop(); padNodes.o2.stop(); } catch (err) {} }
        galaxyOn = false; e.target.classList.remove('active');
        return;
      }
      const o1 = c.createOscillator(), o2 = c.createOscillator(), pg = c.createGain();
      o1.type = 'sine'; o1.frequency.value = 146.83;
      o2.type = 'triangle'; o2.frequency.value = 220.0;
      pg.gain.value = NEBULA_DRONE <= 0.005 ? 0 : (0.003 + NEBULA_DRONE * 0.036);
      o1.connect(pg); o2.connect(pg); pg.connect(c.destination); if (conv) pg.connect(conv);
      o1.start(); o2.start();
      padNodes = { o1, o2 };
      galaxyTimer = setInterval(() => {
        if (Math.random() < 0.35 + SHIMMER * 0.55) {
          stepIdx = (stepIdx + (Math.random() < 0.65 ? 1 : -1) + STAR_SCALE.length) % STAR_SCALE.length;
          playStarNote(STAR_SCALE[stepIdx], 0.018 + SHIMMER * 0.024, 0);
          melodyPulse = 1.0;
          if (Math.random() < 0.25 + SHIMMER * 0.25) playStarNote(STAR_SCALE[(stepIdx + 4) % STAR_SCALE.length], 0.014 + SHIMMER * 0.016, 0.22);
        }
      }, Math.max(260, Math.round(700 - SHIMMER * 340)));
      galaxyOn = true; e.target.classList.add('active');
    });

    document.getElementById('chime-btn').addEventListener('click', () => { ensureAudio(); playBell(false); melodyPulse = 1.0; });
    document.getElementById('timer-btn').addEventListener('click', (e) => {
      ensureAudio(); timerActive = !timerActive; timerRem = 27 * 60 + 18;
      e.target.classList.toggle('active', timerActive);
    });
    document.getElementById('clock-toggle-btn').addEventListener('click', () => {
      document.getElementById('clock-wrap').classList.toggle('hidden');
    });
    document.getElementById('hide-btn').addEventListener('click', () => {
      document.getElementById('dock').classList.add('hidden');
    });
    canvas.addEventListener('dblclick', () => {
      document.getElementById('dock').classList.toggle('hidden');
    });

    let yaw = 0, pitch = 0.55, ptrDown = false, px = 0, py = 0, melodyPulse = 0;
    canvas.addEventListener('pointerdown', (e) => {
      ptrDown = true; px = e.clientX; py = e.clientY;
      document.getElementById('dock').classList.remove('hidden');
      const idx = Math.floor((e.clientX / Math.max(1, width)) * STAR_SCALE.length) % STAR_SCALE.length;
      playStarNote(STAR_SCALE[idx], 0.045, 0);
      melodyPulse = 1.0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!ptrDown) return;
      yaw -= (e.clientX - px) * 0.0045;
      pitch = Math.max(0.15, Math.min(1.3, pitch + (e.clientY - py) * 0.0035));
      px = e.clientX; py = e.clientY;
    });
    window.addEventListener('pointerup', () => { ptrDown = false; });

    const stars = Array.from({ length: STAR_COUNT }, (_, i) => {
      const p = i / STAR_COUNT;
      return {
        arm: i % ARMS,
        theta: 0.25 + p * Math.PI * 4.4,
        jitter: (Math.random() - 0.5) * (0.45 + p * 1.4),
        zAmp: (Math.random() - 0.5) * (0.5 + (1 - p) * 1.6),
        speed: 0.42 / (0.35 + p * 1.45),
        anchor: i % 10 === 0,
        col: p < 0.22 ? '${palette.accent}' : (i % 2 === 0 ? '${palette.primary}' : '${palette.secondary}')
      };
    });

    function loop(now) {
      const t = now * 0.001;
      melodyPulse *= 0.94;
      ctx.fillStyle = '${palette.canvasBg}';
      ctx.fillRect(0, 0, width, height);

      const fov = Math.min(width, height) * 0.85;
      const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
      const anchors = [];

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const r = Math.max(0.4, 1.65 * Math.exp(B_EXP * s.theta) + s.jitter);
        const ang = s.theta + (s.arm / ARMS) * Math.PI * 2 - t * s.speed * LIFT + yaw;
        const wx = Math.cos(ang) * r;
        const wz = Math.sin(ang) * r;
        const wy = Math.sin(t * 1.4 + s.theta) * s.zAmp * Math.exp(-r * 0.045);

        const ry = wy * cosP - wz * sinP;
        const rz = wy * sinP + wz * cosP + 26;
        if (rz <= 1) continue;

        const sx = width / 2 + (wx / rz) * fov;
        const sy = height / 2 - (ry / rz) * fov;
        const sz = Math.max(1.1, (fov / rz) * 0.065);

        ctx.fillStyle = s.col;
        ctx.globalAlpha = Math.min(0.92, (28 / rz) * 0.75);
        ctx.beginPath();
        ctx.arc(sx, sy, sz, 0, Math.PI * 2);
        ctx.fill();

        if (s.anchor) anchors.push({ x: sx, y: sy, r });
      }

      if (CONSTELLATION_WEB > 0.02) {
        ctx.strokeStyle = melodyPulse > 0.25 ? '${palette.accent}' : '${palette.primary}';
        ctx.lineWidth = 0.75 + melodyPulse * 0.45;
        const span = Math.max(3, Math.round(4 + CONSTELLATION_WEB * 10));
        for (let i = 0; i < anchors.length; i++) {
          const a = anchors[i];
          const maxD = (68 + a.r * 3.8) * (0.55 + CONSTELLATION_WEB * 0.85);
          let links = 0;
          for (let j = i + 1; j < Math.min(anchors.length, i + span); j++) {
            const b = anchors[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < maxD) {
              ctx.globalAlpha = (1 - d / maxD) * (0.22 + CONSTELLATION_WEB * 0.25 + melodyPulse * 0.35);
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
              if (++links >= 3) break;
            }
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`;
}

function generateAbyssalStandaloneHtml(state: NapierClockState): string {
  const palette =
    COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[0];

  const fontStack =
    state.clockFont === 'serif'
      ? "'Cormorant Garamond', 'Shippori Mincho', Georgia, serif"
      : state.clockFont === 'mono'
      ? "'IBM Plex Mono', monospace"
      : "'Outfit', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', sans-serif";

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="2.718 深海水槽" />
  <meta name="theme-color" content="${palette.canvasBg}" />
  <link id="apple-icon-link" rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <title>2.718 深海水槽 — Abyssal Garden</title>
  <script>
    // Dynamically generate an iPad Home Screen icon with Manta + 2.718 Spiral
    (function() {
      try {
        const ic = document.createElement('canvas');
        ic.width = 180; ic.height = 180;
        const x = ic.getContext('2d');
        x.fillStyle = '${palette.canvasBg}';
        x.fillRect(0, 0, 180, 180);
        const g = x.createRadialGradient(90, 90, 4, 90, 90, 76);
        g.addColorStop(0, '${palette.accent}');
        g.addColorStop(0.45, '${palette.primary}');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.globalAlpha = 0.45;
        x.beginPath(); x.arc(90, 90, 76, 0, Math.PI * 2); x.fill();
        x.globalAlpha = 0.9; x.strokeStyle = '${palette.primary}'; x.lineWidth = 3;
        x.beginPath(); x.arc(90, 90, 68, -Math.PI / 2, Math.PI * 1.25); x.stroke();
        x.fillStyle = '#ffffff'; x.font = 'bold 25px sans-serif'; x.textAlign = 'center';
        x.fillText('2.718', 90, 98);
        const link = document.getElementById('apple-icon-link');
        if (link) link.href = ic.toDataURL('image/png');
      } catch (e) {}
    })();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@500;600;700&family=Shippori+Mincho:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: ${palette.canvasBg};
      color: #f8fafc;
      font-family: ${fontStack};
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
    }
    canvas { display: block; width: 100vw; height: 100vh; cursor: grab; touch-action: none; }
    canvas:active { cursor: grabbing; }
    .clock-center {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .clock-center.hidden { opacity: 0; }
    .clock-dial {
      position: relative;
      width: 316px;
      height: 316px;
      border-radius: 9999px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(3, 16, 31, ${state.glassFrost});
      backdrop-filter: blur(${Math.round(state.glassFrost * 20)}px);
      -webkit-backdrop-filter: blur(${Math.round(state.glassFrost * 20)}px);
      border: 1px solid rgba(165, 243, 252, ${state.glassFrost > 0.05 ? 0.14 : 0});
      font-variant-numeric: tabular-nums;
    }
    .clock-dial svg { position: absolute; inset: 0; }
    .clock-date {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.22em;
      color: rgba(207, 250, 254, 0.85);
    }
    .clock-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-top: 4px;
    }
    .clock-hm {
      font-size: 66px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.96);
      text-shadow: 0 2px 28px ${palette.primary}44;
      line-height: 1.05;
    }
    .clock-s {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 19px;
      color: ${palette.primary};
      width: 2.4ch;
      text-align: left;
    }
    .clock-sub {
      margin-top: 8px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.12em;
      color: rgba(165, 243, 252, 0.78);
    }
    .dock {
      position: fixed;
      bottom: 22px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      border-radius: 14px;
      background: rgba(3, 16, 31, 0.76);
      border: 1px solid rgba(165, 243, 252, 0.16);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: opacity 0.25s ease;
    }
    .dock.hidden { opacity: 0; pointer-events: none; }
    .btn {
      padding: 7px 12px;
      border-radius: 9px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(15, 23, 42, 0.75);
      color: #e2e8f0;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }
    .btn.active {
      background: rgba(34, 211, 238, 0.22);
      border-color: rgba(34, 211, 238, 0.55);
      color: #cffafe;
    }
  </style>
</head>
<body>
  <canvas id="stage"></canvas>
  <div class="clock-center" id="clock-wrap">
    <div class="clock-dial">
      <svg width="316" height="316" viewBox="0 0 316 316">
        <circle cx="158" cy="158" r="136" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.25" />
        <circle id="sec-arc" cx="158" cy="158" r="136" fill="none" stroke="${palette.primary}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="854.5" stroke-dashoffset="854.5" transform="rotate(-90 158 158)" opacity="0.85" />
        <circle id="sec-dot" cx="158" cy="22" r="3.5" fill="${palette.accent}" />
      </svg>
      <div class="clock-date" id="clock-date">2026.11.15 · SUN</div>
      <div class="clock-row">
        <span class="clock-hm" id="clock-hm">00:00</span>
        <span class="clock-s" id="clock-s">:00</span>
      </div>
      <div class="clock-sub" id="clock-sub">e ≈ 2.718 · Boids=${state.boidsCount} · Manta=${state.mantaCount}</div>
    </div>
  </div>

  <div class="dock" id="dock">
    <button class="btn" id="water-btn">🌊 深海音</button>
    <button class="btn" id="chime-btn">🔔 チャイム</button>
    <button class="btn" id="timer-btn">⏳ 27:18</button>
    <button class="btn" id="clock-toggle-btn">🕒 時計切替</button>
    <button class="btn" id="hide-btn">画面のみ</button>
  </div>

  <script>
    async function keepAwake() {
      try { if ('wakeLock' in navigator) await navigator.wakeLock.request('screen'); } catch (e) {}
    }
    document.addEventListener('pointerdown', keepAwake, { once: true });

    const BOIDS_COUNT = ${state.boidsCount};
    const MANTA_COUNT = ${state.mantaCount};
    const CAUSTICS = ${state.causticsIntensity};
    const KELP_DENSITY = ${state.kelpDensity};
    const DEPTH_TONE = ${state.abyssalDepthTone};
    const REVERB_AMT = ${state.reverbDepth};

    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    // 2.718 Clock & Timer
    const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
    const CIRC = 2 * Math.PI * 136;
    let timerActive = false, timerRem = 27 * 60 + 18, lastMin = -1;

    setInterval(() => {
      if (timerActive && timerRem > 0) {
        timerRem--;
        if (timerRem === 0) {
          timerActive = false;
          playBell(true);
          document.getElementById('timer-btn').classList.remove('active');
        }
      }
    }, 1000);

    function updateClock() {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      const ratio = (d.getSeconds() + d.getMilliseconds() / 1000) / 60;
      document.getElementById('clock-hm').textContent = hh + ':' + mm;
      document.getElementById('clock-s').textContent = ':' + ss;
      document.getElementById('clock-date').textContent =
        d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' · ' + DAYS[d.getDay()];

      const arc = document.getElementById('sec-arc');
      const dot = document.getElementById('sec-dot');
      if (arc) arc.setAttribute('stroke-dashoffset', String(CIRC * (1 - ratio)));
      if (dot) {
        const ang = ratio * Math.PI * 2 - Math.PI / 2;
        dot.setAttribute('cx', String(158 + Math.cos(ang) * 136));
        dot.setAttribute('cy', String(158 + Math.sin(ang) * 136));
      }
      if (timerActive) {
        const tm = String(Math.floor(timerRem / 60)).padStart(2, '0');
        const ts = String(timerRem % 60).padStart(2, '0');
        document.getElementById('clock-sub').textContent = '2.718 TIMER · ' + tm + ':' + ts;
      } else {
        document.getElementById('clock-sub').textContent = 'e ≈ 2.718 · Boids=' + BOIDS_COUNT + ' · Manta=' + MANTA_COUNT;
      }
      if (d.getSeconds() === 0 && lastMin !== d.getMinutes()) {
        lastMin = d.getMinutes();
        playBell(false);
      }
    }
    setInterval(updateClock, 60);
    updateClock();

    // Procedural Web Audio Underwater Soundscape
    const BUBBLE_HZ = [293.66, 329.63, 399.13, 440.00, 523.25, 587.33, 659.25, 798.26, 880.00];
    let audioCtx = null, conv = null, wet = null, waterOn = false, waterNodes = null;

    function ensureAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const len = Math.floor(audioCtx.sampleRate * 3.6);
        const ir = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const ch = ir.getChannelData(c);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(Math.E, -(i / audioCtx.sampleRate) * 2.05) * 0.45;
        }
        conv = audioCtx.createConvolver(); conv.buffer = ir;
        wet = audioCtx.createGain(); wet.gain.value = REVERB_AMT * 0.85;
        conv.connect(wet).connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playBubble(nx) {
      try {
        const c = ensureAudio();
        const f = BUBBLE_HZ[Math.floor(nx * BUBBLE_HZ.length) % BUBBLE_HZ.length];
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * 0.82, c.currentTime);
        o.frequency.exponentialRampToValueAtTime(f * 1.36, c.currentTime + 0.08);
        g.gain.setValueAtTime(0.001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.045, c.currentTime + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.28);
        o.connect(g); g.connect(c.destination); if (conv) g.connect(conv);
        o.start(); o.stop(c.currentTime + 0.3);
      } catch (e) {}
    }

    function playBell(complete) {
      if (!audioCtx) return;
      const notes = complete ? [293.66, 399.13, 440.0, 587.33, 798.26] : [293.66, 440.0, 587.33];
      notes.forEach((f, idx) => {
        const d = idx * 0.16;
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, audioCtx.currentTime + d);
        g.gain.setValueAtTime(0.0001, audioCtx.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + d + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + d + 2.6);
        o.connect(g); g.connect(audioCtx.destination); if (conv) g.connect(conv);
        o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + 2.7);
      });
    }

    document.getElementById('water-btn').addEventListener('click', (e) => {
      const c = ensureAudio();
      if (waterOn && waterNodes) {
        clearInterval(waterNodes.timer); waterNodes.src.stop();
        waterNodes = null; waterOn = false;
        e.target.classList.remove('active');
        return;
      }
      const bLen = c.sampleRate * 4;
      const buf = c.createBuffer(1, bLen, c.sampleRate);
      const out = buf.getChannelData(0);
      let b0 = 0, b1 = 0;
      for (let i = 0; i < bLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + w * 0.03; b1 = 0.98 * b1 + w * 0.05;
        out[i] = (b0 + b1) * 0.7;
      }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320 - DEPTH_TONE * 160;
      const mg = c.createGain(); mg.gain.value = 0.25;
      src.connect(lp).connect(mg).connect(c.destination);
      src.start();
      const timer = setInterval(() => {
        if (Math.random() < 0.45) playBubble(Math.random());
      }, 360);
      waterNodes = { src, timer }; waterOn = true;
      e.target.classList.add('active');
    });

    document.getElementById('chime-btn').addEventListener('click', () => { ensureAudio(); playBell(false); });
    document.getElementById('timer-btn').addEventListener('click', (e) => {
      ensureAudio(); timerActive = !timerActive; timerRem = 27 * 60 + 18;
      e.target.classList.toggle('active', timerActive);
    });
    document.getElementById('clock-toggle-btn').addEventListener('click', () => {
      document.getElementById('clock-wrap').classList.toggle('hidden');
    });
    document.getElementById('hide-btn').addEventListener('click', () => {
      document.getElementById('dock').classList.add('hidden');
    });
    canvas.addEventListener('dblclick', () => {
      document.getElementById('dock').classList.toggle('hidden');
    });

    // 3D Perspective Underwater Projection Engine (Manta Rays + Boids Schools + Kelp Forest + Light Rays)
    let yaw = 0, pitch = -0.05, ptrDown = false, px = 0, py = 0;
    canvas.addEventListener('pointerdown', (e) => {
      ptrDown = true; px = e.clientX; py = e.clientY;
      document.getElementById('dock').classList.remove('hidden');
      playBubble(Math.max(0, Math.min(0.99, e.clientX / width)));
    });
    window.addEventListener('pointermove', (e) => {
      if (!ptrDown) return;
      yaw -= (e.clientX - px) * 0.004;
      pitch = Math.max(-0.5, Math.min(0.5, pitch - (e.clientY - py) * 0.003));
      px = e.clientX; py = e.clientY;
    });
    window.addEventListener('pointerup', () => { ptrDown = false; });

    const boids = Array.from({ length: BOIDS_COUNT }, (_, i) => {
      const a = (i / BOIDS_COUNT) * Math.PI * 6;
      const r = 6 + (i % 3) * 5 + Math.random() * 5;
      return {
        x: Math.cos(a) * r, y: -2 + (Math.random() - 0.5) * 6, z: Math.sin(a) * r,
        vx: -Math.sin(a) * 0.08, vy: 0, vz: Math.cos(a) * 0.08,
        school: i % 3, phase: Math.random() * 6.28
      };
    });

    const mantas = Array.from({ length: MANTA_COUNT }, (_, i) => ({
      r: 10 + i * 3.2, speed: (0.2 - i * 0.015) * (i % 2 === 0 ? 1 : -1),
      angle: (i / MANTA_COUNT) * Math.PI * 2, baseY: 2.0 - (i % 3) * 2.2, phase: i * Math.E
    }));

    const kelps = Array.from({ length: Math.floor(65 * KELP_DENSITY) }, (_, i) => {
      const a = (i / 65) * Math.PI * 6;
      const r = 5 + (i % 6) * 3.6;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, h: 4.5 + (i % 4) * 1.5, phase: i * 0.718 };
    });

    function project3D(wx, wy, wz, camX, camY, camZ, camYaw, camPitch) {
      let dx = wx - camX, dy = wy - camY, dz = wz - camZ;
      const cosY = Math.cos(-camYaw), sinY = Math.sin(-camYaw);
      const rx = dx * cosY - dz * sinY;
      let rz = dx * sinY + dz * cosY;
      const cosP = Math.cos(-camPitch), sinP = Math.sin(-camPitch);
      const ry = dy * cosP - rz * sinP;
      rz = dy * sinP + rz * cosP;
      if (rz <= 0.4) return null;
      const fov = Math.min(width, height) * 0.85;
      return { x: width / 2 + (rx / rz) * fov, y: height / 2 - (ry / rz) * fov, z: rz, scale: fov / rz };
    }

    function loop(now) {
      const t = now * 0.001;
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#062642');
      grad.addColorStop(0.55, '${palette.canvasBg}');
      grad.addColorStop(1, '#020813');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Volumetric Surface Light Rays (Caustics Curtains)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const rx = width * (0.12 + i * 0.095) + Math.sin(t * 0.4 + i) * 35;
        const rw = 55 + Math.sin(t * 0.7 + i * 2) * 20;
        const lg = ctx.createLinearGradient(rx, 0, rx - 90, height * 0.9);
        lg.addColorStop(0, 'rgba(165, 243, 252, ' + (0.09 * CAUSTICS) + ')');
        lg.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(rx - rw, 0); ctx.lineTo(rx + rw, 0);
        ctx.lineTo(rx - 140 + rw * 1.8, height); ctx.lineTo(rx - 140 - rw * 1.8, height);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      const camAngle = t * 0.09 + yaw;
      const camX = Math.cos(camAngle) * 19;
      const camZ = Math.sin(camAngle) * 19;
      const camY = -1.0 + Math.sin(t * 0.25) * 1.6 + pitch * 8;
      const lookYaw = camAngle + Math.PI / 2;

      // Swaying 1/f Kelp Forest
      ctx.lineCap = 'round';
      for (let i = 0; i < kelps.length; i++) {
        const k = kelps[i];
        const p0 = project3D(k.x, -8.5, k.z, camX, camY, camZ, lookYaw, pitch);
        const swayX = Math.sin(t * 1.4 + k.phase) * 0.9;
        const p1 = project3D(k.x + swayX, -8.5 + k.h, k.z, camX, camY, camZ, lookYaw, pitch);
        if (p0 && p1 && p0.z < 42) {
          ctx.strokeStyle = '${palette.primary}';
          ctx.globalAlpha = Math.max(0.08, Math.min(0.55, 1 - p0.z / 42));
          ctx.lineWidth = Math.max(1.2, p0.scale * 0.22);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo((p0.x + p1.x) / 2 + swayX * 12, (p0.y + p1.y) / 2, p1.x, p1.y);
          ctx.stroke();
        }
      }

      // 3D Boids Schooling Fish
      for (let i = 0; i < boids.length; i++) {
        const b = boids[i];
        const ang = Math.atan2(b.z, b.x) + Math.PI / 2 - 0.125 * 0.6;
        b.vx += Math.cos(ang) * 0.003;
        b.vz += Math.sin(ang) * 0.003;
        const r = Math.hypot(b.x, b.z);
        if (r > 22) { b.vx -= (b.x / r) * 0.008; b.vz -= (b.z / r) * 0.008; }
        b.vx *= 0.97; b.vy *= 0.97; b.vz *= 0.97;
        b.x += b.vx; b.y += b.vy + Math.sin(t * 2 + b.phase) * 0.01; b.z += b.vz;

        const proj = project3D(b.x, b.y, b.z, camX, camY, camZ, lookYaw, pitch);
        if (proj && proj.z < 45) {
          const sz = Math.max(1.8, proj.scale * 0.16);
          ctx.fillStyle = b.school === 0 ? '${palette.primary}' : b.school === 1 ? '${palette.secondary}' : '${palette.accent}';
          ctx.globalAlpha = Math.max(0.15, Math.min(0.88, 1 - proj.z / 45));
          ctx.beginPath();
          ctx.ellipse(proj.x, proj.y, sz * 1.7, sz * 0.65, Math.sin(t * 8 + b.phase) * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3D Flapping Manta Rays
      for (let i = 0; i < mantas.length; i++) {
        const m = mantas[i];
        const a = m.angle + t * m.speed;
        const mx = Math.cos(a) * m.r;
        const mz = Math.sin(a) * m.r;
        const my = m.baseY + Math.sin(t * 0.8 + m.phase) * 1.4;
        const flap = Math.sin(t * Math.E + m.phase) * 1.1;

        const body = project3D(mx, my, mz, camX, camY, camZ, lookYaw, pitch);
        const wingL = project3D(mx + Math.cos(a) * 2.6, my + flap, mz + Math.sin(a) * 2.6, camX, camY, camZ, lookYaw, pitch);
        const wingR = project3D(mx - Math.cos(a) * 2.6, my + flap, mz - Math.sin(a) * 2.6, camX, camY, camZ, lookYaw, pitch);
        if (body && wingL && wingR && body.z < 50) {
          ctx.strokeStyle = '${palette.accent}';
          ctx.fillStyle = '${palette.primary}';
          ctx.globalAlpha = Math.max(0.25, Math.min(0.85, 1 - body.z / 50));
          ctx.lineWidth = Math.max(1.5, body.scale * 0.12);
          ctx.beginPath();
          ctx.moveTo(wingL.x, wingL.y);
          ctx.quadraticCurveTo(body.x, body.y - body.scale * 0.35, wingR.x, wingR.y);
          ctx.quadraticCurveTo(body.x, body.y + body.scale * 0.55, wingL.x, wingL.y);
          ctx.fill(); ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`;
}

function generateBonfireStandaloneHtml(state: NapierClockState): string {
  const palette = COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[1];

  const fontStack =
    state.clockFont === 'serif'
      ? "'Cormorant Garamond', 'Shippori Mincho', Georgia, serif"
      : state.clockFont === 'mono'
      ? "'IBM Plex Mono', monospace"
      : "'Outfit', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', sans-serif";

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="2.718 時計" />
  <meta name="theme-color" content="${palette.canvasBg}" />
  <link id="apple-icon-link" rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="icon" type="image/svg+xml" href="/icon.svg" />
  <title>2.718 焚き火時計 — Napier_sun</title>
  <script>
    (function() {
      try {
        const ic = document.createElement('canvas');
        ic.width = 180; ic.height = 180;
        const x = ic.getContext('2d');
        x.fillStyle = '${palette.canvasBg}';
        x.fillRect(0, 0, 180, 180);
        const g = x.createRadialGradient(90, 96, 4, 90, 96, 72);
        g.addColorStop(0, '${palette.accent}');
        g.addColorStop(0.4, '${palette.primary}');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.globalAlpha = 0.45;
        x.beginPath(); x.arc(90, 96, 72, 0, Math.PI * 2); x.fill();
        x.globalAlpha = 0.85; x.strokeStyle = '${palette.primary}'; x.lineWidth = 3;
        x.beginPath(); x.arc(90, 90, 68, -Math.PI / 2, Math.PI * 1.1); x.stroke();
        x.beginPath();
        for (let s = 0; s <= 120; s++) {
          const th = (s / 120) * Math.PI * 4.5;
          const r = 3.5 * Math.exp(${state.spiralExponent} * th);
          const sx = 90 + Math.cos(th) * r, sy = 96 + Math.sin(th) * r;
          if (s === 0) x.moveTo(sx, sy); else x.lineTo(sx, sy);
        }
        x.strokeStyle = '${palette.accent}'; x.lineWidth = 2.2; x.stroke();
        x.fillStyle = '#ffffff'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center';
        x.fillText('2.718', 90, 96);
        const link = document.getElementById('apple-icon-link');
        if (link) link.href = ic.toDataURL('image/png');
      } catch (e) {}
    })();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@500;600;700&family=Shippori+Mincho:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: ${palette.canvasBg};
      color: #f8fafc;
      font-family: ${fontStack};
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
    }
    canvas { display: block; width: 100vw; height: 100vh; cursor: crosshair; touch-action: none; }
    .clock-center {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }
    .clock-dial {
      position: relative;
      width: 310px;
      height: 310px;
      border-radius: 9999px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(6, 9, 19, ${state.glassFrost});
      backdrop-filter: blur(${Math.round(state.glassFrost * 18)}px);
      -webkit-backdrop-filter: blur(${Math.round(state.glassFrost * 18)}px);
      border: 1px solid rgba(255, 255, 255, ${state.glassFrost > 0.05 ? 0.08 : 0});
      font-variant-numeric: tabular-nums;
    }
    .clock-dial svg { position: absolute; inset: 0; }
    .clock-date {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.22em;
      color: rgba(226, 232, 240, 0.85);
    }
    .clock-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-top: 4px;
    }
    .clock-hm {
      font-size: 66px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.96);
      text-shadow: 0 2px 28px ${palette.primary}38;
      line-height: 1.05;
    }
    .clock-s {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 19px;
      color: ${palette.primary};
      width: 2.4ch;
      text-align: left;
    }
    .clock-sub {
      margin-top: 8px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.12em;
      color: rgba(148, 163, 184, 0.8);
    }
    .dock {
      position: fixed;
      bottom: 22px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      border-radius: 14px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: opacity 0.25s ease;
    }
    .dock.hidden { opacity: 0; pointer-events: none; }
    .btn {
      padding: 7px 12px;
      border-radius: 9px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(30, 41, 59, 0.7);
      color: #e2e8f0;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }
    .btn.active {
      background: rgba(251, 191, 36, 0.18);
      border-color: rgba(251, 191, 36, 0.5);
      color: #fde68a;
    }
  </style>
</head>
<body>
  <canvas id="stage"></canvas>
  <div class="clock-center">
    <div class="clock-dial">
      <svg width="310" height="310" viewBox="0 0 310 310">
        <circle cx="155" cy="155" r="136" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="1.25" />
        <circle id="sec-arc" cx="155" cy="155" r="136" fill="none" stroke="${palette.primary}" stroke-width="2" stroke-linecap="round" stroke-dasharray="854.5" stroke-dashoffset="854.5" transform="rotate(-90 155 155)" opacity="0.8" />
        <circle id="sec-dot" cx="155" cy="19" r="3.5" fill="${palette.accent}" />
      </svg>
      <div class="clock-date" id="clock-date">2026.11.13 · FRI</div>
      <div class="clock-row">
        <span class="clock-hm" id="clock-hm">00:00</span>
        <span class="clock-s" id="clock-s">:00</span>
      </div>
      <div class="clock-sub" id="clock-sub">e ≈ 2.718 · b=${state.spiralExponent.toFixed(3)} · ${state.antiGravityLift.toFixed(2)}G</div>
    </div>
  </div>

  <div class="dock" id="dock">
    <button class="btn" id="bonfire-btn">🔥 焚き火音</button>
    <button class="btn" id="chime-btn">🔔 チャイム</button>
    <button class="btn" id="timer-btn">⏳ 27:18</button>
    <button class="btn" id="hide-btn">画面のみにする</button>
  </div>

  <script>
    async function keepAwake() {
      try {
        if ('wakeLock' in navigator) await navigator.wakeLock.request('screen');
      } catch (e) {}
    }
    document.addEventListener('pointerdown', keepAwake, { once: true });

    const B_EXP = ${state.spiralExponent};
    const LIFT = ${state.antiGravityLift};
    const WEB_DIST = ${state.filamentWeb};
    const WARMTH = ${state.bonfireWarmth};
    const REVERB_AMT = ${state.reverbDepth};
    const SWAY = ${state.bonfireSway};

    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
    const CIRC = 2 * Math.PI * 136;
    let timerActive = false;
    let timerRem = 27 * 60 + 18;
    let lastMin = -1;

    setInterval(() => {
      if (timerActive && timerRem > 0) {
        timerRem--;
        if (timerRem === 0) {
          timerActive = false;
          playBell(true);
          document.getElementById('timer-btn').classList.remove('active');
        }
      }
    }, 1000);

    function updateClock() {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      const ratio = (d.getSeconds() + d.getMilliseconds() / 1000) / 60;
      document.getElementById('clock-hm').textContent = hh + ':' + mm;
      document.getElementById('clock-s').textContent = ':' + ss;
      document.getElementById('clock-date').textContent =
        d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' · ' + DAYS[d.getDay()];

      const arc = document.getElementById('sec-arc');
      const dot = document.getElementById('sec-dot');
      if (arc) arc.setAttribute('stroke-dashoffset', String(CIRC * (1 - ratio)));
      if (dot) {
        const ang = ratio * Math.PI * 2 - Math.PI / 2;
        dot.setAttribute('cx', String(155 + Math.cos(ang) * 136));
        dot.setAttribute('cy', String(155 + Math.sin(ang) * 136));
      }

      if (timerActive) {
        const tm = String(Math.floor(timerRem / 60)).padStart(2, '0');
        const ts = String(timerRem % 60).padStart(2, '0');
        document.getElementById('clock-sub').textContent = '2.718 TIMER · ' + tm + ':' + ts;
      } else {
        document.getElementById('clock-sub').textContent = 'e ≈ 2.718 · b=' + B_EXP.toFixed(3) + ' · ' + LIFT.toFixed(2) + 'G';
      }

      if (d.getSeconds() === 0 && lastMin !== d.getMinutes()) {
        lastMin = d.getMinutes();
        playBell(false);
      }
    }
    setInterval(updateClock, 60);
    updateClock();

    const DEEP_HZ = [146.83, 220.00, 293.66, 399.13, 440.00, 587.33, 659.25, 798.26];
    let audioCtx = null, conv = null, wet = null;
    let bonfireOn = false, bonfireNodes = null;

    function ensureAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const len = Math.floor(audioCtx.sampleRate * 3.4);
        const ir = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const ch = ir.getChannelData(c);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(Math.E, -(i / audioCtx.sampleRate) * 2.1) * 0.4;
        }
        conv = audioCtx.createConvolver(); conv.buffer = ir;
        wet = audioCtx.createGain(); wet.gain.value = REVERB_AMT * 0.85;
        conv.connect(wet).connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playNapierTone(nx) {
      try {
        const c = ensureAudio();
        const osc = c.createOscillator(), glass = c.createOscillator(), g = c.createGain();
        const f = DEEP_HZ[Math.floor(nx * DEEP_HZ.length) % DEEP_HZ.length];
        osc.type = 'sine'; osc.frequency.value = f;
        glass.type = 'sine'; glass.frequency.value = f * Math.E * 0.5;
        g.gain.setValueAtTime(0.001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.8);
        osc.connect(g); glass.connect(g);
        g.connect(c.destination); if (conv) g.connect(conv);
        osc.start(); glass.start();
        osc.stop(c.currentTime + 1.9); glass.stop(c.currentTime + 1.9);
      } catch (e) {}
    }

    function playBell(complete) {
      if (!audioCtx) return;
      const notes = complete ? [293.66, 399.13, 440.0, 587.33, 798.26] : [293.66, 440.0, 587.33];
      notes.forEach((f, idx) => {
        const d = idx * 0.16;
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, audioCtx.currentTime + d);
        g.gain.setValueAtTime(0.0001, audioCtx.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + d + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + d + 2.6);
        o.connect(g); g.connect(audioCtx.destination); if (conv) g.connect(conv);
        o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + 2.7);
      });
    }

    document.getElementById('bonfire-btn').addEventListener('click', (e) => {
      const c = ensureAudio();
      if (bonfireOn && bonfireNodes) {
        clearInterval(bonfireNodes.timer); bonfireNodes.src.stop();
        bonfireNodes = null; bonfireOn = false;
        e.target.classList.remove('active');
        return;
      }
      const bLen = c.sampleRate * 3;
      const buf = c.createBuffer(1, bLen, c.sampleRate);
      const out = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < bLen; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; out[i] = last * 1.8; }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 150 + WARMTH * 190;
      const mg = c.createGain(); mg.gain.value = 0.22;
      src.connect(lp).connect(mg).connect(c.destination);
      src.start();
      const timer = setInterval(() => {
        if (Math.random() < 0.25 + WARMTH * 0.55) {
          const dur = 0.02 + Math.random() * 0.03;
          const pL = Math.floor(c.sampleRate * dur);
          const pB = c.createBuffer(1, pL, c.sampleRate);
          const pD = pB.getChannelData(0);
          for (let k = 0; k < pL; k++) pD[k] = (Math.random() * 2 - 1) * Math.exp((-k / pL) * 5.8);
          const pS = c.createBufferSource(); pS.buffer = pB;
          const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + WARMTH * 900 + Math.random() * 1800;
          const pG = c.createGain(); pG.gain.value = 0.12 * WARMTH;
          pS.connect(bp).connect(pG).connect(c.destination);
          pS.start();
        }
      }, 170);
      bonfireNodes = { src, timer }; bonfireOn = true;
      e.target.classList.add('active');
    });

    document.getElementById('chime-btn').addEventListener('click', () => { ensureAudio(); playBell(false); });
    document.getElementById('timer-btn').addEventListener('click', (e) => {
      ensureAudio();
      timerActive = !timerActive;
      timerRem = 27 * 60 + 18;
      e.target.classList.toggle('active', timerActive);
    });
    document.getElementById('hide-btn').addEventListener('click', () => {
      document.getElementById('dock').classList.add('hidden');
    });
    canvas.addEventListener('dblclick', () => {
      document.getElementById('dock').classList.toggle('hidden');
    });

    let phase = 0, ptrX = width / 2, ptrY = height / 2, ptrDown = false;
    const embers = Array.from({ length: 155 }, (_, i) => {
      const theta = (i / 155) * Math.PI * 6;
      const r = 16 * Math.exp(B_EXP * (theta % (Math.PI * 3.8)));
      return {
        x: width / 2 + Math.cos(theta) * r,
        y: height * 0.52 + Math.sin(theta) * r,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -0.35 - Math.random() * 0.65,
        size: 1.35 + (i % 4) * 0.65,
        seed: Math.random() * Math.PI * 2,
      };
    });

    canvas.addEventListener('pointerdown', (e) => {
      ptrDown = true; ptrX = e.clientX; ptrY = e.clientY;
      document.getElementById('dock').classList.remove('hidden');
      playNapierTone(Math.max(0, Math.min(0.99, e.clientX / width)));
    });
    canvas.addEventListener('pointermove', (e) => { ptrX = e.clientX; ptrY = e.clientY; });
    window.addEventListener('pointerup', () => { ptrDown = false; });

    ctx.fillStyle = '${palette.canvasBg}';
    ctx.fillRect(0, 0, width, height);

    function loop(now) {
      const tSec = now / 1000;
      ctx.fillStyle = '${palette.canvasBg}';
      ctx.globalAlpha = 0.14;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      const cx = width / 2, cy = height * 0.52;
      phase += 0.013 * (LIFT / 0.85);
      const wind = SWAY ? (Math.sin(tSec * 1.1) * 0.55 + Math.sin(tSec * Math.E) * 0.3) : 0;
      const breath = 0.88 + 0.12 * Math.sin(tSec * ((Math.PI * 2) / Math.E));
      const baseScale = Math.min(width, height) * 0.022 * breath;

      for (let arm = 0; arm < 2; arm++) {
        ctx.beginPath();
        for (let s = 0; s <= 155; s++) {
          const theta = (s / 155) * Math.PI * 5.2;
          const r = baseScale * Math.exp(B_EXP * theta);
          const ang = theta - phase * 0.75 + arm * Math.PI;
          const hf = r / (Math.min(width, height) * 0.45);
          const sx = cx + Math.cos(ang) * r + (SWAY ? wind * 18 * hf * Math.sin(theta * 0.7 + tSec * 2) : 0);
          const sy = cy + Math.sin(ang) * r - (SWAY ? Math.abs(hf) * 14 : 0);
          if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = arm === 0 ? '${palette.primary}' : '${palette.secondary}';
        ctx.globalAlpha = 0.36;
        ctx.lineWidth = 1.65;
        ctx.stroke();
      }

      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        const px = p.x, py = p.y;
        const dxC = p.x - cx, dyC = p.y - cy;
        const angC = Math.atan2(dyC, dxC);
        const tanAng = angC + Math.PI / 2 - B_EXP * 0.65;
        p.vx += Math.cos(tanAng) * 0.048 * LIFT + (SWAY ? Math.sin(tSec * 2.4 + p.seed) * 0.032 : 0);
        p.vy += Math.sin(tanAng) * 0.048 * LIFT - 0.034 * LIFT;

        const dxP = ptrX - p.x, dyP = ptrY - p.y;
        const dP = Math.hypot(dxP, dyP);
        if (dP > 4 && dP < 180) {
          const f = (1 - dP / 180) * (ptrDown ? 0.3 : 0.1);
          p.vx += (-dyP / dP) * f;
          p.vy += (dxP / dP) * f - 0.04 * LIFT;
        }
        p.vx *= 0.968; p.vy *= 0.968;
        p.x += p.vx; p.y += p.vy;

        if (p.y < -30 || p.y > height + 30 || p.x < -30 || p.x > width + 30) {
          const st = Math.random() * Math.PI * 2;
          p.x = cx + Math.cos(st) * 30; p.y = cy + Math.sin(st) * 30 + 14;
          p.vx = 0; p.vy = -0.38 * LIFT;
          continue;
        }
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = i % 2 === 0 ? '${palette.primary}' : '${palette.secondary}';
        ctx.globalAlpha = 0.82; ctx.lineWidth = p.size; ctx.stroke();
      }

      if (WEB_DIST > 0) {
        ctx.lineWidth = 0.7;
        for (let i = 0; i < embers.length; i++) {
          for (let j = i + 1; j < embers.length; j++) {
            const d = Math.hypot(embers[j].x - embers[i].x, embers[j].y - embers[i].y);
            if (d < WEB_DIST) {
              ctx.strokeStyle = '${palette.primary}';
              ctx.globalAlpha = (1 - d / WEB_DIST) * 0.28;
              ctx.beginPath(); ctx.moveTo(embers[i].x, embers[i].y); ctx.lineTo(embers[j].x, embers[j].y); ctx.stroke();
            }
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`;
}
