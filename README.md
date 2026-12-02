# RA Chicken Plaosan — Website Pemesanan, Katalog Produk & Rekrutmen

Website resmi **RA Chicken Plaosan (Magetan)** untuk menampilkan katalog produk ayam segar (ayam hidup, karkas, dan frozen), pemesanan langsung melalui keranjang belanja terintegrasi WhatsApp, informasi cabang outlet, portal lowongan kerja, serta panel admin untuk pengelolaan produk harian.

> **Live Website:** [https://ra-chicken.com](https://ra-chicken.com)

---

## 1. Identitas Proyek (Output Mata Kuliah Manajemen Proyek)

| Komponen | Keterangan |
| :--- | :--- |
| **Nama Proyek** | Pengembangan Website Katalog, Pemesanan & Rekrutmen RA Chicken Plaosan |
| **Mata Kuliah** | Manajemen Proyek |
| **Dosen Pengampu** | `Diki Putra Setianto, M.Sc` |
| **Ketua / Pengembang** | `Achmad Eka Ardiansyah — 23081494386 — Project Manager` |
| **Anggota Tim** | `2. Rizal Akbar Kurniawan — 23081494188
3. Hesa Ramadhana Efendy — 23081494004
4. Hana Azighah Shabira — 23081494114
5. Syabila Dwi Valentina — 23081494125
6. Adi Wijaya — 23081494
` |
| **Program Studi / Kampus** | `Program Studi S1 Bisnis Digital, Fakultas Ekonomika dan Bisnis, Universitas Negeri Surabaya` |
| **Tahun Akademik** | `2026` |

---

## 2. Latar Belakang & Tujuan Proyek

### Latar Belakang
RA Chicken Plaosan merupakan usaha penyedia daging ayam hidup, ayam karkas, dan ayam frozen yang melayani pelanggan rumah tangga maupun pelaku usaha kuliner di wilayah Plaosan, Magetan, dan sekitarnya sejak 2005. Sebelumnya, informasi produk, harga harian, lokasi cabang, dan rekrutmen karyawan masih disampaikan secara manual sehingga pelanggan kesulitan melihat daftar produk secara terpusat.

### Tujuan Proyek
1. Menyediakan **katalog produk digital** yang mudah diakses dari perangkat mobile maupun desktop.
2. Mempermudah proses **pemesanan pelanggan** melalui keranjang belanja yang otomatis menyusun format pesanan ke WhatsApp.
3. Menyediakan **portal informasi lowongan kerja** (popup pengumuman + halaman khusus lamaran) yang terhubung ke WhatsApp rekrutmen.
4. Menyediakan **Admin Panel** agar pengelola dapat memperbarui harga, status stok, dan foto produk secara mandiri.

---

## 3. Ruang Lingkup Proyek (Project Scope)

| Modul | Deskripsi Fitur |
| :--- | :--- |
| **Storefront Utama** | Hero banner, keunggulan layanan (USP), profil usaha (About), dan informasi 3 cabang outlet (Branches). |
| **Katalog & Keranjang Belanja** | Pencarian/filter produk, keranjang belanja persisten (`localStorage`), serta checkout terpisah sesuai kategori (ayam hidup vs karkas/frozen) ke WhatsApp. |
| **Portal Lowongan Kerja** | Popup banner pengumuman saat pertama kali membuka website dan halaman khusus (`?lowongan`) berisi detail kualifikasi serta formulir lamaran cepat ke WhatsApp. |
| **Admin Panel (`?admin`)** | Login berbasis JWT, CRUD produk, manajemen status stok, upload gambar produk (`multer`), serta ekspor/impor data JSON. |
| **Backend API** | REST API menggunakan Express.js yang terhubung ke database MySQL, dengan mekanisme *fallback* data lokal di frontend jika API tidak aktif. |

---

## 4. Teknologi yang digunakan (Tech Stack)

### Frontend
- **React 19** & **Vite 8**
- **Lucide React** (ikon antarmuka)
- **CSS Custom Properties** (desain responsif tanpa dependensi framework CSS berat)

### Backend
- **Node.js** & **Express.js**
- **MySQL** (`mysql2/promise`)
- **JSON Web Token (`jsonwebtoken`)** untuk otentikasi Admin Panel
- **Multer** untuk upload gambar produk
- **CORS** & **dotenv** untuk manajemen konfigurasi lingkungan

---

## 5. Struktur Direktori

```text
rachicken-github/
├── public/                     # Aset statis publik (logo, gambar produk, poster lowongan)
├── server/                     # Backend Express.js + MySQL
│   ├── .env.example            # Template konfigurasi environment backend
│   ├── index.js                # Entry point REST API & otentikasi admin
│   └── package.json            # Dependensi backend
├── src/
│   ├── components/             # Komponen UI (Navbar, Hero, Catalog, Cart, AdminPanel, CareersPage, CareerPopup, dll.)
│   ├── config/                 # Konfigurasi tautan eksternal & kontak WhatsApp (dummy di repo publik)
│   ├── data/                   # Data produk bawaan (fallback saat backend offline)
│   ├── hooks/                  # Custom hook pengambilan data produk (useProducts.js)
│   ├── App.jsx                 # Root aplikasi & manajemen tampilan (store, careers, admin)
│   └── index.css               # Design system & styling global
├── .env.example                # Template environment frontend
├── .env.production             # Konfigurasi URL API produksi
├── .gitignore                  # Daftar file sensitif/build yang dikecualikan dari Git
├── index.html                  # Entry HTML & metadata SEO
├── package.json                # Dependensi & script frontend
└── vite.config.js              # Konfigurasi Vite
```

---

## 6. Panduan Instalasi & Menjalankan Secara Lokal

### Prasyarat
- **Node.js** (disarankan v18+)
- **npm**
- **MySQL** *(opsional — frontend tetap dapat berjalan menggunakan data fallback lokal di `src/data/products.js`)*

### A. Menjalankan Frontend
```bash
# 1. Masuk ke direktori proyek
cd rachicken-github

# 2. Instal dependensi frontend
npm install

# 3. (Opsional) Salin file environment
cp .env.example .env

# 4. Jalankan server pengembangan
npm run dev
```
Aplikasi frontend akan berjalan di `http://localhost:5173`.

- **Halaman Utama:** `http://localhost:5173/`
- **Halaman Lowongan Kerja:** `http://localhost:5173/?lowongan`
- **Admin Panel:** `http://localhost:5173/?admin`

### B. Menjalankan Backend API (Opsional)
```bash
# 1. Masuk ke folder server
cd server

# 2. Instal dependensi backend
npm install

# 3. Salin template environment dan isi kredensial Anda sendiri
cp .env.example .env

# 4. Jalankan server API
node index.js
```
Server API akan berjalan di `http://localhost:5000`.

### C. Build untuk Produksi
```bash
npm run build
```
Hasil build produksi akan tersimpan di folder `dist/`.

---

## 7. Keamanan & Pengelolaan Kredensial

Untuk menjaga keamanan sistem saat kode sumber dipublikasikan ke GitHub:
1. **Seluruh file `.env` dikecualikan** melalui `.gitignore` sehingga password admin, `JWT_SECRET`, dan kredensial database MySQL tidak ikut terunggah.
2. **Template konfigurasi** disediakan pada `.env.example` dan `server/.env.example` agar pengembang lain dapat menyalin dan mengisi kredensial masing-masing.
3. **Nomor WhatsApp pada repositori ini menggunakan nomor dummy** (`0812-3456-7890` / `0898-7654-3210`) untuk menjaga privasi kontak operasional.

---

## 8. Rencana Pengembangan (Roadmap)

- [ ] Integrasi database cloud / sinkronisasi stok real-time antar cabang.
- [ ] Notifikasi pesanan otomatis dan riwayat transaksi di Admin Panel.
- [ ] Pengelolaan status buka/tutup lowongan kerja langsung dari Admin Panel.
- [ ] Penambahan pengujian otomatis (*unit & end-to-end testing*).
