(function loadGoogleFont() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  const host = ['fonts', 'googleapis', 'com'].join('.');
  link.href = 'https://' + host + '/css2?family=JetBrains+Mono:wght@400;700;800&display=swap';
  document.head.appendChild(link);
})();


let isWallpaperPaused = false;
let rafId = null;
let clockIntervalId = null;
let activeWorkspace = '1';

// Часы в Waybar
function updateClock() {
  const el = document.getElementById('clock-pill');
  if (el) el.textContent = new Date().toLocaleTimeString('ru-RU');
}

function startClock() {
  if (!clockIntervalId) {
    updateClock();
    clockIntervalId = setInterval(updateClock, 1000);
  }
}

function stopClock() {
  if (clockIntervalId) {
    clearInterval(clockIntervalId);
    clockIntervalId = null;
  }
}
startClock();

// Переключение рабочих столов
function switchWorkspace(wsId) {
  activeWorkspace = wsId;
  document.querySelectorAll('.workspace').forEach(w => w.classList.remove('active'));
  document.querySelectorAll('.ws-btn').forEach(b => b.classList.remove('active'));

  const target = document.getElementById('ws-' + wsId);
  const btn = document.querySelector(`.ws-btn[data-ws="${wsId}"]`);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');

  if (wsId === '1' && !isWallpaperPaused && rafId === null) {
    rafId = requestAnimationFrame(renderGabriel);
  }
}

document.querySelectorAll('.ws-btn').forEach(btn => {
  btn.addEventListener('click', () => switchWorkspace(btn.dataset.ws));
});

document.addEventListener('keydown', (e) => {
  if (e.key === '1' || e.key === '2') switchWorkspace(e.key);
});

function setAccent(hex, glow) {
  document.documentElement.style.setProperty('--accent', hex);
  document.documentElement.style.setProperty('--accent-glow', glow);
  document.documentElement.style.setProperty('--win-border', glow);
}

function applyWallpaper(url) {
  document.getElementById('wallpaper-layer').style.backgroundImage = `url('${url}')`;
}

let currentTgHandle = '@cekcumagister';
document.getElementById('tg-copy').addEventListener('click', function () {
  if (navigator.clipboard) navigator.clipboard.writeText(currentTgHandle);
  const old = this.textContent;
  this.textContent = 'COPIED!';
  setTimeout(() => { this.textContent = old; }, 1200);
});

// Оптимизированный 3D ASCII-рендер (предвыделенные буферы без GC)
const WIDTH = 64;
const HEIGHT = 26;
const TOTAL_CELLS = WIDTH * HEIGHT;
const zBuffer = new Float32Array(TOTAL_CELLS);
const charBuffer = new Uint8Array(TOTAL_CELLS);
const CHARS = ' .,-~:;=!*#$@';
const CHARS_MAX = CHARS.length - 1;
const canvasEl = document.getElementById('ascii-canvas');

let angleA = 0;
let angleB = 0;
let isEnraged = false;
let weSpeedMultiplier = 1.0;

let calmLine = 'MACHINE, TURN BACK NOW.';
let rageLine = 'YOU INSIGNIFICANT FUCK!';

document.getElementById('gabriel-stage').addEventListener('click', () => {
  isEnraged = !isEnraged;
  const stage = document.getElementById('gabriel-stage');
  const quote = document.getElementById('gabriel-quote');
  stage.classList.toggle('enraged', isEnraged);
  quote.textContent = isEnraged ? rageLine : calmLine;
});

function renderGabriel() {
  if (isWallpaperPaused || activeWorkspace !== '1') {
    rafId = null;
    return;
  }

  zBuffer.fill(0);
  charBuffer.fill(0);

  const cosA = Math.cos(angleA), sinA = Math.sin(angleA);
  const cosB = Math.cos(angleB), sinB = Math.sin(angleB);
  const halfW = WIDTH * 0.5;
  const halfH = HEIGHT * 0.5;

  // Вертикальная балка креста
  for (let y = -1.7; y <= 1.7; y += 0.08) {
    const yCosA = y * cosA;
    const ySinA = y * sinA;
    const baseLumY = 0.55 + (y + 1.7) * 0.147;

    for (let z = -0.22; z <= 0.22; z += 0.08) {
      const y1 = yCosA - z * sinA;
      const z1 = ySinA + z * cosA;
      const z1SinB = z1 * sinB + 5.2;
      const z1CosB = z1 * cosB;
      const lum = baseLumY + (0.22 - z);
      const cIdx = Math.max(1, Math.min(CHARS_MAX, (lum * CHARS_MAX) | 0));

      for (let x = -0.26; x <= 0.26; x += 0.08) {
        const z2 = x * sinB + z1SinB;
        if (z2 <= 0.1) continue;
        const ooz = 1 / z2;
        const x2 = x * cosB - z1CosB;
        const xp = (halfW + 53.2 * ooz * x2) | 0;
        const yp = (halfH - 26.6 * ooz * y1) | 0;

        if (xp >= 0 && xp < WIDTH && yp >= 0 && yp < HEIGHT) {
          const idx = xp + yp * WIDTH;
          if (ooz > zBuffer[idx]) {
            zBuffer[idx] = ooz;
            charBuffer[idx] = cIdx;
          }
        }
      }
    }
  }

  // Горизонтальная перекладина креста
  for (let y = 0.35; y <= 0.85; y += 0.08) {
    const yCosA = y * cosA;
    const ySinA = y * sinA;

    for (let z = -0.22; z <= 0.22; z += 0.08) {
      const y1 = yCosA - z * sinA;
      const z1 = ySinA + z * cosA;
      const z1SinB = z1 * sinB + 5.2;
      const z1CosB = z1 * cosB;

      for (let x = -1.15; x <= 1.15; x += 0.08) {
        const z2 = x * sinB + z1SinB;
        if (z2 <= 0.1) continue;
        const ooz = 1 / z2;
        const x2 = x * cosB - z1CosB;
        const xp = (halfW + 53.2 * ooz * x2) | 0;
        const yp = (halfH - 26.6 * ooz * y1) | 0;

        if (xp >= 0 && xp < WIDTH && yp >= 0 && yp < HEIGHT) {
          const idx = xp + yp * WIDTH;
          if (ooz > zBuffer[idx]) {
            zBuffer[idx] = ooz;
            const lum = 0.65 + (1.15 - (x < 0 ? -x : x)) * 0.25;
            charBuffer[idx] = Math.max(1, Math.min(CHARS_MAX, (lum * CHARS_MAX) | 0));
          }
        }
      }
    }
  }

  let frame = '';
  for (let row = 0; row < HEIGHT; row++) {
    const offset = row * WIDTH;
    let line = '';
    for (let col = 0; col < WIDTH; col++) {
      line += CHARS.charAt(charBuffer[offset + col]);
    }
    frame += line + '\n';
  }
  canvasEl.textContent = frame;

  const speed = (isEnraged ? 0.085 : 0.025) * weSpeedMultiplier;
  angleA += speed * 0.6;
  angleB += speed;

  rafId = requestAnimationFrame(renderGabriel);
}

rafId = requestAnimationFrame(renderGabriel);

// Системный аудиовизуализатор CAVA (36 полос через GPU transform)
const BANDS = 36;
const eqContainer = document.getElementById('cava-eq');
const barElements = Array.from({ length: BANDS }, () => {
  const bar = document.createElement('i');
  eqContainer.appendChild(bar);
  return bar;
});
const smoothedValues = new Float32Array(BANDS).fill(0.06);
let audioGain = 1.8;

const statusEl = document.getElementById('cava-status');
const peakEl = document.getElementById('cava-peak');

function handleSystemAudio(audioArray) {
  if (isWallpaperPaused || activeWorkspace !== '2' || !audioArray || audioArray.length < 128) return;

  let maxVal = 0;
  for (let i = 0; i < BANDS; i++) {
    const idx = ((i / BANDS) * 64) | 0;
    const raw = ((audioArray[idx] + audioArray[idx + 64]) * 0.5) * audioGain;
    const target = Math.min(1.0, Math.max(0.06, raw));

    if (target > smoothedValues[i]) {
      smoothedValues[i] = target;
    } else {
      smoothedValues[i] = Math.max(0.06, smoothedValues[i] * 0.82);
    }

    barElements[i].style.transform = `scaleY(${smoothedValues[i].toFixed(3)})`;
    if (smoothedValues[i] > maxVal) maxVal = smoothedValues[i];
  }

  if (maxVal > 0.1) {
    statusEl.textContent = 'STREAM: ACTIVE';
    peakEl.textContent = `PEAK: ${Math.round(maxVal * 100)}%`;
  } else {
    statusEl.textContent = 'IDLE // SILENCE';
    peakEl.textContent = 'PEAK: 0%';
  }
}

if (window.wallpaperRegisterAudioListener) {
  window.wallpaperRegisterAudioListener(handleSystemAudio);
}

// Настройки Wallpaper Engine (безопасно через textContent)
window.wallpaperPropertyListener = {
  applyUserProperties: function (p) {
    if (p.schemecolor) {
      const rgb = p.schemecolor.value.split(' ').map(c => Math.ceil(c * 255));
      const hex = '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
      setAccent(hex, `${hex}73`);
    }
    if (p.startworkspace) {
      switchWorkspace(p.startworkspace.value);
    }
    if (p.customwallpaper && p.customwallpaper.value) {
      applyWallpaper('file:///' + p.customwallpaper.value.replace(/\\/g, '/'));
    }
    if (p.rotationspeed) {
      weSpeedMultiplier = p.rotationspeed.value;
    }
    if (p.audiogain) {
      audioGain = p.audiogain.value;
    }
    if (p.ws1calm && p.ws1calm.value) {
      calmLine = p.ws1calm.value;
      if (!isEnraged) document.getElementById('gabriel-quote').textContent = calmLine;
    }
    if (p.ws1rage && p.ws1rage.value) {
      rageLine = p.ws1rage.value;
      if (isEnraged) document.getElementById('gabriel-quote').textContent = rageLine;
    }
    if (p.fetchhost && p.fetchhost.value) {
      const parts = p.fetchhost.value.split('@');
      document.getElementById('host-user').textContent = parts[0] || '';
      document.getElementById('host-machine').textContent = parts.slice(1).join('@') || '';
    }
    if (p.fetchos && p.fetchos.value) {
      document.getElementById('fetch-os-val').textContent = p.fetchos.value;
    }
    if (p.fetchwm && p.fetchwm.value) {
      document.getElementById('fetch-wm-val').textContent = p.fetchwm.value;
    }
    if (p.fetchstack && p.fetchstack.value) {
      document.getElementById('fetch-stack-val').textContent = p.fetchstack.value;
    }
    if (p.socialtg && p.socialtg.value) {
      currentTgHandle = p.socialtg.value;
      document.getElementById('tg-handle-val').textContent = currentTgHandle;
    }
  },
  setPaused: function (isPaused) {
    isWallpaperPaused = isPaused;
    if (isPaused) {
      stopClock();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startClock();
      if (activeWorkspace === '1' && rafId === null) {
        rafId = requestAnimationFrame(renderGabriel);
      }
    }
  }
};
