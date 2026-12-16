# 🚀 Kayfolios — Portfolio, Educator Showcase & Dynamic CMS

Website portofolio, showcase karya & prestasi siswa, serta blog dinamis milik **Kornelius Rhesa, S.Pd.** (*High School Informatics Teacher, IT Competition Coach & Full-Stack Developer*).

Dibangun di atas **Next.js 14 (App Router)**, **Tailwind CSS** bergaya **Neubrutalism**, dan **PostgreSQL (Supabase)** sebagai CMS mandiri tanpa ketergantungan pada CMS eksternal.

---

## 🛠️ Tech Stack

| Layer | Teknologi | Fungsi |
| :--- | :--- | :--- |
| **Framework** | Next.js 14 (App Router) | Server Components, Dynamic Routes, API Routes |
| **Styling** | Tailwind CSS + `@tailwindcss/typography` | Tema Neubrutalism (`#282C33`, `#FFA841`), layout responsif & prose artikel |
| **Database** | PostgreSQL (Supabase) + `pg` | Penyimpanan konten CMS, konfigurasi sistem, dan gambar (`BYTEA`) |
| **Rich Text Editor** | Tiptap (ProseMirror) | Editor WYSIWYG + mode HTML untuk artikel blog |
| **Icons** | `@phosphor-icons/react` | Set ikon konsisten di halaman publik dan admin |
| **Auth & Security** | HMAC-SHA256 + `HttpOnly` Cookie | Autentikasi sesi dashboard admin |

---

## 🔄 Alur Kerja Sistem (Workflow)

```mermaid
flowchart LR
    Visitor["Pengunjung Publik"] -->|"1. Akses / & Arsip"| NextRSC["Next.js Server Components"]
    Admin["Admin / Guru (/admin)"] -->|"Login HMAC Cookie"| AdminUI["Admin Dashboard Studio"]
    AdminUI -->|"CRUD + Crop Gambar"| API["/api/admin/*"]
    API -->|"Query & Revalidate"| DB[("PostgreSQL Supabase")]
    NextRSC -->|"Cek Maintenance & Fetch Data"| DB
    NextRSC -->|"Render SSR + Tabbed UI"| Visitor
```

1. **Inisialisasi Database Otomatis:** Saat aplikasi pertama kali mengakses database melalui `ensureDbReady()` di `src/lib/db.js`, seluruh tabel (`posts`, `projects`, `school_events`, `competition_wins`, `certificates`, `student_hall_of_fame`, `blog_media`, `app_meta`) otomatis dibuat dan diisi data awal (*auto-seed*) jika masih kosong.
2. **Pengelolaan Konten via `/admin`:** Admin login di `/admin/login`, lalu mengelola seluruh modul konten (artikel, proyek, momen sekolah, prestasi lomba, sertifikat, karya siswa, hingga *Maintenance Mode*) langsung dari satu dashboard. Setiap perubahan memanggil `revalidatePath()` agar langsung live.
3. **Media Upload & Image Crop:** Gambar yang diunggah lewat admin dipotong terlebih dahulu secara client-side menggunakan `<canvas>` (`ImageCropModal`) dengan preset rasio (`16:9`, `4:3`, `1:1`, `Original`), disimpan ke tabel `blog_media` (`BYTEA`), dan disajikan melalui `/api/media/[id]` dengan header cache.
4. **Penyajian Publik & Navigasi:** Halaman utama `/` merangkum konten dalam 5 section terstruktur (mengikuti kaidah *8 Golden Rules of Interface Design*), sementara arsip lengkap tersedia di halaman masing-masing dengan pencarian, filter, dan modal detail.

---

## ✨ Fitur Utama

### 1. Landing Page `/` & UX Navigasi
* **Hacker Boot Terminal (`HackerBootOverlay` & `HackerLoader`):** Animasi terminal booting saat pertama kali masuk yang otomatis fade-out dan menutup setelah proses selesai.
* **5 Section Terstruktur:**
  1. **Intro & Philosophy:** Hero section dengan efek *typewriter*, CTA CV & Blog, kontak cepat, serta quote *Mori Calliope* dengan avatar 1:1 mandiri.
  2. **Teaching & Student Impact (`#teaching_sec`):** Pengalaman mengajar + **Tabbed Showcase** untuk *Competition Wins*, *Student Hall of Fame*, dan *School Moments*.
  3. **Projects, Certs & Writing (`#portfolio_sec`):** **Tabbed Showcase** untuk *Top Projects*, *My Certificates*, dan *Latest Blog Posts*.
  4. **Skills (`#skills_sec`):** Pengelompokan keahlian mengajar, web engineering, database, desain, dan manajemen proyek.
  5. **Contact (`#contact_sec`):** Daftar channel kontak lengkap dalam format button (Email, WhatsApp, Discord, LinkedIn, GitHub).
* **Scroll-Spy Navbar, `Ctrl+K` Quick Jump & Back to Top:** Navbar otomatis menyorot section aktif saat scroll, dilengkapi `QuickCommandPalette` (`Ctrl+K` / `Cmd+K`) dan tombol floating `Back to Top`.
* **Route Transition Spinner (`SpinnerLoader`):** Indikator loading ringan saat berpindah antar halaman arsip.

### 2. Halaman Arsip Khusus (Full Dynamic)
* **`/hall-of-fame` (Student Hall of Fame):** Showcase produk digital buatan siswa (tugas akhir kelas, ekskul, maupun eksplorasi pribadi) lengkap dengan filter kategori & asal karya, profil + sosmed siswa, *Teacher & Coach Note*, serta tombol *Live Demo* dan *Source Code*.
* **`/competitions` (Student IT Competition Wins):** Arsip prestasi lomba IT siswa bimbingan dengan filter tahun dan modal detail.
* **`/school-events` (School Moments & Events):** Galeri kegiatan sekolah dan lab komputer dengan dukungan **multiple photos** per kartu dan carousel lightbox.
* **`/projects` (Top Personal Projects):** Daftar lengkap proyek software pribadi dengan pencarian dan filter teknologi.
* **`/certificates` (My Certificates):** Koleksi sertifikat mengajar, pelatihan, dan keahlian dengan filter kategori dan modal verifikasi kredensial.
* **`/blog` & `/blog/[slug]`:** Direktori artikel dengan filter tag, pencarian, Table of Contents otomatis, navigasi artikel *Prev/Next*, serta **estimasi Read Time otomatis** berdasarkan jumlah kata (~200 kata/menit).

### 3. Admin Dashboard (`/admin`) & Maintenance Mode
* **Multi-Module Studio:** Tab terpisah untuk mengelola *Posts*, *Projects*, *Events*, *Wins*, *Certs*, dan *Hall of Fame* (tambah, edit, hapus, urutkan, toggle *Featured on Home* & *Visible/Hidden*).
* **Tiptap Rich Text Editor:** Mendukung formatting lengkap, heading, tabel, code block, mode HTML mentah, serta upload gambar terintegrasi.
* **Built-in Image Cropper (`ImageCropModal`):** Crop, zoom, dan atur posisi foto sebelum upload tanpa library eksternal.
* **Maintenance Mode:** Switch ON/OFF dan editor pesan custom dari sidebar admin yang langsung mengaktifkan tampilan `MaintenanceView` di seluruh rute publik.

---

## 📁 Struktur Folder Utama

```text
Kayfolios/
├── public/assets/                  # Gambar statis & ilustrasi (avatar, logo, dll.)
├── src/
│   ├── app/
│   │   ├── admin/                  # Halaman login, dashboard, dan editor post
│   │   ├── api/
│   │   │   ├── admin/              # Endpoint CRUD terproteksi (posts, projects, events, wins, certs, hall-of-fame, maintenance, upload)
│   │   │   └── media/[id]/         # Endpoint penyaji gambar dari PostgreSQL BYTEA
│   │   ├── blog/                   # Halaman daftar blog & detail artikel [slug]
│   │   ├── certificates/           # Halaman arsip sertifikat
│   │   ├── competitions/           # Halaman arsip prestasi lomba siswa
│   │   ├── hall-of-fame/           # Halaman showcase karya siswa
│   │   ├── projects/               # Halaman arsip proyek pribadi
│   │   ├── school-events/          # Halaman galeri momen sekolah
│   │   ├── components/             # Komponen publik, TabbedShowcase, QuickCommandPalette, & admin/*
│   │   ├── layout.jsx              # Root layout (HackerBootOverlay, QuickCommandPalette, BackToTop)
│   │   └── page.jsx                # Landing page utama (5 section)
│   ├── data/homeContent.js         # Data statis pengalaman mengajar
│   └── lib/                        # Koneksi DB (db.js), auth (auth.js), maintenance, & query helper tiap modul
└── package.json
```

---

## ⚙️ Environment Variables

Salin `.env.example` menjadi `.env.local` (atau atur di *Environment Variables* Vercel):

```env
DATABASE_URL="postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres"
ADMIN_PASSWORD="password-admin-yang-kuat"
ADMIN_SESSION_SECRET="64-char-random-hex-secret"
```

> **Catatan Deployment Vercel & Supabase:** Gunakan URL **Connection Pooling** Supabase (port `6543`, host `.pooler.supabase.com`) agar kompatibel dengan serverless IPv4 di Vercel dan menghindari error `ENOTFOUND` atau timeout pada direct connection IPv6.

---

## 🚀 Menjalankan Secara Lokal

```bash
# 1. Install dependencies
npm install

# 2. Jalankan development server
npm run dev

# 3. Cek lint & production build
npm run lint
npm run build
```

Akses website di `https://kayfolios.vercel.app` dan dashboard admin di `https://kayfolios.vercel.app/admin`.
