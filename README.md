# E-Learning LMS — Platform Pembelajaran Digital

[![Repository](https://img.shields.io/badge/GitHub-aqshalzuhdi%2Felearning--afindo-18181B?logo=github)](https://github.com/aqshalzuhdi/elearning-afindo)
[![Branch Backend](https://img.shields.io/badge/Branch-backend-0F766E?logo=googleappsscript&logoColor=white)](https://github.com/aqshalzuhdi/elearning-afindo/tree/backend)
[![Branch Mobile](https://img.shields.io/badge/Branch-mobile-0284C7?logo=flutter&logoColor=white)](https://github.com/aqshalzuhdi/elearning-afindo/tree/mobile)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Ready-2563EB?logo=githubpages&logoColor=white)](https://aqshalzuhdi.github.io/elearning-afindo/)

**E-Learning LMS** adalah platform pembelajaran berbasis video (*Video-Based Learning Management System*) yang dirancang dengan arsitektur *serverless* ringan untuk sisi server dan antarmuka native yang responsif pada perangkat mobile. Proyek ini memisahkan kode sumber ke dalam dua *branch* utama sesuai komponennya pada repositori [`aqshalzuhdi/elearning-afindo`](https://github.com/aqshalzuhdi/elearning-afindo).

---

## Navigasi Branch & Kode Sumber

Pilih *branch* di bawah ini untuk melihat kode sumber lengkap, panduan instalasi, dan dokumentasi teknis masing-masing modul:

| Komponen | Branch Repository | Teknologi Utama | Deskripsi Singkat |
| :--- | :--- | :--- | :--- |
| **Backend & Backoffice Web** | [**`backend`**](https://github.com/aqshalzuhdi/elearning-afindo/tree/backend) | Google Apps Script, Cloudflare Workers, Google Sheets | REST API untuk aplikasi mobile, panel admin web untuk manajemen *course*, modul, video YouTube, dan pengguna. |
| **Aplikasi Mobile Student** | [**`mobile`**](https://github.com/aqshalzuhdi/elearning-afindo/tree/mobile) | Flutter, BLoC / Cubit, YouTube Player Flutter | Aplikasi Android/iOS bagi siswa untuk mengakses katalog kelas, menonton materi video, dan melacak progres belajar. |

> **Catatan Dokumentasi Detail:**
> - Dokumentasi teknis Backend tersedia di [`README_BACKEND.md`](https://github.com/aqshalzuhdi/elearning-afindo/blob/backend/README.md) pada branch [`backend`](https://github.com/aqshalzuhdi/elearning-afindo/tree/backend).
> - Dokumentasi teknis Mobile App tersedia di [`README_FLUTTER.md`](https://github.com/aqshalzuhdi/elearning-afindo/blob/mobile/README.md) pada branch [`mobile`](https://github.com/aqshalzuhdi/elearning-afindo/tree/mobile).

---

## Arsitektur Sistem Terintegrasi

Platform ini menghubungkan panel administrator berbasis web dan aplikasi mobile siswa ke satu sumber data terpusat melalui lapisan *proxy* aman:

```text
┌──────────────────────────────────┐      ┌──────────────────────────────────┐
│     Admin Backoffice (Web)       │      │   Student Mobile App (Flutter)   │
│  Kelola Course, Modul, & Lesson  │      │ Katalog, Video Player, & Progres │
└────────────────┬─────────────────┘      └────────────────┬─────────────────┘
                 │ Cookie Session (lms_session)            │ Bearer Token (JSON API)
                 ▼                                         ▼
        ┌─────────────────────────────────────────────────────────┐
        │         Cloudflare Worker Reverse Proxy (/api/*)        │
        └────────────────────────────┬────────────────────────────┘
                                     │ HTTPS (doGet / doPost)
                                     ▼
        ┌─────────────────────────────────────────────────────────┐
        │          Google Apps Script Web App & Middleware        │
        │   • Auth & Session Validation                           │
        │   • YouTube Embed & Duration Inspector (oEmbed)         │
        │   • Controllers (Course, Module, Lesson, User)          │
        └────────────────────────────┬────────────────────────────┘
                                     │
                                     ▼
        ┌─────────────────────────────────────────────────────────┐
        │               Google Sheets Relational Store            │
        │     [users] • [courses] • [course_modules] • [lessons]  │
        └─────────────────────────────────────────────────────────┘
```

---

## Ringkasan Fitur Utama

### 1. Backend & Backoffice Web ([Branch `backend`](https://github.com/aqshalzuhdi/elearning-afindo/tree/backend))
- **Manajemen Kurikulum Terstruktur**: Pengelolaan penuh *Course* (Published/Draft), *Module* per kelas, dan *Lesson* berbasis video YouTube.
- **Inspeksi & Validasi Embed YouTube Otomatis**:
  - Pengecekan real-time via *oEmbed* dan *YouTube IFrame Player API* (`postMessage`) untuk mendeteksi video *private*, dihapus, atau yang dinonaktifkan pemutaran eksternalnya (`error 100`, `101`, `150`).
  - Deteksi otomatis judul video, durasi (detik & format `MM:SS`), serta opsi sumber thumbnail otomatis dari YouTube (`i.ytimg.com`) maupun URL gambar kustom.
- **Keamanan Sesi Lintas Domain**: Sinkronisasi otomatis token sesi antara Cloudflare Worker dan Google Apps Script iframe pada setiap aksi `GET` maupun `POST`.
- **Manajemen Pengguna (`Admin` & `Student`)**: Pencarian akun, filter *role*, hashing password, serta proteksi akun admin yang sedang aktif.

### 2. Aplikasi Mobile Student ([Branch `mobile`](https://github.com/aqshalzuhdi/elearning-afindo/tree/mobile))
- **Layered Architecture & BLoC / Cubit**: Pemisahan lapisan UI, *State Management* (`AuthCubit`, `CourseCubit`, `CourseDetailCubit`), *Service*, dan *Networking* (`ApiClient`).
- **Pemutar Video YouTube Terintegrasi**:
  - Melanjutkan posisi tontonan terakhir (`startAt`) secara otomatis.
  - Sinkronisasi progres tontonan berkala setiap **15 detik**, saat berpindah materi, saat video selesai, dan saat keluar dari halaman.
- **Optimistic UI & Dukungan Offline**:
  - Perubahan status **Tandai Selesai**, bilah persentase progres, dan daftar kurikulum diperbarui seketika tanpa menunggu respons jaringan selesai, dilengkapi *rollback* otomatis bila gagal.
  - Penyimpanan cache sesi lokal (`SessionStorage`) sebagai *fallback* saat koneksi jaringan terganggu.

---

## Struktur Entitas Data (Google Sheets)

| Tabel / Sheet | Kolom Utama | Keterangan |
| --- | --- | --- |
| `users` | `id, name, username, email, role, password` | `role`: `admin` (Backoffice) atau `student` (Mobile App) |
| `courses` | `id, title, slug, category, instructor, level, thumbnail_url, description, is_published, display_order` | `is_published`: `1` (Published) atau `0` (Draft) |
| `course_modules` | `id, course_id, title, description, display_order` | Relasi many-to-one ke `courses` |
| `course_lessons` | `id, course_id, course_module_id, title, youtube_url, youtube_video_id, duration_seconds, summary, is_free_preview, display_order` | Relasi many-to-one ke `courses` dan `course_modules` |
| `student_lesson_progresses` | `id, user_id, course_id, course_lesson_id, last_position_seconds, watched_seconds, is_completed, completed_at, created_at, updated_at, deleted_at` | Relasi many-to-one ke `users`, `courses`, dan `course_lessons` (`last_position_seconds` & `watched_seconds` default `0`, `is_completed` default `false`, `completed_at` nullable, mendukung timestamps & soft deletes) |
