# d'Amour Rezervasyon Sitesi

Müşteri talepleri **Neon** veritabanına yazılır, yönetici panelinde (`siteadresi/#yonetici`) görünür.

## Kurulum (yaklaşık 10 dk)

1. **Neon:** neon.tech'te proje aç → *Connection string*'i kopyala (`postgresql://...`). Tabloyu elle kurmana gerek yok, ilk istekte otomatik oluşur.
2. **GitHub:** Bu klasörün içeriğini bir repoya yükle.
3. **Vercel:** vercel.com → *Add New Project* → GitHub reposunu seç. Deploy etmeden önce *Environment Variables* kısmına ekle:
   - `DATABASE_URL` = Neon connection string
   - `ADMIN_PASSWORD` = yönetici paneli şifresi (uzun ve zor bir şifre seç)
4. *Deploy*'a bas. Site hazır. Yönetici paneli: `https://siteadresin.vercel.app/#yonetici`

> GitHub Pages tek başına yetmez; talepleri kaydeden `api/` klasörü bir sunucu tarafı ister. Vercel (ücretsiz) bunu otomatik çalıştırır. Netlify/Cloudflare da olur ama dosyalar Vercel için hazırlandı.

## Düzenleme
- Menü, fiyat, rezervasyon ücreti ve masa konumları `index.html` içinde `CONFIG`, `MENU`, `POS` bölümünde.
- Rezervasyon ücreti değişirse `api/talep.js` içindeki `FEE` değerini de aynı yap.
- Vergi oranı değişirse `api/talep.js` içindeki `1.1` çarpanını güncelle.
