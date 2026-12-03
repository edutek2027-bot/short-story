/* Short Story v3 — açılış animasyonu, ana sayfa, shorts, hikâyeler, okuma, ayarlar (dil seçimi) ve gizli kurucu stüdyosu.
   Sunucu yok: içerikler GitHub deposunda (docs/stories) durur; kurucu #yonetici adresinden ekler. */
(function () {
  "use strict";

  // ---------- Ayarlar ----------
  var REPO_OWNER = "edutek2027-bot", REPO_NAME = "short-story", BRANCH = "claude/friendly-brahmagupta-hh5h5j";
  var INDEX_PATH = "docs/stories/index.json";
  var MAX_VIDEO_MB = 40, MAX_AUDIO_MB = 20;
  var CATS = [
    { id: "etik", icon: "⚖️", c: ["#5eead4", "#14b8a6", "#0e7490"], name: { tr: "Etik", de: "Ethik", en: "Ethics" } },
    { id: "egitim", icon: "🎓", c: ["#93c5fd", "#3b82f6", "#6d28d9"], name: { tr: "Eğitim", de: "Bildung", en: "Education" } },
    { id: "sosyal", icon: "🤝", c: ["#fdba74", "#f97316", "#e11d48"], name: { tr: "Sosyal", de: "Gesellschaft", en: "Social" } },
    { id: "dini", icon: "🕊️", c: ["#86efac", "#22c55e", "#0f766e"], name: { tr: "Dini ve Ahlaki", de: "Glaube & Moral", en: "Faith & Morals" } }
  ];
  var VOICE = { tr: "tr-TR", de: "de-DE", en: "en-US", ar: "ar-SA" };
  var LANGNAME = { tr: "Türkçe", de: "Deutsch", en: "English", ar: "العربية" };

  // ---------- Arayüz metinleri (TR / DE / EN) ----------
  var T = {
    tr: { writeTab: "Yaz", writeTitle: "Hikâyeni paylaş", writeHint: "Senin de anlatacak bir hikâyen mi var? Yaz ve gönder. Uygun bulunursa uygulamada yayınlanır.", yourName: "Adın (isteğe bağlı)", storyTitle: "Başlık", storyText: "Hikâyen", send: "📨 Gönder", sent: "E-posta uygulaman açıldı. Göndermek için orada \"Gönder\"e bas. Teşekkürler! 💙", needText: "Lütfen başlık ve hikâye yaz.", home: "Ana Sayfa", shorts: "Shorts", stories: "Hikâyeler", settings: "Ayarlar", hello: "Merhaba 👋", greet: "Bugün seni güzel bir hikâye bekliyor.",
      tag: "Kısa hikâyeler, büyük dersler", today: "☀️ Günün hikâyesi", read: "📖 Oku", listen: "🔊 Dinle", watch: "▶ İzle", watchShort: "▶ Short", all: "Tümü →",
      newStories: "Yeni hikâyeler", min: "{n} dk okuma", audio: "🎙️ Sesli hikâye", short: "🎬 Short", listenBtn: "🔊 Sesli dinle", stop: "⏹ Durdur",
      back: "← Geri", share: "🔗 Paylaş", info: "ℹ️ Hikâye bilgisi", topic: "Konu", lang: "Dil", date: "Tarih", length: "Süre", minutes: "{n} dk",
      soundOn: "Ses açık", soundOff: "Ses kapalı", readIt: "Oku", empty: "Bu dilde henüz hikâye yok.", loadErr: "İçerikler yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.",
      copied: "Link kopyalandı.", language: "🌍 Dil", install: "📲 Ana ekrana ekle",
      installHow: "iPhone: Safari'de Paylaş ⬆️ → \"Ana Ekrana Ekle\". Android: Chrome menüsü ⋮ → \"Ana ekrana ekle\". Böylece Stories bir uygulama gibi açılır.",
      about: "💛 Hakkında", aboutText: "Etik, eğitim, sosyal, dini ve ahlaki konularda kısa, düşündüren ve motive eden hikâyeler. Okuyabilir, dinleyebilir ya da short olarak izleyebilirsin.",
      installTip: "Stories'i ana ekranına ekle, uygulama gibi açılsın.", installIos: "Uygulama gibi kullanmak için: Paylaş ⬆️ → \"Ana Ekrana Ekle\"." },
    de: { writeTab: "Schreiben", writeTitle: "Teile deine Geschichte", writeHint: "Hast du auch eine Geschichte zu erzählen? Schreib sie und sende sie ab. Wenn sie passt, wird sie in der App veröffentlicht.", yourName: "Dein Name (optional)", storyTitle: "Titel", storyText: "Deine Geschichte", send: "📨 Senden", sent: "Deine E-Mail-App wurde geöffnet. Tippe dort auf „Senden“. Danke! 💙", needText: "Bitte Titel und Geschichte eingeben.", home: "Start", shorts: "Shorts", stories: "Geschichten", settings: "Einstellungen", hello: "Hallo 👋", greet: "Heute wartet eine schöne Geschichte auf dich.",
      tag: "Kurze Geschichten, große Lehren", today: "☀️ Geschichte des Tages", read: "📖 Lesen", listen: "🔊 Anhören", watch: "▶ Ansehen", watchShort: "▶ Short", all: "Alle →",
      newStories: "Neue Geschichten", min: "{n} Min. Lesezeit", audio: "🎙️ Hörgeschichte", short: "🎬 Short", listenBtn: "🔊 Vorlesen", stop: "⏹ Stopp",
      back: "← Zurück", share: "🔗 Teilen", info: "ℹ️ Über diese Geschichte", topic: "Thema", lang: "Sprache", date: "Datum", length: "Dauer", minutes: "{n} Min.",
      soundOn: "Ton an", soundOff: "Ton aus", readIt: "Lesen", empty: "In dieser Sprache gibt es noch keine Geschichten.", loadErr: "Inhalte konnten nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu.",
      copied: "Link kopiert.", language: "🌍 Sprache", install: "📲 Zum Startbildschirm",
      installHow: "iPhone: In Safari Teilen ⬆️ → „Zum Home-Bildschirm“. Android: Chrome-Menü ⋮ → „Zum Startbildschirm hinzufügen“. Dann öffnet sich Stories wie eine App.",
      about: "💛 Über", aboutText: "Kurze, nachdenkliche und motivierende Geschichten über Ethik, Bildung, Gesellschaft, Glaube und Moral. Lesen, anhören oder als Short ansehen.",
      installTip: "Füge Stories zum Startbildschirm hinzu – wie eine App.", installIos: "Wie eine App nutzen: Teilen ⬆️ → „Zum Home-Bildschirm“." },
    en: { writeTab: "Write", writeTitle: "Share your story", writeHint: "Do you have a story to tell? Write it and send it. If it fits, it will be published in the app.", yourName: "Your name (optional)", storyTitle: "Title", storyText: "Your story", send: "📨 Send", sent: "Your email app has opened. Tap \"Send\" there. Thank you! 💙", needText: "Please enter a title and your story.", home: "Home", shorts: "Shorts", stories: "Stories", settings: "Settings", hello: "Hello 👋", greet: "A beautiful story is waiting for you today.",
      tag: "Short stories, big lessons", today: "☀️ Story of the day", read: "📖 Read", listen: "🔊 Listen", watch: "▶ Watch", watchShort: "▶ Short", all: "All →",
      newStories: "New stories", min: "{n} min read", audio: "🎙️ Audio story", short: "🎬 Short", listenBtn: "🔊 Listen", stop: "⏹ Stop",
      back: "← Back", share: "🔗 Share", info: "ℹ️ About this story", topic: "Topic", lang: "Language", date: "Date", length: "Length", minutes: "{n} min",
      soundOn: "Sound on", soundOff: "Sound off", readIt: "Read", empty: "No stories in this language yet.", loadErr: "Couldn't load content. Check your connection and reload the page.",
      copied: "Link copied.", language: "🌍 Language", install: "📲 Add to home screen",
      installHow: "iPhone: in Safari tap Share ⬆️ → \"Add to Home Screen\". Android: Chrome menu ⋮ → \"Add to Home screen\". Stories then opens like an app.",
      about: "💛 About", aboutText: "Short, thoughtful and motivating stories about ethics, education, society, faith and morals. Read, listen or watch them as shorts.",
      installTip: "Add Stories to your home screen to open it like an app.", installIos: "To use it like an app: Share ⬆️ → \"Add to Home Screen\"." }
  };

  var $ = function (id) { return document.getElementById(id); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var ui = store("ss:lang") || ((navigator.language || "tr").slice(0, 2).toLowerCase());
  if (!T[ui]) ui = "tr";
  function t(k, n) { var s = (T[ui][k] != null ? T[ui][k] : T.tr[k]) || k; return n != null ? s.replace("{n}", n) : s; }

  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return { id: id, icon: "📖", c: ["#fdba74", "#ff5a6e", "#7c5cff"], name: { tr: id, de: id, en: id } }; }
  function catName(c) { return c.name[ui] || c.name.tr; }
  function catBg(c) { return "radial-gradient(90% 60% at 80% 10%, rgba(255,255,255,.45), rgba(255,255,255,0) 60%), linear-gradient(155deg, " + c.c[0] + " 0%, " + c.c[1] + " 50%, " + c.c[2] + " 100%)"; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function toast(msg) { var d = el("div", "toast", msg); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
  function words(s) { return String(s || "").trim().split(/\s+/).filter(Boolean).length; }
  function mins(s) { return Math.max(1, Math.round(words(s.text) / 180)); }
  function fmtDate(iso) { try { return new Date(iso).toLocaleDateString(ui === "de" ? "de-DE" : ui === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
  function excerpt(s, n) { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n).replace(/\s\S*$/, "") + "…" : s; }
  function sentences(text) {
    var out = [];
    String(text || "").split(/\n+/).forEach(function (para) { (para.match(/[^.!?…]+[.!?…]*["”»“]?/g) || []).forEach(function (s) { s = s.trim(); if (s) out.push(s); }); });
    return out;
  }

  // =====================================================================
  //  AÇILIŞ ANİMASYONU
  // =====================================================================
  var splash = $("splash");
  (function () {
    var title = $("splashTitle"), txt = title.textContent; title.textContent = "";
    for (var i = 0; i < txt.length; i++) { var sp = el("span", "", txt[i] === " " ? " " : txt[i]); sp.style.animationDelay = (1.2 + i * 0.06) + "s"; title.appendChild(sp); }
    $("splashTag").textContent = t("tag");
  })();
  function hideSplash() { if (splash.classList.contains("done")) return; splash.classList.add("done"); setTimeout(function () { splash.hidden = true; }, 650); }
  splash.addEventListener("click", hideSplash);
  setTimeout(hideSplash, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 3000);

  // =====================================================================
  //  DİL
  // =====================================================================
  function applyLang() {
    document.documentElement.lang = ui;
    var n = document.querySelectorAll("[data-t]"); for (var i = 0; i < n.length; i++) n[i].textContent = t(n[i].dataset.t);
    var b = document.querySelectorAll("[data-lang]"); for (var j = 0; j < b.length; j++) b[j].setAttribute("aria-pressed", String(b[j].dataset.lang === ui));
  }
  function setLang(l) {
    if (!T[l] || l === ui) return;
    ui = l; store("ss:lang", l); applyLang();
    shortsBuilt = false; stopShorts(null);
    if (loaded) { renderHome(); renderStories(); route(); }
  }
  document.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { setLang(b.dataset.lang); }; });
  applyLang();

  // =====================================================================
  //  VERİ
  // =====================================================================
  var all = [], items = [], byId = {}, loaded = false;
  function pick() {
    items = all.filter(function (s) { return (s.lang || "tr") === ui; });
  }
  function load() {
    return fetch("stories/index.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        if (data.submitEmail) SUBMIT_EMAIL = data.submitEmail;
        all = (data.stories || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
        byId = {}; all.forEach(function (s) { byId[s.id] = s; });
        loaded = true; renderHome(); renderStories(); route();
      })
      .catch(function () { $("hero").innerHTML = ""; $("hero").appendChild(el("p", "empty", t("loadErr"))); });
  }

  // =====================================================================
  //  ANA SAYFA
  // =====================================================================
  function openHash(s) { return s.video ? "shorts-" + s.id : "oku-" + s.id; }
  function renderHome() {
    pick();
    var hero = $("hero"); hero.innerHTML = "";
    // Günün hikâyesi: her gün sıradaki hikâye
    var top = items.length ? items[Math.floor(Date.now() / 864e5) % items.length] : null;
    if (top) {
      var c = cat(top.category), h = el("div", "hero");
      h.appendChild(el("div", "big-i", c.icon));
      h.appendChild(el("div", "lbl", t("today")));
      h.appendChild(el("h2", "", top.title));
      if (top.text) h.appendChild(el("p", "", excerpt(top.text, 140)));
      var btns = el("div", "btns");
      function btn(label, cls, hash, extra) { var b = el("button", cls, label); b.type = "button"; b.onclick = function (e) { e.stopPropagation(); readBackHash = ""; autoListen = !!extra; location.hash = hash; }; btns.appendChild(b); }
      if (top.video) btn(t("watch"), "", "shorts-" + top.id);
      else { btn(t("read"), "", "oku-" + top.id); btn(t("listen"), "alt", "oku-" + top.id, true); btn(t("watchShort"), "alt", "shorts-" + top.id); }
      h.appendChild(btns);
      h.onclick = function () { location.hash = openHash(top); };
      hero.appendChild(h);
    } else hero.appendChild(el("p", "empty", t("empty")));

    var row = $("shortRow"); row.innerHTML = "";
    items.forEach(function (s, i) { var th = thumb(s); th.style.animationDelay = (i * 70) + "ms"; row.appendChild(th); });

    var latest = $("latest"); latest.innerHTML = "";
    items.slice(0, 3).forEach(function (s, i) { var it = listItem(s); it.style.animationDelay = (i * 60) + "ms"; latest.appendChild(it); });
    fitHome();
  }
  // Ana sayfa kaydırmadan tek ekrana sığsın: sığmayan "yeni hikâyeler" satırlarını gizle
  function fitHome() {
    var v = $("vHome"), rows = $("latest").children;
    if (v.hidden) return;
    for (var i = 0; i < rows.length; i++) rows[i].hidden = false;
    for (var k = rows.length - 1; k > 0 && v.scrollHeight > v.clientHeight + 1; k--) rows[k].hidden = true;
  }
  window.addEventListener("resize", function () { if (loaded) fitHome(); });

  function thumb(s) {
    var c = cat(s.category), th = el("div", "sthumb"); th.style.background = catBg(c);
    if (s.video) { var v = el("video"); v.src = s.video + "#t=0.5"; v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "metadata"; th.appendChild(v); }
    else th.appendChild(el("div", "ic", c.icon));
    th.appendChild(el("div", "pl", "▶"));
    th.appendChild(el("div", "tt", s.title));
    th.onclick = function () { location.hash = "shorts-" + s.id; };
    return th;
  }

  function listItem(s) {
    var c = cat(s.category), it = el("div", "item");
    var ic = el("div", "ic", c.icon); ic.style.background = catBg(c); it.appendChild(ic);
    var tx = el("div"); tx.appendChild(el("div", "t", s.title));
    tx.appendChild(el("div", "m", s.video ? t("short") : s.audio ? t("audio") : "📖 " + t("min", mins(s)))); it.appendChild(tx);
    it.appendChild(el("div", "go", "›"));
    it.onclick = function () { readBackHash = location.hash.replace(/^#/, ""); location.hash = openHash(s); };
    return it;
  }

  // =====================================================================
  //  HİKÂYELER
  // =====================================================================
  function renderStories() {
    pick();
    var box = $("storyList"); box.innerHTML = "";
    if (!items.length) box.appendChild(el("p", "empty", t("empty")));
    items.forEach(function (s, i) { var it = listItem(s); it.style.animationDelay = (i * 50) + "ms"; box.appendChild(it); });
  }

  // =====================================================================
  //  OKUMA SAYFASI
  // =====================================================================
  var reading = null, readBackHash = "", autoListen = false;
  function renderRead(s) {
    stopReader();
    var c = cat(s.category), a = $("article"); a.innerHTML = "";
    var cover = el("div", "cover"); cover.style.background = catBg(c);
    cover.appendChild(el("div", "i", c.icon));
    cover.appendChild(el("h1", "", s.title));
    cover.appendChild(el("div", "meta", s.audio ? t("audio") : "📖 " + t("min", mins(s))));
    a.appendChild(cover);

    if (s.video) { var v = el("video", "watch"); v.src = s.video; v.controls = true; v.playsInline = true; v.setAttribute("playsinline", ""); a.appendChild(v); }
    if (s.audio) { var au = el("audio"); au.src = s.audio; au.controls = true; au.preload = "metadata"; a.appendChild(au); }

    var body = el("div", "body"); if (s.lang === "ar") body.dir = "rtl";
    var sents = [], idx = 0;
    String(s.text || "").split(/\n/).forEach(function (para) {
      para = para.trim(); if (!para) return;
      var p = el("p");
      (para.match(/[^.!?…]+[.!?…]*["”»“]?\s*/g) || [para]).forEach(function (x) { var sp = el("span", "", x); sp.dataset.i = idx++; sents.push(x.trim()); p.appendChild(sp); });
      body.appendChild(p);
    });

    if (!s.audio && s.text && "speechSynthesis" in window) {
      var wrap = el("div", "listen"), lb = el("button", "", t("listenBtn")); lb.type = "button";
      lb.onclick = function () {
        if (reading) { stopReader(); return; }
        lb.textContent = t("stop"); lb.classList.add("on");
        reading = speakList(sents, s.lang, function (i) { hl(body, i); }, function () { reading = null; hl(body, -1); lb.textContent = t("listenBtn"); lb.classList.remove("on"); });
      };
      wrap.appendChild(lb); a.appendChild(wrap);
      if (autoListen) setTimeout(function () { lb.click(); }, 300);
    }
    autoListen = false;
    a.appendChild(body);

    // Hikâye bilgisi (konu burada görünür)
    var info = el("details", "info"); info.appendChild(el("summary", "", t("info")));
    var dl = el("dl");
    [[t("topic"), c.icon + " " + catName(c)], [t("lang"), LANGNAME[s.lang] || s.lang], [t("length"), s.video ? "🎬" : t("minutes", mins(s))], [t("date"), fmtDate(s.createdAt)]]
      .forEach(function (r) { dl.appendChild(el("dt", "", r[0])); dl.appendChild(el("dd", "", r[1])); });
    info.appendChild(dl); a.appendChild(info);

    $("readShare").onclick = function () { share(s); };
    $("vRead").scrollTop = 0;
  }
  function hl(body, i) {
    var old = body.querySelector(".sp"); if (old) old.classList.remove("sp");
    if (i < 0) return;
    var sp = body.querySelector('[data-i="' + i + '"]');
    if (sp) { sp.classList.add("sp"); var r = sp.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 120) sp.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }
  function stopReader() { if (reading) { var r = reading; reading = null; r.stop(); } var m = $("article").querySelectorAll("audio,video"); for (var i = 0; i < m.length; i++) m[i].pause(); }
  $("readBack").onclick = function () { location.hash = readBackHash || ""; };

  // ---------- Sesli okuma (cihazın kendi sesi) ----------
  var ttsGen = 0;
  function pickVoice(code) {
    var vs = speechSynthesis.getVoices(), lc = code.toLowerCase(), base = lc.slice(0, 2);
    for (var i = 0; i < vs.length; i++) if ((vs[i].lang || "").toLowerCase().replace("_", "-") === lc) return vs[i];
    for (var j = 0; j < vs.length; j++) if ((vs[j].lang || "").toLowerCase().indexOf(base) === 0) return vs[j];
    return null;
  }
  function speakList(list, lang, onLine, onDone, startAt) {
    var my = ++ttsGen, i = startAt || 0, code = VOICE[lang] || "tr-TR", stopped = false;
    try { speechSynthesis.cancel(); } catch (e) {}
    function next() {
      if (stopped || my !== ttsGen) return;
      if (i >= list.length) { onDone(true); return; }
      onLine(i);
      var u = new SpeechSynthesisUtterance(list[i]); u.lang = code; var v = pickVoice(code); if (v) u.voice = v; u.rate = 0.95;
      var cur = i; i++;
      var guard = setTimeout(next, Math.max(4000, words(list[cur]) * 900));
      u.onend = function () { clearTimeout(guard); next(); };
      u.onerror = function (e) { clearTimeout(guard); if (e.error !== "interrupted" && e.error !== "canceled") next(); };
      speechSynthesis.speak(u);
    }
    setTimeout(next, 60);
    return { stop: function () { stopped = true; ttsGen++; try { speechSynthesis.cancel(); } catch (e) {} onDone(false); } };
  }
  if ("speechSynthesis" in window) speechSynthesis.getVoices();

  // =====================================================================
  //  SHORTS
  // =====================================================================
  var shortsBuilt = false, io = null, muted = store("ss:muted") === "1";
  function buildShorts() {
    pick();
    var feed = $("shortFeed"); feed.innerHTML = "";
    if (io) io.disconnect();
    if (!items.length) { feed.appendChild(el("p", "empty", t("empty"))); shortsBuilt = true; return; }
    io = new IntersectionObserver(function (es) { es.forEach(function (en) { var c = en.target._ctl; if (!c) return; if (en.isIntersecting) c.enter(); else c.leave(); }); }, { threshold: 0.65 });
    items.forEach(function (s) { var n = shortNode(s); feed.appendChild(n); io.observe(n); });
    shortsBuilt = true;
  }
  function stopShorts(except) { var n = document.querySelectorAll(".short"); for (var i = 0; i < n.length; i++) if (n[i] !== except && n[i]._ctl) n[i]._ctl.leave(); }

  function shortNode(s) {
    var c = cat(s.category), root = el("article", "short" + (s.video ? " video" : "")); root.id = "short-" + s.id;
    var bg = el("div", "bg"); bg.style.background = catBg(c); root.appendChild(bg);
    var media = null;
    if (s.video) {
      media = el("video", "media"); media.src = s.video; media.playsInline = true; media.setAttribute("playsinline", ""); media.loop = true; media.preload = "metadata"; media.muted = muted;
      root.appendChild(media); root.appendChild(el("div", "shade"));
    } else {
      var dots = el("div", "dots");
      for (var k = 0; k < 16; k++) { var d = el("i"); d.style.left = (k * 6.7 % 100) + "%"; d.style.animationDuration = (8 + (k * 3.7 % 9)) + "s"; d.style.animationDelay = (-(k * 1.9 % 9)) + "s"; dots.appendChild(d); }
      root.appendChild(dots);
      if (s.audio) { media = el("audio"); media.src = s.audio; media.preload = "none"; root.appendChild(media); }
    }

    var sents = s.video ? [] : sentences(s.text);
    var bars = el("div", "bars"), fills = [];
    if (!s.video) sents.forEach(function () { var i = el("i"), b = el("b"); i.appendChild(b); bars.appendChild(i); fills.push(b); });
    root.appendChild(bars);

    var tap = el("button", "tap"); tap.type = "button"; tap.setAttribute("aria-label", "▶ / ❚❚"); root.appendChild(tap);
    var head = el("div", "head"); head.appendChild(el("h2", "", s.title)); root.appendChild(head);

    var stage = el("div", "stage"), line = el("div", "line");
    if (!s.video) stage.appendChild(el("div", "emb", c.icon));
    if (s.video && s.text) line.appendChild(el("span", "", excerpt(s.text, 140)));
    stage.appendChild(line); root.appendChild(stage);
    root.appendChild(el("div", "bigplay", "▶"));

    var acts = el("div", "acts");
    function act(icon, label, fn) { var b = el("button"); b.type = "button"; var i = el("span", "i", icon); b.appendChild(i); var l = el("span", "", label); b.appendChild(l); b.onclick = fn; acts.appendChild(b); return { i: i, l: l }; }
    var mb = act(muted ? "🔇" : "🔊", muted ? t("soundOff") : t("soundOn"), function () {
      muted = !muted; store("ss:muted", muted ? "1" : "0");
      document.querySelectorAll(".short").forEach(function (n) { if (n._ctl) n._ctl.setMuted(); });
    });
    if (!s.video) act("📖", t("readIt"), function () { readBackHash = "shorts-" + s.id; location.hash = "oku-" + s.id; });
    act("🔗", t("share").replace(/^\S+\s/, ""), function () { share(s, "shorts-"); });
    root.appendChild(acts);

    var ctl = { playing: false };
    function setMB() { mb.i.textContent = muted ? "🔇" : "🔊"; mb.l.textContent = muted ? t("soundOff") : t("soundOn"); }
    function showLine(i) {
      line.innerHTML = ""; if (i < 0 || i >= sents.length) return;
      line.appendChild(el("span", "", sents[i]));
      fills.forEach(function (f, k) { f.style.transition = "none"; f.style.width = k < i ? "100%" : "0"; });
    }
    function fillAnim(i, sec) { var f = fills[i]; if (!f) return; void f.offsetWidth; f.style.transition = "width " + sec + "s linear"; f.style.width = "100%"; }

    if (s.video) {
      ctl.setMuted = function () { media.muted = muted; setMB(); };
      ctl.enter = function () { stopShorts(root); media.muted = muted; media.play().then(function () { root.classList.add("playing"); }).catch(function () { root.classList.remove("playing"); }); };
      ctl.leave = function () { media.pause(); root.classList.remove("playing"); };
      tap.onclick = function () { if (media.paused) { media.play().catch(function () {}); root.classList.add("playing"); } else { media.pause(); root.classList.remove("playing"); } };
      ctl.play = ctl.enter;
    } else {
      var pos = 0, timer = null, speaker = null, audioTick = null;
      var total = sents.reduce(function (acc, x) { return acc + words(x); }, 0) || 1;
      showLine(0);
      function clear() { clearTimeout(timer); timer = null; if (speaker) { var sp = speaker; speaker = null; sp.stop(); } if (audioTick) { clearInterval(audioTick); audioTick = null; } if (media) media.pause(); }
      function finish() { clear(); ctl.playing = false; root.classList.remove("playing"); pos = 0; fills.forEach(function (f) { f.style.transition = "none"; f.style.width = "100%"; }); }
      function runTimed() {
        if (pos >= sents.length) { finish(); return; }
        showLine(pos); var sec = Math.max(2.2, words(sents[pos]) / 2.3 + .6); fillAnim(pos, sec);
        timer = setTimeout(function () { pos++; runTimed(); }, sec * 1000);
      }
      function runVoice() {
        speaker = speakList(sents, s.lang, function (i) { pos = i; showLine(i); fillAnim(i, Math.max(2, words(sents[i]) / 2.4)); }, function (completed) { if (completed && speaker) { speaker = null; finish(); } }, pos);
      }
      function runAudio() {
        media.muted = muted; media.play().catch(function () {});
        audioTick = setInterval(function () {
          if (!media.duration || !isFinite(media.duration)) return;
          var frac = media.currentTime / media.duration, acc = 0, i = 0;
          for (; i < sents.length; i++) { acc += words(sents[i]) / total; if (frac < acc) break; }
          i = Math.min(i, sents.length - 1);
          if (i !== pos || !line.firstChild) { pos = i; showLine(i); }
          var f = fills[i]; if (f) { var start = acc - words(sents[i]) / total; f.style.transition = "none"; f.style.width = Math.min(100, (frac - start) / (words(sents[i]) / total) * 100) + "%"; }
          if (media.ended) finish();
        }, 200);
      }
      function play() {
        stopShorts(root); clear(); ctl.playing = true; root.classList.add("playing");
        if (pos >= sents.length) pos = 0;
        if (media) runAudio(); else if (!muted && "speechSynthesis" in window) runVoice(); else runTimed();
      }
      function pause() { clear(); ctl.playing = false; root.classList.remove("playing"); }
      ctl.setMuted = function () { setMB(); if (media) media.muted = muted; else if (ctl.playing) { clear(); if (!muted && "speechSynthesis" in window) runVoice(); else runTimed(); } };
      ctl.enter = function () {};
      ctl.leave = function () { if (ctl.playing) pause(); };
      tap.onclick = function () { ctl.playing ? pause() : play(); };
      ctl.play = play;
    }
    root._ctl = ctl;
    return root;
  }


  // =====================================================================
  //  HİKÂYENİ YAZ (kullanıcı gönderimi → kurucuya e-posta)
  // =====================================================================
  // Adresi kurucu, stüdyodan kendisi girer (stories/index.json → submitEmail). Yoksa telefonun paylaş menüsü açılır.
  var SUBMIT_EMAIL = "";
  ["wName", "wTitle", "wText"].forEach(function (id) {
    var f = $(id), v = store("ss:draft:" + id); if (v) f.value = v;
    f.addEventListener("input", function () { store("ss:draft:" + id, f.value); });
  });
  $("writeForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("wName").value.trim(), title = $("wTitle").value.trim(), text = $("wText").value.trim(), msg = $("wMsg");
    if (!title || !text) { msg.className = "wmsg err"; msg.textContent = t("needText"); return; }
    var body = text + "\n\n— " + (name || "?") + " · " + (LANGNAME[ui] || ui);
    if (SUBMIT_EMAIL) location.href = "mailto:" + SUBMIT_EMAIL + "?subject=" + encodeURIComponent("Stories: " + title) + "&body=" + encodeURIComponent(body);
    else if (navigator.share) { navigator.share({ title: title, text: title + "\n\n" + body }).catch(function () {}); }
    msg.className = "wmsg ok"; msg.textContent = SUBMIT_EMAIL ? t("sent") : "💙";
  });

  // ---------- Paylaş ----------
  function share(s, prefix) {
    var url = location.origin + location.pathname + "#" + (prefix || (s.video ? "shorts-" : "oku-")) + s.id;
    if (navigator.share) { navigator.share({ title: s.title, text: s.title + " — Stories", url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast(t("copied")); }, function () { toast(url); });
    else toast(url);
  }

  // =====================================================================
  //  YÖNLENDİRME
  // =====================================================================
  var VIEWS = { home: "vHome", shorts: "vShorts", stories: "vStories", read: "vRead", write: "vWrite", settings: "vSettings" };
  function show(view) {
    Object.keys(VIEWS).forEach(function (k) { $(VIEWS[k]).hidden = k !== view; });
    var tab = view === "read" ? (readBackHash.indexOf("shorts") === 0 ? "shorts" : readBackHash ? "stories" : "home") : view;
    var links = document.querySelectorAll("#tabbar a"); for (var i = 0; i < links.length; i++) links[i].classList.toggle("on", links[i].dataset.tab === tab);
    if (view !== "shorts") stopShorts(null);
    if (view !== "read") stopReader();
  }
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, "")), m;
    if (h === "yonetici") { history.replaceState(null, "", location.pathname); h = ""; }
    if (h === "ayarlar") { show("settings"); return; }
    if (h === "yaz") { show("write"); return; }
    if (!loaded) return;
    if ((m = /^(?:oku|s)-(.+)$/.exec(h)) && byId[m[1]]) { var st = byId[m[1]]; if (st.lang && st.lang !== ui && T[st.lang]) setLang(st.lang); renderRead(st); show("read"); return; }
    if ((m = /^shorts(?:-(.+))?$/.exec(h))) {
      if (m[1] && byId[m[1]] && byId[m[1]].lang && byId[m[1]].lang !== ui && T[byId[m[1]].lang]) setLang(byId[m[1]].lang);
      if (!shortsBuilt) buildShorts();
      show("shorts");
      var target = m[1] && document.getElementById("short-" + m[1]);
      if (target) { target.scrollIntoView(); if (target._ctl && target._ctl.play) setTimeout(function () { target._ctl.play(); }, 350); }
      return;
    }
    if (/^hikayeler/.test(h)) { show("stories"); $("vStories").scrollTop = 0; return; }
    show("home"); fitHome();
  }
  window.addEventListener("hashchange", route);

  // Kurucu girişi gizli: Ayarlar'da sürüm yazısına 5 kez dokun
  var vTaps = 0, vTimer = null;
  $("version").addEventListener("click", function () { vTaps++; clearTimeout(vTimer); vTimer = setTimeout(function () { vTaps = 0; }, 1500); if (vTaps >= 5) { vTaps = 0; location.href = "studio.html"; } });

  // ---------- Ana ekrana ekle ----------
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; showInstall(); });
  function isStandalone() { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; }
  function showInstall() {
    if (isStandalone() || store("ss:noInstall")) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (deferredPrompt) { $("installText").textContent = t("installTip"); $("installBtn").hidden = false; }
    else if (ios) { $("installText").textContent = t("installIos"); $("installBtn").hidden = true; }
    else return;
    $("installTip").hidden = false;
  }
  $("installBtn").onclick = function () { if (!deferredPrompt) return; deferredPrompt.prompt(); deferredPrompt = null; $("installTip").hidden = true; };
  $("installClose").onclick = function () { $("installTip").hidden = true; store("ss:noInstall", "1"); };
  setTimeout(showInstall, 6000);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});

  route();
  load();
})();
