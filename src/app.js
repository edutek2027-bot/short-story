"use strict";
// ================= Telefon uygulaması (Capacitor) köprüsü =================
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const regPlugin = (window.capacitorExports && window.capacitorExports.registerPlugin) || (window.Capacitor && window.Capacitor.registerPlugin);
const plug = (n) => (NATIVE && regPlugin ? regPlugin(n) : null);
const NativeTTS = plug("TextToSpeech"), NativeSR = plug("SpeechRecognition"), NativeFS = plug("Filesystem"), NativeShare = plug("Share");
const W = 720, H = 1280, MAX_SEC = 180;
const $ = (id) => document.getElementById(id);
const feed = $("feed");

// ================= Diller =================
const LANGS = {
  tr: { speech: "tr-TR", wps: 2.2 },
  de: { speech: "de-DE", wps: 2.3 },
  en: { speech: "en-US", wps: 2.6 },
};
const UI = {
  tr: {
    newTitle: "Yeni short", storyLang: "Hikâye dili ", duration: "Süre ", tabVoice: "🎙️ Anlat ve kaydet", tabText: "✍️ Yaz",
    voiceHint: "Kırmızı butona bas ve hikâyeni anlat. Sesin videoya eklenir, söylediklerin altyazı olur. En fazla 3 dakika.",
    textHint: "Hikâyeni yaz. Video, telefonun okuma sesiyle oynatılır (indirilen videoda ses olmaz).",
    placeholderVoice: "Söylediklerin burada yazıya dökülür. İstersen düzeltebilirsin.", placeholderText: "Bir varmış bir yokmuş...",
    cancel: "Vazgeç", generate: "🎬 Videoyu oluştur", save: "Kaydet", editTitle: "Sahneleri düzenle",
    editHint: "Metni, emojiyi değiştir ya da sahneye kendi fotoğrafını ekle.",
    photo: "📷 Fotoğraf", removePhoto: "Kaldır", tooShort: "Biraz daha uzun bir hikâye anlat, en az birkaç cümle.",
    recording: "Kaydediliyor...", noMic: "Mikrofona erişilemedi. Tarayıcı izinlerini kontrol et ya da yazarak anlat.",
    noSR: "Bu tarayıcı sesi yazıya çeviremiyor; sesin yine kaydedilir, metni aşağıya kendin yaz (Chrome önerilir).",
    scenes: "sahne", example: "Örnek", withVoice: "kendi sesin", tts: "okuma sesi", saved: "Video kaydedildi.",
    noRecord: "Bu tarayıcı video kaydını desteklemiyor.", confirmDel: "Silmek için tekrar bas", cut: "Hikâye 3 dakikaya sığması için kısaltıldı.",
    ariaPlay: "Oynat / durdur", mute: "Ses", edit: "Düzenle", download: "Videoyu indir", del: "Sil",
  },
  de: {
    newTitle: "Neuer Short", storyLang: "Sprache ", duration: "Dauer ", tabVoice: "🎙️ Erzählen & aufnehmen", tabText: "✍️ Schreiben",
    voiceHint: "Drück den roten Knopf und erzähl deine Geschichte. Deine Stimme kommt ins Video, das Gesagte wird zu Untertiteln. Maximal 3 Minuten.",
    textHint: "Schreib deine Geschichte. Das Video wird mit der Vorlesestimme des Geräts abgespielt (das heruntergeladene Video hat keinen Ton).",
    placeholderVoice: "Hier erscheint, was du sagst. Du kannst es korrigieren.", placeholderText: "Es war einmal...",
    cancel: "Abbrechen", generate: "🎬 Video erstellen", save: "Speichern", editTitle: "Szenen bearbeiten",
    editHint: "Ändere Text oder Emoji oder füge ein eigenes Foto hinzu.",
    photo: "📷 Foto", removePhoto: "Entfernen", tooShort: "Erzähl etwas mehr – mindestens ein paar Sätze.",
    recording: "Aufnahme läuft...", noMic: "Kein Zugriff aufs Mikrofon. Prüfe die Browser-Berechtigung oder schreib die Geschichte.",
    noSR: "Dieser Browser kann Sprache nicht in Text umwandeln; deine Stimme wird trotzdem aufgenommen, schreib den Text unten selbst (Chrome empfohlen).",
    scenes: "Szenen", example: "Beispiel", withVoice: "eigene Stimme", tts: "Vorlesestimme", saved: "Video gespeichert.",
    noRecord: "Dieser Browser kann keine Videos aufnehmen.", confirmDel: "Zum Löschen nochmal tippen", cut: "Die Geschichte wurde auf 3 Minuten gekürzt.",
    ariaPlay: "Abspielen / Pause", mute: "Ton", edit: "Bearbeiten", download: "Video herunterladen", del: "Löschen",
  },
  en: {
    newTitle: "New short", storyLang: "Language ", duration: "Length ", tabVoice: "🎙️ Tell & record", tabText: "✍️ Write",
    voiceHint: "Press the red button and tell your story. Your voice goes into the video and your words become subtitles. Up to 3 minutes.",
    textHint: "Type your story. The video plays with your device's reading voice (the downloaded video has no sound).",
    placeholderVoice: "What you say appears here. You can correct it.", placeholderText: "Once upon a time...",
    cancel: "Cancel", generate: "🎬 Create video", save: "Save", editTitle: "Edit scenes",
    editHint: "Change the text or emoji, or add your own photo to a scene.",
    photo: "📷 Photo", removePhoto: "Remove", tooShort: "Tell a little more – at least a few sentences.",
    recording: "Recording...", noMic: "Couldn't access the microphone. Check browser permissions or type your story.",
    noSR: "This browser can't turn speech into text; your voice is still recorded, type the text below yourself (Chrome recommended).",
    scenes: "scenes", example: "Example", withVoice: "your voice", tts: "reading voice", saved: "Video saved.",
    noRecord: "This browser can't record video.", confirmDel: "Tap again to delete", cut: "The story was shortened to fit 3 minutes.",
    ariaPlay: "Play / pause", mute: "Sound", edit: "Edit", download: "Download video", del: "Delete",
  },
};
let ui = "tr";
try { ui = localStorage.getItem("kh:ui") || (navigator.language || "tr").slice(0, 2); } catch {}
if (!UI[ui]) ui = "en";
const T = (k) => UI[ui][k] ?? UI.en[k] ?? k;
function applyUI() {
  document.documentElement.lang = ui;
  document.querySelectorAll("[data-i]").forEach((el) => { el.textContent = T(el.dataset.i); });
  $("uiLang").value = ui;
  updatePlaceholder();
}
$("uiLang").onchange = (e) => { ui = e.target.value; try { localStorage.setItem("kh:ui", ui); } catch {} applyUI(); $("storyLang").value = ui; renderFeed(); };

// ================= Kelime sözlüğü (yapay zekâ yok, kurallar var) =================
// k: kelime kökleri — kelime bu kökle başlıyorsa eşleşir.
const CONCEPTS = [
  ["🐱", ["kedi", "pisi"], ["katze", "kater", "kätzchen"], ["cat ", "cats", "kitten", "kitty"]],
  ["🐶", ["köpek", "kuçu"], ["hund", "welpe"], ["dog", "puppy"]],
  ["🐦", ["kuş", "serçe"], ["vogel", "spatz"], ["bird", "sparrow"]],
  ["🦉", ["baykuş"], ["eule"], ["owl"]],
  ["🐺", ["kurt"], ["wolf", "wölf"], ["wolf", "wolves"]],
  ["🦊", ["tilki"], ["fuchs", "füchs"], ["fox"]],
  ["🐻", ["ayı"], ["bär"], ["bear"]],
  ["🐴", ["at ", "atı", "atın", "taylı"], ["pferd"], ["horse"]],
  ["🐉", ["ejderha"], ["drache"], ["dragon"]],
  ["🦋", ["kelebek"], ["schmetterling"], ["butterfly"]],
  ["🐟", ["balık"], ["fisch"], ["fish"]],
  ["🌲", ["orman", "ağaç"], ["wald", "baum", "bäum"], ["forest", "tree", "wood"]],
  ["🌊", ["deniz", "dalga", "okyanus"], ["meer", "welle", "ozean", "see "], ["sea", "ocean", "wave"]],
  ["🏖️", ["plaj", "kumsal", "sahil"], ["strand", "küste"], ["beach", "shore"]],
  ["⛰️", ["dağ", "tepe"], ["berg", "gipfel", "hügel"], ["mountain", "hill"]],
  ["🏠", ["ev ", "evi ", "evin", "eve ", "evde", "yuva"], ["haus", "häus", "zuhause", "heim"], ["home", "house"]],
  ["🏰", ["saray", "kale", "şato"], ["schloss", "burg", "palast"], ["castle", "palace"]],
  ["🏙️", ["şehir", "kent"], ["stadt", "städt"], ["city", "town"]],
  ["🏫", ["okul", "sınıf"], ["schule", "klasse"], ["school", "class"]],
  ["🌙", ["gece", "ay ", "ayı", "dolunay"], ["nacht", "mond"], ["night", "moon"]],
  ["☀️", ["güneş", "sabah", "gündüz"], ["sonne", "morgen"], ["sun", "morning"]],
  ["⭐", ["yıldız"], ["stern"], ["star ", "stars"]],
  ["🌧️", ["yağmur", "fırtına"], ["regen", "sturm"], ["rain", "storm"]],
  ["❄️", ["kar ", "karl", "kış", "buz"], ["schnee", "winter", "eis"], ["snow", "winter", "ice"]],
  ["🔥", ["ateş", "yangın", "alev"], ["feuer", "flamme", "brand"], ["fire", "flame", "burn"]],
  ["🌸", ["çiçek", "bahar", "gül"], ["blume", "blüte", "frühling", "rose"], ["flower", "spring", "rose", "bloom"]],
  ["👑", ["kral", "kraliçe", "prens", "padişah"], ["könig", "prinz"], ["king", "queen", "prince"]],
  ["🧙", ["büyücü", "cadı", "sihir", "büyü"], ["zauber", "hexe", "magie"], ["wizard", "witch", "magic", "spell"]],
  ["👻", ["hayalet", "cin"], ["geist", "gespenst"], ["ghost", "spirit"]],
  ["👧", ["kız", "kızı"], ["mädchen", "tochter"], ["girl", "daughter"]],
  ["👦", ["oğlan", "oğlu", "çocuk"], ["junge", "sohn", "kind"], ["boy", "son ", "child", "kid"]],
  ["👵", ["nine", "büyükanne", "babaanne", "anneanne"], ["oma", "großmutter"], ["grandma", "grandmother"]],
  ["👩", ["anne"], ["mutter", "mama"], ["mother", "mom", "mum"]],
  ["👨", ["baba"], ["vater", "papa"], ["father", "dad"]],
  ["❤️", ["sev", "aşk", "kalp"], ["lieb", "herz"], ["love", "heart"]],
  ["😢", ["ağla", "gözyaş"], ["wein", "träne"], ["cry", "cried", "tear"]],
  ["😂", ["gül", "kahkaha"], ["lach"], ["laugh"]],
  ["💰", ["para", "altın", "hazine"], ["geld", "gold", "schatz"], ["money", "gold", "treasure"]],
  ["🚗", ["araba"], ["auto", "wagen"], ["car"]],
  ["🚂", ["tren"], ["zug"], ["train"]],
  ["✈️", ["uçak", "uçtu", "uç"], ["flugzeug", "flog", "flieg"], ["plane", "fly", "flew"]],
  ["⛵", ["gemi", "tekne", "kayık"], ["schiff", "boot"], ["ship", "boat"]],
  ["🍞", ["ekmek", "yemek", "yedi"], ["brot", "essen", "aß"], ["bread", "food", "eat", "ate"]],
  ["🎁", ["hediye"], ["geschenk"], ["gift", "present"]],
  ["🗝️", ["anahtar", "kapı"], ["schlüssel", "tür ", "türe"], ["key", "door"]],
  ["📖", ["kitap", "masal"], ["buch", "märchen"], ["book", "tale"]],
  ["⚔️", ["savaş", "kılıç"], ["kampf", "krieg", "schwert"], ["fight", "war ", "wars", "sword", "battle"]],
  ["🏃", ["koş", "kaç"], ["renn", "lauf", "lief", "floh"], ["run", "ran ", "escape", "fled"]],
  ["😴", ["uyu", "rüya"], ["schlaf", "traum"], ["sleep", "dream"]],
  ["🎉", ["kutla", "bayram", "düğün", "parti"], ["feier", "fest", "hochzeit", "party"], ["celebrat", "party", "wedding", "festival"]],
];
const MOODS = {
  tense:      { bg: ["#1a0a0a", "#7f1d1d"], motion: "shake",   tr: ["kork", "karanlık", "çığlık", "tehlike", "korku", "titre", "dehşet"], de: ["angst", "dunkel", "schrei", "gefahr", "zitter", "furcht"], en: ["fear", "afraid", "dark", "scream", "danger", "terrif", "shiver"] },
  happy:      { bg: ["#b45309", "#facc15"], motion: "float",   tr: ["mutlu", "sevin", "gül", "neşe", "eğlen", "harika"], de: ["glück", "froh", "freu", "lach", "spaß", "toll"], en: ["happy", "joy", "glad", "laugh", "fun", "wonderful"] },
  sad:        { bg: ["#1e293b", "#475569"], motion: "zoomOut", tr: ["üzgün", "ağla", "yalnız", "hüzün", "kayb", "öldü"], de: ["traurig", "wein", "einsam", "verlor", "starb"], en: ["sad", "cry", "lonely", "lost", "died", "alone"] },
  mysterious: { bg: ["#120c2c", "#4c1d95"], motion: "panLeft", tr: ["gizem", "sır ", "sırr", "garip", "tuhaf", "sis ", "büyü"], de: ["geheim", "rätsel", "seltsam", "nebel", "zauber"], en: ["myster", "secret", "strange", "fog", "magic", "weird"] },
  epic:       { bg: ["#0c1445", "#c2410c"], motion: "zoomIn",  tr: ["kahraman", "zafer", "savaş", "büyük", "sonunda", "kurtar"], de: ["held", "sieg", "kampf", "endlich", "rett"], en: ["hero", "victory", "battle", "finally", "saved", "rescue"] },
};
const CALM = { bg: ["#0f2a3d", "#2f7f8f"], motion: "panRight" };
const EXTRA_BG = [["#14532d", "#65a30d"], ["#312e81", "#db2777"], ["#0f172a", "#0e7490"], ["#3f1d0b", "#ea580c"], ["#1f2937", "#6d28d9"]];

const LANG_IDX = { tr: 1, de: 2, en: 3 };
let WORD_RE; try { WORD_RE = new RegExp("[\\p{L}\\p{N}']+", "gu"); } catch { WORD_RE = /[^\s.,!?…;:"“”„()«»\-–—]+/g; }
function words(text, lang) { return text.toLocaleLowerCase(LANGS[lang]?.speech || "tr").match(WORD_RE) || []; }
function analyze(text, lang, k) {
  const ws = words(text, lang), padded = " " + ws.join(" ") + " ";
  const has = (stem) => stem.endsWith(" ") ? padded.includes(" " + stem) : ws.some((w) => w.startsWith(stem));
  const emojis = [];
  for (const c of CONCEPTS) if (c[LANG_IDX[lang]].some(has) && !emojis.includes(c[0])) emojis.push(c[0]);
  let mood = "calm", best = 0;
  for (const [m, def] of Object.entries(MOODS)) { const n = def[lang].filter(has).length; if (n > best) { best = n; mood = m; } }
  const def = MOODS[mood] || CALM;
  return {
    emoji: emojis.slice(0, 3).join("") || ["📖", "✨", "💭", "🌟", "🎭"][k % 5],
    mood, motion: mood === "calm" ? ["panRight", "zoomIn", "panLeft", "float"][k % 4] : def.motion,
    background: mood === "calm" ? (k % 2 ? EXTRA_BG[k % EXTRA_BG.length] : CALM.bg) : def.bg,
  };
}
function captionOf(text) { return text.replace(/[.,!?…;:"“”„]+/g, "").split(/\s+/).filter(Boolean).slice(0, 4).join(" "); }

// ================= Sahneleme =================
function splitSentences(text) { return (text.replace(/\s+/g, " ").trim().match(/[^.!?…]+[.!?…]*["”]?/g) || [text]).map((s) => s.trim()).filter(Boolean); }
function chunk(sentences, maxWords = 22) {
  const out = []; let cur = [];
  const wc = (a) => a.join(" ").split(/\s+/).length;
  for (const s of sentences) {
    if (cur.length && wc([...cur, s]) > maxWords) { out.push(cur.join(" ")); cur = []; }
    cur.push(s);
    if (wc(cur) > maxWords) { out.push(cur.join(" ")); cur = []; }
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}
function makeScene(text, lang, k, start, dur) { return { narration: text, caption: captionOf(text), ...analyze(text, lang, k), start, dur }; }

// Yazılı metinden: süre kelime sayısından tahmin edilir
function boardFromText(text, lang, maxSec) {
  const wps = LANGS[lang].wps, maxWords = Math.round(maxSec * wps);
  let all = text.trim().split(/\s+/), cut = false;
  if (all.length > maxWords) { all = all.slice(0, maxWords); cut = true; }
  const parts = chunk(splitSentences(all.join(" ")));
  let t = 0;
  const scenes = parts.map((p, k) => { const d = Math.max(2.5, p.split(/\s+/).length / wps + .6); const s = makeScene(p, lang, k, t, d); t += d; return s; });
  return { scenes, cut };
}
// Ses kaydından: gerçek konuşma zamanları kullanılır
function boardFromVoice(text, segs, duration, lang) {
  const joined = segs.map((s) => s.text).join(" ").replace(/\s+/g, " ").trim();
  const edited = text.replace(/\s+/g, " ").trim();
  let pieces;
  if (segs.length && joined === edited) {
    // Konuşma parçalarını ≥3 sn'lik sahnelere birleştir
    pieces = []; let cur = null;
    for (const s of segs) {
      if (!cur) cur = { text: s.text, start: s.start, end: s.end };
      else { cur.text += " " + s.text; cur.end = s.end; }
      if (cur.end - cur.start >= 3 || cur.text.split(/\s+/).length >= 18) { pieces.push(cur); cur = null; }
    }
    if (cur) { if (pieces.length && cur.end - cur.start < 1.5) { const l = pieces.at(-1); l.text += " " + cur.text; l.end = cur.end; } else pieces.push(cur); }
  } else {
    // Metin düzeltildiyse: süreyi kelime sayısına göre paylaştır
    const parts = chunk(splitSentences(edited), 18);
    const total = parts.reduce((a, p) => a + p.split(/\s+/).length, 0) || 1;
    let t = 0; pieces = parts.map((p) => { const d = duration * p.split(/\s+/).length / total; const o = { text: p, start: t, end: t + d }; t += d; return o; });
  }
  return pieces.map((p, k) => {
    const start = k === 0 ? 0 : p.start;
    const end = k === pieces.length - 1 ? duration : pieces[k + 1].start;
    return makeScene(p.text.trim(), lang, k, start, Math.max(.5, end - start));
  });
}

// ================= Kayıt (IndexedDB — sadece bu cihazda) =================
const DB = (() => {
  let p;
  const open = () => p = p || new Promise((res, rej) => {
    const r = indexedDB.open("kisa-hikaye", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("stories", { keyPath: "id" });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction("stories", mode); const out = fn(t.objectStore("stories")); t.oncomplete = () => res(out?.result); t.onerror = () => rej(t.error); }); };
  return {
    all: () => tx("readonly", (s) => s.getAll()).catch(() => []),
    put: (story) => tx("readwrite", (s) => s.put(story)).catch(() => {}),
    del: (id) => tx("readwrite", (s) => s.delete(id)).catch(() => {}),
  };
})();

// ================= Örnek =================
function exampleStory(lang) {
  const text = {
    tr: "Küçük kedi Pamuk bir akşam kelebek kovalarken ormanın derinliklerine daldı. Gece çöktü ve karanlıkta baykuşlar öttü, Pamuk korkuyla titredi. Tam o sırada dolunay bulutların arasından çıktı ve patikayı parlattı. Pamuk ışığın izini sürdü ve sonunda evine, annesinin yanına döndü. Mutlu bir şekilde mırladı: Ay hep yolu gösterir.",
    de: "Das kleine Kätzchen Mimi jagte eines Abends einen Schmetterling tief in den Wald. Die Nacht brach herein, im Dunkeln schrie eine Eule, und Mimi zitterte vor Angst. Da kam der Mond hinter den Wolken hervor und ließ den Pfad leuchten. Mimi folgte dem Licht und fand endlich nach Hause zu ihrer Mutter. Glücklich schnurrte sie: Der Mond zeigt immer den Weg.",
    en: "One evening, little kitten Luna chased a butterfly deep into the forest. Night fell, an owl screamed in the dark, and Luna shivered with fear. Just then the moon came out from behind the clouds and lit up the path. Luna followed the light and finally found her way home to her mother. Happy, she purred: the moon always shows the way.",
  }[lang];
  const title = { tr: "Ayın Gösterdiği Yol", de: "Der Weg des Mondes", en: "The Moon's Path" }[lang];
  return { id: "example-" + lang, example: true, lang, title, audio: null, ...boardFromText(text, lang, 60) };
}

// ================= Çizim =================
const rnd = (s) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const PART = { calm: [25, .3, "•"], happy: [35, .6, "✦"], tense: [40, 1.4, "·"], sad: [60, 1, "|"], mysterious: [30, .25, "✧"], epic: [50, .9, "✶"] };
function wrap(ctx, text, max) {
  const out = []; let line = "";
  for (const w of text.split(/\s+/)) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
function draw(ctx, story, idx, p, clock, img, lang, rest) {
  const sc = story.scenes[idx], n = story.scenes.length;
  const [c1, c2] = sc.background;
  const a = clock * .15, g = ctx.createLinearGradient(W / 2 + Math.cos(a) * W, 0, W / 2 - Math.cos(a) * W, H);
  g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  let s = 1, dx = 0, dy = 0;
  switch (sc.motion) {
    case "zoomIn": s = 1 + p * .3; break; case "zoomOut": s = 1.3 - p * .3; break;
    case "panLeft": dx = 100 - p * 200; break; case "panRight": dx = -100 + p * 200; break;
    case "float": dy = Math.sin(clock * 2) * 26; break; case "shake": dx = Math.sin(clock * 40) * 7; dy = Math.cos(clock * 37) * 7; break;
  }
  const fade = rest ? 1 : Math.min(1, (p * sc.dur) / .35);

  if (img) {
    // Fotoğraf: ekranı kapla + Ken Burns
    const sc2 = Math.max(W / img.width, H / img.height) * (1.12 + (s - 1) * .5);
    const iw = img.width * sc2, ih = img.height * sc2;
    ctx.globalAlpha = fade; ctx.drawImage(img, (W - iw) / 2 + dx * .5, (H - ih) / 2 + dy * .5, iw, ih); ctx.globalAlpha = 1;
    const sh = ctx.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, "rgba(0,0,0,.45)"); sh.addColorStop(.35, "rgba(0,0,0,0)"); sh.addColorStop(.6, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.7)");
    ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  } else {
    const [pn, pv, pc] = PART[sc.mood] || PART.calm;
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    for (let i = 0; i < pn; i++) { const x = rnd(i + idx * 100) * W, y = (rnd(i * 7 + 3) * H + clock * 60 * pv * (.5 + rnd(i))) % H; ctx.fillText(pc, x, sc.mood === "sad" ? y : H - y); }
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(W / 2 + dx, H * .34 + dy); ctx.scale(s, s);
    const em = [...sc.emoji].length > 4 ? 130 : 180;
    ctx.font = `${em}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(sc.emoji, 0, 0); ctx.restore();
  }

  ctx.globalAlpha = fade; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.font = "800 58px 'Bricolage Grotesque','Arial Black',sans-serif"; ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 14;
  wrap(ctx, (sc.caption || "").toLocaleUpperCase(LANGS[lang]?.speech || "tr"), W - 100).slice(0, 3).forEach((l, i) => ctx.fillText(l, W / 2, 200 + i * 66));
  ctx.shadowBlur = 0;

  ctx.font = "600 38px Inter, system-ui, sans-serif";
  const lines = wrap(ctx, sc.narration, W - 100), total = sc.narration.split(/\s+/).length;
  const spoken = Math.floor(p * total * 1.05), lh = 50, top = H - 480 - lines.length * lh;
  ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.beginPath(); ctx.roundRect(30, top - 46, W - 60, lines.length * lh + 30, 22); ctx.fill();
  let wi = 0; ctx.textAlign = "left";
  lines.forEach((line, li) => {
    let x = W / 2 - ctx.measureText(line).width / 2;
    for (const w of line.split(" ")) { ctx.fillStyle = wi < spoken ? "#ffe14d" : "#fff"; ctx.fillText(w, x, top + li * lh); x += ctx.measureText(w + " ").width; wi++; }
  });
  ctx.globalAlpha = 1;

  const gap = 6, bw = (W - 40 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const x = 20 + i * (bw + gap); ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(x, 26, bw, 6);
    ctx.fillStyle = "#fff"; ctx.fillRect(x, 26, bw * (i < idx ? 1 : i > idx ? 0 : p), 6);
  }
}

// ================= Okuma sesi (yazılı hikâyeler için) =================
function speak(text, lang) {
  if (NativeTTS) return NativeTTS.speak({ text, lang: LANGS[lang].speech, rate: 1.0 }).catch(() => {});
  if (!("speechSynthesis" in window)) return Promise.resolve();
  return new Promise((res) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), code = LANGS[lang].speech;
    u.lang = code;
    const v = speechSynthesis.getVoices().find((v) => v.lang?.replace("_", "-").toLowerCase() === code.toLowerCase()) ||
              speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith(lang));
    if (v) u.voice = v;
    u.onend = u.onerror = res; speechSynthesis.speak(u);
    setTimeout(res, 60000);
  });
}
const hush = () => { if (NativeTTS) NativeTTS.stop().catch(() => {}); else if ("speechSynthesis" in window) speechSynthesis.cancel(); };

// ================= Oynatıcı =================
class Player {
  constructor(story, canvas, root) {
    this.story = story; this.canvas = canvas; this.root = root; this.ctx = canvas.getContext("2d");
    this.idx = 0; this.st = 0; this.clock = 0; this.playing = false; this.muted = false; this.imgs = [];
    if (story.audio) { this.audio = new Audio(URL.createObjectURL(story.audio)); this.audio.preload = "auto"; }
    this.loadImages().then(() => this.render());
    this.render();
  }
  async loadImages() {
    this.imgs = await Promise.all(this.story.scenes.map((s) => s.photo ? createImageBitmap(s.photo).catch(() => null) : null));
  }
  get total() { const l = this.story.scenes.at(-1); return l.start + l.dur; }
  render() { const sc = this.story.scenes[this.idx]; draw(this.ctx, this.story, this.idx, Math.min(1, this.st / sc.dur), this.clock, this.imgs[this.idx], this.story.lang, !this.playing && this.st === 0); }
  sceneAt(t) { const sc = this.story.scenes; let i = sc.findIndex((s) => t < s.start + s.dur); return i < 0 ? sc.length - 1 : i; }
  startScene() {
    this.st = 0; this.talking = false;
    if (this.muted || this.silent || this.audio) return;
    const tok = (this.tok = {}); this.talking = true;
    speak(this.story.scenes[this.idx].narration, this.story.lang).then(() => { if (this.tok === tok) this.talking = false; });
  }
  play() {
    if (this.playing) return;
    players.forEach((p) => p !== this && p.pause());
    this.playing = true; this.root.classList.add("playing"); this.prev = performance.now();
    if (this.audio) {
      if (this.audio.ended || this.audio.currentTime >= this.total - .05) this.audio.currentTime = 0;
      this.audio.muted = this.muted; this.audio.play().catch(() => {});
    } else {
      if (this.idx === this.story.scenes.length - 1 && this.st >= this.story.scenes.at(-1).dur) { this.idx = 0; this.st = 0; }
      this.startScene();
    }
    const tick = (now) => {
      if (!this.playing) return;
      const dt = (now - this.prev) / 1000; this.prev = now; this.clock += dt;
      if (this.audio) {
        const t = this.audio.currentTime; this.idx = this.sceneAt(t);
        const sc = this.story.scenes[this.idx]; this.st = t - sc.start;
        if (this.audio.ended || t >= this.total) { this.st = sc.dur; this.render(); this.finish(); return; }
      } else {
        const sc = this.story.scenes[this.idx];
        this.st = this.talking ? Math.min(this.st + dt, sc.dur * .98) : this.st + dt;
        if (this.st >= sc.dur && !this.talking) {
          if (this.idx < this.story.scenes.length - 1) { this.idx++; this.startScene(); }
          else { this.st = sc.dur; this.render(); this.finish(); return; }
        }
      }
      this.render(); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  finish() { this.pause(); const cb = this.onEnd; this.onEnd = null; cb?.(); }
  pause() {
    if (!this.playing) return;
    this.playing = false; this.tok = null; this.talking = false; this.root.classList.remove("playing");
    if (this.audio) this.audio.pause(); else hush();
  }
  toggle() { this.playing ? this.pause() : this.play(); }
  setMuted(m) { this.muted = m; if (this.audio) this.audio.muted = m; else if (m) hush(); }

  // Video + (varsa) kendi sesin → dosya
  async record() {
    const type = ["video/mp4;codecs=avc1,mp4a", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find((t) => window.MediaRecorder?.isTypeSupported?.(t));
    if (!type) throw new Error(T("noRecord"));
    this.pause(); this.idx = 0; this.st = 0;
    const stream = this.canvas.captureStream(30);
    let ac, rec;
    if (this.story.audio) {
      // Kayıt için ayrı bir ses öğesi: hem hoparlöre hem videoya gider
      const el = new Audio(URL.createObjectURL(this.story.audio));
      ac = new AudioContext(); const src = ac.createMediaElementSource(el), dest = ac.createMediaStreamDestination();
      src.connect(dest); src.connect(ac.destination); dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      const old = this.audio; this.audio = el;
      rec = new MediaRecorder(stream, { mimeType: type });
      const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const stopped = new Promise((r) => (rec.onstop = r));
      rec.start(250);
      await new Promise((r) => { this.onEnd = r; this.play(); });
      rec.stop(); await stopped; ac.close(); this.audio = old; this.audio.currentTime = 0;
      return new Blob(chunks, { type: type.split(";")[0] });
    }
    this.silent = true;
    rec = new MediaRecorder(stream, { mimeType: type });
    const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const stopped = new Promise((r) => (rec.onstop = r));
    rec.start(250);
    await new Promise((r) => { this.onEnd = r; this.play(); });
    this.silent = false; rec.stop(); await stopped;
    return new Blob(chunks, { type: type.split(";")[0] });
  }
  destroy() { this.pause(); if (this.audio) URL.revokeObjectURL(this.audio.src); }
}

// ================= Akış =================
let stories = [];
const players = new Map();
let io;
const fmt = (sec) => { sec = Math.round(sec); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; };
const FLAG = { tr: "🇹🇷", de: "🇩🇪", en: "🇬🇧" };
function toast(msg) { const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.append(d); setTimeout(() => d.remove(), 3500); }

function renderFeed() {
  players.forEach((p) => p.destroy()); players.clear(); feed.textContent = ""; io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) players.get(e.target)?.pause(); }), { threshold: .4 });
  const list = stories.length ? stories : [exampleStory(ui)];
  for (const story of list) {
    const el = document.createElement("article"); el.className = "short";
    el.innerHTML = `<div class="stage"><canvas width="${W}" height="${H}"></canvas>
      <div class="play-hint"><span>▶</span></div>
      <div class="meta"><h3></h3><small></small></div>
      <div class="side">
        <button data-act="mute" type="button">🔊</button>
        <button data-act="edit" type="button">✏️</button>
        <button data-act="rec" type="button">⬇️</button>
        <button data-act="del" type="button">🗑️</button>
      </div></div>`;
    const cv = el.querySelector("canvas"); cv.setAttribute("aria-label", T("ariaPlay"));
    for (const [act, key] of [["mute", "mute"], ["edit", "edit"], ["rec", "download"], ["del", "del"]]) el.querySelector(`[data-act="${act}"]`).setAttribute("aria-label", T(key));
    const h3 = el.querySelector("h3");
    if (story.example) { const t = document.createElement("span"); t.className = "tag"; t.textContent = T("example"); h3.append(t); }
    h3.append(document.createTextNode(`${FLAG[story.lang] || ""} ${story.title || ""}`));
    feed.append(el);
    const pl = new Player(story, cv, el); players.set(el, pl);
    el.querySelector("small").textContent = `${story.scenes.length} ${T("scenes")} · ${fmt(pl.total)} · ${story.audio ? "🎙️ " + T("withVoice") : "🔈 " + T("tts")}`;
    if (story.example) { el.querySelector('[data-act="edit"]').hidden = true; el.querySelector('[data-act="del"]').hidden = true; }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) el.querySelector('[data-act="rec"]').hidden = true;
    cv.onclick = () => pl.toggle();
    el.querySelector(".side").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const act = b.dataset.act;
      if (act === "mute") { pl.setMuted(!pl.muted); b.textContent = pl.muted ? "🔇" : "🔊"; }
      if (act === "edit") { pl.pause(); openEditor(story); }
      if (act === "del") {
        if (b.dataset.armed) { await DB.del(story.id); stories = stories.filter((s) => s !== story); renderFeed(); }
        else { b.dataset.armed = "1"; b.textContent = "✔️"; toast(T("confirmDel")); setTimeout(() => { delete b.dataset.armed; b.textContent = "🗑️"; }, 2500); }
      }
      if (act === "rec") {
        b.disabled = true; b.textContent = "⏺️";
        try {
          const blob = await pl.record();
          const ext = blob.type.includes("mp4") ? "mp4" : "webm";
          const TR = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", ä: "ae", ß: "ss", Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U", Ä: "Ae" };
          const name = (story.title || "short").replace(/[çğıöşüäßÇĞİÖŞÜÄ]/g, (c) => TR[c]).normalize("NFD").replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/\s+/g, "-") || "short";
          await saveVideo(blob, `${name}.${ext}`, story.title);
        } catch (err) { toast(err.message || String(err)); }
        b.disabled = false; b.textContent = "⬇️";
      }
    };
    io.observe(el);
  }
}

// Video kaydet: telefonda paylaş menüsü (Galeriye kaydet, TikTok, Instagram...), web'de indirme
function blobToBase64(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(blob); });
}
async function saveVideo(blob, filename, title) {
  if (NativeFS && NativeShare) {
    const data = await blobToBase64(blob);
    const { uri } = await NativeFS.writeFile({ path: filename, data, directory: "CACHE" });
    try { await NativeShare.share({ title: title || filename, files: [uri] }); } catch (e) { /* paylaşım kapatıldı */ }
    return;
  }
  const u = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: u, download: filename }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 10000); toast(T("saved"));
}

// ================= Yeni hikâye paneli =================
const composer = $("composer"), statusEl = $("status");
let mode = "voice";
function updatePlaceholder() { $("story").placeholder = mode === "voice" ? T("placeholderVoice") : T("placeholderText"); }
function setMode(m) {
  mode = m;
  $("tabVoice").setAttribute("aria-selected", m === "voice"); $("tabText").setAttribute("aria-selected", m === "text");
  $("paneVoice").hidden = m !== "voice"; $("paneText").hidden = m !== "text"; $("durWrap").hidden = m === "voice";
  updatePlaceholder();
}
$("tabVoice").onclick = () => setMode("voice");
$("tabText").onclick = () => { stopRec(); setMode("text"); };
$("newBtn").onclick = () => { players.forEach((p) => p.pause()); $("storyLang").value = ui; composer.hidden = false; statusEl.textContent = ""; };
$("cancel").onclick = () => { stopRec(); resetRec(); composer.hidden = true; };

// --- Ses kaydı + konuşmadan yazıya (tarayıcının kendi özelliği) ---
const SR = NativeSR ? true : (window.SpeechRecognition || window.webkitSpeechRecognition);
let rec = null, recStream = null, recChunks = [], recStart = 0, recTimer = null, recBlob = null, recDur = 0;
let sr = null, segs = [], segStartAt = null, wantSR = false;
function resetRec() {
  recBlob = null; recDur = 0; segs = []; $("live").textContent = ""; $("preview").hidden = true; $("preview").removeAttribute("src");
  $("timer").textContent = "0:00 / 3:00";
}
// Telefonda: işletim sisteminin konuşma tanıması (Android/iOS), internet gerekmeyebilir
let nativeCur = "", nativeCurStart = null, nativeSubs = [];
function flushNative() {
  const text = nativeCur.trim();
  if (text) { const now = (performance.now() - recStart) / 1000; segs.push({ text, start: nativeCurStart ?? Math.max(0, now - 2), end: now }); $("story").value = segs.map((x) => x.text).join(" "); }
  nativeCur = ""; nativeCurStart = null; $("live").textContent = "";
}
async function startNativeSR() {
  try {
    const perm = await NativeSR.requestPermissions();
    if (perm.speechRecognition !== "granted") { statusEl.textContent = T("noSR"); return; }
    nativeSubs.push(await NativeSR.addListener("partialResults", (d) => {
      const t = (d.matches && d.matches[0]) || "";
      if (t && nativeCurStart === null) nativeCurStart = Math.max(0, (performance.now() - recStart) / 1000 - 1);
      nativeCur = t; $("live").textContent = t;
    }));
    nativeSubs.push(await NativeSR.addListener("listeningState", (d) => {
      if (d.status === "stopped") { flushNative(); if (wantSR) setTimeout(() => { if (wantSR) NativeSR.start({ language: LANGS[$("storyLang").value].speech, partialResults: true, popup: false }).catch(() => {}); }, 150); }
    }));
    await NativeSR.start({ language: LANGS[$("storyLang").value].speech, partialResults: true, popup: false });
  } catch (e) { statusEl.textContent = T("noSR"); }
}
async function stopNativeSR() {
  try { await NativeSR.stop(); } catch {}
  flushNative(); for (const h of nativeSubs) { try { await h.remove(); } catch {} } nativeSubs = [];
}
function startSR() {
  if (NativeSR) { startNativeSR(); return; }
  if (!SR) return;
  sr = new SR(); sr.lang = LANGS[$("storyLang").value].speech; sr.continuous = true; sr.interimResults = true;
  sr.onresult = (e) => {
    const now = (performance.now() - recStart) / 1000; let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (segStartAt === null) segStartAt = Math.max(0, now - 1);
      if (r.isFinal) {
        const text = r[0].transcript.trim();
        if (text) { segs.push({ text, start: segStartAt, end: now }); $("story").value = segs.map((s) => s.text).join(" "); }
        segStartAt = null;
      } else interim += r[0].transcript;
    }
    $("live").textContent = interim;
  };
  sr.onend = () => { if (wantSR) { try { sr.start(); } catch {} } };
  sr.onerror = () => {};
  try { sr.start(); } catch {}
}
async function startRec() {
  resetRec(); $("story").value = "";
  try { recStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { statusEl.textContent = T("noMic"); return; }
  const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
  rec = new MediaRecorder(recStream, type ? { mimeType: type } : undefined); recChunks = [];
  rec.ondataavailable = (e) => e.data.size && recChunks.push(e.data);
  rec.onstop = () => {
    recDur = Math.min(MAX_SEC, (performance.now() - recStart) / 1000);
    recBlob = new Blob(recChunks, { type: rec.mimeType || "audio/webm" });
    $("preview").src = URL.createObjectURL(recBlob); $("preview").hidden = false;
    recStream.getTracks().forEach((t) => t.stop());
  };
  recStart = performance.now(); segStartAt = null; rec.start(250);
  wantSR = true; startSR();
  statusEl.textContent = SR ? T("recording") : T("noSR");
  $("recBtn").textContent = "⏹️"; $("recBtn").classList.add("on");
  recTimer = setInterval(() => {
    const s = (performance.now() - recStart) / 1000;
    $("timer").textContent = `${fmt(Math.min(s, MAX_SEC))} / 3:00`;
    if (s >= MAX_SEC) stopRec();
  }, 250);
}
function stopRec() {
  if (!rec || rec.state === "inactive") return;
  clearInterval(recTimer); wantSR = false;
  if (NativeSR) stopNativeSR(); else { try { sr?.stop(); } catch {} }
  rec.stop(); $("recBtn").textContent = "🎙️"; $("recBtn").classList.remove("on"); statusEl.textContent = ""; $("live").textContent = "";
}
$("recBtn").onclick = () => { if (rec && rec.state === "recording") stopRec(); else startRec(); };
if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { setMode("text"); $("tabVoice").hidden = true; }

$("generate").onclick = async () => {
  const text = $("story").value.trim(), lang = $("storyLang").value;
  if (mode === "voice" && rec?.state === "recording") { stopRec(); await new Promise((r) => setTimeout(r, 600)); }
  if (text.split(/\s+/).length < 5) { statusEl.textContent = T("tooShort"); return; }
  const first = splitSentences(text)[0] || text;
  const title = first.split(/\s+/).slice(0, 6).join(" ").replace(/[.,!?…]+$/, "");
  let story;
  if (mode === "voice" && recBlob) {
    story = { id: String(Date.now()), lang, title, audio: recBlob, scenes: boardFromVoice(text, segs, recDur, lang), createdAt: Date.now() };
  } else {
    const { scenes, cut } = boardFromText(text, lang, Number($("duration").value));
    story = { id: String(Date.now()), lang, title, audio: null, scenes, createdAt: Date.now() };
    if (cut) toast(T("cut"));
  }
  await DB.put(story); stories.unshift(story);
  composer.hidden = true; $("story").value = ""; resetRec(); statusEl.textContent = "";
  renderFeed(); feed.scrollTo({ top: 0 });
};

// ================= Sahne düzenleyici =================
let editing = null, draft = null;
function openEditor(story) {
  editing = story; draft = story.scenes.map((s) => ({ ...s }));
  $("edTitle").value = story.title || "";
  const box = $("edScenes"); box.textContent = "";
  draft.forEach((s, i) => {
    const row = document.createElement("div"); row.className = "scene-ed";
    row.innerHTML = `<div class="thumb"></div><div class="fields"><textarea rows="2"></textarea>
      <div class="mini"><input type="text" aria-label="Emoji"><label class="btn">${T("photo")}<input type="file" accept="image/*" hidden></label><button type="button" class="ghost">${T("removePhoto")}</button></div></div>`;
    const thumb = row.querySelector(".thumb"), ta = row.querySelector("textarea"), em = row.querySelector("input[type=text]");
    const file = row.querySelector("input[type=file]"), rm = row.querySelector("button");
    const showThumb = () => {
      if (s.photo) { thumb.style.backgroundImage = `url(${URL.createObjectURL(s.photo)})`; thumb.textContent = ""; rm.hidden = false; }
      else { thumb.style.backgroundImage = ""; thumb.textContent = s.emoji; rm.hidden = true; }
    };
    ta.value = s.narration; em.value = s.emoji; ta.id = "ed-t-" + i; em.id = "ed-e-" + i;
    ta.oninput = () => { s.narration = ta.value; s.caption = captionOf(ta.value); };
    em.oninput = () => { s.emoji = em.value; showThumb(); };
    file.onchange = () => { if (file.files[0]) { s.photo = file.files[0]; showThumb(); } };
    rm.onclick = () => { delete s.photo; showThumb(); };
    showThumb(); box.append(row);
  });
  $("editor").hidden = false;
}
$("edCancel").onclick = () => { $("editor").hidden = true; editing = null; };
$("edSave").onclick = async () => {
  editing.title = $("edTitle").value.trim() || editing.title;
  editing.scenes = draft.filter((s) => s.narration.trim());
  await DB.put(editing); $("editor").hidden = true; editing = null; renderFeed();
};

// ================= Başlat =================
if (!NativeTTS && "speechSynthesis" in window) speechSynthesis.getVoices();
applyUI(); setMode(mode);
DB.all().then((list) => { stories = list.sort((a, b) => b.createdAt - a.createdAt); renderFeed(); });
renderFeed();
