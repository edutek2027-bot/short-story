// Kısa Hikâye — istemci: anlatım alma, storyboard isteme, canvas üzerinde "shorts" oynatma
const W = 720, H = 1280;
const STORAGE_KEY = "kisa-hikaye:stories";
const WORDS_PER_SECOND = 2.2;

const $ = (id) => document.getElementById(id);
const feed = $("feed");

// ---------- Depolama ----------
function loadStories() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
}
function saveStories(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* yoksay */ }
}
let stories = loadStories();

// ---------- Zamanlama ----------
function sceneDuration(scene) {
  const words = scene.narration.split(/\s+/).filter(Boolean).length;
  return Math.max(2.5, words / WORDS_PER_SECOND + 0.6);
}
function buildTimeline(story) {
  let t = 0;
  return story.scenes.map((s) => { const d = sceneDuration(s); const item = { ...s, start: t, dur: d }; t += d; return item; });
}

// ---------- Çizim ----------
const MOOD_PARTICLES = {
  calm: { n: 25, speed: 0.3, char: "•" }, happy: { n: 35, speed: 0.6, char: "✦" },
  tense: { n: 40, speed: 1.4, char: "·" }, sad: { n: 60, speed: 1.0, char: "|" },
  mysterious: { n: 30, speed: 0.25, char: "✧" }, epic: { n: 50, speed: 0.9, char: "✶" },
};
function rand(seed) { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }

function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/); const lines = []; let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawFrame(ctx, story, timeline, t) {
  const total = timeline.at(-1).start + timeline.at(-1).dur;
  const idx = Math.max(0, timeline.findIndex((s) => t < s.start + s.dur));
  const sc = timeline[idx === -1 ? timeline.length - 1 : idx];
  const p = Math.min(1, Math.max(0, (t - sc.start) / sc.dur)); // sahne içi ilerleme

  // Arka plan gradyanı (hafif dönen)
  const [c1, c2] = sc.background?.length >= 2 ? sc.background : ["#111", "#444"];
  const ang = t * 0.15;
  const g = ctx.createLinearGradient(W / 2 + Math.cos(ang) * W, 0, W / 2 - Math.cos(ang) * W, H);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // Parçacıklar
  const mp = MOOD_PARTICLES[sc.mood] || MOOD_PARTICLES.calm;
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.font = "28px sans-serif"; ctx.textAlign = "center";
  for (let i = 0; i < mp.n; i++) {
    const x = rand(i + idx * 100) * W;
    const y = (rand(i * 7 + 3) * H + t * 60 * mp.speed * (0.5 + rand(i))) % H;
    ctx.fillText(mp.char, x, sc.mood === "sad" ? y : H - y);
  }

  // Emoji + kamera hareketi
  ctx.save();
  let scale = 1, dx = 0, dy = 0;
  switch (sc.motion) {
    case "zoomIn": scale = 1 + p * 0.35; break;
    case "zoomOut": scale = 1.35 - p * 0.35; break;
    case "panLeft": dx = 120 - p * 240; break;
    case "panRight": dx = -120 + p * 240; break;
    case "float": dy = Math.sin(t * 2) * 30; break;
    case "shake": dx = Math.sin(t * 40) * 8; dy = Math.cos(t * 37) * 8; break;
  }
  const fadeIn = Math.min(1, (t - sc.start) / 0.4);
  ctx.globalAlpha = fadeIn;
  ctx.translate(W / 2 + dx, H * 0.40 + dy); ctx.scale(scale, scale);
  ctx.font = "220px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(sc.emoji, 0, 0);
  ctx.restore();

  // Başlık (caption)
  ctx.globalAlpha = fadeIn;
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.font = "800 56px system-ui, sans-serif";
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12;
  wrapText(ctx, sc.caption.toLocaleUpperCase("tr-TR"), W - 100).forEach((l, i) => ctx.fillText(l, W / 2, 190 + i * 64));

  // Altyazı — konuşulan kelime vurgulu
  ctx.font = "600 38px system-ui, sans-serif";
  const lines = wrapText(ctx, sc.narration, W - 90);
  const allWords = sc.narration.split(/\s+/);
  const spoken = Math.floor(p * allWords.length * 1.05);
  let wi = 0; const lineH = 50; const top = H - 330 - lines.length * lineH;
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(0,0,0,.45)";
  ctx.beginPath(); ctx.roundRect(30, top - 46, W - 60, lines.length * lineH + 30, 20); ctx.fill();
  lines.forEach((line, li) => {
    const ws = line.split(" ");
    let x = W / 2 - ctx.measureText(line).width / 2;
    ctx.textAlign = "left";
    for (const w of ws) {
      ctx.fillStyle = wi < spoken ? "#ffe14d" : "#fff";
      ctx.fillText(w, x, top + li * lineH);
      x += ctx.measureText(w + " ").width; wi++;
    }
  });
  ctx.globalAlpha = 1;

  // Üstte hikâye ilerleme çubukları
  const gap = 6, barW = (W - 40 - gap * (timeline.length - 1)) / timeline.length;
  timeline.forEach((s, i) => {
    const x = 20 + i * (barW + gap);
    ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(x, 24, barW, 6);
    const fill = t >= s.start + s.dur ? 1 : t < s.start ? 0 : (t - s.start) / s.dur;
    ctx.fillStyle = "#fff"; ctx.fillRect(x, 24, barW * fill, 6);
  });
  return { idx: timeline.indexOf(sc), done: t >= total };
}

// ---------- Ses (tarayıcı TTS) ----------
function pickVoice() {
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang?.toLowerCase().startsWith("tr")) || voices[0];
}
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "tr-TR";
  u.rate = 1.0;
  speechSynthesis.speak(u);
}

// ---------- Oynatıcı ----------
class ShortPlayer {
  constructor(story, canvas) {
    this.story = story; this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.timeline = buildTimeline(story);
    this.total = this.timeline.at(-1).start + this.timeline.at(-1).dur;
    this.t = 0; this.playing = false; this.lastScene = -1; this.muted = false;
    drawFrame(this.ctx, story, this.timeline, 0);
  }
  play() {
    if (this.playing) return;
    if (this.t >= this.total) { this.t = 0; this.lastScene = -1; }
    this.playing = true; this.prev = performance.now();
    this.canvas.closest(".short")?.classList.add("playing");
    const tick = (now) => {
      if (!this.playing) return;
      this.t += (now - this.prev) / 1000; this.prev = now;
      const { idx, done } = drawFrame(this.ctx, this.story, this.timeline, this.t);
      if (idx !== this.lastScene) { this.lastScene = idx; if (!this.muted) speak(this.timeline[idx].narration); }
      if (done) { this.pause(); this.onEnd?.(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  pause() {
    this.playing = false; speechSynthesis.cancel(); this.lastScene = -1;
    this.canvas.closest(".short")?.classList.remove("playing");
  }
  toggle() { this.playing ? this.pause() : this.play(); }

  // WebM olarak dışa aktar (görüntü; tarayıcı TTS sesi kayda girmez)
  async record() {
    const stream = this.canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
    const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const finished = new Promise((r) => (rec.onstop = r));
    this.pause(); this.t = 0; rec.start();
    await new Promise((r) => { this.onEnd = r; this.play(); });
    this.onEnd = null; rec.stop(); await finished;
    const url = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${this.story.title || "hikaye"}.webm` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

// ---------- Akış (feed) ----------
const players = new Map();
function renderFeed() {
  players.forEach((p) => p.pause()); players.clear(); feed.innerHTML = "";
  if (!stories.length) {
    feed.innerHTML = `<div class="empty"><div><h1>📖 Kısa Hikâye</h1>
      <p>Bana bir hikâye anlat, ben onu en fazla 3 dakikalık dikey bir videoya dönüştüreyim. Başlamak için ＋ butonuna bas.</p></div></div>`;
    return;
  }
  for (const story of stories) {
    const el = document.createElement("article"); el.className = "short";
    const total = Math.round(buildTimeline(story).reduce((a, s) => a + s.dur, 0));
    el.innerHTML = `<canvas width="${W}" height="${H}"></canvas>
      <div class="overlay">
        <div class="play-hint">▶</div>
        <div class="meta"><h3></h3><small>${story.scenes.length} sahne · ${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}</small></div>
        <div class="side">
          <button data-act="mute" title="Ses">🔊</button>
          <button data-act="rec" title="Video indir">⬇️</button>
          <button data-act="del" title="Sil">🗑️</button>
        </div>
      </div>`;
    el.querySelector("h3").textContent = story.title;
    feed.appendChild(el);
    const player = new ShortPlayer(story, el.querySelector("canvas"));
    players.set(el, player);
    el.querySelector("canvas").addEventListener("click", () => player.toggle());
    el.querySelector(".side").addEventListener("click", async (e) => {
      const act = e.target.closest("button")?.dataset.act;
      if (act === "mute") { player.muted = !player.muted; e.target.textContent = player.muted ? "🔇" : "🔊"; if (player.muted) speechSynthesis.cancel(); }
      if (act === "rec") { e.target.disabled = true; await player.record(); e.target.disabled = false; }
      if (act === "del") { stories = stories.filter((s) => s.id !== story.id); saveStories(stories); renderFeed(); }
    });
  }
  // Ekrana gelen short otomatik oynasın, çıkan dursun
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) { const p = players.get(en.target); if (!p) continue; en.isIntersecting ? p.play() : p.pause(); }
  }, { threshold: 0.7 });
  players.forEach((_, el) => io.observe(el));
}

// ---------- Anlat paneli ----------
const composer = $("composer"), statusEl = $("status");
$("newBtn").onclick = () => { players.forEach((p) => p.pause()); composer.classList.remove("hidden"); $("story").focus(); };
$("cancel").onclick = () => composer.classList.add("hidden");

// Sesle anlatma (Web Speech API)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recog = null;
$("mic").onclick = () => {
  if (!SR) { statusEl.textContent = "Bu tarayıcı sesle yazmayı desteklemiyor (Chrome deneyin)."; return; }
  if (recog) { recog.stop(); return; }
  recog = new SR(); recog.lang = "tr-TR"; recog.continuous = true; recog.interimResults = false;
  const base = $("story").value;
  let heard = "";
  recog.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) heard += e.results[i][0].transcript + " ";
    $("story").value = (base ? base + " " : "") + heard;
  };
  recog.onend = () => { recog = null; $("mic").classList.remove("rec"); $("mic").textContent = "🎙️ Sesle anlat"; };
  recog.start(); $("mic").classList.add("rec"); $("mic").textContent = "⏹️ Durdur";
};

$("generate").onclick = async () => {
  const story = $("story").value.trim();
  if (story.length < 10) { statusEl.textContent = "Biraz daha uzun bir hikâye anlat 🙂"; return; }
  $("generate").disabled = true; statusEl.textContent = "🎬 Sahneler hazırlanıyor...";
  try {
    const res = await fetch("/api/storyboard", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ story, maxSeconds: Number($("duration").value) }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Hata");
    const item = { id: crypto.randomUUID(), createdAt: Date.now(), ...data };
    stories.unshift(item); saveStories(stories);
    composer.classList.add("hidden"); $("story").value = ""; statusEl.textContent = "";
    renderFeed(); feed.scrollTo({ top: 0 });
  } catch (e) {
    statusEl.textContent = "Olmadı: " + e.message;
  } finally { $("generate").disabled = false; }
};

speechSynthesis?.addEventListener?.("voiceschanged", () => {});
renderFeed();
