# FlipPlay API (Backend Laravel)

Backend REST API untuk platform **FlipPlay** menggunakan autentikasi JWT (`php-open-source-saver/jwt-auth`), RBAC (`user` dan `creator`), serta upload thumbnail ke disk `public`.

Untuk panduan lengkap proyek (termasuk frontend `frontend-flipplay/`), lihat [../README.md](../README.md) dan daftar endpoint di [../API.md](../API.md).

## Ringkasan Menjalankan Backend

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan storage:link
php artisan migrate
php artisan db:seed
php artisan db:seed --class=CreatorSeeder
php artisan config:clear
php artisan serve
```

## Akun Creator Demo

- **Email:** `creator@flipplay.com`
- **Password:** `password123`
- **Role:** `creator`
