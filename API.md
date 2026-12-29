# Dokumentasi REST API FlipPlay

Base URL lokal:

```text
http://127.0.0.1:8000/api
```

Header standar untuk seluruh request API:
- `Accept: application/json`
- `Content-Type: application/json` (kecuali saat mengirim `multipart/form-data` / upload file)
- `Authorization: Bearer <access_token>` (wajib untuk endpoint yang membutuhkan autentikasi)

---

## Daftar Endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Public | Registrasi akun baru. Role otomatis diset `'user'` (field `role` dari body diabaikan). Mengembalikan `201`. |
| `POST` | `/api/auth/login` | Tidak | Public | Login dengan `email` dan `password`. Mengembalikan `access_token` JWT dan data `user`, atau `401` jika kredensial salah. |
| `GET` | `/api/auth/me` | Ya (`auth:api`) | `user`, `creator` | Mengambil profil pengguna yang sedang login. |
| `POST` | `/api/auth/logout` | Ya (`auth:api`) | `user`, `creator` | Menonaktifkan (invalidate) token JWT yang sedang aktif. |
| `GET` | `/api/media` | Tidak | Public | Menampilkan daftar seluruh media. Mendukung query pencarian `?title=<kata_kunci>`. |
| `GET` | `/api/media/{media}` | Tidak | Public | Menampilkan detail satu media beserta relasi `users`. |
| `GET` | `/api/users/{user}/collection` | Ya (`auth:api`) | `user`, `creator` | Menampilkan profil user beserta daftar koleksi media miliknya. |
| `POST` | `/api/users/{user}/collection` | Ya (`auth:api`) | `user`, `creator` | Menambahkan `media_id` ke koleksi user (`409` jika sudah ada). |
| `DELETE` | `/api/users/{user}/collection/{media}` | Ya (`auth:api`) | `user`, `creator` | Menghapus media dari koleksi user (`404` jika tidak ditemukan di koleksi). |
| `GET` | `/api/creator-studio/media` | Ya (`auth:api`) | `creator` | Menampilkan daftar media untuk halaman Creator Studio. |
| `POST` | `/api/creator-studio/media` | Ya (`auth:api`) | `creator` | Menambahkan media baru (mendukung upload file `thumbnail` via `multipart/form-data`). |
| `GET` | `/api/creator-studio/media/{media}` | Ya (`auth:api`) | `creator` | Menampilkan detail satu media di Creator Studio. |
| `PUT` / `PATCH` | `/api/creator-studio/media/{media}` | Ya (`auth:api`) | `creator` | Memperbarui data media. Untuk upload file gambar baru, gunakan `POST` dengan field `_method=PUT`. |
| `DELETE` | `/api/creator-studio/media/{media}` | Ya (`auth:api`) | `creator` | Menghapus media sekaligus file `thumbnail` terkait dari storage `public`. |

---

## Contoh Request & Response

### 1. Register (`POST /api/auth/register`)

Request body (`application/json`):
```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "password123"
}
```

Response (`201 Created`):
```json
{
  "message": "Registrasi berhasil.",
  "user": {
    "id": 2,
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "role": "user"
  }
}
```

### 2. Login (`POST /api/auth/login`)

Request body (`application/json`):
```json
{
  "email": "creator@flipplay.com",
  "password": "password123"
}
```

Response (`200 OK`):
```json
{
  "message": "Login berhasil.",
  "access_token": "<jwt_token>",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": 1,
    "name": "FlipPlay Creator",
    "email": "creator@flipplay.com",
    "role": "creator"
  }
}
```

### 3. Daftar Media Publik (`GET /api/media`)

Response (`200 OK`):
```json
{
  "data": [
    {
      "id": 1,
      "title": "Naruto Shippuden",
      "type": "anime",
      "genre": "Action",
      "description": "Perjalanan Naruto menjadi Hokage.",
      "thumbnail": "thumbnails/contoh.jpg",
      "thumbnail_url": "http://localhost:8000/storage/thumbnails/contoh.jpg"
    }
  ]
}
```

### 4. Tambah Media di Creator Studio (`POST /api/creator-studio/media`)

Request body (`multipart/form-data`):
- `title` (required, unique, string, max:255)
- `type` (required, string, max:100 — contoh: `anime`, `drama`, `manga`, `light-novel`, `movie`, `series`)
- `genre` (required, string, max:100)
- `description` (nullable, string)
- `thumbnail` (nullable, image: `jpg`, `jpeg`, `png`, `webp`, max `2048` KB)

### 5. Update Media dengan File Baru (`POST /api/creator-studio/media/{media}`)

Gunakan `POST` dengan `multipart/form-data` dan tambahkan field:
- `_method`: `PUT`
- Field yang ingin diubah (`title`, `type`, `genre`, `description`, `thumbnail`)

Jika `thumbnail` baru diunggah, file lama akan otomatis dihapus dari disk `public`.

---

## Format Error Umum

- **`401 Unauthorized`**: Token tidak ada, tidak valid, expired, atau sudah di-logout.
- **`403 Forbidden`**: Role akun tidak memiliki izin mengakses endpoint (misal role `user` mengakses `/api/creator-studio/*`).
- **`404 Not Found`**: Data media atau user tidak ditemukan.
- **`409 Conflict`**: Media sudah ada di dalam koleksi user.
- **`422 Unprocessable Content`**: Validasi input gagal, mengembalikan `{ "message": "...", "errors": { "field": ["..."] } }`.
