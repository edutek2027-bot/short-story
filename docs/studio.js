/* Stories — Kurucu stüdyosu (uygulamadan ayrı sayfa). */
(function () {
  "use strict";
  var REPO_OWNER = "edutek2027-bot", REPO_NAME = "short-story", BRANCH = "claude/friendly-brahmagupta-hh5h5j";
  var INDEX_PATH = "docs/stories/index.json";
  var MAX_VIDEO_MB = 40, MAX_AUDIO_MB = 20;
  var CATS = [
    { id: "etik", icon: "⚖️", name: { tr: "Etik" } },
    { id: "egitim", icon: "🎓", name: { tr: "Eğitim" } },
    { id: "sosyal", icon: "🤝", name: { tr: "Sosyal" } },
    { id: "dini", icon: "🕊️", name: { tr: "Dini ve Ahlaki" } }
  ];
  var LANGNAME = { tr: "Türkçe", de: "Deutsch", en: "English", ar: "العربية" };
  var $ = function (id) { return document.getElementById(id); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return { id: id, icon: "📖", name: { tr: id } }; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function toast(msg) { var d = el("div", "toast", msg); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }

  // =====================================================================
  //  KURUCU STÜDYOSU  (#yonetici)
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
  CATS.forEach(function (c) { var o = el("option", "", c.icon + " " + c.name.tr); o.value = c.id; $("fCat").appendChild(o); });
  function setKind(k) {
    kind = k;
    var bs = document.querySelectorAll(".kind button"); for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].dataset.kind === k));
    $("videoField").hidden = k !== "short"; $("audioField").hidden = k !== "story";
    $("textLabel").textContent = k === "short" ? "Açıklama (isteğe bağlı)" : "Hikâye metni";
    $("fText").rows = k === "short" ? 3 : 9;
    $("kindHint").textContent = k === "short"
      ? "Kısa dikey video yükle. Shorts bölümünde tam ekran oynar."
      : "Yazı olarak yaz; istersen kendi sesinle de anlat. Hikâyeler bölümünde okunur ve dinlenir, Shorts bölümünde animasyonlu oynar.";
  }
  document.querySelectorAll(".kind button").forEach(function (b) { b.onclick = function () { setKind(b.dataset.kind); }; });
  setKind("story");

  function refreshAdmin() {
    var logged = !!token();
    $("loginBox").hidden = logged; $("formBox").hidden = !logged; $("listBox").hidden = !logged; $("mailBox").hidden = !logged;
    if (logged) renderAdminList();
  }
  $("loginBtn").onclick = function () {
    var tk = $("token").value.trim(); if (!tk) return;
    store("ss:token", tk); $("loginMsg").className = "msg"; $("loginMsg").textContent = "Kontrol ediliyor…";
    gh("GET", INDEX_PATH).then(function () { $("token").value = ""; $("loginMsg").textContent = ""; refreshAdmin(); })
      .catch(function (e) { store("ss:token", null); $("loginMsg").className = "msg err"; $("loginMsg").textContent = e.message; });
  };
  $("logoutBtn").onclick = function () { store("ss:token", null); refreshAdmin(); };

  $("recBtn").onclick = function () {
    if (recorder && recorder.state === "recording") { recorder.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast("Bu cihaz ses kaydını desteklemiyor; ses dosyası seçebilirsin."); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].filter(function (x) { return MediaRecorder.isTypeSupported(x); })[0] || "";
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      var chunks = [], t0 = Date.now(), timer;
      recorder.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = function () {
        clearInterval(timer); stream.getTracks().forEach(function (x) { x.stop(); });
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
  function slug(s) {
    var map = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u", "ä": "ae", "ß": "ss" };
    return String(s).toLowerCase().replace(/[çğıöşüâîûäß]/g, function (ch) { return map[ch]; }).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "icerik";
  }

  $("publishBtn").onclick = function () {
    var title = $("fTitle").value.trim(), text = $("fText").value.trim(), msg = $("pubMsg"), btn = this;
    msg.className = "msg";
    var err = function (x) { msg.className = "msg err"; msg.textContent = x; };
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
        var tt = el("div", "t", s.title); tt.appendChild(el("div", "s", c.name.tr + " · " + (LANGNAME[s.lang] || s.lang) + (s.video ? " · short" : s.audio ? " · sesli" : "") + (s.example ? " · örnek" : "")));
        row.appendChild(tt);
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

  $("mailSave").onclick = function () {
    var v = $("mailInput").value.trim(), m = $("mailMsg");
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { m.className = "msg err"; m.textContent = "Geçerli bir e-posta yaz."; return; }
    m.className = "msg"; m.textContent = "Kaydediliyor…";
    writeIndex(function (d) { if (v) d.submitEmail = v; else delete d.submitEmail; }, "Gönderim e-postası güncellendi")
      .then(function () { m.textContent = "✅ Kaydedildi. 1–2 dakika içinde geçerli olur."; })
      .catch(function (e) { m.className = "msg err"; m.textContent = e.message; });
  };
  var _ra = renderAdminList;
  renderAdminList = function () { readIndex().then(function (ix) { if (!$("mailInput").value) $("mailInput").value = ix.data.submitEmail || ""; }).catch(function () {}); _ra(); };
  refreshAdmin();
})();
