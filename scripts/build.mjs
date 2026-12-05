// Uygulamanın web içeriğini (www/) hazırlar:
//
//   1. Sitenin sayfaları: InstaCekilis/scripts/build.mjs --app=www  (tüm araçlar, 13 dil)
//   2. Uygulama kabuğu:   src/shell.js (+ ads.js, strings.js) → www/app/shell.js, src/app.css → www/app/app.css
//   3. Android ayarları:  AdMob uygulama kimliği ve sürüm numarası (android/ varsa)
//
//   npm run build   → yalnızca www/
//   npm run sync    → www/ + Android projesine kopyala (npx cap sync android)
//
// Site klasörü varsayılan olarak bu klasörün yanındaki InstaCekilis'tir; başka yerdeyse FEEDZI_SITE ile verin.

import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { STRINGS } from "../src/strings.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.resolve(process.env.FEEDZI_SITE ?? path.join(ROOT, "..", "InstaCekilis"));
const WWW = path.join(ROOT, "www");
const ANDROID_APP = path.join(ROOT, "android", "app");
const VERSION = JSON.parse(await readFile(path.join(ROOT, "package.json"), "utf8")).version;
const ADS = JSON.parse(await readFile(path.join(ROOT, "src", "ads.config.json"), "utf8"));
/** Sitenin dilleri (InstaCekilis/scripts/build.mjs → LANGUAGES ile aynı olmalı). */
const LANGUAGES = ["tr", "en", "de", "el", "es", "fr", "id", "it", "pt", "ro", "ru", "ar", "zh"];

validateStrings();
validateAds();

// 1. Sitenin sayfaları
if (!existsSync(path.join(SITE, "scripts", "build.mjs"))) throw new Error(`Site bulunamadı: ${SITE} (FEEDZI_SITE ile belirtin)`);
execFileSync(process.execPath, [path.join(SITE, "scripts", "build.mjs"), "--strict", `--app=${WWW}`], { cwd: SITE, stdio: "inherit" });

// 2. Uygulama kabuğu
await mkdir(path.join(WWW, "app"), { recursive: true });
await build({
  entryPoints: [path.join(ROOT, "src", "shell.js")],
  outfile: path.join(WWW, "app", "shell.js"),
  bundle: true,
  format: "iife",
  target: ["chrome90"],
  minify: true,
  legalComments: "none",
  define: { __APP_VERSION__: JSON.stringify(VERSION), __ADS_CONFIG__: JSON.stringify(ADS) },
});
await cp(path.join(ROOT, "src", "app.css"), path.join(WWW, "app", "app.css"));
console.log(`✓ Uygulama kabuğu: www/app/shell.js, www/app/app.css (uygulama v${VERSION})`);

// 3. Android ayarları
if (existsSync(ANDROID_APP)) {
  const values = path.join(ANDROID_APP, "src", "main", "res", "values");
  await writeFile(
    path.join(values, "admob.xml"),
    `<?xml version="1.0" encoding="utf-8"?>\n<!-- scripts/build.mjs üretir (src/ads.config.json → appId). Elle düzenlemeyin. -->\n<resources>\n    <string name="admob_app_id" translatable="false">${ADS.appId}</string>\n</resources>\n`,
  );
  const gradlePath = path.join(ANDROID_APP, "build.gradle");
  const gradle = await readFile(gradlePath, "utf8");
  const [major, minor, patch] = VERSION.split(".").map(Number);
  const updated = gradle
    .replace(/versionCode \d+/, `versionCode ${major * 10000 + minor * 100 + patch}`)
    .replace(/versionName "[^"]*"/, `versionName "${VERSION}"`);
  if (updated !== gradle) await writeFile(gradlePath, updated);
  console.log(`✓ Android: sürüm ${VERSION}, AdMob ${ADS.enabled ? "açık" : "kapalı"}${ADS.testing ? " (test reklamları)" : ""}`);
}

/** Her dilde aynı metin anahtarları ve 4 öğretici sayfası olmalı. */
function validateStrings() {
  const reference = Object.keys(STRINGS.tr).sort().join(",");
  for (const lang of LANGUAGES) {
    const strings = STRINGS[lang];
    if (!strings) throw new Error(`src/strings.js: "${lang}" dili eksik`);
    if (Object.keys(strings).sort().join(",") !== reference) throw new Error(`src/strings.js: "${lang}" anahtarları Türkçeyle aynı değil`);
    if (strings.slides.length !== STRINGS.tr.slides.length || strings.slides.some((s) => !s.title || !s.text)) {
      throw new Error(`src/strings.js: "${lang}" öğretici sayfaları eksik`);
    }
  }
}

/** Gerçek reklam kimlikleri girildiyse test kimlikleriyle karışmasın. */
function validateAds() {
  const TEST_PUBLISHER = "ca-app-pub-3940256099942544";
  if (!/^ca-app-pub-\d+~\d+$/.test(ADS.appId)) throw new Error("src/ads.config.json: appId \"ca-app-pub-…~…\" biçiminde olmalı");
  for (const key of ["banner", "interstitial"]) {
    if (!/^ca-app-pub-\d+\/\d+$/.test(ADS[key])) throw new Error(`src/ads.config.json: ${key} "ca-app-pub-…/…" biçiminde olmalı`);
  }
  const usesTestIds = [ADS.appId, ADS.banner, ADS.interstitial].some((id) => id.startsWith(TEST_PUBLISHER));
  if (ADS.enabled && !ADS.testing && usesTestIds) throw new Error("src/ads.config.json: testing false iken Google'ın test kimlikleri kullanılamaz");
}
