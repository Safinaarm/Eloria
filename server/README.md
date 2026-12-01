# PANDUAN DATABASE & HOSTING ELORIA AWARDS

Aplikasi Eloria Awards kini telah dilengkapi **Database Relasional Nyata** yang memisahkan **Tabel Roles** dan **Tabel Users** secara terstruktur, serta siap di-hosting secara online (Cloud).

---

## 1. STRUKTUR DATABASE (Tabel Roles & Tabel Users)

### A. Tabel `roles` (Hak Akses)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | INT / INTEGER (PK) | 1 = Admin, 2 = User |
| `role_name` | VARCHAR(50) | 'admin' atau 'user' |
| `description` | TEXT | Keterangan wewenang hak akses |
| `created_at` | TIMESTAMP | Waktu pembuatan |

### B. Tabel `users` (Pengguna & Administrator)
| Kolom | Tipe | Relasi / Keterangan |
|---|---|---|
| `id` | VARCHAR(50) (PK) | ID unik pengguna (misal: `usr-admin`, `usr-1`) |
| `role_id` | INT (FK) | **FOREIGN KEY** merujuk ke `roles(id)` |
| `name` | VARCHAR(150) | Nama lengkap pengguna |
| `email` | VARCHAR(150) (UNIQUE) | `@gmail.com` (Voter) atau `@admin.com` (Admin) |
| `password` | VARCHAR(255) | Kata sandi akun |
| `avatar` | VARCHAR(255) | Link foto profil |
| `ballot_balance` | INT | Saldo ballot suara (Admin: 9999, User baru: 35) |
| `membership` | VARCHAR(100) | Status membership (Silver Patron, dsb.) |
| `status` | VARCHAR(50) | 'Active' / 'Inactive' |
| `created_at` | TIMESTAMP | Tanggal pendaftaran |

---

## 2. CARA MENJALANKAN DATABASE LOKAL

1. Buka terminal di folder root project:
   ```bash
   node server/server.js
   ```
2. Server database relasional langsung aktif di `http://localhost:5000` dengan SQLite otomatis (tanpa perlu install MySQL manual).
3. Jalankan frontend:
   ```bash
   npm run dev
   ```

---

## 3. CARA HOSTING DATABASE SECARA ONLINE (GRATIS)

### OPSI 1: SUPABASE (Paling Direkomendasikan & Gratis Selamanya)
Supabase menyediakan database PostgreSQL cloud gratis dengan visual dashboard tabel yang sangat mudah:
1. Daftar gratis di [https://supabase.com](https://supabase.com).
2. Klik **New Project** (beri nama `eloria-database`).
3. Buka menu **SQL Editor** di sidebar kiri.
4. Buka file `database_supabase.sql` yang ada di project ini, copy seluruh isinya, lalu paste ke SQL Editor Supabase dan klik **Run**.
5. Tabel `roles`, `users`, `events`, `books`, dll. langsung terbentuk dengan relasi foreign key!
6. Buka **Project Settings -> API** untuk melihat `Project URL` dan `anon key`.

---

### OPSI 2: HOSTING BACKEND DI RENDER.COM ATAU RAILWAY
Jika ingin menghosting API server Node.js:
1. Push project ini ke GitHub.
2. Buka [https://render.com](https://render.com) (gratis).
3. Pilih **New Web Service** -> Hubungkan repo GitHub Anda.
4. Set **Root Directory**: `server`
5. Set **Build Command**: `npm install`
6. Set **Start Command**: `node server.js`
7. Klik **Deploy**. Anda akan mendapatkan URL publik seperti: `https://eloria-api.onrender.com`
8. Masukkan URL tersebut ke pengaturan Database di aplikasi Eloria!

---

### OPSI 3: HOSTING DI CPANEL / PHPMYADMIN / MYSQL CLOUD
1. Buka cPanel atau phpMyAdmin (Hostinger, Niagahoster, InfinityFree, Railway, TiDB Cloud, Aiven).
2. Buat database baru: `eloria_db`.
3. Buka tab **Import**.
4. Pilih file `database.sql` dari project ini, lalu klik **Go / Kirim**.
5. Seluruh tabel relasional `roles` dan `users` siap digunakan!
