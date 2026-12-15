/* ═══════════════════════════════════════════════════════
   Giáng Sinh Gửi Bảo Ngọc — hiệu ứng
   1. Tuyết rơi (canvas)
   2. Dây đèn nhấp nhấp nháy
   3. Chữ gõ từng ký tự
   4. Nhạc "We Wish You a Merry Christmas" (Web Audio —
      tự tổng hợp, không cần file mp3, deploy là chạy)
   5. Mở hộp quà: confetti nổ + tuyết biến thành trái tim
   ═══════════════════════════════════════════════════════ */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Debug helper
function log(...args) { console.log("[XmasCard]", ...args); }

/* ────────── 1. TUYẾT RƠI ────────── */
const snowCanvas = document.getElementById("snow");
const snowCtx = snowCanvas.getContext("2d");
let flakes = [];
let heartMode = false; // sau khi mở quà, tuyết lẫn trái tim

function resizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  snowCanvas.width = innerWidth * dpr;
  snowCanvas.height = innerHeight * dpr;
  snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resizeSnow);
resizeSnow();

function makeFlake(fromTop) {
  return {
    x: Math.random() * innerWidth,
    y: fromTop ? -10 : Math.random() * innerHeight,
    r: 1 + Math.random() * 2.8,
    speed: 0.4 + Math.random() * 1.4,
    sway: Math.random() * 2 * Math.PI,
    swaySpeed: 0.004 + Math.random() * 0.012,
    heart: false,
  };
}

for (let i = 0; i < 130; i++) flakes.push(makeFlake(false));

function drawHeart(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 16, s / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-8, -4, -4, -11, 0, -6);
  ctx.bezierCurveTo(4, -11, 8, -4, 0, 5);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

const heartColors = ["#f47c7c", "#e9b949", "#f9a1c0"];

function tickSnow() {
  snowCtx.clearRect(0, 0, innerWidth, innerHeight);
  for (const f of flakes) {
    f.sway += f.swaySpeed;
    f.x += Math.sin(f.sway) * 0.6;
    f.y += f.speed;
    if (f.y > innerHeight + 12) Object.assign(f, makeFlake(true), { heart: heartMode && Math.random() < 0.18 });
    if (f.heart) {
      drawHeart(snowCtx, f.x, f.y, f.r * 3.2, heartColors[(f.r * 7 | 0) % heartColors.length]);
    } else {
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, 7);
      snowCtx.fillStyle = "rgba(255,255,255,0.85)";
      snowCtx.fill();
    }
  }
  requestAnimationFrame(tickSnow);
}
if (!reduceMotion) tickSnow();
// Người ngại chuyển động: vẫn vẽ một tĩnh tuyết duy nhất
else {
  for (const f of flakes) {
    snowCtx.beginPath();
    snowCtx.arc(f.x, f.y, f.r, 0, 7);
    snowCtx.fillStyle = "rgba(255,255,255,0.85)";
    snowCtx.fill();
  }
}

/* ────────── 2. DÂY ĐÈN ────────── */
(function buildLights() {
  const wrap = document.getElementById("lights");
  const colors = ["#e9b949", "#d94f4f", "#7ec8a9", "#f9a1c0", "#9ec5e8"];
  const count = innerWidth < 480 ? 14 : 22;
  for (let i = 0; i < count; i++) {
    const bulb = document.createElement("span");
    bulb.style.background = colors[i % colors.length];
    bulb.style.animationDelay = (Math.random() * 2.2).toFixed(2) + "s";
    wrap.appendChild(bulb);
  }
})();

/* ────────── 3. CHỮ GÕ TỪNG KÝ TỰ ────────── */
(function typeWriter() {
  const el = document.getElementById("typewriter");
  const text = "Chúc mừng Giáng sinh, Bảo Ngọc! ✨";
  if (reduceMotion) { el.textContent = text; return; }
  const caret = document.createElement("span");
  caret.className = "caret";
  el.appendChild(caret);
  let i = 0;
  (function step() {
    if (i < text.length) {
      caret.before(document.createTextNode(text[i++]));
      setTimeout(step, 65 + Math.random() * 60);
    } else {
      setTimeout(() => caret.remove(), 2600);
    }
  })();
})();

/* ────────── 4. NHẠC: "WE WISH YOU A MERRY CHRISTMAS" ────────── */
const NOTE_SEMITONE = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
function noteFreq(name) {
  const m = name.match(/^([A-G]#?)(\d)$/);
  if (!m) return null;
  const semitone = NOTE_SEMITONE[m[1]] + (parseInt(m[2], 10) + 1) * 12;
  return 440 * Math.pow(2, (semitone - 69) / 12);
}

// Giai điệu kiểu hộp nhạc (nốt lặng = null), mỗi nốt ~0.27s
const MELODY = [
  "D4","G4","G4","A4","G4","F#4","E4","C4","C4","A4","A4","B4","A4","G4","F#4",
  "D4","D4","B4","B4","C5","B4","A4","G4","E4","D4","D4","E4","A4","F#4","G4",null,
  "D4","G4","G4","A4","G4","F#4","E4","C4","C4","A4","A4","B4","A4","G4","F#4",
  "D4","D4","B4","B4","C5","B4","A4","G4","E4","D4","D4","E4","A4","F#4","G4",null,
];
const STEP = 0.27; // giây / nốt
const MELODY_LEN = MELODY.length; // lưu độ dài gốc trước khi push silence

// Cuối mỗi vòng chèn ~3 giây lặng rồi mới lặp lại từ đầu
MELODY.push(...Array(Math.round(3 / STEP)).fill(null));

let audioCtx = null;
let schedulerTimer = null;
let musicOn = false;
let noteIdx = 0;
let nextNoteTime = 0;

function ensureCtx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      log("AudioContext created, state:", audioCtx.state);
    } catch (e) {
      log("AudioContext creation failed:", e);
      return null;
    }
  }
  return audioCtx;
}

function beginScheduling(ctx) {
  musicOn = true;
  noteIdx = 0;
  nextNoteTime = ctx.currentTime; //.schedule from NOW, not +0.15
  clearInterval(schedulerTimer);
  schedulerTick(); // run once immediately to fill lookahead buffer
  schedulerTimer = setInterval(schedulerTick, 200);
  log("Music scheduling started, ctx.state:", ctx.state);
}

// Lịch phát "lookahead": 200ms một lần bơm trước các nốt sắp tới,
// giai điệu lặp liền mạch vô hạn, không hở tiếng giữa các vòng
function schedulerTick() {
  if (!musicOn) return;
  if (nextNoteTime < audioCtx.currentTime - 0.1) {
    nextNoteTime = audioCtx.currentTime + 0.05; // ctx từng bị ngưng — kéo lại
  }
  while (nextNoteTime < audioCtx.currentTime + 0.35) {
    const freq = noteFreq(MELODY[noteIdx % MELODY_LEN]);
    if (freq) playBell(freq, nextNoteTime);
    nextNoteTime += STEP;
    noteIdx++;
  }
}

// Âm "hộp nhạc": sine chính + bồi âm nhẹ, vỏ bọc nhanh
function playBell(freq, t) {
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
  gain.connect(audioCtx.destination);

  [
    { type: "sine", f: freq, g: 1 },
    { type: "sine", f: freq * 2, g: 0.35 },  // bồi âm leng keng
    { type: "triangle", f: freq * 3, g: 0.08 },
  ].forEach(({ type, f, g }) => {
    const osc = audioCtx.createOscillator();
    const g2 = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    g2.gain.value = g;
    osc.connect(g2).connect(gain);
    osc.start(t);
    osc.stop(t + 0.9);
  });
}

async function startMusic() {
  const ctx = ensureCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
      log("AudioContext resumed");
    } catch (e) {
      log("Resume failed:", e);
      return;
    }
  }
  beginScheduling(ctx);
}

function stopMusic() {
  musicOn = false;
  clearInterval(schedulerTimer);
  if (audioCtx) audioCtx.suspend();
}

const musicBtn = document.getElementById("music-btn");
const musicHint = document.getElementById("music-hint");
const musicOverlay = document.getElementById("music-overlay");
const musicOverlayBtn = document.getElementById("music-overlay-btn");

function syncMusicBtn() {
  musicBtn.textContent = musicOn ? "🔇" : "🎵";
  musicBtn.classList.toggle("playing", musicOn);
  musicBtn.setAttribute("aria-pressed", String(musicOn));
  if (musicOn) musicHint.hidden = true;
}

let gestureStarted = false; // tránh bật 2 lần nếu cử chỉ đầu là nút nhạc
let hintTimer = null;

function showMusicHint() {
  if (!musicOn && !gestureStarted && musicHint) {
    musicHint.hidden = false;
  }
}

function hideMusicHint() {
  if (musicHint) musicHint.hidden = true;
  if (hintTimer) clearTimeout(hintTimer);
}

function hideMusicOverlay() {
  if (musicOverlay) musicOverlay.classList.add("hidden");
}

async function startFromGesture() {
  if (musicOn || gestureStarted) return;
  gestureStarted = true;
  log("Gesture detected, starting music");
  hideMusicHint();
  hideMusicOverlay();
  await startMusic();
  syncMusicBtn();
}

musicBtn.addEventListener("click", async () => {
  log("Music button clicked, musicOn:", musicOn);
  if (musicOn) {
    stopMusic();
    hideMusicHint();
  } else {
    gestureStarted = true;
    hideMusicHint();
    hideMusicOverlay();
    await startMusic();
  }
  syncMusicBtn();
});

// Overlay button — cách chắc chắn nhất để unlock audio
if (musicOverlayBtn) {
  musicOverlayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startFromGesture();
  });
}
// Click anywhere on overlay cũng được
if (musicOverlay) {
  musicOverlay.addEventListener("click", startFromGesture, { once: true });
}

// Hiện gợi ý sau 3s nếu chưa bật nhạc (dự phòng nếu user đóng overlay mà không bấm nút)
hintTimer = setTimeout(showMusicHint, 3000);

// Nhạc nền "tự chạy": cử chỉ đầu tiên (chạm / click / cuộn / bấm phím)
// là bật, rồi chạy mãi tới khi bấm nút 🎵 để tắt (tắt rồi thì không tự bật lại)
async function unlockAudio() {
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") {
    try { await audioCtx.resume(); } catch {}
  }
}

document.addEventListener("pointerdown", async (e) => {
  if (e.target.closest("#music-btn")) return;
  if (musicOn) await unlockAudio();   // autoplay đã lên lịch mà ctx còn bị khóa
  else startFromGesture();
}, { once: true });
document.addEventListener("scroll", () => { if (!musicOn) startFromGesture(); }, { once: true, passive: true });
document.addEventListener("keydown", () => { if (!musicOn) startFromGesture(); }, { once: true });

// Thử tự bật nhạc NGAY LẬP TỨC khi load xong, sau đó thử lại ở 500ms, 1s, 2s
// Một số trình duyệt cho phép autoplay nếu user đã interact với domain trước đó
async function attemptAutoplay(label) {
  if (musicOn || gestureStarted) return;
  log("Attempting autoplay:", label);
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    await ctx.resume();
    log("Autoplay resume, state:", ctx.state, label);
    if (ctx.state === "running" && !musicOn) {
      // Reuse startMusic logic: beginScheduling + UI sync
      beginScheduling(ctx);
      gestureStarted = true; // treat as gesture for overlay/hint
      hideMusicOverlay();
      hideMusicHint();
      syncMusicBtn();
      log("Autoplay started successfully:", label);
    }
  } catch (e) {
    log("Autoplay failed:", label, e);
  }
}

// Thử nhiều lần với độ trễ tăng dần
["immediate", "500ms", "1s", "2s"].forEach((label, i) => {
  const delays = [0, 500, 1000, 2000];
  setTimeout(() => attemptAutoplay(label), delays[i]);
});

// Quay lại tab / mở khóa điện thoại: đệm lại tiếng nếu ctx bị ngưng
document.addEventListener("visibilitychange", async () => {
  if (musicOn) {
    log("Visibility changed, unlocking audio");
    await unlockAudio();
  }
});

// Tiếng "tinh tinh" khi mở quà (kể cả khi chưa bật nhạc)
async function playChime() {
  if (audioCtx) {
    try { await audioCtx.resume(); } catch {}
  } else {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  log("Playing chime");
  ["G5", "C6", "E6"].forEach((n, i) => playBell(noteFreq(n), audioCtx.currentTime + i * 0.12));
}

/* ────────── 5. HỘP QUÀ + CONFETTI + TRÁI TIM ────────── */
const fxCanvas = document.getElementById("fx");
const fxCtx = fxCanvas.getContext("2d");
let particles = [];
let fxRunning = false;

function resizeFx() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = innerWidth * dpr;
  fxCanvas.height = innerHeight * dpr;
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resizeFx);
resizeFx();

const CONFETTI_COLORS = ["#d94f4f", "#e9b949", "#2e7d5b", "#f9a1c0", "#9ec5e8", "#fffaf2"];

function burst(x, y, count = 160, powerMin = 3, powerRange = 9, heartChance = 0.25) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const power = powerMin + Math.random() * powerRange;
    particles.push({
      x, y,
      vx: Math.cos(angle) * power,
      vy: Math.sin(angle) * power - 4,
      size: 4 + Math.random() * 6,
      color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      life: 1,
      isHeart: Math.random() < heartChance,
    });
  }
  if (!fxRunning) { fxRunning = true; requestAnimationFrame(tickFx); }
}

function tickFx() {
  fxCtx.clearRect(0, 0, innerWidth, innerHeight);
  particles = particles.filter((p) => p.life > 0 && p.y < innerHeight + 30);
  for (const p of particles) {
    p.vy += 0.22;            // trọng lực
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 0.006;
    fxCtx.save();
    fxCtx.globalAlpha = Math.max(p.life, 0);
    fxCtx.translate(p.x, p.y);
    fxCtx.rotate(p.rot);
    if (p.isHeart) {
      drawHeart(fxCtx, 0, 0, p.size * 1.6, p.color);
    } else {
      fxCtx.fillStyle = p.color;
      fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    }
    fxCtx.restore();
  }
  if (particles.length) {
    requestAnimationFrame(tickFx);
  } else {
    fxRunning = false;
    fxCtx.clearRect(0, 0, innerWidth, innerHeight);
  }
}

const giftBtn = document.getElementById("gift");
const letterEl = document.getElementById("letter");

/* ────────── MODAL PHÓNG TO POLAROID ────────── */
const modal = document.getElementById("photo-modal");
const modalImg = document.getElementById("modal-img");
const modalCaption = document.getElementById("modal-caption");
const modalWish = document.getElementById("modal-wish");
const modalClose = modal.querySelector(".modal-close");

function openModal(polaroid) {
  const img = polaroid.querySelector("img");
  const caption = polaroid.querySelector("figcaption").textContent;
  const wish = polaroid.dataset.wish || "";

  modalImg.src = img.src;
  modalImg.alt = img.alt;
  modalCaption.textContent = caption;
  modalWish.textContent = wish;

  modal.showModal();
  modalClose.focus(); // accessibility: focus nút đóng
  document.body.style.overflow = "hidden"; // khóa scroll nền
}

function closeModal() {
  modal.close();
  document.body.style.overflow = "";
}

document.querySelectorAll(".polaroid").forEach((fig) => {
  // Click/tap mở modal
  fig.addEventListener("click", (e) => {
    if (e.target.closest(".modal-close")) return;
    openModal(fig);
  }, { passive: true });

  // Phím Enter/Space cũng mở (accessibility)
  fig.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModal(fig);
    }
  });
});

// Đóng modal
modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal(); // click backdrop đóng
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.open) closeModal();
});

giftBtn.addEventListener("click", async () => {
  if (giftBtn.classList.contains("popping")) return;
  giftBtn.classList.add("popping");

  // Nổ confetti ngay tại vị trí hộp quà
  const rect = giftBtn.getBoundingClientRect();
  burst(rect.left + rect.width / 2, rect.top + rect.height / 2);

  await playChime();
  heartMode = true; // tuyết giờ lẫn trái tim ❤

  setTimeout(() => {
    giftBtn.closest(".gift-area").hidden = true;
    letterEl.hidden = false;
    letterEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }, 500);

  // Đặt lịch "màn hai": ~1 phút sau khi mở thư
  setTimeout(secondAct, SECOND_ACT_DELAY_MS);
});

/* ────────── 7. MÀN HAI: SAO BĂNG + PHÁO HOA + LỜI P/S ────────── */
const SECOND_ACT_DELAY_MS = 20_000; // 20 giây sau khi mở thư

async function secondAct() {
  if (letterEl.hidden) return; // thư chưa mở thì khỏi (phòng hờ)

  // 1) Sao băng lướt ngang trời
  const star = document.getElementById("shooting-star");
  if (star) {
    star.hidden = false;
    star.classList.add("fly");
    setTimeout(() => { star.hidden = true; }, 2000);
  }

  // 2) 1.6s sau: pháo hoa 3 trái + dải thư mời chạm + lời P/s
  setTimeout(async () => {
    [0, 400, 900].forEach((delay, i) => {
      setTimeout(() => {
        burst(
          innerWidth * (0.22 + 0.28 * i),
          innerHeight * (0.18 + 0.12 * (i % 2)),
          110, 4, 8, 0.3
        );
      }, delay);
    });
    await playChime();

    const ribbon = document.getElementById("second-surprise");
    if (ribbon) {
      ribbon.hidden = false;
      // Chạm vào dải thư: nổ tiếp một vòng, rồi dải thư lặn
      ribbon.addEventListener("pointerdown", () => {
        burst(innerWidth / 2, innerHeight / 2, 90, 4, 8, 0.4);
        ribbon.hidden = true;
      }, { once: true });
      // Kệ không chạm thì sau 15s dải thư cũng tự lặn
      setTimeout(() => { ribbon.hidden = true; }, 15_000);
    }

    const ps = document.getElementById("ps-note");
    if (ps) ps.hidden = false;
  }, 1600);
}

/* ────────── 6. CHẠM ĐÂU NỔ TUNG TÓE ĐÓ ────────── */
document.addEventListener("pointerdown", (e) => {
  // Nút nhạc và hộp quà đã có hiệu ứng riêng, khỏi nổ trùng
  if (e.target.closest("#music-btn, #gift")) return;
  burst(e.clientX, e.clientY, 26, 2, 5, 0.2);
});
