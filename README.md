# FlipPlay

FlipPlay adalah proyek aplikasi web katalog hiburan digital (anime, drama, manga, light novel, movie, dan series) yang terdiri dari backend REST API berbasis Laravel dan frontend JavaScript murni (Vanilla JS).

Dokumentasi lengkap seluruh endpoint tersedia di [API.md](API.md).

---

## Teknologi yang Digunakan

- **Backend (`flipplay-api/`):** PHP 8.3+, Laravel, MySQL, `php-open-source-saver/jwt-auth` (JWT Authentication & RBAC), Laravel Public Storage.
- **Frontend (`frontend-flipplay/`):** HTML5, CSS3, Vanilla JavaScript (`fetch` API, `FormData`, `localStorage`).

---

## Struktur Folder Utama

```text
DEMO_WEB/
├── flipplay-api/         # Backend REST API Laravel
├── frontend-flipplay/    # Frontend HTML, CSS, Vanilla JS
│   ├── css/style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── index.js
│   │   ├── login.js
│   │   ├── register.js
│   │   └── creator-studio.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   └── creator-studio.html
├── API.md                # Dokumentasi endpoint REST API
└── README.md             # Panduan instalasi & penggunaan
```

---

## Cara Instalasi & Menjalankan Backend (`flipplay-api`)

1. Pastikan **MySQL** sudah berjalan (misalnya melalui XAMPP) dan buat database kosong bernama `flipplay_api`.
2. Masuk ke folder backend dan install dependensi:
   ```bash
   cd flipplay-api
   composer install
   ```
3. Salin file `.env.example` menjadi `.env`, lalu sesuaikan koneksi database jika diperlukan:
   ```bash
   cp .env.example .env
   ```
4. Generate `APP_KEY` dan `JWT_SECRET`:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
5. Buat symbolic link agar file upload thumbnail dapat diakses publik:
   ```bash
   php artisan storage:link
   ```
6. Jalankan migrasi dan seeder akun demo:
   ```bash
   php artisan migrate
   php artisan db:seed
   php artisan db:seed --class=CreatorSeeder
   ```
7. Bersihkan cache konfigurasi dan jalankan server Laravel:
   ```bash
   php artisan config:clear
   php artisan serve
   ```
   Backend akan berjalan di `http://127.0.0.1:8000` (API base URL: `http://127.0.0.1:8000/api`).

---

## Cara Menjalankan Frontend (`frontend-flipplay`)

Backend sudah mengonfigurasi CORS di `flipplay-api/config/cors.php` untuk origin lokal:
- `http://127.0.0.1:5500`
- `http://localhost:5500`
- `http://127.0.0.1:5173`
- `http://localhost:5173`

Pilih salah satu cara berikut untuk membuka frontend:

- **Opsi 1 — VS Code Live Server (Port 5500):**
  Klik kanan `frontend-flipplay/index.html` lalu pilih **Open with Live Server**.
- **Opsi 2 — PHP Built-in Server (Port 5500):**
  ```bash
  cd frontend-flipplay
  php -S 127.0.0.1:5500
  ```
  Lalu buka `http://127.0.0.1:5500/index.html` di browser.

> Jika backend berjalan di alamat/port berbeda, ubah konstanta `API_BASE_URL` pada `frontend-flipplay/js/api.js`.

---

## Akun Demo

| Role | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| `creator` | `creator@flipplay.com` | `password123` | Dibuat oleh `CreatorSeeder`. Memiliki akses ke **Creator Studio** (CRUD + upload thumbnail). |
| `user` | `test@example.com` | `password` | Dibuat oleh `DatabaseSeeder` (default factory password), atau buat akun baru lewat halaman `register.html`. |

---

## Fitur Frontend

- **Beranda (`index.html`):** Menampilkan daftar media publik dari `GET /api/media` beserta gambar thumbnail, pencarian judul, loading state, dan navbar dinamis sesuai status login & role (`Creator Studio` hanya tampil untuk role `creator`).
- **Register (`register.html`) & Login (`login.html`):** Form autentikasi dengan loading state, penonaktifan tombol submit saat request berlangsung, serta pesan error validasi `422` per field.
- **Creator Studio (`creator-studio.html`):** Route guard untuk memastikan hanya akun login dengan role `creator` yang dapat mengakses halaman, form tambah/edit konten dengan upload file `FormData` (`_method=PUT` saat edit), hapus konten dengan konfirmasi, serta penanganan error `401`/`403`.
