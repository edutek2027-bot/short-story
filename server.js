// Kısa Hikâye (Shorts) — basit Node sunucusu
// Hikâye metnini Claude ile "sahnelere" (storyboard) böler, statik dosyaları sunar.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = join(import.meta.dirname, "public");
const MAX_SECONDS = 180; // en fazla 3 dakika
const WORDS_PER_SECOND = 2.2; // Türkçe anlatım hızı (yaklaşık)

const hasKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const client = hasKey ? new Anthropic() : null;

const STORYBOARD_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "scenes"],
  properties: {
    title: { type: "string" },
    scenes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["narration", "emoji", "background", "mood", "motion", "caption"],
        properties: {
          narration: { type: "string", description: "Seslendirilecek metin (1-3 cümle)" },
          caption: { type: "string", description: "Ekranda büyük yazılacak kısa başlık (en fazla 5 kelime)" },
          emoji: { type: "string", description: "Sahneyi temsil eden 1-3 emoji" },
          background: {
            type: "array",
            items: { type: "string", description: "Hex renk, ör. #1e3a8a" },
            description: "Arka plan gradyanı için 2 renk",
          },
          mood: { type: "string", enum: ["calm", "happy", "tense", "sad", "mysterious", "epic"] },
          motion: { type: "string", enum: ["zoomIn", "zoomOut", "panLeft", "panRight", "float", "shake"] },
        },
      },
    },
  },
};

function systemPrompt(maxSeconds) {
  const maxWords = Math.round(maxSeconds * WORDS_PER_SECOND);
  return `Sen dikey (9:16) "shorts" videoları için hikâye yönetmenisin.
Kullanıcının anlattığı hikâyeyi, seslendirilecek kısa bir video senaryosuna dönüştür.
Kurallar:
- Hikâyenin dilinde yaz (genelde Türkçe).
- Toplam anlatım en fazla ${maxWords} kelime olsun (≈${maxSeconds} saniye). Gerekirse özetle ama hikâyenin ruhunu koru.
- 4 ile 14 arası sahne üret. Her sahnenin "narration" alanı 1-3 kısa, akıcı cümle olsun.
- İlk sahne merak uyandıran bir "kanca" (hook) olsun; son sahne güçlü bir kapanış.
- Renkleri sahnenin duygusuna göre seç; emoji'ler sahneyi görsel olarak anlatsın.`;
}

async function storyboardWithClaude(story, maxSeconds) {
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema: STORYBOARD_SCHEMA },
    },
    system: systemPrompt(maxSeconds),
    messages: [{ role: "user", content: `Hikâyem:\n\n${story}` }],
  });
  if (response.stop_reason === "refusal") throw new Error("Model bu hikâyeyi işlemeyi reddetti.");
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return JSON.parse(text);
}

// API anahtarı yoksa: cümlelere bölen basit yerel storyboard
const PALETTES = [
  ["#0f172a", "#7c3aed"], ["#1e3a8a", "#06b6d4"], ["#7f1d1d", "#f59e0b"],
  ["#064e3b", "#84cc16"], ["#312e81", "#ec4899"], ["#111827", "#ef4444"],
];
const MOTIONS = ["zoomIn", "panLeft", "zoomOut", "panRight", "float"];
function storyboardLocal(story, maxSeconds) {
  const maxWords = Math.round(maxSeconds * WORDS_PER_SECOND);
  const words = story.trim().split(/\s+/).slice(0, maxWords).join(" ");
  const sentences = words.match(/[^.!?…]+[.!?…]*/g) || [words];
  const scenes = [];
  for (let i = 0; i < sentences.length; i += 2) {
    const narration = sentences.slice(i, i + 2).join(" ").trim();
    if (!narration) continue;
    const n = scenes.length;
    scenes.push({
      narration,
      caption: narration.split(/\s+/).slice(0, 4).join(" "),
      emoji: ["📖", "✨", "🌙", "🔥", "🌊", "🌟", "🎭"][n % 7],
      background: PALETTES[n % PALETTES.length],
      mood: "calm",
      motion: MOTIONS[n % MOTIONS.length],
    });
  }
  return { title: story.trim().split(/\s+/).slice(0, 5).join(" "), scenes };
}

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => { data += c; if (data.length > 200_000) reject(new Error("too large")); });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "POST" && req.url === "/api/storyboard") {
      const { story, maxSeconds } = JSON.parse(await readBody(req));
      if (!story || story.trim().length < 10) {
        res.writeHead(400, { "content-type": "application/json" });
        return res.end(JSON.stringify({ error: "Hikâye çok kısa." }));
      }
      const secs = Math.min(Math.max(Number(maxSeconds) || 60, 15), MAX_SECONDS);
      let board, source;
      if (client) {
        try { board = await storyboardWithClaude(story, secs); source = "claude"; }
        catch (e) {
          if (e instanceof Anthropic.AuthenticationError) console.error("API anahtarı geçersiz.");
          else console.error("Claude hatası:", e.message);
          board = storyboardLocal(story, secs); source = "local";
        }
      } else { board = storyboardLocal(story, secs); source = "local"; }
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ...board, source }));
    }

    // statik dosyalar
    const urlPath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
    const filePath = normalize(join(PUBLIC_DIR, urlPath));
    if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end(); }
    const file = await readFile(filePath);
    res.writeHead(200, { "content-type": MIME[extname(filePath)] || "application/octet-stream" });
    res.end(file);
  } catch (e) {
    res.writeHead(e.code === "ENOENT" ? 404 : 500);
    res.end(e.code === "ENOENT" ? "Bulunamadı" : "Sunucu hatası");
  }
});

server.listen(PORT, () => {
  console.log(`Kısa Hikâye çalışıyor: http://localhost:${PORT}`);
  if (!client) console.log("Not: ANTHROPIC_API_KEY yok — basit yerel sahneleme kullanılacak.");
});
