// AdMob reklamları (uygulamada sitenin AdSense reklamları kullanılamaz).
//
// Ayarlar src/ads.config.json'dadır (derlemede gömülür). "enabled": false ise hiçbir reklam kodu çalışmaz.
// Kullanıcıyı yormamak için:
//   - Banner yalnızca araç sayfalarında, alt menünün hemen üstünde; Menü paneli açıkken gizli.
//   - Geçiş reklamı yalnızca bir araçtan başka bir sayfaya geçerken, en sık "interstitialEveryMinutes"
//     dakikada bir ve uygulama ilk kurulduktan "graceMinutes" dakika sonra. Kayıt (tam ekran) modunda gösterilmez.
//   - Avrupa gibi izin gereken yerlerde önce Google'ın izin formu (UMP) sorulur; Menü'de
//     "Reklam gizlilik ayarları" ile sonradan değiştirilebilir.

import { AdMob, AdmobConsentStatus, BannerAdPluginEvents, BannerAdPosition, BannerAdSize } from "@capacitor-community/admob";

const CONFIG = __ADS_CONFIG__;
const KEYS = { installedAt: "feedzi.app.installedAt", lastInterstitial: "feedzi.app.lastInterstitial" };
/** Banner gösterilmeyen sayfalar (öğretici, kanıt, rehber ve bilgi sayfaları). */
const NO_BANNER_PAGES = new Set(["home", "result", "about", "guides", "notFound", "history"]);
const MINUTE = 60_000;

export function createAds({ native }) {
  const enabled = native && CONFIG.enabled === true;
  let ready = null;
  let canRequest = false;
  let privacyOptions = false;
  let bannerWanted = false;
  let bannerShown = false;
  let interstitialLoaded = false;

  /** AdMob'u başlatır ve gerekiyorsa izin formunu gösterir (bir kez). */
  function init() {
    ready ??= (async () => {
      remember(KEYS.installedAt);
      await AdMob.initialize({ initializeForTesting: CONFIG.testing === true });
      let consent = await AdMob.requestConsentInfo();
      if (consent.isConsentFormAvailable && consent.status === AdmobConsentStatus.REQUIRED) consent = await AdMob.showConsentForm();
      canRequest = consent.canRequestAds !== false;
      // Paket bu sabiti dışa aktarmıyor; değer "REQUIRED" | "NOT_REQUIRED" | "UNKNOWN".
      privacyOptions = consent.privacyOptionsRequirementStatus === "REQUIRED";
      await AdMob.addListener(BannerAdPluginEvents.SizeChanged, ({ height }) => {
        document.documentElement.style.setProperty("--app-ad-h", `${Math.round(height)}px`);
      });
    })().catch(() => {
      canRequest = false;
    });
    return ready;
  }

  async function showBanner() {
    if (!enabled || !bannerWanted) return;
    await init();
    if (!canRequest) return;
    const tabs = document.querySelector(".app-tabs");
    try {
      await AdMob.showBanner({
        adId: CONFIG.banner,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: tabs ? Math.round(tabs.getBoundingClientRect().height) : 0,
        isTesting: CONFIG.testing === true,
      });
      bannerShown = true;
      document.body.classList.add("has-app-ad");
    } catch {
      // reklam gelmezse sayfa olduğu gibi kalır
    }
  }

  function hideBanner() {
    if (!bannerShown) return;
    bannerShown = false;
    document.body.classList.remove("has-app-ad");
    AdMob.hideBanner().catch(() => {});
  }

  async function prepareInterstitial() {
    if (interstitialLoaded) return;
    try {
      await AdMob.prepareInterstitial({ adId: CONFIG.interstitial, isTesting: CONFIG.testing === true });
      interstitialLoaded = true;
    } catch {
      interstitialLoaded = false;
    }
  }

  return {
    /** Sayfa açıldı (öğretici kapandıktan sonra). */
    async start(pageId) {
      if (!enabled) return;
      bannerWanted = !NO_BANNER_PAGES.has(pageId);
      await init();
      if (!canRequest) return;
      await showBanner();
      if (pageId !== "home") prepareInterstitial();
    },

    showBanner,
    hideBanner,

    /** Bu gezinmede geçiş reklamı gösterilsin mi? (hazır, sıklık sınırı ve ilk kullanım süresi uygun) */
    wantsInterstitial() {
      if (!enabled || !canRequest || !interstitialLoaded) return false;
      if (document.body.classList.contains("rec")) return false;
      const now = Date.now();
      if (now - Number(read(KEYS.installedAt) || now) < (CONFIG.graceMinutes ?? 3) * MINUTE) return false;
      return now - Number(read(KEYS.lastInterstitial) || 0) >= (CONFIG.interstitialEveryMinutes ?? 4) * MINUTE;
    },

    async showInterstitial() {
      write(KEYS.lastInterstitial, String(Date.now()));
      interstitialLoaded = false;
      await AdMob.showInterstitial().catch(() => {});
    },

    hasPrivacyOptions: () => privacyOptions,
    showPrivacyOptions: () => AdMob.showPrivacyOptionsForm().catch(() => {}),
  };
}

function remember(key) {
  if (!read(key)) write(key, String(Date.now()));
}

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // depolama kapalı
  }
}
