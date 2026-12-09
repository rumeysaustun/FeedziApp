// Feedzi Android uygulamasının kabuğu.
//
// Sayfalar sitenin kendisidir (InstaCekilis, `build.mjs --app` ile üretilir) ve uygulamanın içinden
// açılır. Bu betik her sayfanın <head>'inde, sitenin modüllerinden önce çalışır ve şunları ekler:
//
//   köprü        window.FeedziApp: dosya kaydetme, paylaşma, panoya kopyalama (site: public/js/platform.js)
//   açılış       ilk açılışta cihaz dili, öğretici (onboarding)
//   gezinme      alt sekme çubuğu, "Menü" paneli (tüm araçlar, dil, tema, yardım), Android geri tuşu
//   giriş        Instagram / Facebook girişi telefonun tarayıcısında açılır, sonuç uygulamaya döner
//   dokunuş      ana butonlarda hafif titreşim, durum çubuğu rengi, internet yok uyarısı
//   puanlama     birkaç başarılı çekilişten sonra Google Play'in uygulama içi puanlama penceresi
//   reklam       AdMob (ads.js; src/ads.config.json kapalıysa hiçbir şey yapmaz)
//
// Sayfanın bilgileri (dil, sayfa, araçların adresleri) derlemede #app-nav'a yazılır.

import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Clipboard } from "@capacitor/clipboard";
import { Capacitor, CapacitorCookies, registerPlugin, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Share } from "@capacitor/share";
import { SplashScreen } from "@capacitor/splash-screen";
import { createAds } from "./ads.js";
import { STRINGS } from "./strings.js";

/** Paylaşılan bağlantıların ve API'nin adresi. Tarayıcıda önizlerken (geliştirme) bulunulan site. */
const SITE = Capacitor.isNativePlatform() ? "https://heyfeedzi.com" : location.origin;
const APP_ID = "com.goosetroublestudio.feedzi";
const PLAY_URL = `https://play.google.com/store/apps/details?id=${APP_ID}`;
const APP_VERSION = __APP_VERSION__;

const KEYS = {
  lang: "feedzi.app.lang",
  onboarded: "feedzi.app.onboarded",
  started: "feedzi.app.started",
  login: "feedzi.app.login",
  theme: "feedzi.theme", // sitenin tema anahtarı (public/js/nav.js)
  review: "feedzi.app.review",
};
const LOGIN_PREFIX = { instagram: "ig", facebook: "fb", threads: "th" };
const LOGIN_MAX_AGE_MS = 15 * 60 * 1000;
const TABS = ["home", "instagram", "list", "wheel"];
const MENU_TOOLS = ["instagram", "youtube", "facebook", "multi", "list", "wheel", "yesno", "teams", "numbers", "coin", "dice", "color", "image", "fonts"];

const nav = readNav();
const text = STRINGS[nav?.lang] ?? STRINGS.en;
const ads = createAds({ native: Capacitor.isNativePlatform() });
/** Uygulamanın kendi eklentisi: android/app/src/main/java/…/InAppReviewPlugin.java */
const InAppReview = registerPlugin("InAppReview");

document.documentElement.dataset.app = "android";

/* ================================================================ Köprü (site: public/js/platform.js) */

window.FeedziApp = {
  origin: SITE,

  /** Dosyayı uygulamanın geçici klasörüne yazar ve telefonun "kaydet / paylaş" menüsünü açar. */
  async saveFile(filename, blob) {
    if (!Capacitor.isNativePlatform()) return downloadInBrowser(filename, blob);
    const { uri } = await Filesystem.writeFile({ path: filename, data: await toBase64(blob), directory: Directory.Cache });
    await shareSafely({ title: filename, files: [uri], dialogTitle: filename });
  },

  /** Bağlantıyı telefonun paylaşım menüsüyle paylaşır. */
  share({ url, title }) {
    return shareSafely({ title, url, dialogTitle: title });
  },

  copyText(value) {
    return Capacitor.isNativePlatform() ? Clipboard.write({ string: value }) : navigator.clipboard.writeText(value);
  },
};

/* ================================================================ Açılış */

if (nav) {
  if (!redirectToSavedLanguage()) {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  }
}

/**
 * Uygulama her açıldığında Türkçe ana sayfadan başlar (www/index.html). Kullanıcının dili başkaysa
 * (seçtiği ya da cihazın dili) o dilin ana sayfasına geçilir. Yönlendirme yapıldıysa true döner.
 */
function redirectToSavedLanguage() {
  if (read(sessionStorage, KEYS.started)) return false;
  write(sessionStorage, KEYS.started, "1");
  if (nav.page !== "home") return false;
  const wanted = read(localStorage, KEYS.lang) || deviceLanguage();
  const target = nav.languages.find((l) => l.lang === wanted);
  if (!target || target.lang === nav.lang) return false;
  location.replace(target.home);
  return true;
}

function deviceLanguage() {
  const codes = (navigator.languages?.length ? navigator.languages : [navigator.language]).map((c) => String(c).toLowerCase().split("-")[0]);
  return codes.find((code) => nav.languages.some((l) => l.lang === code)) ?? "en";
}

function start() {
  buildTabBar();
  interceptLinks();
  watchTheme();
  watchConnection();
  addHaptics();
  if (Capacitor.isNativePlatform()) {
    watchDraws();
    App.addListener("backButton", onBack);
    App.addListener("appUrlOpen", ({ url }) => finishLogin(url));
    App.getLaunchUrl().then((launch) => launch?.url && finishLogin(launch.url));
    SplashScreen.hide().catch(() => {});
  }
  if (!read(localStorage, KEYS.onboarded)) openOnboarding();
  else ads.start(nav.page);
}

/* ================================================================ Puanlama */

// Kişi birkaç çekilişi başarıyla bitirince (memnunken) Google Play'in uygulama içi puanlama penceresi istenir.
// Site her çekilişten sonra "feedzi:draw" olayını yayar (InstaCekilis: public/js/history.js → saveDraw).
// Pencerenin gerçekten açılıp açılmayacağına Google karar verir (kendi kotası var); hata verirse sessizce geçilir.
const REVIEW_AFTER_DRAWS = 3;
const REVIEW_EVERY_MS = 120 * 24 * 60 * 60 * 1000; // en fazla 4 ayda bir
const REVIEW_DELAY_MS = 2500; // önce kazanan ekranı ve konfeti görünsün

function watchDraws() {
  addEventListener("feedzi:draw", () => {
    let state;
    try {
      state = JSON.parse(read(localStorage, KEYS.review) || "null");
    } catch {
      state = null;
    }
    const draws = (Number(state?.draws) || 0) + 1;
    const askedAt = Number(state?.askedAt) || 0;
    const due = draws >= REVIEW_AFTER_DRAWS && Date.now() - askedAt > REVIEW_EVERY_MS;
    write(localStorage, KEYS.review, JSON.stringify(due ? { draws: 0, askedAt: Date.now() } : { draws, askedAt }));
    if (due) setTimeout(() => InAppReview.requestReview().catch(() => {}), REVIEW_DELAY_MS);
  });
}

/* ================================================================ Alt sekme çubuğu */

function buildTabBar() {
  const bar = el("nav", { className: "app-tabs", ariaLabel: text.menu });
  for (const id of TABS) {
    const page = nav.pages[id];
    const link = el("a", { className: "app-tab", href: page.href });
    link.dataset.theme = page.theme;
    if (id === nav.page) link.setAttribute("aria-current", "page");
    link.append(icon(page.icon), el("span", { textContent: page.short }));
    bar.append(link);
  }
  const more = el("button", { className: "app-tab", type: "button" });
  more.setAttribute("aria-haspopup", "dialog");
  more.append(icon('<path d="M4 7h16M4 12h16M4 17h16"/>'), el("span", { textContent: text.menu }));
  more.addEventListener("click", openMenu);
  bar.append(more);
  document.body.append(bar);
  document.body.classList.add("has-app-tabs");
}

/* ================================================================ Menü paneli */

let menu = null;

function openMenu() {
  menu ??= buildMenu();
  menu.showModal();
  ads.hideBanner();
}

function closeMenu() {
  menu?.close();
}

function buildMenu() {
  const dialog = el("dialog", { className: "app-sheet" });
  dialog.setAttribute("aria-label", text.menu);
  const sheet = el("div", { className: "app-sheet-body" });

  const head = el("div", { className: "app-sheet-head" });
  const close = el("button", { className: "app-icon-btn", type: "button", ariaLabel: text.close });
  close.append(icon('<path d="M6 6l12 12M18 6 6 18"/>'));
  close.addEventListener("click", closeMenu);
  head.append(el("h2", { textContent: text.menu }), close);

  // Tüm araçlar
  const tools = el("div", { className: "app-tool-grid" });
  for (const id of MENU_TOOLS) {
    const page = nav.pages[id];
    const link = el("a", { className: "app-tool", href: page.href });
    link.dataset.theme = page.theme;
    if (id === nav.page) link.setAttribute("aria-current", "page");
    link.append(el("span", { className: "app-tool-icon" }, [icon(page.icon)]), el("span", { textContent: page.name }));
    tools.append(link);
  }
  // Geçmiş çekilişlerim: bu cihazda yapılan kanıtlı çekilişler (site: public/js/history.js).
  const historyPage = nav.pages.history;
  if (historyPage) {
    const link = el("a", { className: "app-tool app-tool-wide", href: historyPage.href });
    if (nav.page === "history") link.setAttribute("aria-current", "page");
    link.append(el("span", { className: "app-tool-icon" }, [icon(historyPage.icon)]), el("span", { textContent: historyPage.name }));
    tools.append(link);
  }

  // Ayarlar: dil ve tema
  const language = el("select", { className: "app-select", id: "appLang" });
  for (const l of nav.languages) language.append(new Option(l.name, l.lang, false, l.lang === nav.lang));
  language.addEventListener("change", () => {
    const target = nav.languages.find((l) => l.lang === language.value);
    write(localStorage, KEYS.lang, target.lang);
    location.href = target.href;
  });

  const theme = el("div", { className: "segmented app-theme", role: "radiogroup" });
  theme.setAttribute("aria-label", text.theme);
  const saved = read(localStorage, KEYS.theme) || "system";
  for (const [value, label] of [["system", text.themeSystem], ["light", text.themeLight], ["dark", text.themeDark]]) {
    const input = el("input", { type: "radio", name: "appTheme", value, checked: value === saved });
    input.addEventListener("change", () => setTheme(value));
    theme.append(el("label", {}, [input, el("span", { textContent: label })]));
  }

  const settings = el("div", { className: "app-settings" }, [
    el("label", { className: "app-setting", htmlFor: "appLang" }, [el("span", { textContent: text.language }), language]),
    el("div", { className: "app-setting" }, [el("span", { textContent: text.theme }), theme]),
  ]);

  // Yardım ve bilgi
  const links = el("ul", { className: "app-links" });
  const addLink = (label, onClick, href) => {
    const item = href ? el("a", { href, textContent: label }) : el("button", { type: "button", textContent: label });
    if (onClick) item.addEventListener("click", onClick);
    links.append(el("li", {}, [item]));
  };
  addLink(text.tutorial, () => {
    closeMenu();
    openOnboarding();
  });
  addLink(nav.pages.guides.name, null, nav.pages.guides.href);
  addLink(nav.pages.about.name, null, nav.pages.about.href);
  addLink(text.privacy, null, nav.privacy);
  if (ads.hasPrivacyOptions()) addLink(text.adPrivacy, () => ads.showPrivacyOptions());
  addLink(text.shareApp, () => window.FeedziApp.share({ url: PLAY_URL, title: text.shareText }));
  addLink(text.rateApp, () => openExternal(PLAY_URL));

  sheet.append(
    head,
    el("h3", { className: "app-sheet-title", textContent: text.allTools }),
    tools,
    el("h3", { className: "app-sheet-title", textContent: text.settings }),
    settings,
    el("h3", { className: "app-sheet-title", textContent: text.help }),
    links,
    el("p", { className: "app-version", textContent: `${text.version} ${APP_VERSION} · Feedzi v${siteVersion()}` }),
  );
  dialog.append(sheet);
  // Panelin dışına (karartılmış alana) dokununca kapanır.
  dialog.addEventListener("click", (e) => e.target === dialog && closeMenu());
  dialog.addEventListener("close", () => ads.showBanner());
  document.body.append(dialog);
  return dialog;
}

function siteVersion() {
  return document.querySelector(".studio-version")?.textContent.replace(/^Feedzi v/, "") ?? "";
}

/* ================================================================ Tema */

/** "system" | "light" | "dark" — sitenin tema anahtarını kullanır, böylece üst çubuktaki buton da aynı seçimi görür. */
function setTheme(choice) {
  if (choice === "system") remove(localStorage, KEYS.theme);
  else write(localStorage, KEYS.theme, choice);
  const dark = choice === "system" ? matchMedia("(prefers-color-scheme: dark)").matches : choice === "dark";
  document.documentElement.dataset.colorScheme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0e0e13" : "#f6f6f9");
  document.getElementById("themeBtn")?.setAttribute("aria-pressed", String(dark));
}

/** Durum çubuğu simgeleri sayfanın temasına uysun (açık zeminde koyu, koyu zeminde açık). */
function watchTheme() {
  if (!Capacitor.isNativePlatform()) return;
  const apply = () => {
    const dark = document.documentElement.dataset.colorScheme === "dark";
    SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
  };
  apply();
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["data-color-scheme"] });
}

/* ================================================================ Öğretici (ilk açılış) */

let onboarding = null;

function openOnboarding() {
  onboarding?.remove();
  const slides = text.slides;
  let index = 0;

  const root = el("div", { className: "app-onboarding", role: "dialog" });
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", slides[0].title);

  const skip = el("button", { className: "app-onb-skip", type: "button", textContent: text.skip });
  const track = el("div", { className: "app-onb-track" });
  slides.forEach((slide, i) => {
    const art = el("div", { className: `app-onb-art art-${i + 1}` }, onboardingArt(i));
    const body = [art, el("h2", { textContent: slide.title }), el("p", { textContent: slide.text })];
    if (i === 0) body.push(languageChips());
    track.append(el("section", { className: "app-onb-slide" }, body));
  });
  const dots = el("div", { className: "app-onb-dots" }, slides.map(() => el("span")));
  const next = el("button", { className: "btn btn-primary btn-block app-onb-next", type: "button" });

  const show = (i) => {
    index = Math.max(0, Math.min(slides.length - 1, i));
    track.style.transform = `translateX(${(document.dir === "rtl" ? 1 : -1) * index * 100}%)`;
    [...dots.children].forEach((dot, d) => dot.classList.toggle("on", d === index));
    [...track.children].forEach((slide, s) => slide.setAttribute("aria-hidden", String(s !== index)));
    next.textContent = index === slides.length - 1 ? text.start : text.next;
    skip.hidden = index === slides.length - 1;
  };
  const finish = () => {
    write(localStorage, KEYS.onboarded, "1");
    root.classList.add("closing");
    setTimeout(() => root.remove(), 220);
    onboarding = null;
    ads.start(nav.page);
  };

  next.addEventListener("click", () => (index === slides.length - 1 ? finish() : show(index + 1)));
  skip.addEventListener("click", finish);
  addSwipe(track, (direction) => show(index + (document.dir === "rtl" ? -direction : direction)));

  root.append(skip, el("div", { className: "app-onb-viewport" }, [track]), el("div", { className: "app-onb-foot" }, [dots, next]));
  document.body.append(root);
  onboarding = { remove: () => root.remove(), back: () => (index > 0 ? (show(index - 1), true) : false) };
  show(0);
  next.focus();
}

/** Öğreticinin ilk sayfasındaki dil seçimi: seçilen dilin ana sayfası açılır, öğretici orada sürer. */
function languageChips() {
  const row = el("div", { className: "app-onb-langs" });
  for (const l of nav.languages) {
    const chip = el("button", { type: "button", className: "chip-btn", textContent: l.name });
    chip.lang = l.lang;
    if (l.lang === nav.lang) chip.setAttribute("aria-pressed", "true");
    chip.addEventListener("click", () => {
      write(localStorage, KEYS.lang, l.lang);
      if (l.lang !== nav.lang) location.href = l.home;
    });
    row.append(chip);
  }
  return row;
}

/** Öğretici sayfalarının görselleri: logo, platformlar, rastgele araçlar, kanıt kalkanı. */
function onboardingArt(i) {
  const p = nav.pages;
  const badge = (svg, theme) => {
    const span = el("span", { className: "app-onb-badge" }, [icon(svg)]);
    if (theme) span.dataset.theme = theme;
    return span;
  };
  if (i === 0) return [el("img", { src: "/logo.svg", width: 96, height: 96, alt: "" })];
  if (i === 1) return [badge(p.instagram.icon, "instagram"), badge(p.youtube.icon, "youtube"), badge(p.facebook.icon, "facebook")];
  if (i === 2) return [badge(p.wheel.icon, "wheel"), badge(p.teams.icon, "list"), badge(p.dice.icon, "dice")];
  return [badge('<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.4 7.5 9.5 4.4-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>', "brand")];
}

/** Yatay kaydırma: sola kaydırınca +1, sağa kaydırınca -1. */
function addSwipe(target, onSwipe) {
  let startX = 0;
  let startY = 0;
  target.addEventListener("touchstart", (e) => ([startX, startY] = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
  target.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1);
  });
}

/* ================================================================ Bağlantılar */

/**
 * - "… ile giriş yap" (/api/auth/…/start) → telefonun tarayıcısında giriş (Meta, uygulama içi girişe izin vermez)
 * - heyfeedzi.com bağlantıları (ör. kanıt bağlantısı) → aynı sayfa uygulamanın içinde açılır
 * - araç değiştiren gezinmeler → sıklık sınırı izin verirse önce geçiş reklamı
 * Diğer sitelere giden bağlantıları Capacitor telefonun tarayıcısında / ilgili uygulamada açar.
 */
function interceptLinks() {
  document.addEventListener(
    "click",
    (e) => {
      const link = e.target.closest?.("a[href]");
      if (!link || e.defaultPrevented || e.button !== 0) return;
      const url = new URL(link.getAttribute("href"), location.href);

      if (url.pathname.startsWith("/api/auth/") && url.pathname.endsWith("/start")) {
        e.preventDefault();
        startLogin(url);
        return;
      }

      let target = null;
      if (url.origin === SITE && SITE !== location.origin) target = url.pathname + url.search + url.hash;
      else if (url.origin === location.origin && !link.hasAttribute("download")) target = url.pathname + url.search + url.hash;
      if (target === null) return;

      e.preventDefault();
      closeMenu();
      const go = () => location.assign(target);
      if (url.pathname !== location.pathname && ads.wantsInterstitial()) ads.showInterstitial().finally(go);
      else go();
    },
    true,
  );
}

function openExternal(url) {
  return Capacitor.isNativePlatform() ? Browser.open({ url }) : window.open(url, "_blank", "noopener");
}

/* ================================================================ Instagram / Facebook girişi */

/**
 * Girişi telefonun tarayıcısında başlatır. Sunucu girişten sonra uygulamaya döner
 * (com.goosetroublestudio.feedzi://login?…); dönüşteki bağlantı bilgisi buradaki tek seferlik
 * anahtarla şifrelidir (bkz. InstaCekilis/functions/_lib/appLogin.ts).
 */
async function startLogin(url) {
  if (!Capacitor.isNativePlatform()) {
    location.assign(url.pathname + url.search);
    return;
  }
  const key = base64url(crypto.getRandomValues(new Uint8Array(32)));
  write(localStorage, KEYS.login, JSON.stringify({ key, path: location.pathname, at: Date.now() }));
  url.searchParams.set("app", key);
  toast(text.loginOpened);
  await Browser.open({ url: SITE + url.pathname + url.search });
}

/** Uygulamaya dönen giriş sonucunu işler: çerezi yazar ve sayfayı "bağlandı" bilgisiyle yeniden açar. */
async function finishLogin(rawUrl) {
  if (!rawUrl?.startsWith(`${APP_ID}://login`)) return;
  const pending = JSON.parse(read(localStorage, KEYS.login) || "null");
  if (!pending) return;
  remove(localStorage, KEYS.login);
  if (Date.now() - pending.at > LOGIN_MAX_AGE_MS) return toast(text.loginFailed);

  const params = new URL(rawUrl).searchParams;
  const platform = params.get("platform");
  const prefix = LOGIN_PREFIX[platform];
  if (!prefix) return toast(text.loginFailed);

  const result = new URLSearchParams();
  try {
    if (params.get("error")) throw new Error(params.get("error"));
    const session = JSON.parse(await unseal(pending.key, params.get("data") ?? ""));
    await CapacitorCookies.setCookie({
      url: SITE,
      key: session.n,
      value: session.v,
      path: "/api/",
      expires: new Date(Date.now() + session.m * 1000).toUTCString(),
    });
    result.set(`${prefix}_connected`, "1");
    if (session.u) result.set(`${prefix}_user`, session.u);
  } catch (err) {
    result.set(`${prefix}_error`, /^[A-Z_]+$/.test(err?.message) ? err.message : "LOGIN_FAILED");
  }
  // Site giriş sonucunu sayfa açılırken adresin #… kısmından okur (public/js/login.js).
  const target = `${pending.path}#${result}`;
  if (pending.path === location.pathname) {
    history.replaceState(null, "", target);
    location.reload();
  } else {
    location.replace(target);
  }
}

async function unseal(appKey, data) {
  const bytes = fromBase64url(data);
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(appKey));
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return new TextDecoder().decode(plain);
}

/* ================================================================ Android geri tuşu */

function onBack({ canGoBack }) {
  if (onboarding) {
    if (!onboarding.back()) App.minimizeApp();
    return;
  }
  if (menu?.open) return closeMenu();
  const openDialog = document.querySelector("dialog[open]");
  if (openDialog) return openDialog.close();
  if (document.body.classList.contains("rec")) return document.querySelector(".exit")?.click();
  if (canGoBack) return history.back();
  if (nav.page !== "home") return location.assign(nav.pages.home.href);
  App.minimizeApp();
}

/* ================================================================ Dokunuş ve bağlantı durumu */

/** Ana butonlarda (çek, çevir, at…) hafif titreşim. */
function addHaptics() {
  if (!Capacitor.isNativePlatform()) return;
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.closest?.(".btn-primary, .wheel-hub, .app-tab")) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    },
    { passive: true },
  );
}

function watchConnection() {
  let note = null;
  const update = () => {
    if (navigator.onLine) {
      note?.remove();
      note = null;
    } else {
      note ??= toast(text.offline, 0);
    }
  };
  addEventListener("online", update);
  addEventListener("offline", update);
  update();
}

/** Ekranın altında kısa bir bilgi. duration 0 ise kendiliğinden kapanmaz; öğeyi döner. */
function toast(message, duration = 3500) {
  const note = el("div", { className: "app-toast", role: "status", textContent: message });
  document.body.append(note);
  if (duration) setTimeout(() => note.remove(), duration);
  return note;
}

/* ================================================================ Yardımcılar */

function readNav() {
  try {
    return JSON.parse(document.getElementById("app-nav")?.textContent ?? "null");
  } catch {
    return null;
  }
}

/** Element oluşturur: el("a", { href, textContent }, [çocuklar]) */
function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  if (props.ariaLabel) node.setAttribute("aria-label", props.ariaLabel);
  if (props.role) node.setAttribute("role", props.role);
  node.append(...children);
  return node;
}

/** 24×24 çizgi simge (sitenin TOOL_ICONS biçimi). */
function icon(paths) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = paths;
  return svg;
}

function read(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function write(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // depolama kapalıysa seçim yalnızca bu sayfada geçerli
  }
}

function remove(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // depolama kapalı
  }
}

async function shareSafely(options) {
  try {
    await Share.share(options);
  } catch (err) {
    // Kullanıcı paylaşım menüsünü kapattıysa hata değildir.
    if (!/cancel/i.test(err?.message ?? "")) throw err;
  }
}

function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function downloadInBrowser(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4)), (c) => c.charCodeAt(0));
}
