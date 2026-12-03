/* Short Story — açılış animasyonu, ana sayfa, shorts, hikâyeler (blog), okuma ve kurucu paneli.
   Sunucu yok: içerikler GitHub deposunda (docs/stories) durur; kurucu panelden eklenir. */
(function () {
  "use strict";

  // ---------- Ayarlar ----------
  var REPO_OWNER = "edutek2027-bot", REPO_NAME = "short-story", BRANCH = "claude/friendly-brahmagupta-hh5h5j";
  var INDEX_PATH = "docs/stories/index.json";
  var MAX_VIDEO_MB = 40, MAX_AUDIO_MB = 20;
  var CATS = [
    { id: "etik", name: "Etik", icon: "⚖️", color: "#2dd4bf" },
    { id: "egitim", name: "Eğitim", icon: "🎓", color: "#60a5fa" },
    { id: "sosyal", name: "Sosyal", icon: "🤝", color: "#fb923c" },
    { id: "dini", name: "Dini ve Ahlaki", icon: "🕊️", color: "#4ade80" }
  ];
  var LANG = { tr: "tr-TR", de: "de-DE", en: "en-US", ar: "ar-SA" };

  var $ = function (id) { return document.getElementById(id); };
  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return { id: id, name: id, icon: "📖", color: "#f0c45c" }; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function toast(msg) { var d = el("div", "toast", msg); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
  function catBg(c, strong) { return "radial-gradient(120% 90% at 100% 0%, " + rgba(c.color, strong ? .55 : .4) + ", rgba(14,17,28,0) 65%), linear-gradient(160deg, " + rgba(c.color, .22) + ", #141829 80%)"; }
  function words(t) { return String(t || "").trim().split(/\s+/).filter(Boolean).length; }
  function fmtDate(iso) { try { return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
  function excerpt(t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t; }
  function sentences(text) {
    var out = [];
    String(text || "").split(/\n+/).forEach(function (para) {
      var m = para.match(/[^.!?…]+[.!?…]*["”»]?/g) || [];
      m.forEach(function (s) { s = s.trim(); if (s) out.push(s); });
    });
    return out;
  }

  // =====================================================================
  //  AÇILIŞ ANİMASYONU
  // =====================================================================
  var splash = $("splash");
  function hideSplash() { splash.classList.add("done"); setTimeout(function () { splash.hidden = true; }, 600); }
  splash.addEventListener("click", hideSplash);
  setTimeout(hideSplash, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 2300);

  // =====================================================================
  //  VERİ
  // =====================================================================
  var items = [], byId = {}, loaded = false;
  function load() {
    return fetch("stories/index.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        items = (data.stories || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
        byId = {}; items.forEach(function (s) { byId[s.id] = s; });
        loaded = true; renderHome(); renderStories(); route();
      })
      .catch(function () { $("hero").innerHTML = ""; $("hero").appendChild(el("p", "empty", "İçerikler yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.")); });
  }

  // =====================================================================
  //  ANA SAYFA
  // =====================================================================
  function renderHome() {
    var hero = $("hero"); hero.innerHTML = "";
    var top = items[0];
    if (top) {
      var c = cat(top.category), h = el("div", "hero"); h.style.background = catBg(c, true);
      h.appendChild(el("div", "big-i", c.icon));
      h.appendChild(el("div", "lbl", "✨ Öne çıkan · " + c.name));
      h.appendChild(el("h2", "", top.title));
      if (top.text) h.appendChild(el("p", "", excerpt(top.text, 160)));
      var btns = el("div", "btns");
      var b1 = el("button", "", top.video ? "▶ İzle" : "📖 Oku"); b1.type = "button";
      b1.onclick = function (e) { e.stopPropagation(); location.hash = top.video ? "shorts-" + top.id : "oku-" + top.id; };
      btns.appendChild(b1);
      if (!top.video) { var b2 = el("button", "ghost", "▶ Short izle"); b2.type = "button"; b2.onclick = function (e) { e.stopPropagation(); location.hash = "shorts-" + top.id; }; btns.appendChild(b2); }
      h.appendChild(btns);
      h.onclick = function () { location.hash = top.video ? "shorts-" + top.id : "oku-" + top.id; };
      hero.appendChild(h);
    } else hero.appendChild(el("p", "empty", "Henüz içerik yok."));

    var grid = $("catGrid"); grid.innerHTML = "";
    CATS.forEach(function (c) {
      var n = items.filter(function (s) { return s.category === c.id; }).length;
      var b = el("button", "catcard"); b.type = "button"; b.style.background = catBg(c);
      b.appendChild(el("span", "i", c.icon));
      var t = el("span"); t.appendChild(el("div", "n", c.name)); t.appendChild(el("div", "c", n + " içerik")); b.appendChild(t);
      b.onclick = function () { location.hash = "hikayeler-" + c.id; };
      grid.appendChild(b);
    });

    var row = $("shortRow"); row.innerHTML = "";
    items.forEach(function (s) { row.appendChild(thumb(s)); });

    var latest = $("latest"); latest.innerHTML = "";
    items.slice(0, 6).forEach(function (s, i) { var it = listItem(s); it.style.animationDelay = (i * 60) + "ms"; latest.appendChild(it); });
  }

  function thumb(s) {
    var c = cat(s.category), t = el("div", "sthumb"); t.style.background = catBg(c, true);
    if (s.video) { var v = el("video"); v.src = s.video + "#t=0.5"; v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "metadata"; t.appendChild(v); }
    else t.appendChild(el("div", "ic", c.icon));
    t.appendChild(el("div", "pl", s.video ? "🎬" : (s.audio ? "🎙️" : "📖")));
    t.appendChild(el("div", "tt", s.title));
    t.onclick = function () { location.hash = "shorts-" + s.id; };
    return t;
  }

  function listItem(s) {
    var c = cat(s.category), it = el("div", "item");
    var ic = el("div", "ic", c.icon); ic.style.background = catBg(c, true); it.appendChild(ic);
    var tx = el("div"); tx.appendChild(el("div", "t", s.title));
    var kind = s.video ? "🎬 Short" : (s.audio ? "🎙️ Sesli hikâye" : "📖 " + Math.max(1, Math.round(words(s.text) / 180)) + " dk okuma");
    tx.appendChild(el("div", "m", c.name + " · " + kind)); it.appendChild(tx);
    it.onclick = function () { location.hash = s.video ? "shorts-" + s.id : "oku-" + s.id; };
    return it;
  }

  // =====================================================================
  //  HİKÂYELER (blog listesi)
  // =====================================================================
  var listCat = "all";
  function renderStories() {
    var chips = $("chips"); chips.innerHTML = "";
    [{ id: "all", name: "Tümü", icon: "✨" }].concat(CATS).forEach(function (c) {
      var b = el("button", "", c.icon + " " + c.name); b.type = "button"; b.setAttribute("aria-pressed", String(c.id === listCat));
      b.onclick = function () { location.hash = c.id === "all" ? "hikayeler" : "hikayeler-" + c.id; };
      chips.appendChild(b);
    });
    var box = $("storyList"); box.innerHTML = "";
    var list = items.filter(function (s) { return listCat === "all" || s.category === listCat; });
    if (!list.length) box.appendChild(el("p", "empty", "Bu konuda henüz içerik yok."));
    list.forEach(function (s, i) { var it = listItem(s); it.style.animationDelay = (i * 50) + "ms"; box.appendChild(it); });
  }

  // =====================================================================
  //  OKUMA SAYFASI
  // =====================================================================
  var reading = null, readBackHash = "";
  function renderRead(s) {
    stopReader();
    var c = cat(s.category), a = $("article"); a.innerHTML = "";
    var cover = el("div", "cover"); cover.style.background = catBg(c, true);
    cover.appendChild(el("div", "i", c.icon));
    var chip = el("span", "chip", c.name); chip.style.color = c.color; cover.appendChild(chip);
    cover.appendChild(el("h1", "", s.title));
    cover.appendChild(el("div", "meta", [fmtDate(s.createdAt), s.audio ? "🎙️ Sesli" : Math.max(1, Math.round(words(s.text) / 180)) + " dk okuma"].filter(Boolean).join(" · ")));
    a.appendChild(cover);

    if (s.video) { var v = el("video", "watch"); v.src = s.video; v.controls = true; v.playsInline = true; v.setAttribute("playsinline", ""); a.appendChild(v); }
    var audio = null;
    if (s.audio) { audio = el("audio"); audio.src = s.audio; audio.controls = true; audio.preload = "metadata"; a.appendChild(audio); }

    var body = el("div", "body"); if (s.lang === "ar") body.dir = "rtl";
    var sents = [], idx = 0;
    String(s.text || "").split(/\n\s*\n|\n/).forEach(function (para) {
      para = para.trim(); if (!para) return;
      var p = el("p");
      (para.match(/[^.!?…]+[.!?…]*["”»]?\s*/g) || [para]).forEach(function (t) { var sp = el("span", "", t); sp.dataset.i = idx++; sents.push(t.trim()); p.appendChild(sp); });
      body.appendChild(p);
    });

    if (!s.audio && s.text && "speechSynthesis" in window) {
      var wrap = el("div", "listen"), lb = el("button", "", "🔊 Sesli dinle"); lb.type = "button";
      lb.onclick = function () {
        if (reading) { stopReader(); return; }
        lb.textContent = "⏹ Durdur"; lb.classList.add("ghost");
        reading = speakList(sents, s.lang, function (i) { hl(body, i); }, function () { reading = null; hl(body, -1); lb.textContent = "🔊 Sesli dinle"; lb.classList.remove("ghost"); });
      };
      wrap.appendChild(lb); a.appendChild(wrap);
    }
    a.appendChild(body);
    $("readShare").onclick = function () { share(s); };
    $("vRead").scrollTop = 0;
  }
  function hl(body, i) {
    var old = body.querySelector(".sp"); if (old) old.classList.remove("sp");
    if (i < 0) return;
    var sp = body.querySelector('[data-i="' + i + '"]');
    if (sp) { sp.classList.add("sp"); var r = sp.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 120) sp.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }
  function stopReader() { if (reading) { reading.stop(); reading = null; } var a = $("article").querySelectorAll("audio,video"); for (var i = 0; i < a.length; i++) a[i].pause(); }
  $("readBack").onclick = function () { if (readBackHash) location.hash = readBackHash; else history.length > 1 ? history.back() : (location.hash = ""); };

  // ---------- Sesli okuma (cihazın kendi sesi) ----------
  var ttsGen = 0;
  function pickVoice(code) {
    var vs = speechSynthesis.getVoices(), lc = code.toLowerCase(), base = lc.slice(0, 2);
    for (var i = 0; i < vs.length; i++) if ((vs[i].lang || "").toLowerCase().replace("_", "-") === lc) return vs[i];
    for (var j = 0; j < vs.length; j++) if ((vs[j].lang || "").toLowerCase().indexOf(base) === 0) return vs[j];
    return null;
  }
  // Cümleleri sırayla okur. onLine(i) her cümlede, onDone sonunda çağrılır. {stop()} döner.
  function speakList(list, lang, onLine, onDone, startAt) {
    var my = ++ttsGen, i = startAt || 0, code = LANG[lang] || "tr-TR", stopped = false;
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
    return { stop: function () { stopped = true; ttsGen++; try { speechSynthesis.cancel(); } catch (e) {} onDone(false); }, index: function () { return i; } };
  }
  if ("speechSynthesis" in window) speechSynthesis.getVoices();

  // =====================================================================
  //  SHORTS (tam ekran, dikey kaydırma)
  // =====================================================================
  var shortsBuilt = false, io = null, muted = store("ss:muted") === "1";
  function buildShorts() {
    var feed = $("shortFeed"); feed.innerHTML = "";
    if (io) io.disconnect();
    if (!items.length) { feed.appendChild(el("p", "empty", "Henüz short yok.")); shortsBuilt = true; return; }
    io = new IntersectionObserver(function (es) { es.forEach(function (en) { var c = en.target._ctl; if (!c) return; if (en.isIntersecting) c.enter(); else c.leave(); }); }, { threshold: 0.65 });
    items.forEach(function (s) { var n = shortNode(s); feed.appendChild(n); io.observe(n); });
    shortsBuilt = true;
  }
  function stopShorts(except) { var n = document.querySelectorAll(".short"); for (var i = 0; i < n.length; i++) if (n[i] !== except && n[i]._ctl) n[i]._ctl.leave(); }

  function shortNode(s) {
    var c = cat(s.category), root = el("article", "short" + (s.video ? " video" : "")); root.id = "short-" + s.id;
    var bg = el("div", "bg"); bg.style.background = "radial-gradient(110% 70% at 50% 10%, " + rgba(c.color, .5) + ", rgba(14,17,28,0) 70%), linear-gradient(180deg, " + rgba(c.color, .25) + ", #0b0e17 80%)";
    root.appendChild(bg);
    var media = null;
    if (s.video) {
      media = el("video", "media"); media.src = s.video; media.playsInline = true; media.setAttribute("playsinline", ""); media.loop = true; media.preload = "metadata"; media.muted = muted;
      root.appendChild(media); root.appendChild(el("div", "shade"));
    } else {
      var dots = el("div", "dots");
      for (var k = 0; k < 14; k++) { var d = el("i"); d.style.left = (k * 7.3 % 100) + "%"; d.style.animationDuration = (9 + (k * 3.7 % 9)) + "s"; d.style.animationDelay = (-(k * 1.9 % 9)) + "s"; dots.appendChild(d); }
      root.appendChild(dots);
      if (s.audio) { media = el("audio"); media.src = s.audio; media.preload = "none"; root.appendChild(media); }
    }

    var sents = s.video ? [] : sentences(s.text);
    var bars = el("div", "bars"), fills = [];
    if (!s.video) sents.forEach(function () { var i = el("i"), b = el("b"); i.appendChild(b); bars.appendChild(i); fills.push(b); });
    root.appendChild(bars);

    var tap = el("button", "tap"); tap.type = "button"; tap.setAttribute("aria-label", "Oynat / durdur"); root.appendChild(tap);

    var head = el("div", "head"); var chip = el("span", "chip", c.icon + " " + c.name); chip.style.color = c.color; head.appendChild(chip);
    head.appendChild(el("h2", "", s.title)); root.appendChild(head);

    var stage = el("div", "stage"), line = el("div", "line");
    if (!s.video) stage.appendChild(el("div", "emb", c.icon));
    if (s.video && s.text) line.appendChild(el("span", "", excerpt(s.text, 140)));
    stage.appendChild(line); root.appendChild(stage);
    root.appendChild(el("div", "bigplay", "▶"));

    var acts = el("div", "acts");
    function act(icon, label, fn) { var b = el("button"); b.type = "button"; var i = el("span", "i", icon); b.appendChild(i); var l = el("span", "", label); b.appendChild(l); b.onclick = fn; acts.appendChild(b); return { i: i, l: l }; }
    var mb = act(muted ? "🔇" : "🔊", muted ? "Ses kapalı" : "Ses açık", function () {
      muted = !muted; store("ss:muted", muted ? "1" : "0");
      document.querySelectorAll(".short").forEach(function (n) { if (n._ctl) n._ctl.setMuted(); });
    });
    if (!s.video) act("📖", "Oku", function () { readBackHash = "shorts-" + s.id; location.hash = "oku-" + s.id; });
    act("🔗", "Paylaş", function () { share(s, "shorts-"); });
    root.appendChild(acts);

    var ctl = { playing: false };
    function setMB() { mb.i.textContent = muted ? "🔇" : "🔊"; mb.l.textContent = muted ? "Ses kapalı" : "Ses açık"; }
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
    } else {
      // Animasyonlu hikâye short'u: cümleler tek tek belirir, ses okur
      var pos = 0, timer = null, speaker = null, audioTick = null;
      var total = sents.reduce(function (a, t) { return a + words(t); }, 0) || 1;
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
        media.muted = muted;
        media.play().catch(function () {});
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
        if (media) runAudio();
        else if (!muted && "speechSynthesis" in window) runVoice();
        else runTimed();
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

  // ---------- Paylaş ----------
  function share(s, prefix) {
    var url = location.origin + location.pathname + "#" + (prefix || (s.video ? "shorts-" : "oku-")) + s.id;
    if (navigator.share) { navigator.share({ title: s.title, text: s.title + " — Short Story", url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("Link kopyalandı."); }, function () { toast(url); });
    else toast(url);
  }

  // =====================================================================
  //  YÖNLENDİRME
  // =====================================================================
  var VIEWS = { home: "vHome", shorts: "vShorts", stories: "vStories", read: "vRead" };
  function show(view) {
    Object.keys(VIEWS).forEach(function (k) { $(VIEWS[k]).hidden = k !== view; });
    var tab = view === "read" ? "stories" : view;
    var links = document.querySelectorAll("#tabbar a"); for (var i = 0; i < links.length; i++) links[i].classList.toggle("on", links[i].dataset.tab === tab);
    if (view !== "shorts") stopShorts(null);
    if (view !== "read") stopReader();
  }
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, "")), m;
    if (h === "yonetici") { $("app").hidden = true; $("admin").hidden = false; stopShorts(null); stopReader(); refreshAdmin(); document.title = "Kurucu paneli — Short Story"; return; }
    $("app").hidden = false; $("admin").hidden = true; document.title = "Short Story";
    if (!loaded) return;
    if ((m = /^shorts(?:-(.+))?$/.exec(h))) {
      if (!shortsBuilt) buildShorts();
      show("shorts");
      var target = m[1] && document.getElementById("short-" + m[1]);
      if (target) { target.scrollIntoView(); if (target._ctl && target._ctl.play) setTimeout(function () { target._ctl.play(); }, 350); }
      return;
    }
    if ((m = /^hikayeler(?:-(.+))?$/.exec(h))) { listCat = m[1] || "all"; renderStories(); show("stories"); $("vStories").scrollTop = 0; return; }
    if ((m = /^(?:oku|s)-(.+)$/.exec(h)) && byId[m[1]]) { renderRead(byId[m[1]]); show("read"); return; }
    readBackHash = ""; show("home");
  }
  window.addEventListener("hashchange", function () { if (!/^#oku-/.test(location.hash) && !/^#shorts/.test(location.hash)) readBackHash = ""; route(); });
  // Listeden okumaya geçince geri dönüş yeri
  document.addEventListener("click", function (e) { var it = e.target.closest && e.target.closest(".item, .hero"); if (it) readBackHash = location.hash.replace(/^#/, ""); }, true);

  // ---------- Ana ekrana ekle ----------
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; showInstall(); });
  function isStandalone() { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; }
  function showInstall() {
    if (isStandalone() || store("ss:noInstall")) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (deferredPrompt) { $("installText").textContent = "Short Story'yi ana ekranına ekle, uygulama gibi açılsın."; $("installBtn").hidden = false; }
    else if (ios) { $("installText").textContent = "Uygulama gibi kullanmak için: Paylaş ⬆️ → \"Ana Ekrana Ekle\"."; $("installBtn").hidden = true; }
    else return;
    $("installTip").hidden = false;
  }
  $("installBtn").onclick = function () { if (!deferredPrompt) return; deferredPrompt.prompt(); deferredPrompt = null; $("installTip").hidden = true; };
  $("installClose").onclick = function () { $("installTip").hidden = true; store("ss:noInstall", "1"); };
  setTimeout(showInstall, 4000);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});

  // =====================================================================
  //  KURUCU PANELİ  (#yonetici)
  // =====================================================================
  var api = "https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME + "/contents/";
  function token() { return store("ss:token"); }
  function gh(method, path, body) {
    return fetch(api + path.split("/").map(encodeURIComponent).join("/") + (method === "GET" ? "?ref=" + encodeURIComponent(BRANCH) + "&t=" + Date.now() : ""), {
      method: method,
      headers: { "Authorization": "Bearer " + token(), "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 401) throw new Error("Anahtar geçersiz veya süresi dolmuş. Çıkış yapıp yeni anahtarla gir.");
      if (r.status === 403) throw new Error("Anahtarın yazma izni yok. Contents: Read and write seçili olmalı.");
      if (r.status === 404 && method === "GET") return null;
      if (r.status === 409 || r.status === 422) { var e = new Error("conflict"); e.conflict = true; throw e; }
      if (!r.ok) throw new Error("GitHub hatası (" + r.status + ")");
      return r.json();
    });
  }
  function b64FromText(s) { var bytes = new TextEncoder().encode(s), bin = ""; for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); }
  function textFromB64(b) { var bin = atob(b.replace(/\s/g, "")), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }
  function b64FromBlob(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(",")[1]); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  function readIndex() { return gh("GET", INDEX_PATH).then(function (f) { return f ? { sha: f.sha, data: JSON.parse(textFromB64(f.content)) } : { sha: null, data: { stories: [] } }; }); }
  function writeIndex(mutate, message) {
    var attempt = function (n) {
      return readIndex().then(function (ix) {
        mutate(ix.data);
        var body = { message: message, branch: BRANCH, content: b64FromText(JSON.stringify(ix.data, null, 1)) };
        if (ix.sha) body.sha = ix.sha;
        return gh("PUT", INDEX_PATH, body).then(function () { return ix.data; });
      }).catch(function (e) { if (e.conflict && n < 2) return attempt(n + 1); throw e; });
    };
    return attempt(0);
  }

  var kind = "story", audioBlob = null, audioExt = "webm", videoFile = null, recorder = null;
  CATS.forEach(function (c) { var o = el("option", "", c.icon + " " + c.name); o.value = c.id; $("fCat").appendChild(o); });
  function setKind(k) {
    kind = k;
    var bs = document.querySelectorAll(".kind button"); for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].dataset.kind === k));
    $("videoField").hidden = k !== "short"; $("audioField").hidden = k !== "story";
    $("textLabel").textContent = k === "short" ? "Açıklama (isteğe bağlı)" : "Hikâye metni";
    $("fText").rows = k === "short" ? 3 : 9;
    $("kindHint").textContent = k === "short"
      ? "Kısa dikey video yükle. Shorts bölümünde tam ekran oynar."
      : "Yazı olarak yaz; istersen kendi sesinle de anlat. Hikâyeler bölümünde blog yazısı olarak okunur, Shorts bölümünde animasyonlu ve sesli olarak oynar.";
  }
  document.querySelectorAll(".kind button").forEach(function (b) { b.onclick = function () { setKind(b.dataset.kind); }; });
  setKind("story");

  function refreshAdmin() {
    var logged = !!token();
    $("loginBox").hidden = logged; $("formBox").hidden = !logged; $("listBox").hidden = !logged;
    if (logged) renderAdminList();
  }
  $("loginBtn").onclick = function () {
    var t = $("token").value.trim(); if (!t) return;
    store("ss:token", t); $("loginMsg").className = "msg"; $("loginMsg").textContent = "Kontrol ediliyor…";
    gh("GET", INDEX_PATH).then(function () { $("token").value = ""; $("loginMsg").textContent = ""; refreshAdmin(); })
      .catch(function (e) { store("ss:token", null); $("loginMsg").className = "msg err"; $("loginMsg").textContent = e.message; });
  };
  $("logoutBtn").onclick = function () { store("ss:token", null); refreshAdmin(); };

  $("recBtn").onclick = function () {
    if (recorder && recorder.state === "recording") { recorder.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast("Bu cihaz ses kaydını desteklemiyor; ses dosyası seçebilirsin."); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || "";
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      var chunks = [], t0 = Date.now(), timer;
      recorder.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = function () {
        clearInterval(timer); stream.getTracks().forEach(function (t) { t.stop(); });
        var mt = recorder.mimeType || type || "audio/webm";
        audioBlob = new Blob(chunks, { type: mt }); audioExt = mt.indexOf("mp4") >= 0 ? "m4a" : "webm";
        $("audioPrev").src = URL.createObjectURL(audioBlob); $("audioPrev").hidden = false;
        $("recBtn").textContent = "🎙️ Yeniden kaydet"; $("recBtn").classList.remove("rec");
        $("recInfo").textContent = "Kayıt hazır (" + Math.round((Date.now() - t0) / 1000) + " sn).";
      };
      recorder.start(500);
      $("recBtn").textContent = "⏹ Kaydı bitir"; $("recBtn").classList.add("rec");
      timer = setInterval(function () { var sec = Math.round((Date.now() - t0) / 1000); $("recInfo").textContent = "Kaydediliyor… " + Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); if (sec >= 300) recorder.stop(); }, 500);
    }).catch(function () { toast("Mikrofona izin verilmedi."); });
  };
  $("fAudio").onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (f.size > MAX_AUDIO_MB * 1048576) { toast("Ses dosyası " + MAX_AUDIO_MB + " MB'tan büyük olamaz."); this.value = ""; return; }
    audioBlob = f; audioExt = (f.name.split(".").pop() || "m4a").toLowerCase().replace(/[^a-z0-9]/g, "") || "m4a";
    $("audioPrev").src = URL.createObjectURL(f); $("audioPrev").hidden = false; $("recInfo").textContent = f.name;
  };
  $("fVideo").onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (f.size > MAX_VIDEO_MB * 1048576) { toast("Video " + MAX_VIDEO_MB + " MB'tan büyük. Daha kısa ya da düşük kaliteli bir video seç."); this.value = ""; return; }
    videoFile = f; var v = $("videoPrev"); v.src = URL.createObjectURL(f); v.hidden = false;
    v.onloadedmetadata = function () { if (v.duration > 185) toast("Uyarı: video 3 dakikadan uzun."); };
  };
  function resetForm() {
    $("fTitle").value = ""; $("fText").value = ""; audioBlob = null; videoFile = null;
    $("audioPrev").hidden = true; $("audioPrev").removeAttribute("src"); $("recInfo").textContent = ""; $("recBtn").textContent = "🎙️ Sesini kaydet";
    $("fVideo").value = ""; $("fAudio").value = ""; $("videoPrev").hidden = true; $("videoPrev").removeAttribute("src");
  }
  function slug(t) {
    var map = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u", "ä": "ae", "ß": "ss" };
    return String(t).toLowerCase().replace(/[çğıöşüâîûäß]/g, function (c) { return map[c]; }).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "icerik";
  }

  $("publishBtn").onclick = function () {
    var title = $("fTitle").value.trim(), text = $("fText").value.trim(), msg = $("pubMsg"), btn = this;
    msg.className = "msg";
    var err = function (t) { msg.className = "msg err"; msg.textContent = t; };
    if (!title) return err("Başlık yaz.");
    if (kind === "short" && !videoFile) return err("Bir video seç.");
    if (kind === "story" && !text && !audioBlob) return err("Hikâyeyi yaz ya da sesini kaydet.");
    var id = slug(title) + "-" + Date.now().toString(36);
    var entry = { id: id, title: title, category: $("fCat").value, lang: $("fLang").value, text: text, createdAt: new Date().toISOString() };
    btn.disabled = true;
    var chain = Promise.resolve();
    if (kind === "story" && audioBlob) chain = chain.then(function () {
      msg.textContent = "Ses yükleniyor…";
      return b64FromBlob(audioBlob).then(function (b) { return gh("PUT", "docs/stories/media/" + id + "." + audioExt, { message: "Ses: " + title, branch: BRANCH, content: b }); })
        .then(function () { entry.audio = "stories/media/" + id + "." + audioExt; });
    });
    if (kind === "short") chain = chain.then(function () {
      msg.textContent = "Video yükleniyor… (büyük videolarda birkaç dakika sürebilir, sayfayı kapatma)";
      var ext = (videoFile.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
      return b64FromBlob(videoFile).then(function (b) { return gh("PUT", "docs/stories/media/" + id + "." + ext, { message: "Video: " + title, branch: BRANCH, content: b }); })
        .then(function () { entry.video = "stories/media/" + id + "." + ext; });
    });
    chain.then(function () {
      msg.textContent = "Kaydediliyor…";
      return writeIndex(function (d) { d.stories = d.stories || []; d.stories.unshift(entry); }, "Yeni içerik: " + title);
    }).then(function () {
      msg.textContent = "✅ Yayınlandı! 1–2 dakika içinde uygulamada görünür.";
      resetForm(); renderAdminList();
    }).catch(function (e) {
      err("Yayınlanamadı: " + (e.conflict ? "çakışma oldu, tekrar dene." : e.message));
    }).then(function () { btn.disabled = false; });
  };

  function renderAdminList() {
    var box = $("adminList"); box.innerHTML = '<p class="hint">Yükleniyor…</p>';
    readIndex().then(function (ix) {
      box.innerHTML = "";
      var list = ix.data.stories || [];
      if (!list.length) { box.appendChild(el("p", "hint", "Henüz içerik yok.")); return; }
      list.forEach(function (s) {
        var c = cat(s.category), row = el("div", "aitem");
        row.appendChild(el("span", "", c.icon));
        var t = el("div", "t", s.title); t.appendChild(el("div", "s", c.name + (s.video ? " · short" : s.audio ? " · sesli hikâye" : " · hikâye") + (s.example ? " · örnek" : "")));
        row.appendChild(t);
        var del = el("button", "ghost", "Sil"); del.type = "button";
        del.onclick = function () {
          if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Emin misin?"; setTimeout(function () { del.dataset.armed = ""; del.textContent = "Sil"; }, 3000); return; }
          del.disabled = true; del.textContent = "Siliniyor…";
          writeIndex(function (d) { d.stories = (d.stories || []).filter(function (x) { return x.id !== s.id; }); }, "Silindi: " + s.title)
            .then(function () {
              return Promise.all([s.audio, s.video].filter(Boolean).map(function (p) {
                var path = "docs/" + p;
                return gh("GET", path).then(function (f) { if (f) return gh("DELETE", path, { message: "Medya silindi: " + s.title, branch: BRANCH, sha: f.sha }); }).catch(function () {});
              }));
            })
            .then(function () { toast("Silindi. 1–2 dakika içinde uygulamadan kalkar."); renderAdminList(); })
            .catch(function (e) { toast("Silinemedi: " + e.message); del.disabled = false; del.textContent = "Sil"; });
        };
        row.appendChild(del); box.appendChild(row);
      });
    }).catch(function (e) { box.innerHTML = ""; box.appendChild(el("p", "msg err", e.message)); });
  }

  route();
  load();
})();
