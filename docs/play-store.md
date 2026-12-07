# Play Store'a yükleme

## 1. Geliştirici hesabı

1. https://play.google.com/console adresinde **kişisel** hesap aç. Tek seferlik 25 $ ücreti var ve kimlik doğrulaması isteniyor.
2. Geliştirici adını **Goose Trouble Studio**, iletişim e-postasını kişisel adresin yerine stüdyo adresi yap. Bu bilgiler mağazada herkese görünür.

## 2. İmzalı paket (.aab)

1. Bu klasörde önce `npm install` (yalnızca ilk sefer), sonra `npm run sync` komutunu çalıştır. Bu adım uygulamanın içindeki sayfaları ve Android eklentilerini hazırlar; atlanırsa Android Studio derleyemez.
2. Android Studio'da `FeedziApp/android` klasörünü aç (ya da `npm run open`).
3. **Build → Generate Signed App Bundle or APK → Android App Bundle** seç.
4. **Create new…** ile yeni bir anahtar dosyası (keystore) oluştur. Şifreyi sen belirle.
5. Anahtar dosyasını ve şifresini **iki ayrı yerde yedekle**. Kaybolursa uygulama bir daha güncellenemez. Bu dosyayı Git'e koyma.
6. **release** seçip bitir. Dosya şurada oluşur: `android/app/release/app-release.aab`.

## 3. Uygulamayı oluştur

Play Console'da **Uygulama oluştur** seçeneğine tıkla ve şunları gir:

| Alan | Değer |
| --- | --- |
| Uygulama adı | Feedzi: Çekiliş ve Çark |
| Varsayılan dil | Türkçe |
| Uygulama / Oyun | Uygulama |
| Ücretsiz / Ücretli | Ücretsiz |

## 4. Kapalı test (yeni kişisel hesaplarda zorunlu)

Google, yeni kişisel hesaplarda uygulamayı herkese açmadan önce **en az 12 kişinin 14 gün boyunca** kapalı testte denemesini istiyor.

1. **Test → Kapalı test → Kanal oluştur** adımlarını izle ve `.aab` dosyasını yükle.
2. Test kişilerinin Gmail adreslerini bir liste olarak ekle.
3. Sana verilen katılım bağlantısını test kişileriyle paylaş. 14 gün boyunca uygulamayı ara ara açmaları yeterli.
4. 14 gün dolunca **Üretim erişimi için başvur** adımını tamamla.

## 5. Uygulama içeriği (Politika bölümü)

| Soru | Cevap |
| --- | --- |
| Gizlilik politikası | `https://heyfeedzi.com/privacy/` |
| Reklam içeriyor mu? | **Hayır** (AdMob'u açınca **Evet** olarak güncelle) |
| Uygulama erişimi | "Özelliklerin çoğu girişsiz çalışır (isim listesi, çark, YouTube, yazı tura, zar). Instagram ve Facebook çekilişi, kullanıcının kendi Meta hesabıyla girişini gerektirir." |
| Hedef kitle | 18 ve üzeri (çocuklara yönelik değil) |
| İçerik derecelendirmesi | Anketi "Araç / Yardımcı program" olarak doldur. Şiddet, kumar ve gerçek parayla bahis yok. Çekilişler para yatırmadan yapılıyor. |
| Kategori | Araçlar |
| Veri güvenliği | Aşağıdaki tablo |

**Veri güvenliği formu**

| Soru | Cevap |
| --- | --- |
| Veriler aktarım sırasında şifreleniyor mu? | Evet (HTTPS) |
| Kullanıcı verilerinin silinmesini isteyebilir mi? | Evet. Gizlilik sayfasında veri silme talimatları var. |
| Toplanan veriler | **Uygulama etkinliği → Kullanıcı tarafından oluşturulan diğer içerikler**: çekiliş için gönderi yorumları okunur. Bu veriler **geçici olarak işlenir** ve sunucuda saklanmaz. Amacı: uygulama işlevselliği. |
| Paylaşılan veriler | Yok. AdMob açılınca **Cihaz veya diğer kimlikler → Reklam** eklenmeli. |

## 6. Mağaza sayfası

Görseller `store/` klasöründe:

- `play-icon-512.png`: uygulama simgesi.
- `play-feature-1024x500.png`: tanıtım görseli.
- **Ekran görüntüleri:** en az 2, en fazla 8 tane. Uygulamayı telefona kurup kendin çek: ana sayfa, çark, Instagram çekilişi, takım oluşturucu, yazı tura/zar, kanıt sayfası. Telefonun normal ekran görüntüleri uygun.

### Türkçe

**Kısa açıklama** (en fazla 80 karakter)

> Yorum sınırı olmadan ücretsiz çekiliş; çark, takım, yazı tura ve zar.

**Uzun açıklama**

> Feedzi ile çekilişlerini adil, hızlı ve ücretsiz yap.
>
> ★ Tamamen ücretsiz, sınır yok
> Yorum sayısına ve günlük çekiliş sayısına sınır yok. Gizli ücret, abonelik ya da "ilk 100 yorum" gibi bir kısıtlama da yok.
>
> ★ Yorumlardan çekiliş
> Instagram, YouTube ya da Facebook gönderinin bağlantısını yapıştır. Feedzi yorumları toplar; etiket sayısı, zorunlu kelime, son katılım zamanı, tekrar eden katılımlar ve yedek kazanan gibi kuralları otomatik uygular. Birden fazla gönderiyi tek çekilişte birleştirebilirsin.
>
> ★ Kanıtlı sonuç
> Kazananı sunucu kriptografik rastgelelikle seçer ve sonucu imzalar. Her çekilişin bir kanıt bağlantısı olur. Takipçilerin sonucun sonradan değiştirilmediğini kendileri görebilir; kimse "hile var" diyemez.
>
> ★ Liste, çark ve daha fazlası
> • İsim listesinden kura çek ya da listeyi eşit gruplara böl (takım oluşturucu)
> • Çekiliş çarkı: isimleri yaz, çevir; harf çarkı hazır
> • Evet Hayır Çarkı: sorunu yaz, çevir; istersen “belki” de ekle
> • Sayı çekilişi, yazı tura, zar at (1–12 zar, 4–20 yüzlü)
> • Rastgele renk: renk çarkı (gökkuşağı, pastel, neon, takım renkleri) ve renk üretici (ad, HEX, RGB)
> • Kazananı açıklayan dikey video: Instagram Hikâye ve Reels için tek dokunuşla
> • Kazananlar için paylaşmaya hazır çekiliş görseli: Klasik, Konfeti, Sade ve Neon şablonları
> • Biyografi ve açıklamalar için Instagram yazı tipleri (kalın, italik, el yazısı…)
> • Sonuçları kopyala, CSV ya da Excel olarak kaydet
>
> ★ Kolay
> Üyelik yok. İlk açılışta kısa bir öğretici var. Geçmiş çekilişlerin ve kanıt bağlantıların cihazında saklanır. 13 dilde, açık ve koyu temayla çalışır.
>
> Feedzi; Instagram, Meta, YouTube veya Google ile bağlantılı değildir ve onlar tarafından desteklenmez.

### English

**Short description**

> Free giveaways with no comment limit, plus wheel, teams, coin & dice.

**Full description**

> Run fair, fast and free giveaways with Feedzi.
>
> ★ Completely free, no limits
> No limit on comments or on how many draws you run per day. No hidden fees, no subscription and no "first 100 comments" cap.
>
> ★ Giveaways from comments
> Paste the link of an Instagram, YouTube or Facebook post. Feedzi collects the comments and applies your rules automatically: minimum tags, a required word, an entry deadline, duplicate entries and backup winners. You can combine several posts into one giveaway.
>
> ★ Verifiable results
> The server picks winners with cryptographic randomness and signs the result. Every draw gets a proof link, so your followers can check that nothing was changed afterwards.
>
> ★ Lists, wheel and more
> • Draw names from a list or split it into equal teams
> • Spinning wheel with a ready-made letter wheel
> • Yes or No wheel: type your question and spin; add “maybe” if you like
> • Random number, coin flip and dice roller (1–12 dice, D4 to D20)
> • Random color: color wheel (rainbow, pastel, neon, team colors) and color generator (name, HEX, RGB)
> • A vertical winner-reveal video, ready for Instagram Stories and Reels
> • A ready-to-share image for your winners: Classic, Confetti, Minimal and Neon templates
> • Instagram fonts for your bio and captions (bold, italic, script…)
> • Copy results or save them as CSV or Excel
>
> ★ Simple
> No sign-up. A short tutorial on first launch. Your past draws and proof links are saved on your device. 13 languages, light and dark theme.
>
> Feedzi is not affiliated with or endorsed by Instagram, Meta, YouTube or Google.

## 7. Meta (Instagram / Facebook girişi)

Uygulamadaki giriş, sitenin giriş adresini (`https://heyfeedzi.com/api/auth/…/callback`) kullanıyor. Bu yüzden Meta uygulama ayarlarında **değişiklik gerekmez**. Yalnızca sitenin son sürümü yayında olmalı (InstaCekilis **v1.24.0** ve sonrası).
