# Öğretmen not paneli

9-Fen A, 10-Fen A ve 11-Fen A için ders ders not girişi. Kayıtlar Firebase'de (Firestore) tutulur, giriş kullanıcı adı ve şifreyle yapılır.

> Bu repo herkese açık. Öğrenci adlarını ve notları buraya **koyma**; liste site üzerinden Excel ile yüklenir ve yalnızca Firestore'da durur.

## Kurulum

1. [Firebase Console](https://console.firebase.google.com)'da proje oluştur veya var olanı aç.
2. **Authentication > Sign-in method** bölümünde **Email/Password**'ü etkinleştir. Sonra **Users > Add user** ile hesabını aç: e-posta `KULLANICIADIN@notpaneli.example.com` (küçük harf), şifre senin seçtiğin güçlü bir şifre. Sitede yalnızca kullanıcı adını yazarsın. Şifreyi repoya yazma.
3. **Firestore Database** bölümünde veritabanını **production mode** ile oluştur.
4. Firestore'un **Rules** sekmesine `firestore.rules` dosyasının içeriğini yapıştır ve **Publish**'e bas. Projede başka bir uygulama da varsa onun kurallarını silme, yalnızca `ogretmenler` bloğunu ekle.
5. **Proje ayarları > Genel > Uygulamalarınız** bölümünden bir web uygulaması ekle, verilen `firebaseConfig` değerlerini `firebase-config.js` dosyasına yapıştır.
6. Siteyi yayımla: GitHub'da **Settings > Pages > Deploy from a branch > main / (root)**.
7. Siteyi aç, giriş yap, **Sınıf listesini düzenle** bölümünden okulun Excel listesini yükle.

Dosyaya çift tıklayarak açmak çalışmaz; bilgisayarda denemek için klasörde `python3 -m http.server 8000` çalıştırıp `http://localhost:8000` adresini aç.

## Notlar

- Her derste iki dönem, her dönemde 1. yazılı, 2. yazılı ve bir sözlü vardır.
- Dönem ortalaması üç notun aritmetik ortalaması, yıl sonu iki dönemin ortalamasıdır.
- **Excel indir** ile alınan dosya yedek olarak geri yüklenebilir.
- Sekme kapanınca oturum biter; ortak bilgisayarda yine de **Çıkış yap**'a bas.
- Şifreyi unutursan Firebase Console'da **Users** bölümünden hesabı silme: kayıtlar o hesaba bağlıdır. Şifreyi Admin SDK ile değiştir ya da hesabı en baştan gerçek e-postanla aç; o zaman sıfırlama postası gelir ve sitede de e-postanı yazarsın.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html`, `app.js` | Panel |
| `store.js` | Firebase girişi ve kayıt |
| `firebase-config.js` | Senin proje bilgilerin |
| `firestore.rules` | Erişim kuralları |

Sınıf veya ders eklemek için `app.js` içindeki `CL` listesini düzenle.
