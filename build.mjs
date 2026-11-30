// docs/index.html'i src/'den üretir; kodu eski tarayıcılar (Safari 11+) için dönüştürür.
import { transform } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
const src = await readFile("src/app.js", "utf8");
const { code } = await transform(src, { target: ["safari11", "chrome64", "firefox60"], loader: "js", charset: "utf8" });
const tpl = await readFile("src/index.template.html", "utf8");
await writeFile("docs/index.html", tpl.replace("/*APP*/", () => code));
// Telefon uygulaması için Capacitor köprüsü (web'de zararsız)
await writeFile("docs/capacitor.js", await readFile("node_modules/@capacitor/core/dist/capacitor.js"));
console.log("docs/index.html hazır");
