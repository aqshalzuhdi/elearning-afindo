# Dokumentasi Aplikasi Mobile — E-Learning Student App (Flutter)

Dokumentasi ini merangkum arsitektur, struktur kode, manajemen state, networking, dan fitur utama pada aplikasi mobile **E-Learning Student App** berbasis Flutter.

---

## 1. Arsitektur Aplikasi

Aplikasi ini menggunakan pola **Layered Architecture** dengan **BLoC / Cubit** sebagai *state management* dan **Dependency Injection** di tingkat root aplikasi (`MultiRepositoryProvider` & `MultiBlocProvider`):

```
[UI Layer (Pages & Widgets)]
        │  ▲ (State Emissions & Optimistic UI)
        ▼  │
[State Management Layer (Cubits)]
        │  ▲ (ApiReturnValueModel<T>)
        ▼  │
[Service Layer (Auth, Course, CourseDetail, Profile)]
        │  ▲ (ApiResponse / ApiException)
        ▼  │
[Network & Storage Layer (ApiClient, SessionStorage)]
        │
        ▼ (HTTPS JSON + Bearer Token)
[Cloudflare Worker Proxy (/api/...)]
```

### Hierarki Root (`lib/main.dart`)
1. **`SessionStorage`**: Membungkus `SharedPreferences` untuk menyimpan token autentikasi dan cache data profil pengguna (`UserModel`) agar aplikasi mendukung mode *offline* saat koneksi terputus.
2. **`ApiClient`**: Klien HTTP terpusat yang menyuntikkan header `Authorization: Bearer <token>`, menangani *redirect*, mengatur batas waktu koneksi (*timeout*), dan memetakan pengecualian jaringan.
3. **Services (`MultiRepositoryProvider`)**:
   - `AuthService`: Login, registrasi, verifikasi sesi (`/me`), dan logout.
   - `CourseService`: Mengambil katalog kelas yang berstatus *Published*.
   - `CourseDetailService`: Mengambil kurikulum (modul + lesson) serta mencatat progres belajar siswa.
   - `ProfileService`: Mengambil statistik belajar dan informasi sesi akun.
4. **Global Cubits (`MultiBlocProvider`)**:
   - `AuthCubit`: Mengelola status autentikasi global melalui `AuthGatePage`.
   - `CourseCubit`: Mengelola daftar *course* pada halaman katalog utama.

---

## 2. Konfigurasi Environment (`.env`)

Konfigurasi endpoint API dan batas waktu koneksi diatur melalui file `.env` di root proyek dan dibaca melalui getter terpusat di `AppConfig` (`lib/shared/app_config.dart`):

```env
APP_NAME=E-Learning Student
API_BASE_URL=https://elearning.asal.my.id
API_PREFIX=api
USE_GAS_QUERY_ROUTE=false
API_TIMEOUT_SECONDS=60
```

### Mekanisme Pembentukan URL (`AppConfig.normalizedBaseUrl`)
- Jika `USE_GAS_QUERY_ROUTE=false`: Menggabungkan `API_BASE_URL` dan `API_PREFIX` menjadi `https://elearning.asal.my.id/api/<endpoint>`.
- Jika `USE_GAS_QUERY_ROUTE=true`: Menggunakan parameter query `?route=<endpoint>` secara langsung ke URL Google Apps Script.

---

## 3. Layer Networking & Penanganan Error

### A. `ApiClient` (`lib/network/api_client.dart`)
- **Perpanjangan Timeout**: Default *timeout* diatur menjadi **60 detik** (`API_TIMEOUT_SECONDS=60`) untuk mengakomodasi *cold start* pada Google Apps Script / Cloudflare Workers.
- **Penanganan Redirect Otomatis**: Menangani respons HTTP `301`, `302`, `303`, `307`, dan `308` secara berantai (maksimal 5 lompatan) agar request `POST`/`PUT` yang diarahkan ulang oleh Google Apps Script tetap terbaca sebagai JSON.
- **Validasi Payload Non-JSON**: Jika server mengembalikan HTML atau teks non-JSON, `ApiClient` membersihkan tag HTML dan melempar `ApiException` dengan status HTTP serta ringkasan pesan server.

### B. `ApiException` (`lib/network/api_exception.dart`)
Menyediakan properti helper untuk membedakan jenis kegagalan:
- **`isUnauthorized`**: Bernilai `true` pada HTTP `401` atau `405` (memicu pembersihan sesi dan navigasi kembali ke `LoginPage`).
- **`isNetworkError`**: Bernilai `true` pada `TimeoutException` (`408`), `SocketException` (`503`), `HandshakeException`, `http.ClientException`, atau HTTP `504`. Digunakan oleh `AuthService` untuk mengaktifkan *fallback* mode offline menggunakan data pengguna yang tersimpan di `SessionStorage`.

---

## 4. Fitur Utama & Optimistic UI

### A. Halaman Detail Kelas & Pemutar Video (`CourseDetailPage`)
Menggunakan `CourseDetailCubit` lokal per halaman dan terintegrasi dengan `youtube_player_flutter`:
1. **Pemutar Video YouTube (`YoutubePlayerBuilder`)**:
   - Memutar video berdasarkan `youtube_video_id` dengan rasio `16:9`.
   - Melanjutkan posisi tontonan terakhir (`startAt: lastPositionSeconds`) secara otomatis.
   - Mencatat durasi tontonan maksimal (`_maxWatchedSeconds`) dan menyinkronkan progres ke backend secara berkala setiap **15 detik**, saat berpindah lesson, saat video selesai (`onEnded`), maupun saat keluar dari halaman (`PopScope`).
2. **Optimistic UI pada Tombol "Tandai Selesai"**:
   - Saat siswa menekan tombol **Tandai Selesai**, `CourseDetailCubit.syncProgress()` langsung memperbarui `progressByLessonId` di state lokal tanpa menunggu respons jaringan selesai.
   - Badge **Selesai**, status tombol **Sudah Selesai**, bilah persentase **Progres Belajar**, dan ikon centang pada **Daftar Kurikulum** langsung berubah seketika tanpa *loading spinner* penghambat.
   - Permintaan `upsertProgress` dikirim ke server di latar belakang. Apabila server gagal menyimpan dan lesson belum pernah selesai sebelumnya, state otomatis di-*rollback* ke kondisi semula dan menampilkan `SnackBar` peringatan.
3. **Navigasi Kurikulum**:
   - Mendukung tombol **Sebelumnya** dan **Berikutnya** antar-materi lintas modul.
   - Otomatis memilih materi pertama yang belum selesai dipelajari saat halaman kursus dibuka.

### B. Autentikasi & Profil Siswa
- **`AuthGatePage`**: Mengecek token lokal saat startup (`AuthCubit.checkSession()`) untuk mengarahkan pengguna langsung ke `MainPage` atau `LoginPage`.
- **`ProfilePage`**: Menampilkan ringkasan progres belajar siswa, status sesi aktif, tombol **Verifikasi Ulang Sesi**, dan tombol **Keluar (Logout)**.

---

## 5. Struktur Direktori Proyek (`lib/`)

```text
lib/
├── cubit/
│   ├── auth_cubit.dart
|   ├── auth_state.dart
│   ├── course_cubit.dart
|   ├── course_state.dart
|   ├── profile_cubit.dart
|   ├── profile_state.dart
│   ├── course_detail_cubit.dart
│   └── course_detail_state.dart
├── models/
|   ├── api_return_value_model.dart
│   ├── course_lesson_model.dart
│   ├── course_model.dart
│   ├── course_module_model.dart
|   ├── model.dart
│   ├── student_lesson_progress_model.dart
|   ├── student_profile_summary_model.dart
│   └── user_model.dart
├── network/
│   ├── api_client.dart
│   ├── api_exception.dart
│   ├── api_response.dart
│   └── network.dart
├── services/
│   ├── auth_service.dart
│   ├── course_detail_service.dart
│   ├── course_service.dart
│   ├── profile_service.dart
│   └── service.dart
├── shared/
│   ├── app_config.dart
│   ├── app_theme.dart
│   ├── session_storage.dart
│   └── shared.dart
├── ui/
│   ├── pages/
│   |   ├── auth_gate_page.dart
│   |   ├── course_detail_page.dart
│   |   ├── course_page.dart
│   |   ├── login_page.dart
│   |   ├── page.dart
│   |   └── profile_page.dart
|   └── widgets/
|       ├── alert_banner_widget.dart
|       ├── button_widget.dart
|       ├── card_widget.dart
│       └── widget.dart
└── main.dart
```

---

## 6. Panduan Menjalankan & Build Release

1. **Instalasi Dependensi:**
   ```bash
   flutter pub get
   ```
2. **Menjalankan Mode Debug:**
   ```bash
   flutter run
   ```
3. **Build APK Release (Produksi):**
   Pastikan `API_BASE_URL` pada `.env` mengarah ke domain produksi (`https://elearning.asal.my.id`), lalu jalankan:
   ```bash
   flutter build apk --release
   ```
