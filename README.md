# 📖 Kısa Hikâye — Hikâyeden "Shorts" Videoya

## ▶️ [UYGULAMAYI AÇ → edutek2027-bot.github.io/short-story](https://edutek2027-bot.github.io/short-story/)

Sen hikâyeni anlatırsın (yazarak ya da sesle), uygulama onu **en fazla 3 dakikalık dikey (9:16) bir videoya** dönüştürür:
sahneler, renkli arka planlar, emojiler, kamera hareketleri, kelime kelime vurgulanan altyazı ve sesli anlatım.


## Nasıl çalışır?

1. **Anlat** — ＋ butonu → hikâyeni yaz veya 🎙️ ile sesli anlat (tarayıcının konuşma tanıma özelliği, Türkçe).
2. **Sahneleme** — Sunucu hikâyeyi Claude'a gönderir; Claude onu süreye uygun (30 sn – 3 dk) bir
   senaryoya çevirir: kanca ile başlayan 4–14 sahne, her sahne için anlatım metni, başlık, emoji, renk, duygu ve kamera hareketi.
3. **Oynat** — Video tarayıcıda canvas üzerinde canlı çizilir, metin tarayıcının sesiyle okunur.
4. **Akış** — Hikâyeler shorts gibi dikey kaydırılan bir akışta saklanır; ekrana gelen otomatik oynar.
5. **İndir** — ⬇️ ile video `.webm` olarak indirilir.

## Çalıştırma

```bash
npm install
```

```bash
ANTHROPIC_API_KEY=sk-ant-... npm start
```

Sonra http://localhost:3000 adresini aç. API anahtarı olmadan da çalışır; o zaman hikâye basitçe cümlelere bölünür.

## Dosyalar

- `server.js` — statik dosya sunucusu + `/api/storyboard` (Claude ile sahneleme, yapılandırılmış JSON çıktı)
- `public/app.js` — anlatım paneli, canvas oynatıcı, seslendirme, akış, WebM kaydı
- `public/style.css`, `public/index.html` — arayüz

## Sınırlamalar ve sonraki adımlar

- İndirilen videoda **ses yok** (tarayıcı TTS'i kaydedilemiyor). Çözüm: sunucuda bir TTS servisiyle ses üretip `ffmpeg` ile MP4'e birleştirmek.
- Görseller emoji + gradyan. Bir görsel üretim servisi eklenirse her sahneye gerçek resim konabilir.
- Hikâyeler sadece tarayıcıda (localStorage) saklanıyor; paylaşım için veritabanı + kullanıcı hesabı gerekir.

## Web'de yayın (GitHub Pages) — yapay zekâsız sürüm

`docs/index.html` tek dosyalık, sunucusuz ve yapay zekâ kullanmayan uygulamadır: https://edutek2027-bot.github.io/short-story/

- **Diller:** Türkçe, Almanca, İngilizce (arayüz + hikâye dili; seslendirme ve konuşma tanıma seçilen dilde).
- **🎙️ Anlat ve kaydet:** Mikrofona en fazla 3 dk anlatırsın; sesin videoya girer, söylediklerin (tarayıcının konuşma tanımasıyla) altyazı olur.
- **✍️ Yaz:** Metin yazılır, cihazın okuma sesiyle oynatılır (indirilen videoda ses olmaz).
- **Sahneleme kurallarla yapılır:** cümlelere bölme + her dil için kelime sözlüğü (ör. "kedi/Katze/cat" → 🐱) ve duygu kelimeleri (korku → koyu kırmızı, sallanan kamera).
- **✏️ Düzenle:** sahne metni, emoji ve sahneye kendi fotoğrafını ekleme.
- **⬇️ İndir:** video (sesli kayıtlarda sesiyle) WebM/MP4 olarak indirilir.
- Hikâyeler sadece o cihazda (IndexedDB) saklanır.

Claude ile sahneleme yapan sürüm: `artifact/kisa-hikaye.html` (claude.ai'de çalışır), `server.js` (API anahtarıyla yerel sunucu).
