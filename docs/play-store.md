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

Her dilde üç alan var: **uygulama adı** (en fazla 30 karakter), **kısa açıklama** (en fazla 80) ve **uzun açıklama**. Play Console → **Mağaza varlığı → Ana mağaza girişi → Çevirileri yönet → Kendi çevirilerini ekle** ile her dili ekleyip metinleri yapıştır.

### Türkçe

**Uygulama adı:** Feedzi: Çekiliş ve Çark

**Kısa açıklama** (en fazla 80 karakter)

> Yorum sınırı olmadan ücretsiz çekiliş; çark, takım, yazı tura ve zar.

**Uzun açıklama**

> Feedzi ile çekilişlerini adil, hızlı ve ücretsiz yap.
>
> ★ Tamamen ücretsiz, sınır yok
> Yorum sayısına ve günlük çekiliş sayısına sınır yok. Gizli ücret, abonelik ya da "ilk 100 yorum" gibi bir kısıtlama da yok.
>
> ★ Yorumlardan çekiliş
> Instagram, YouTube ya da Facebook gönderinin bağlantısını yapıştır. Feedzi yorumları toplar; etiket sayısı, zorunlu kelime, son katılım zamanı, tekrar eden katılımlar, yedek kazanan ve önceki kazananları hariç tutma gibi kuralları otomatik uygular. Birden fazla gönderiyi tek çekilişte birleştirebilirsin.
>
> ★ Kanıtlı sonuç
> Kazananı sunucu kriptografik rastgelelikle seçer ve sonucu imzalar. Her çekilişin bir kanıt bağlantısı olur. Takipçilerin sonucun sonradan değiştirilmediğini kendileri görebilir; kimse "hile var" diyemez.
>
> ★ Liste, çark ve daha fazlası
> • İsim listesinden kura çek ya da listeyi eşit gruplara böl (takım oluşturucu)
> • Çekiliş çarkı: isimleri yaz, çevir; tek seferde birden çok kazanan seç, istediğin seçeneğin şansını artır. Harf ve sayı çarkı hazır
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

**App name:** Feedzi: Giveaway & Wheel

**Short description**

> Free giveaways with no comment limit, plus wheel, teams, coin & dice.

**Full description**

> Run fair, fast and free giveaways with Feedzi.
>
> ★ Completely free, no limits
> No limit on comments or on how many draws you run per day. No hidden fees, no subscription and no "first 100 comments" cap.
>
> ★ Giveaways from comments
> Paste the link of an Instagram, YouTube or Facebook post. Feedzi collects the comments and applies your rules automatically: minimum tags, a required word, an entry deadline, duplicate entries, backup winners and excluding past winners. You can combine several posts into one giveaway.
>
> ★ Verifiable results
> The server picks winners with cryptographic randomness and signs the result. Every draw gets a proof link, so your followers can check that nothing was changed afterwards.
>
> ★ Lists, wheel and more
> • Draw names from a list or split it into equal teams
> • Spinning wheel: pick several winners at once and give any option better odds; letter and number wheels included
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

### Deutsch (de-DE)

**App-Name:** Feedzi: Auslosung & Glücksrad

**Kurzbeschreibung**

> Gewinnspiele ohne Kommentar-Limit – plus Glücksrad, Teams, Münze und Würfel.

**Vollständige Beschreibung**

> Mit Feedzi ziehst du Gewinner fair, schnell und kostenlos.
>
> ★ Komplett kostenlos, ohne Limits
> Keine Begrenzung bei Kommentaren oder Auslosungen pro Tag. Keine versteckten Kosten, kein Abo und keine „nur die ersten 100 Kommentare“-Grenze.
>
> ★ Gewinnspiele aus Kommentaren
> Füge den Link eines Instagram-, YouTube- oder Facebook-Beitrags ein. Feedzi sammelt die Kommentare und wendet deine Regeln automatisch an: Mindestanzahl an Markierungen, Pflichtwort, Teilnahmeschluss, doppelte Teilnahmen, Ersatzgewinner und frühere Gewinner ausschließen. Mehrere Beiträge lassen sich zu einem Gewinnspiel zusammenfassen.
>
> ★ Nachprüfbare Ergebnisse
> Der Server zieht die Gewinner mit kryptografischem Zufall und signiert das Ergebnis. Jede Auslosung bekommt einen Nachweis-Link, mit dem deine Follower prüfen können, dass nachträglich nichts verändert wurde.
>
> ★ Listen, Glücksrad und mehr
> • Namen aus einer Liste ziehen oder sie in gleich große Teams aufteilen
> • Glücksrad: mehrere Gewinner auf einmal ziehen und einzelnen Optionen höhere Chancen geben; Buchstaben- und Zahlenrad inklusive
> • Ja-oder-Nein-Glücksrad: Frage eingeben und drehen, auf Wunsch mit „Vielleicht“
> • Zahlen-Auslosung, Münzwurf und Würfeln (1–12 Würfel, W4 bis W20)
> • Zufallsfarbe: Farbrad (Regenbogen, Pastell, Neon, Teamfarben) und Farbgenerator (Name, HEX, RGB)
> • Ein Hochformat-Video, das den Gewinner enthüllt – fertig für Instagram Stories und Reels
> • Ein teilbares Gewinnerbild in den Vorlagen Klassisch, Konfetti, Schlicht und Neon
> • Instagram-Schriftarten für Bio und Beschreibungen (fett, kursiv, Schreibschrift …)
> • Ergebnisse kopieren oder als CSV bzw. Excel speichern
>
> ★ Einfach
> Keine Anmeldung. Beim ersten Start zeigt eine kurze Einführung alles Wichtige. Deine bisherigen Auslosungen und Nachweis-Links bleiben auf deinem Gerät gespeichert. 13 Sprachen, helles und dunkles Design.
>
> Feedzi steht in keiner Verbindung zu Instagram, Meta, YouTube oder Google und wird von diesen nicht unterstützt.

### Ελληνικά (el-GR)

**Όνομα εφαρμογής:** Feedzi: Κλήρωση & Τροχός

**Σύντομη περιγραφή**

> Δωρεάν κληρώσεις χωρίς όριο σχολίων, με τροχό, ομάδες, κορώνα γράμματα, ζάρια.

**Πλήρης περιγραφή**

> Κάνε δίκαιες, γρήγορες και δωρεάν κληρώσεις με το Feedzi.
>
> ★ Εντελώς δωρεάν, χωρίς όρια
> Κανένα όριο στα σχόλια ή στις κληρώσεις ανά ημέρα. Χωρίς κρυφές χρεώσεις, χωρίς συνδρομή και χωρίς όριο «μόνο τα πρώτα 100 σχόλια».
>
> ★ Κληρώσεις από σχόλια
> Επικόλλησε τον σύνδεσμο μιας ανάρτησης Instagram, YouTube ή Facebook. Το Feedzi συγκεντρώνει τα σχόλια και εφαρμόζει αυτόματα τους κανόνες σου: ελάχιστες επισημάνσεις, υποχρεωτική λέξη, προθεσμία συμμετοχής, διπλές συμμετοχές, αναπληρωματικούς νικητές και εξαίρεση προηγούμενων νικητών. Μπορείς να ενώσεις πολλές αναρτήσεις σε μία κλήρωση.
>
> ★ Αποτελέσματα που ελέγχονται
> Ο διακομιστής επιλέγει τους νικητές με κρυπτογραφική τυχαιότητα και υπογράφει το αποτέλεσμα. Κάθε κλήρωση έχει σύνδεσμο απόδειξης, ώστε οι ακόλουθοί σου να βλέπουν ότι τίποτα δεν άλλαξε αργότερα.
>
> ★ Λίστες, τροχός και άλλα
> • Κλήρωση ονομάτων από λίστα ή χωρισμός της σε ίσες ομάδες
> • Τροχός τύχης: πολλοί νικητές μαζί και μεγαλύτερη πιθανότητα για όποια επιλογή θέλεις· περιλαμβάνει τροχό γραμμάτων και αριθμών
> • Τροχός Ναι ή Όχι: γράψε την ερώτησή σου και γύρνα τον, με «ίσως» αν θέλεις
> • Κλήρωση αριθμών, κορώνα γράμματα και ζάρια (1–12 ζάρια, Ζ4 έως Ζ20)
> • Τυχαίο χρώμα: τροχός χρωμάτων (ουράνιο τόξο, παστέλ, νέον, χρώματα ομάδων) και γεννήτρια χρωμάτων (όνομα, HEX, RGB)
> • Κάθετο βίντεο που αποκαλύπτει τον νικητή, έτοιμο για Instagram Stories και Reels
> • Έτοιμη εικόνα για τους νικητές με τα πρότυπα Κλασικό, Κομφετί, Λιτό και Νέον
> • Γραμματοσειρές Instagram για βιογραφικό και λεζάντες (έντονα, πλάγια, καλλιγραφικά…)
> • Αντιγραφή αποτελεσμάτων ή αποθήκευση σε CSV ή Excel
>
> ★ Απλό
> Χωρίς εγγραφή. Σύντομος οδηγός στο πρώτο άνοιγμα. Οι προηγούμενες κληρώσεις και οι σύνδεσμοι απόδειξης μένουν στη συσκευή σου. 13 γλώσσες, ανοιχτό και σκοτεινό θέμα.
>
> Το Feedzi δεν συνδέεται με το Instagram, τη Meta, το YouTube ή την Google και δεν υποστηρίζεται από αυτά.

### Español (es-ES)

**Nombre de la app:** Feedzi: Sorteos y Ruleta

**Descripción breve**

> Sorteos gratis sin límite de comentarios, con ruleta, equipos, moneda y dados.

**Descripción completa**

> Haz sorteos justos, rápidos y gratis con Feedzi.
>
> ★ Totalmente gratis, sin límites
> Sin límite de comentarios ni de sorteos al día. Sin costes ocultos, sin suscripción y sin tope de «solo los primeros 100 comentarios».
>
> ★ Sorteos con comentarios
> Pega el enlace de una publicación de Instagram, YouTube o Facebook. Feedzi reúne los comentarios y aplica tus reglas automáticamente: menciones mínimas, palabra obligatoria, fecha límite, participaciones repetidas, ganadores suplentes y exclusión de ganadores anteriores. Puedes unir varias publicaciones en un solo sorteo.
>
> ★ Resultados verificables
> El servidor elige a los ganadores con aleatoriedad criptográfica y firma el resultado. Cada sorteo tiene un enlace de prueba para que tus seguidores comprueben que nada se cambió después.
>
> ★ Listas, ruleta y más
> • Sortea nombres de una lista o divídela en equipos iguales
> • Ruleta: elige varios ganadores a la vez y da más probabilidad a la opción que quieras; incluye ruleta de letras y de números
> • Ruleta Sí o No: escribe tu pregunta y gira; añade «quizás» si quieres
> • Sorteo de números, cara o cruz y dados (1–12 dados, D4 a D20)
> • Color aleatorio: ruleta de colores (arcoíris, pastel, neón, colores de equipo) y generador de colores (nombre, HEX, RGB)
> • Un vídeo vertical que revela al ganador, listo para Historias y Reels de Instagram
> • Una imagen lista para compartir con los ganadores: plantillas Clásica, Confeti, Sencilla y Neón
> • Letras para Instagram para tu biografía y descripciones (negrita, cursiva, manuscrita…)
> • Copia los resultados o guárdalos en CSV o Excel
>
> ★ Sencillo
> Sin registro. Un breve tutorial al abrirla por primera vez. Tus sorteos anteriores y enlaces de prueba se guardan en tu dispositivo. 13 idiomas, tema claro y oscuro.
>
> Feedzi no está afiliado ni respaldado por Instagram, Meta, YouTube o Google.

### Français (fr-FR)

**Nom de l'application :** Feedzi : Tirage au sort & Roue

**Description courte**

> Tirages gratuits sans limite de commentaires + roue, équipes, pièce et dés.

**Description complète**

> Faites des tirages au sort équitables, rapides et gratuits avec Feedzi.
>
> ★ Entièrement gratuit, sans limite
> Aucune limite de commentaires ni de tirages par jour. Pas de frais cachés, pas d'abonnement et pas de plafond « 100 premiers commentaires ».
>
> ★ Tirages à partir des commentaires
> Collez le lien d'une publication Instagram, YouTube ou Facebook. Feedzi récupère les commentaires et applique vos règles automatiquement : nombre minimum d'identifications, mot obligatoire, date limite, participations en double, gagnants suppléants et exclusion des anciens gagnants. Vous pouvez réunir plusieurs publications dans un seul tirage.
>
> ★ Résultats vérifiables
> Le serveur choisit les gagnants grâce à un hasard cryptographique et signe le résultat. Chaque tirage a un lien de preuve : vos abonnés peuvent vérifier que rien n'a été modifié ensuite.
>
> ★ Listes, roue et plus encore
> • Tirez des noms au sort dans une liste ou répartissez-la en équipes égales
> • Roue : plusieurs gagnants d'un coup et plus de chances pour l'option de votre choix ; roue des lettres et roue des nombres incluses
> • Roue Oui ou Non : écrivez votre question et lancez la roue, avec « peut-être » si vous le souhaitez
> • Tirage de numéros, pile ou face et lancer de dés (1 à 12 dés, D4 à D20)
> • Couleur aléatoire : roue des couleurs (arc-en-ciel, pastel, néon, couleurs d'équipe) et générateur de couleurs (nom, HEX, RVB)
> • Une vidéo verticale qui dévoile le gagnant, prête pour les Stories et Reels Instagram
> • Une image prête à partager pour vos gagnants : modèles Classique, Confettis, Sobre et Néon
> • Polices Instagram pour votre bio et vos légendes (gras, italique, manuscrit…)
> • Copiez les résultats ou enregistrez-les en CSV ou Excel
>
> ★ Simple
> Sans inscription. Un court tutoriel au premier lancement. Vos tirages passés et vos liens de preuve restent sur votre appareil. 13 langues, thème clair et sombre.
>
> Feedzi n'est ni affilié à Instagram, Meta, YouTube ou Google, ni approuvé par eux.

### Bahasa Indonesia (id)

**Nama aplikasi:** Feedzi: Undian & Roda Putar

**Deskripsi singkat**

> Giveaway gratis tanpa batas komentar, plus roda putar, tim, koin, dan dadu.

**Deskripsi lengkap**

> Adakan undian yang adil, cepat, dan gratis dengan Feedzi.
>
> ★ Gratis sepenuhnya, tanpa batas
> Tidak ada batas jumlah komentar maupun jumlah undian per hari. Tanpa biaya tersembunyi, tanpa langganan, dan tanpa batas "hanya 100 komentar pertama".
>
> ★ Giveaway dari komentar
> Tempel tautan postingan Instagram, YouTube, atau Facebook. Feedzi mengumpulkan komentar dan menerapkan aturanmu secara otomatis: jumlah tag minimum, kata wajib, batas waktu, peserta ganda, pemenang cadangan, dan pengecualian pemenang sebelumnya. Kamu bisa menggabungkan beberapa postingan dalam satu undian.
>
> ★ Hasil yang bisa dibuktikan
> Server memilih pemenang dengan keacakan kriptografis dan menandatangani hasilnya. Setiap undian punya tautan bukti, jadi pengikutmu bisa memastikan tidak ada yang diubah setelahnya.
>
> ★ Daftar, roda putar, dan lainnya
> • Undi nama dari daftar atau bagi menjadi tim yang sama besar
> • Roda putar: pilih beberapa pemenang sekaligus dan beri peluang lebih besar untuk opsi tertentu; termasuk roda huruf dan roda angka
> • Roda Ya atau Tidak: tulis pertanyaanmu lalu putar; tambahkan "mungkin" jika mau
> • Undian angka, lempar koin, dan lempar dadu (1–12 dadu, D4 sampai D20)
> • Warna acak: roda warna (pelangi, pastel, neon, warna tim) dan pembuat warna (nama, HEX, RGB)
> • Video vertikal pengumuman pemenang, siap untuk Instagram Stories dan Reels
> • Gambar pemenang siap bagikan: templat Klasik, Konfeti, Polos, dan Neon
> • Font Instagram untuk bio dan caption (tebal, miring, tulisan tangan…)
> • Salin hasil atau simpan sebagai CSV atau Excel
>
> ★ Mudah
> Tanpa daftar akun. Ada panduan singkat saat pertama dibuka. Undian sebelumnya dan tautan bukti tersimpan di perangkatmu. 13 bahasa, tema terang dan gelap.
>
> Feedzi tidak berafiliasi dengan atau didukung oleh Instagram, Meta, YouTube, atau Google.

### Italiano (it-IT)

**Nome dell'app:** Feedzi: Estrazioni e Ruota

**Descrizione breve**

> Giveaway gratis senza limiti di commenti, con ruota, squadre, moneta e dadi.

**Descrizione completa**

> Con Feedzi fai estrazioni eque, veloci e gratuite.
>
> ★ Completamente gratis, senza limiti
> Nessun limite di commenti né di estrazioni al giorno. Nessun costo nascosto, nessun abbonamento e nessun tetto «solo i primi 100 commenti».
>
> ★ Giveaway dai commenti
> Incolla il link di un post di Instagram, YouTube o Facebook. Feedzi raccoglie i commenti e applica le tue regole in automatico: numero minimo di tag, parola obbligatoria, scadenza, partecipazioni doppie, vincitori di riserva ed esclusione dei vincitori precedenti. Puoi unire più post in un'unica estrazione.
>
> ★ Risultati verificabili
> Il server sceglie i vincitori con casualità crittografica e firma il risultato. Ogni estrazione ha un link di prova, così i tuoi follower possono verificare che nulla sia stato cambiato in seguito.
>
> ★ Liste, ruota e altro
> • Estrai nomi da una lista o dividila in squadre uguali
> • Ruota della fortuna: più vincitori in una volta e più probabilità per l'opzione che vuoi; include la ruota delle lettere e dei numeri
> • Ruota Sì o No: scrivi la domanda e gira; aggiungi «forse» se vuoi
> • Estrazione numeri, testa o croce e lancio dei dadi (1–12 dadi, D4–D20)
> • Colore casuale: ruota dei colori (arcobaleno, pastello, neon, colori di squadra) e generatore di colori (nome, HEX, RGB)
> • Un video verticale che svela il vincitore, pronto per Storie e Reel di Instagram
> • Un'immagine pronta da condividere per i vincitori: modelli Classico, Coriandoli, Essenziale e Neon
> • Font per Instagram per bio e didascalie (grassetto, corsivo, calligrafico…)
> • Copia i risultati o salvali in CSV o Excel
>
> ★ Semplice
> Nessuna registrazione. Un breve tutorial al primo avvio. Le estrazioni passate e i link di prova restano sul tuo dispositivo. 13 lingue, tema chiaro e scuro.
>
> Feedzi non è affiliato né approvato da Instagram, Meta, YouTube o Google.

### Português (pt-BR)

**Nome do app:** Feedzi: Sorteios e Roleta

**Descrição curta**

> Sorteios grátis sem limite de comentários, com roleta, times, moeda e dados.

**Descrição completa**

> Faça sorteios justos, rápidos e grátis com o Feedzi.
>
> ★ Totalmente grátis, sem limites
> Sem limite de comentários nem de sorteios por dia. Sem taxas escondidas, sem assinatura e sem o teto de "só os primeiros 100 comentários".
>
> ★ Sorteios pelos comentários
> Cole o link de um post do Instagram, YouTube ou Facebook. O Feedzi reúne os comentários e aplica suas regras automaticamente: mínimo de marcações, palavra obrigatória, prazo de participação, participações repetidas, ganhadores reservas e exclusão de ganhadores anteriores. Dá para juntar vários posts em um só sorteio.
>
> ★ Resultado comprovável
> O servidor escolhe os ganhadores com aleatoriedade criptográfica e assina o resultado. Cada sorteio tem um link de comprovação, para seus seguidores verem que nada foi alterado depois.
>
> ★ Listas, roleta e muito mais
> • Sorteie nomes de uma lista ou divida-a em times iguais
> • Roleta: escolha vários ganhadores de uma vez e dê mais chance à opção que quiser; inclui roleta de letras e de números
> • Roleta Sim ou Não: escreva sua pergunta e gire; adicione "talvez" se quiser
> • Sorteio de números, cara ou coroa e rolar dados (1–12 dados, D4 a D20)
> • Cor aleatória: roleta de cores (arco-íris, pastel, neon, cores de times) e gerador de cores (nome, HEX, RGB)
> • Um vídeo vertical que revela o ganhador, pronto para Stories e Reels do Instagram
> • Uma imagem pronta para compartilhar com os ganhadores: modelos Clássico, Confete, Simples e Neon
> • Letras para Instagram para a bio e as legendas (negrito, itálico, cursiva…)
> • Copie os resultados ou salve em CSV ou Excel
>
> ★ Simples
> Sem cadastro. Um tutorial rápido na primeira abertura. Seus sorteios anteriores e links de comprovação ficam salvos no seu aparelho. 13 idiomas, tema claro e escuro.
>
> O Feedzi não é afiliado nem endossado pelo Instagram, Meta, YouTube ou Google.

### Română (ro)

**Numele aplicației:** Feedzi: Concursuri & Roată

**Descriere scurtă**

> Concursuri gratuite fără limită de comentarii + roată, echipe, monedă, zaruri.

**Descriere completă**

> Cu Feedzi faci trageri la sorți corecte, rapide și gratuite.
>
> ★ Complet gratuit, fără limite
> Fără limită de comentarii sau de trageri pe zi. Fără costuri ascunse, fără abonament și fără plafonul „doar primele 100 de comentarii”.
>
> ★ Concursuri din comentarii
> Lipește linkul unei postări de pe Instagram, YouTube sau Facebook. Feedzi adună comentariile și aplică automat regulile tale: număr minim de etichetări, cuvânt obligatoriu, termen-limită, participări duble, câștigători de rezervă și excluderea câștigătorilor anteriori. Poți combina mai multe postări într-o singură tragere.
>
> ★ Rezultate verificabile
> Serverul alege câștigătorii cu aleatoriu criptografic și semnează rezultatul. Fiecare tragere are un link de dovadă, ca urmăritorii tăi să vadă că nimic nu a fost schimbat ulterior.
>
> ★ Liste, roată și altele
> • Extrage nume dintr-o listă sau împarte lista în echipe egale
> • Roata norocului: mai mulți câștigători deodată și șanse mai mari pentru opțiunea dorită; include roata literelor și roata numerelor
> • Roata Da sau Nu: scrie întrebarea și învârte; adaugă „poate” dacă vrei
> • Tragere de numere, cap sau pajură și zaruri (1–12 zaruri, Z4–Z20)
> • Culoare aleatorie: roata culorilor (curcubeu, pastel, neon, culori de echipă) și generator de culori (nume, HEX, RGB)
> • Un videoclip vertical care dezvăluie câștigătorul, gata pentru Instagram Stories și Reels
> • O imagine gata de distribuit pentru câștigători: șabloanele Clasic, Confetti, Simplu și Neon
> • Fonturi Instagram pentru bio și descrieri (îngroșat, cursiv, scris de mână…)
> • Copiază rezultatele sau salvează-le în CSV ori Excel
>
> ★ Simplu
> Fără cont. Un tutorial scurt la prima deschidere. Tragerile anterioare și linkurile de dovadă rămân pe dispozitivul tău. 13 limbi, temă luminoasă și întunecată.
>
> Feedzi nu este afiliat cu Instagram, Meta, YouTube sau Google și nu este susținut de acestea.

### Русский (ru-RU)

**Название приложения:** Feedzi: Розыгрыш и Колесо

**Краткое описание**

> Бесплатные розыгрыши без лимита комментариев, колесо, команды, монетка, кубики.

**Полное описание**

> Проводите честные, быстрые и бесплатные розыгрыши с Feedzi.
>
> ★ Полностью бесплатно, без ограничений
> Нет лимита на комментарии и на число розыгрышей в день. Никаких скрытых платежей, подписки и ограничения «только первые 100 комментариев».
>
> ★ Розыгрыши по комментариям
> Вставьте ссылку на пост в Instagram, YouTube или Facebook. Feedzi соберёт комментарии и сам применит ваши правила: минимум отметок, обязательное слово, срок участия, повторные участия, запасные победители и исключение прошлых победителей. Несколько постов можно объединить в один розыгрыш.
>
> ★ Проверяемый результат
> Сервер выбирает победителей с помощью криптографической случайности и подписывает результат. У каждого розыгрыша есть ссылка-доказательство: подписчики сами увидят, что потом ничего не меняли.
>
> ★ Списки, колесо и многое другое
> • Выбор имён из списка или деление списка на равные команды
> • Колесо фортуны: несколько победителей сразу и больше шансов для нужного варианта; есть колесо букв и колесо чисел
> • Колесо «Да или Нет»: задайте вопрос и крутите; при желании добавьте «может быть»
> • Случайное число, орёл или решка и бросок кубиков (1–12 кубиков, D4–D20)
> • Случайный цвет: колесо цветов (радуга, пастель, неон, цвета команд) и генератор цветов (название, HEX, RGB)
> • Вертикальное видео с объявлением победителя — готово для Instagram Stories и Reels
> • Готовая картинка с победителями: шаблоны «Классика», «Конфетти», «Минимализм» и «Неон»
> • Шрифты для Instagram для профиля и подписей (жирный, курсив, рукописный…)
> • Копируйте результаты или сохраняйте их в CSV и Excel
>
> ★ Просто
> Без регистрации. Короткое обучение при первом запуске. Прошлые розыгрыши и ссылки-доказательства хранятся на вашем устройстве. 13 языков, светлая и тёмная тема.
>
> Feedzi не связан с Instagram, Meta, YouTube или Google и не одобрен ими.

### العربية (ar)

**اسم التطبيق:** Feedzi: سحب عشوائي وعجلة

**الوصف المختصر**

> سحوبات مجانية بلا حد للتعليقات، مع عجلة وفرق وصورة أم كتابة ونرد.

**الوصف الكامل**

> أجرِ سحوباتك بعدل وسرعة ومجانًا مع Feedzi.
>
> ★ مجاني بالكامل وبلا حدود
> لا حد لعدد التعليقات ولا لعدد السحوبات في اليوم. لا رسوم خفية ولا اشتراك ولا قيد «أول 100 تعليق فقط».
>
> ★ سحب من التعليقات
> الصق رابط منشور على إنستغرام أو يوتيوب أو فيسبوك. يجمع Feedzi التعليقات ويطبّق قواعدك تلقائيًا: حد أدنى للإشارات، وكلمة إلزامية، وموعد نهائي للمشاركة، والمشاركات المكررة، والفائزين الاحتياطيين، واستبعاد الفائزين السابقين. يمكنك دمج عدة منشورات في سحب واحد.
>
> ★ نتائج قابلة للتحقق
> يختار الخادم الفائزين بعشوائية مشفّرة ويوقّع النتيجة. لكل سحب رابط إثبات، فيستطيع متابعوك التأكد من أن شيئًا لم يتغير لاحقًا.
>
> ★ قوائم وعجلة والمزيد
> • اسحب أسماء من قائمة أو قسّمها إلى فرق متساوية
> • عجلة السحب: اختر عدة فائزين دفعة واحدة وامنح أي خيار فرصة أكبر؛ مع عجلة الحروف وعجلة الأرقام
> • عجلة نعم أو لا: اكتب سؤالك وأدر العجلة، وأضف «ربما» إن شئت
> • سحب الأرقام، وصورة أم كتابة، ورمي النرد (من 1 إلى 12 نردًا، من 4 إلى 20 وجهًا)
> • لون عشوائي: عجلة ألوان (قوس قزح، باستيل، نيون، ألوان الفرق) ومولّد ألوان (الاسم، HEX، RGB)
> • فيديو عمودي يكشف الفائز، جاهز لقصص إنستغرام وريلز
> • صورة جاهزة للمشاركة للفائزين: قوالب كلاسيكي وقصاصات ملونة وبسيط ونيون
> • خطوط إنستغرام للنبذة والتعليقات (عريض، مائل، مكتوب بخط اليد…)
> • انسخ النتائج أو احفظها بصيغة CSV أو Excel
>
> ★ سهل
> دون تسجيل. شرح قصير عند أول تشغيل. تُحفظ سحوباتك السابقة وروابط الإثبات على جهازك. 13 لغة، مع وضع فاتح وداكن.
>
> Feedzi غير تابع لإنستغرام أو Meta أو يوتيوب أو Google ولا يحظى بتأييدها.

### 中文（简体，zh-CN）

**应用名称：** Feedzi：抽奖与转盘

**简短说明**

> 免费抽奖，评论数量不限；还有幸运转盘、随机分组、抛硬币和掷骰子。

**完整说明**

> 用 Feedzi 公平、快速、免费地抽奖。
>
> ★ 完全免费，没有限制
> 评论数量和每天的抽奖次数都不受限制。没有隐藏费用，不需要订阅，也没有“只取前 100 条评论”的限制。
>
> ★ 从评论中抽奖
> 粘贴 Instagram、YouTube 或 Facebook 帖子的链接。Feedzi 会收集评论并自动应用你的规则：最少 @ 好友数、必含关键词、截止时间、重复参与、候补中奖者，以及排除以往的中奖者。还可以把多个帖子合并成一次抽奖。
>
> ★ 结果可验证
> 服务器使用加密级随机数选出中奖者并为结果签名。每次抽奖都有一个证明链接，粉丝可以自己确认结果事后没有被修改。
>
> ★ 名单、转盘等更多工具
> • 从名单中随机抽取，或把名单平均分成几组
> • 幸运转盘：一次抽出多位中奖者，并可提高任意选项的概率；内置字母转盘和数字转盘
> • 是或否转盘：写下问题再转动，也可以加上“也许”
> • 随机数抽奖、抛硬币和掷骰子（1–12 个骰子，4 至 20 面）
> • 随机颜色：颜色转盘（彩虹、马卡龙、霓虹、队伍颜色）和颜色生成器（名称、HEX、RGB）
> • 揭晓中奖者的竖屏视频，可直接用于 Instagram 快拍和 Reels
> • 可直接分享的中奖图片：经典、彩纸、简约、霓虹四种模板
> • 用于简介和文案的 Instagram 花式字体（粗体、斜体、手写体……）
> • 复制结果，或保存为 CSV、Excel 文件
>
> ★ 简单易用
> 无需注册。首次打开有简短的引导。以往的抽奖记录和证明链接保存在你的设备上。支持 13 种语言，提供浅色和深色主题。
>
> Feedzi 与 Instagram、Meta、YouTube 或 Google 无关联，也未获得其认可。

## 7. Meta (Instagram / Facebook girişi)

Uygulamadaki giriş, sitenin giriş adresini (`https://heyfeedzi.com/api/auth/…/callback`) kullanıyor. Bu yüzden Meta uygulama ayarlarında **değişiklik gerekmez**. Yalnızca sitenin son sürümü yayında olmalı (InstaCekilis **v1.24.0** ve sonrası).
