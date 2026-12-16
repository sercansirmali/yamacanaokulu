# Yamaç — Statik site yayınlama

Site tamamen statiktir (HTML / CSS / JS). İçerik `data/content.json` dosyasından yüklenir. Admin paneli yoktur.

## Günlük kullanım

Metin veya görsel değişince:

1. Dosyaları lokalde düzenleyin
2. `git add` → `git commit` → `git push`
3. GitHub Pages birkaç dakika içinde günceller

| Ne değişecek | Ne yapacaksınız |
|---|---|
| Metin / başlık / iletişim | `data/content.json` düzenleyin |
| Görsel | Dosyayı `images/` veya `uploads/` içine koyun; JSON’daki yolu güncelleyin |
| Tasarım / davranış | `css/`, `js/`, `index.html` |

## Yerel önizleme

`file://` ile açmayın; `content.json` yüklenmez. Proje klasöründe:

```powershell
npx --yes serve .
```

Tarayıcıda gösterilen adresi açın (genelde `http://localhost:3000`).

## GitHub Pages kurulumu (bir kez)

1. GitHub’da boş bir repo oluşturun (ör. `yamac-project`).
2. Bu klasörde remote ekleyip push edin:

```powershell
git remote add origin https://github.com/KULLANICI/REPO.git
git push -u origin main
```

3. Repo → **Settings** → **Pages**:
   - Source: **GitHub Actions**
4. İlk push’tan sonra **Actions** sekmesinde “Deploy GitHub Pages” işinin yeşil olduğunu kontrol edin.
5. Site adresi: `https://KULLANICI.github.io/REPO/`

### Özel domain

1. Pages ayarlarında **Custom domain** alanına domain’inizi yazın (ör. `www.siteniz.com`).
2. Domain DNS’inde:
   - `www` için CNAME → `KULLANICI.github.io`
   - kök domain (`siteniz.com`) için GitHub’ın A kayıtlarını kullanın (Pages dokümantasyonundaki IP’ler)
3. DNS yayıldıktan sonra Pages’te “Enforce HTTPS” açın.

## Klasör yapısı

```
/
├── index.html          → Ziyaretçi sitesi
├── data/
│   └── content.json    → Tüm site içeriği
├── uploads/            → Yüklenen / ek görseller
├── images/             → Logo ve sabit görseller
├── css/
├── js/
└── .github/workflows/  → GitHub Pages deploy
```

## İçerik notları

- `content.json` içinde yollar göreli olmalı: `images/...` veya `uploads/...`
- HTML etiketli alanlarda (`<br>` vb.) JSON string’inde kaçış karakterlerine dikkat edin
- Büyük görselleri sıkıştırın; push ve yükleme hızı için faydalıdır

### Anaokulu (`kids`) alanları

Anaokulu sayfasının tüm metinleri `data/content.json` içindeki `kids` bloğundadır:

| Alan | Açıklama |
|---|---|
| `kids.nav` | Logo alt yazısı, menü bağlantıları (`links`), "Ana sayfa" ve randevu butonu |
| `kids.hero` | `titleLine1` / `titleLine2`, metin, `primaryCta` / `secondaryCta`, `stats` (`icon`: smile, star, home), `images` (slayt) |
| `kids.program` | "Neden Anaokulu?" başlık/metin/buton + `items` (`icon`: brain, heart, people, sprout; `color`: pink, orange, blue, green; `slug`, `body`, `cover` makale için) |
| `kids.approach` | "Nasıl Bir Anaokulu?": `image`, `points` (onay listesi), `quote` |
| `kids.team` | Uzman kadro başlığı/metni, grup görseli `image`, ekip kartları `items` |
| `kids.reviews` | Başlık/metin/buton + `items` (`quote`, `name`, `role`, `avatar`) |
| `kids.contact` | Adres, telefon, e-posta ve form metinleri (`form`) |
| `kids.footer` | Alt yazı, bağlantılar (`href` veya `go: "home"`), telif metni |

- Görsel alanı (`approach.image`, `team.image`) boşsa sayfada yer tutucu gösterilir.
- Veli yorumları 2'den fazlaysa slayt otomatik olarak noktalı gezinti gösterir.
