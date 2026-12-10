# Dokumentasi Backend — E-Learning LMS Backoffice

Dokumentasi ini merangkum arsitektur dan implementasi lengkap sisi **Backend & Backoffice Web** (Google Apps Script + Cloudflare Worker Proxy + Google Sheets).

---

## 1. Arsitektur Sistem

Sistem backend berjalan menggunakan pola **Google Apps Script (GAS) Web App** yang dibungkus oleh **Cloudflare Worker** sebagai *reverse proxy* untuk menangani *routing* dan penyimpanan cookie sesi (`lms_session`):

```text
[Browser Admin / Aplikasi Mobile]
        │
        ▼ (HTTPS + Cookie lms_session / Token Session)
[Cloudflare Worker Proxy]
        │
        ▼ (Meneruskan parameter ?session= & payload form)
[Google Apps Script Web App (doGet / doPost)]
        │
        ├──► Auth Middleware (Validasi token session)
        ├──► Controllers (Course, CourseModule, CourseLesson, User)
        ├──► Views (Template Blade-like .gas.js)
        └──► Google Sheets (Database: users, courses, course_modules, course_lessons)
```

---

## 2. Manajemen Sesi & Keamanan Form (`POST`)

Karena Web App Google Apps Script berjalan di dalam iframe (`script.google.com`) yang berbeda domain dengan Cloudflare Worker:

1. **Sinkronisasi Token Sesi Otomatis:**
   - Pada permintaan `GET`, Cloudflare Worker menyisipkan parameter `?session=<token>` ke URL iframe GAS.
   - Pada setiap form `POST` (`store`, `update`, `destroy`), skrip klien menyisipkan `<input type="hidden" name="session">` secara otomatis yang diambil dari:
     1. Nilai input tersembunyi bawaan template (`session` / `admin.session_token`).
     2. Query string `?session=` pada `window.location.search`.
     3. Variabel global `window.__LMS_SESSION__` atau `sessionStorage` / `localStorage` (`lms_session`).
   - Form pencarian/filter dengan metode `GET` dikecualikan agar token sesi tidak terekspos pada URL browser.
2. **Navigasi Frame Utama (`target="_top"`):**
   - Seluruh tautan aksi dan pengiriman form menggunakan `target="_top"` agar perpindahan halaman melewati Cloudflare Worker dan cookie sesi tetap sinkron.
3. **Reset Request Forwarding:**
   - Setelah aksi mutasi (`store`, `update`, `destroy`) selesai pada `CourseController`, `CourseModuleController`, `CourseLessonController`, dan `UserController`, parameter `id` dan `body` dibersihkan sebelum diteruskan ke `index()` atau `show()` agar tidak terjadi konflik parameter.

---

## 3. Struktur Controller & Fitur Utama

### A. `CourseController` (`CourseController.js`)
Mengelola data utama kelas (*Courses*):
- **`index(request)`**: Menampilkan daftar seluruh *course* diurutkan berdasarkan `display_order` menaik.
- **`create(request)` & `store(request)`**: Membuat *course* baru dengan pembuatan `slug` otomatis (`Course.generateSlug`), validasi `title`, `category`, dan `instructor`, serta normalisasi `is_published`.
- **`show(request, id)`**: Menampilkan detail *course* beserta daftar modul (`CourseModule`) dan materi video (`CourseLesson`) yang dikelompokkan per modul.
- **`edit(request, id)` & `update(request, id)`**:
  - Menormalisasi nilai `is_published` dari Google Sheets (`true`/`false`, `'1'`/`'0'`, `1`/`0`) menjadi integer `1` atau `0` agar opsi `Published` / `Draft` terpilih akurat saat halaman edit dibuka.
  - Memastikan pembaruan status dari `Published` (`1`) ke `Draft` (`0`) tersimpan dengan pengecekan pasca-update.
- **`destroy(request, id)`**: Menghapus *course* berdasarkan `id`.

### B. `CourseModuleController` (`CourseModuleController.js`)
Mengelola bab/modul di dalam sebuah *course*:
- **`store(request)`**: Menambahkan modul baru (`course_id`, `title`, `description`, `display_order`) dengan validasi `exists:courses,id`.
- **`destroy(request, id)`**: Menghapus modul dan mengarahkan kembali ke halaman kurikulum (`CourseController.show`).

### C. `CourseLessonController` (`CourseLessonController.js`)
Mengelola materi video YouTube di dalam modul:
- **Inspeksi Video Sisi Server (`_inspectYoutubeVideo(videoId)`)**:
  - Memeriksa endpoint `https://www.youtube.com/oembed` menggunakan `UrlFetchApp.fetch` untuk mendeteksi video *private*, dihapus (`400`/`404`), atau dinonaktifkan embed-nya (`401`/`403`), sekaligus mengambil judul video (`title`).
  - Mengambil halaman `watch` YouTube untuk memeriksa flag `"playableInEmbed":false`, status pembatasan (`ERROR`, `LOGIN_REQUIRED`, `UNPLAYABLE`), serta mengekstrak durasi video asli dari `"lengthSeconds":"(\d+)"`.
- **`store(request)`**: Menyimpan lesson baru dengan `youtube_video_id`, `youtube_url` terstandarisasi, serta mengisi `title` dan `duration_seconds` otomatis dari hasil inspeksi server apabila tidak diisi manual.
- **`destroy(request, id)`**: Menghapus lesson dari modul.

### D. `UserController` (`UserController.js`)
Mengelola akun pengguna aplikasi:
- **`index(request)`**: Mendukung pencarian berdasarkan `nama`, `username`, atau `email` (`?q=`) serta filter peran (`?role=admin` atau `?role=student`).
- **`store(request)` & `update(request, id)`**:
  - Validasi keunikan `username` dan `email`.
  - Hashing password menggunakan `Hash.make()`.
  - Proteksi akun aktif: mencegah admin menurunkan *role* atau menghapus akun miliknya sendiri yang sedang digunakan login.
- **`destroy(request, id)`**: Menghapus pengguna selain akun yang sedang login.

---

## 4. Fitur Interaktif pada View Backoffice

### A. Form Kurikulum & Lesson (`courses/show.gas.js`)
- **Validasi Embed Real-Time**: Saat admin menempelkan URL YouTube (`watch`, `youtu.be`, `shorts`, atau ID 11 karakter), browser langsung memanggil `youtube.com/oembed` dan menampilkan pratinjau iframe dengan `?enablejsapi=1`.
- **Deteksi Error Iframe (`postMessage`)**: Mendengarkan event `onError` dari pemutar YouTube (`100` = *private*/tidak ditemukan, `101`/`150` = *embed* dinonaktifkan pemilik video) dan otomatis memblokir tombol simpan.
- **Deteksi Durasi Otomatis**: Membaca event `initialDelivery` dan `infoDelivery` (`info.duration`) dari YouTube IFrame API, menampilkan durasi dalam detik dan format `MM:SS` / `H:MM:SS`, serta mengisi kolom `duration_seconds` secara otomatis (dengan penanda `data-autofilled="1"` agar tidak menimpa ketikan manual admin).

### B. Form Course (`courses/form.gas.js`)
- **Preview & Validasi Embed YouTube**: Memeriksa izin *embed* dan durasi video preview YouTube.
- **Dropdown Sumber Thumbnail (`URL Gambar` / `YouTube`)**:
  - Memilih **`YouTube`** otomatis mengisi `thumbnail_url` dari gambar video YouTube (`https://i.ytimg.com/vi/{videoId}/hqdefault.jpg` atau URL *oEmbed*) dan mengunci kolom input agar tetap sinkron dengan URL video.
  - Memilih **`URL Gambar`** membuka input URL gambar kustom dan menampilkan pratinjau dimensi gambar secara langsung (`naturalWidth x naturalHeight`).

---

### 5. Struktur Entitas Database (Google Sheets)

| Tabel / Sheet | Kolom Utama | Keterangan |
| --- | --- | --- |
| `users` | `id, name, username, email, role, password` | `role`: `admin` (Backoffice) atau `student` (Mobile App) |
| `courses` | `id, title, slug, category, instructor, level, thumbnail_url, description, is_published, display_order` | `is_published`: `1` (Published) atau `0` (Draft) |
| `course_modules` | `id, course_id, title, description, display_order` | Relasi many-to-one ke `courses` |
| `course_lessons` | `id, course_id, course_module_id, title, youtube_url, youtube_video_id, duration_seconds, summary, is_free_preview, display_order` | Relasi many-to-one ke `courses` dan `course_modules` |
| `student_lesson_progresses` | `id, user_id, course_id, course_lesson_id, last_position_seconds, watched_seconds, is_completed, completed_at, created_at, updated_at, deleted_at` | Relasi many-to-one ke `users`, `courses`, dan `course_lessons` (`last_position_seconds` & `watched_seconds` default `0`, `is_completed` default `false`, `completed_at` nullable, mendukung timestamps & soft deletes) |
