# AquaPure - Su Arıtma Sitesi

Node.js + Express + EJS + SQLite ile geliştirilmiş tam kapsamlı su arıtma işletmesi web sitesi.

## Kurulum

```bash
npm install
node server.js
```

Geliştirme modunda (otomatik yeniden başlatma):
```bash
npm run dev
```

## Erişim

| URL | Açıklama |
|-----|----------|
| http://localhost:3000 | Ana site |
| http://localhost:3000/urunler | Ürünler |
| http://localhost:3000/hizmetler | Hizmetler |
| http://localhost:3000/hakkimizda | Hakkımızda |
| http://localhost:3000/iletisim | İletişim |
| http://localhost:3000/admin/login | Admin paneli |

## Admin Bilgileri

- **Kullanıcı adı:** admin
- **Şifre:** admin123

## Admin Panel Özellikleri

- Dashboard (istatistikler + son mesajlar)
- Ürün ekleme / düzenleme / silme
- Görsel yükleme (JPG, PNG, WEBP — max 5MB)
- Site ayarları (WhatsApp numarası, şirket bilgileri, hero metni)
- İletişim mesajları görüntüleme

## Teknolojiler

- **Backend:** Node.js + Express.js
- **Template:** EJS
- **Veritabanı:** SQLite (better-sqlite3)
- **Dosya yükleme:** Multer
- **Session:** express-session
- **CSS:** Vanilla CSS (framework yok)
