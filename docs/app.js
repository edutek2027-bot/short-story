/* Short Story — okuyucu + yönetici. Sunucu yok: hikâyeler GitHub deposunda (docs/stories) durur. */
(function () {
  "use strict";

  // ---------- Ayarlar ----------
  var REPO_OWNER = "edutek2027-bot", REPO_NAME = "short-story", BRANCH = "claude/friendly-brahmagupta-hh5h5j";
  var INDEX_PATH = "docs/stories/index.json";
  var MAX_VIDEO_MB = 40, MAX_AUDIO_MB = 20;
  var CATS = [
    { id: "all", name: "Tümü", icon: "✨", color: "#f4f1ea" },
    { id: "etik", name: "Etik", icon: "⚖️", color: "#2dd4bf" },
    { id: "egitim", name: "Eğitim", icon: "🎓", color: "#60a5fa" },
    { id: "sosyal", name: "Sosyal", icon: "🤝", color: "#fb923c" },
    { id: "dini", name: "Dini ve Ahlaki", icon: "🕊️", color: "#4ade80" }
  ];
  var LANG = { tr: "tr-TR", de: "de-DE", en: "en-US", ar: "ar-SA" };

  var $ = function (id) { return document.getElementById(id); };
  var catById = function (id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return CATS[0]; };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function toast(msg) { var d = el("div", "toast", msg); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

  // =====================================================================
  //  OKUYUCU
  // =====================================================================
  var stories = [], currentCat = store("ss:cat") || "all", io = null;

  function load() {
    $("feed").innerHTML = '<div class="loading">Hikâyeler yükleniyor…</div>';
    return fetch("stories/index.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        stories = (data.stories || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
        renderCats(); renderFeed(); openFromHash();
      })
      .catch(function () { $("feed").innerHTML = '<div class="empty">Hikâyeler yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.</div>'; });
  }

  function renderCats() {
    var nav = $("cats"); nav.innerHTML = "";
    CATS.forEach(function (c) {
      var b = el("button", "", c.icon + " " + c.name); b.type = "button";
      b.setAttribute("aria-pressed", String(c.id === currentCat));
      b.onclick = function () { currentCat = c.id; store("ss:cat", c.id); renderCats(); renderFeed(); $("feed").scrollTop = 0; };
      nav.appendChild(b);
    });
  }

  function renderFeed() {
    stopAll();
    var feed = $("feed"); feed.innerHTML = "";
    if (io) io.disconnect();
    var list = stories.filter(function (s) { return currentCat === "all" || s.category === currentCat; });
    if (!list.length) { feed.appendChild(el("div", "empty", "Bu konuda henüz hikâye yok.")); return; }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var ctl = en.target._ctl; if (!ctl) return;
        if (en.isIntersecting) ctl.enter(); else ctl.leave();
      });
    }, { threshold: 0.6 });
    list.forEach(function (s) { var node = storyNode(s); feed.appendChild(node); io.observe(node); });
  }

  // ---------- Bir hikâye kartı ----------
  function storyNode(s) {
    var cat = catById(s.category), type = s.video ? "video" : (s.audio ? "audio" : "text");
    var root = el("article", "story " + type); root.id = "s-" + s.id; root.style.color = "var(--fg)";
    var bg = el("div", "bg");
    bg.style.background = "radial-gradient(120% 70% at 50% 0%, " + rgba(cat.color, .42) + ", rgba(14,17,28,0) 70%), linear-gradient(180deg, " + rgba(cat.color, .18) + ", #0e111c 75%)";
    root.appendChild(bg);

    var media = null;
    if (type === "video") {
      media = el("video", "media"); media.src = s.video; media.playsInline = true; media.setAttribute("playsinline", "");
      media.preload = "metadata"; media.loop = true; media.muted = true;
      root.appendChild(media); root.appendChild(el("div", "shade"));
    } else if (type === "audio") {
      media = el("audio"); media.src = s.audio; media.preload = "none"; root.appendChild(media);
    }

    var tap = null;
    if (type === "video") {
      tap = el("button", "tapplay"); tap.type = "button"; tap.setAttribute("aria-label", "Oynat / durdur");
      tap.appendChild(el("span", "", "▶")); root.appendChild(tap);
    }

    var body = el("div", "body");
    var chip = el("span", "chip", cat.icon + " " + cat.name); chip.style.color = cat.color; body.appendChild(chip);
    if (type === "audio") { var disc = el("div", "disc", cat.icon); disc.style.color = cat.color; body.appendChild(disc); }
    body.appendChild(el("h2", "", s.title));
    var textBox = null, sentences = [];
    if (s.text) {
      textBox = el("div", "text");
      if (s.lang === "ar") textBox.dir = "rtl";
      sentences = splitSentences(s.text);
      sentences.forEach(function (t, i) {
        var sp = el("span", "", t); sp.dataset.i = i; textBox.appendChild(sp);
      });
      body.appendChild(textBox);
    }
    root.appendChild(body);

    // Alt butonlar
    var actions = el("div", "actions");
    var mainBtn = el("button"); mainBtn.type = "button";
    var shareBtn = el("button"); shareBtn.type = "button";
    shareBtn.appendChild(el("span", "i", "🔗")); shareBtn.appendChild(el("span", "", "Paylaş"));
    actions.appendChild(mainBtn); actions.appendChild(shareBtn); root.appendChild(actions);

    function setMain(icon, label, on) { mainBtn.innerHTML = ""; mainBtn.appendChild(el("span", "i", icon)); mainBtn.appendChild(el("span", "", label)); mainBtn.classList.toggle("on", !!on); }

    var ctl = { playing: false };
    if (type === "video") {
      var setV = function () { setMain(media.muted ? "🔇" : "🔊", media.muted ? "Sesi aç" : "Sesi kapat", !media.muted); };
      setV();
      mainBtn.onclick = function () { media.muted = !media.muted; if (media.paused) media.play().catch(function () {}); setV(); };
      tap.onclick = function () { if (media.paused) { media.play().catch(function () {}); } else media.pause(); };
      media.addEventListener("play", function () { root.classList.add("playing"); });
      media.addEventListener("pause", function () { root.classList.remove("playing"); });
      ctl.enter = function () { stopAll(root); media.play().catch(function () {}); };
      ctl.leave = function () { media.pause(); };
      ctl.stop = function () { media.pause(); };
    } else if (type === "audio") {
      var setA = function () { setMain(media.paused ? "▶" : "⏸", media.paused ? "Dinle" : "Durdur", !media.paused); root.classList.toggle("playing", !media.paused); };
      setA();
      mainBtn.onclick = function () { if (media.paused) { stopAll(root); media.play().catch(function () { toast("Ses çalınamadı."); }); } else media.pause(); };
      media.addEventListener("play", setA); media.addEventListener("pause", setA); media.addEventListener("ended", setA);
      ctl.enter = function () {}; ctl.leave = function () { media.pause(); }; ctl.stop = function () { media.pause(); };
    } else {
      var hasTTS = "speechSynthesis" in window;
      var setT = function (on) { setMain(on ? "⏹" : "🔊", on ? "Durdur" : "Sesli dinle", on); };
      setT(false);
      if (!hasTTS) mainBtn.hidden = true;
      mainBtn.onclick = function () {
        if (ctl.playing) { ctl.stop(); return; }
        stopAll(root); ctl.playing = true; setT(true);
        readAloud(sentences, s.lang, textBox, function () { ctl.playing = false; setT(false); });
      };
      ctl.enter = function () {}; ctl.leave = function () { if (ctl.playing) ctl.stop(); };
      ctl.stop = function () { ttsToken++; try { speechSynthesis.cancel(); } catch (e) {} ctl.playing = false; setT(false); clearHL(textBox); };
    }
    shareBtn.onclick = function () { shareStory(s); };
    root._ctl = ctl;
    return root;
  }

  function stopAll(except) {
    var nodes = document.querySelectorAll(".story");
    for (var i = 0; i < nodes.length; i++) if (nodes[i] !== except && nodes[i]._ctl && nodes[i]._ctl.stop) nodes[i]._ctl.stop();
  }

  function splitSentences(text) {
    var parts = String(text).match(/[^.!?…\n]+[.!?…]*["”»]?\s*|\n+/g);
    return parts && parts.length ? parts : [String(text)];
  }

  // ---------- Sesli okuma (cihazın kendi sesi) ----------
  var ttsToken = 0;
  function pickVoice(code) {
    var vs = speechSynthesis.getVoices(), lc = code.toLowerCase(), base = lc.slice(0, 2);
    for (var i = 0; i < vs.length; i++) if ((vs[i].lang || "").toLowerCase().replace("_", "-") === lc) return vs[i];
    for (var j = 0; j < vs.length; j++) if ((vs[j].lang || "").toLowerCase().indexOf(base) === 0) return vs[j];
    return null;
  }
  function clearHL(box) { if (!box) return; var h = box.querySelectorAll(".sp"); for (var i = 0; i < h.length; i++) h[i].classList.remove("sp"); }
  function readAloud(sentences, lang, box, done) {
    var my = ++ttsToken, code = LANG[lang] || "tr-TR", i = 0;
    try { speechSynthesis.cancel(); } catch (e) {}
    function next() {
      if (my !== ttsToken) return;
      while (i < sentences.length && !sentences[i].trim()) i++;
      if (i >= sentences.length) { clearHL(box); done(); return; }
      clearHL(box);
      var span = box && box.querySelector('[data-i="' + i + '"]');
      if (span) { span.classList.add("sp"); var top = span.offsetTop - box.offsetTop - 40; box.scrollTo({ top: top, behavior: "smooth" }); }
      var u = new SpeechSynthesisUtterance(sentences[i].trim()); u.lang = code;
      var v = pickVoice(code); if (v) u.voice = v;
      u.rate = 0.95; i++;
      u.onend = next; u.onerror = function (e) { if (e.error === "interrupted" || e.error === "canceled") return; next(); };
      speechSynthesis.speak(u);
    }
    next();
  }
  if ("speechSynthesis" in window) { speechSynthesis.getVoices(); }

  // ---------- Paylaş ----------
  function shareStory(s) {
    var url = location.origin + location.pathname + "#s-" + s.id;
    if (navigator.share) { navigator.share({ title: s.title, text: s.title + " — Short Story", url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("Link kopyalandı."); }, function () { prompt0(url); });
    else prompt0(url);
  }
  function prompt0(url) { toast(url); }

  function openFromHash() {
    var m = /^#s-(.+)$/.exec(location.hash); if (!m) return;
    var id = decodeURIComponent(m[1]);
    if (currentCat !== "all") { currentCat = "all"; renderCats(); renderFeed(); }
    var node = document.getElementById("s-" + id); if (node) node.scrollIntoView();
  }

  // ---------- Ana ekrana ekle ipucu ----------
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; showInstall(); });
  function isStandalone() { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; }
  function showInstall() {
    if (isStandalone() || store("ss:noInstall")) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (deferredPrompt) { $("installText").textContent = "Short Story'yi ana ekranına ekle, uygulama gibi açılsın."; $("installBtn").hidden = false; }
    else if (ios) { $("installText").textContent = "Uygulama gibi kullanmak için: alttaki Paylaş ⬆️ düğmesine dokun → \"Ana Ekrana Ekle\"."; $("installBtn").hidden = true; }
    else return;
    $("installTip").hidden = false;
  }
  $("installBtn").onclick = function () { if (!deferredPrompt) return; deferredPrompt.prompt(); deferredPrompt = null; $("installTip").hidden = true; };
  $("installClose").onclick = function () { $("installTip").hidden = true; store("ss:noInstall", "1"); };
  setTimeout(showInstall, 2500);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});

  // =====================================================================
  //  YÖNETİCİ  (adres sonuna #yonetici yazılınca açılır)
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

  var audioBlob = null, audioExt = "webm", videoFile = null, recorder = null, recStream = null;

  function showAdmin(on) {
    $("viewer").hidden = on; $("admin").hidden = !on; document.title = on ? "Yönetici — Short Story" : "Short Story";
    if (on) { stopAll(); refreshAdmin(); }
  }
  function refreshAdmin() {
    var logged = !!token();
    $("loginBox").hidden = logged; $("formBox").hidden = !logged; $("listBox").hidden = !logged;
    if (logged) renderAdminList();
  }

  // Konu listesi
  CATS.forEach(function (c) { if (c.id === "all") return; var o = el("option", "", c.icon + " " + c.name); o.value = c.id; $("fCat").appendChild(o); });

  $("loginBtn").onclick = function () {
    var t = $("token").value.trim(); if (!t) return;
    store("ss:token", t); $("loginMsg").className = "msg"; $("loginMsg").textContent = "Kontrol ediliyor…";
    gh("GET", INDEX_PATH).then(function () { $("token").value = ""; $("loginMsg").textContent = ""; refreshAdmin(); })
      .catch(function (e) { store("ss:token", null); $("loginMsg").className = "msg err"; $("loginMsg").textContent = e.message; });
  };
  $("logoutBtn").onclick = function () { store("ss:token", null); refreshAdmin(); };

  // Ses kaydı
  $("recBtn").onclick = function () {
    if (recorder && recorder.state === "recording") { recorder.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast("Bu cihaz ses kaydını desteklemiyor; ses dosyası seçebilirsin."); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      recStream = stream;
      var type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || "";
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      var chunks = [], t0 = Date.now(), timer;
      recorder.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = function () {
        clearInterval(timer); recStream.getTracks().forEach(function (t) { t.stop(); });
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
    videoFile = f; var v = $("videoPrev"); v.src = URL.createObjectURL(f); v.hidden = false; $("clearVideo").hidden = false;
    v.onloadedmetadata = function () { if (v.duration > 185) toast("Uyarı: video 3 dakikadan uzun."); };
  };
  $("clearVideo").onclick = function () { videoFile = null; $("fVideo").value = ""; $("videoPrev").hidden = true; $("videoPrev").removeAttribute("src"); this.hidden = true; };

  function slug(t) {
    var map = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u", "ä": "ae", "ß": "ss" };
    return String(t).toLowerCase().replace(/[çğıöşüâîûäß]/g, function (c) { return map[c]; }).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "hikaye";
  }

  $("publishBtn").onclick = function () {
    var title = $("fTitle").value.trim(), text = $("fText").value.trim(), msg = $("pubMsg"), btn = this;
    msg.className = "msg";
    if (!title) { msg.className = "msg err"; msg.textContent = "Başlık yaz."; return; }
    if (!text && !audioBlob && !videoFile) { msg.className = "msg err"; msg.textContent = "Metin yaz, ses kaydet ya da video seç."; return; }
    var id = slug(title) + "-" + Date.now().toString(36);
    var story = { id: id, title: title, category: $("fCat").value, lang: $("fLang").value, text: text, createdAt: new Date().toISOString() };
    btn.disabled = true;
    var chain = Promise.resolve();
    if (audioBlob) chain = chain.then(function () {
      msg.textContent = "Ses yükleniyor…";
      return b64FromBlob(audioBlob).then(function (b) { return gh("PUT", "docs/stories/media/" + id + "." + audioExt, { message: "Ses: " + title, branch: BRANCH, content: b }); })
        .then(function () { story.audio = "stories/media/" + id + "." + audioExt; });
    });
    if (videoFile) chain = chain.then(function () {
      msg.textContent = "Video yükleniyor… (büyük videolarda birkaç dakika sürebilir, sayfayı kapatma)";
      var ext = (videoFile.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
      return b64FromBlob(videoFile).then(function (b) { return gh("PUT", "docs/stories/media/" + id + "." + ext, { message: "Video: " + title, branch: BRANCH, content: b }); })
        .then(function () { story.video = "stories/media/" + id + "." + ext; });
    });
    chain.then(function () {
      msg.textContent = "Hikâye kaydediliyor…";
      return writeIndex(function (d) { d.stories = d.stories || []; d.stories.unshift(story); }, "Yeni hikâye: " + title);
    }).then(function () {
      msg.textContent = "✅ Yayınlandı! 1–2 dakika içinde uygulamada görünür.";
      $("fTitle").value = ""; $("fText").value = ""; audioBlob = null; $("audioPrev").hidden = true; $("recInfo").textContent = ""; $("recBtn").textContent = "🎙️ Sesini kaydet";
      $("clearVideo").onclick.call($("clearVideo"));
      renderAdminList();
    }).catch(function (e) {
      msg.className = "msg err"; msg.textContent = "Yayınlanamadı: " + (e.conflict ? "çakışma oldu, tekrar dene." : e.message);
    }).then(function () { btn.disabled = false; });
  };

  function renderAdminList() {
    var box = $("adminList"); box.innerHTML = '<p class="hint">Yükleniyor…</p>';
    readIndex().then(function (ix) {
      box.innerHTML = "";
      var list = ix.data.stories || [];
      if (!list.length) { box.appendChild(el("p", "hint", "Henüz hikâye yok.")); return; }
      list.forEach(function (s) {
        var c = catById(s.category), row = el("div", "aitem");
        row.appendChild(el("span", "", c.icon));
        var t = el("div", "t", s.title); t.appendChild(el("div", "s", c.name + (s.video ? " · video" : s.audio ? " · ses" : " · yazı") + (s.example ? " · örnek" : "")));
        row.appendChild(t);
        var del = el("button", "ghost", "Sil"); del.type = "button";
        del.onclick = function () {
          if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Emin misin?"; setTimeout(function () { del.dataset.armed = ""; del.textContent = "Sil"; }, 3000); return; }
          del.disabled = true; del.textContent = "Siliniyor…";
          writeIndex(function (d) { d.stories = (d.stories || []).filter(function (x) { return x.id !== s.id; }); }, "Hikâye silindi: " + s.title)
            .then(function () {
              var files = [s.audio, s.video].filter(Boolean);
              return Promise.all(files.map(function (p) {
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

  // ---------- Yönlendirme ----------
  function route() {
    if (location.hash === "#yonetici") { showAdmin(true); return; }
    if (!$("admin").hidden) { showAdmin(false); }
    openFromHash();
  }
  window.addEventListener("hashchange", route);
  if (location.hash === "#yonetici") showAdmin(true);
  load();
})();
