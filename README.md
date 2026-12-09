# Feedzi – Android uygulaması

heyfeedzi.com'un Android uygulaması (paket adı: `com.goosetroublestudio.feedzi`).

Uygulama, sitenin **kendi sayfalarını** içinde taşır. Bu yüzden sitedeki her özellik uygulamada da aynen var ve sitede yapılan her geliştirme uygulamaya da gelir:

- Instagram, YouTube, Facebook ve çoklu gönderi çekilişi
- İsim listesi, takım oluşturucu, sayı çekilişi, çark, evet hayır çarkı, yazı tura, zar, rastgele renk (renk çarkı + renk üretici)
- Çekiliş görseli, kazanan videosu ve kanıt bağlantısı
- Instagram yazı tipleri (biyografi ve açıklamalar için)
- 13 dil, açık/koyu tema ve rehberler

Bunlara ek olarak **uygulamaya özel** olanlar:

| Özellik | Nerede |
| --- | --- |
| İlk açılışta 4 adımlı öğretici ve dil seçimi (Menü → "Nasıl kullanılır?" ile yeniden açılır) | `src/shell.js` → `openOnboarding` |
| Alt sekme çubuğu: Ana sayfa · Instagram · İsim listesi · Çark · Menü | `buildTabBar` |
| Menü paneli: tüm araçlar, dil, tema, rehberler, gizlilik, uygulamayı paylaş/değerlendir | `buildMenu` |
| Menü → "Geçmiş çekilişlerim": bu cihazda yapılan kanıtlı çekilişler (sayfa siteden gelir) | `buildMenu`, site: `public/js/history.js` |
| Instagram/Facebook girişi telefonun tarayıcısında açılır ve uygulamaya geri döner | `startLogin`, `finishLogin` (sunucu: InstaCekilis `functions/_lib/appLogin.ts`) |
| Sonuç, CSV, Excel ve görsel kaydetme telefonun "Kaydet / Paylaş" menüsüyle yapılır | `window.FeedziApp.saveFile` |
| Android geri tuşu: önce açık pencereyi kapatır, sonra geri gider | `onBack` |
| Ana butonlarda hafif titreşim, temaya uyan durum çubuğu, "İnternet yok" uyarısı | `addHaptics`, `watchTheme`, `watchConnection` |
| AdMob reklam yerleri (şimdilik kapalı) | `src/ads.js`, `src/ads.config.json` |
| 3 başarılı çekilişten sonra Google Play puanlama penceresi (en fazla 4 ayda bir; gösterip göstermemeye Google karar verir) | `watchDraws`, `android/…/InAppReviewPlugin.java` |

Uygulama metinleri 13 dilde `src/strings.js` dosyasındadır. Araç adları ise sitenin dil dosyalarından gelir.

## Klasörler

```
src/            uygulama kabuğu (shell.js, ads.js, strings.js, app.css, ads.config.json)
scripts/        build.mjs: siteyi uygulama için derler, kabuğu paketler, Android ayarlarını günceller
android/        Android Studio projesi (simge, açılış ekranı, giriş dönüş bağlantısı, AdMob kimliği)
store/          Play Store simgesi (512×512) ve tanıtım görseli (1024×500), bunların kaynak HTML'leri
docs/           Play Store metinleri ve yayın adımları
www/            (üretilir, Git'te yok) uygulamanın içindeki sayfalar
```

Site kodu bu klasörün yanındaki **InstaCekilis** klasöründen okunur. Site başka bir yerdeyse `FEEDZI_SITE` ortam değişkeniyle yolunu ver.

## Uygulamayı güncellemek (site değişince)

1. Siteyi her zamanki gibi geliştir ve yayınla (`npm run deploy`, InstaCekilis klasöründe).
2. Bu klasörde `package.json` içindeki `version` değerini artır (ör. 1.0.0 → 1.0.1). Play Store, aynı sürüm numarasıyla ikinci kez yüklemeyi kabul etmez.
3. `npm run sync` komutunu çalıştır. Bu komut sayfaları yeniden üretir ve Android projesine kopyalar.
4. Android Studio'da **Build → Generate Signed App Bundle** ile `.aab` dosyasını oluştur ve Play Console'a yükle.

> Not: `cap` komutları Node 24 ister. `npm run sync` gerekirse Node 24'ü kendisi indirip kullanır (`npx node@24`), bilgisayarındaki Node'u değiştirmen gerekmez.

## İlk kez yayınlama (Play Console)

Ayrıntılı adımlar ve mağaza metinleri: [docs/play-store.md](docs/play-store.md)

## Reklam (AdMob)

`src/ads.config.json` dosyasında şu an `"enabled": false` yazıyor ve Google'ın **test** kimlikleri var. Reklamı açmak için:

1. https://admob.google.com adresinden hesap aç ve **Uygulama ekle → Android → Feedzi** de.
2. İki reklam birimi oluştur: **Banner** (uyarlanabilir) ve **Geçiş reklamı** (Interstitial).
3. `src/ads.config.json` dosyasını şöyle doldur: `appId` (`ca-app-pub-…~…`), `banner` ve `interstitial` (`ca-app-pub-…/…`), `"enabled": true`, `"testing": false`.
4. AdMob → **Gizlilik ve mesajlaşma** bölümünden Avrupa için **GDPR izin mesajını** oluştur ve yayınla. Uygulama bu formu kendisi gösterir.
5. `npm run sync` ile yeniden derle.

Reklamların yeri kullanıcıyı yormayacak şekilde ayarlandı:

- **Banner:** yalnızca araç sayfalarında, alt menünün hemen üstünde.
- **Geçiş reklamı:** sayfa değiştirirken en sık 4 dakikada bir gelir. İlk 3 dakikada ve tam ekran kayıt modunda hiç gelmez.
