@extends('layouts.app')

@section('title', 'Dashboard - E-Learning Backoffice')

@section('content')
    <div class="flex-between" style="margin-bottom: 16px;">
        <div>
            <h2 style="font-size: 18px; font-weight: 700;">Ringkasan Platform</h2>
            <p style="font-size: 13px; color: #71717A;">Statistik konten pembelajaran dan pengguna aktif.</p>
        </div>
        <a href="{{ route('backoffice.courses.create') }}" target="_top" class="btn btn-primary">+ Tambah Course</a>
    </div>

    <div class="grid-4">
        <div class="card" style="margin-bottom: 0;">
            <div class="stat-label">Total Courses</div>
            <div class="stat-val">{{ stats.totalCourses }}</div>
        </div>
        <div class="card" style="margin-bottom: 0;">
            <div class="stat-label">Published</div>
            <div class="stat-val">{{ stats.publishedCourses }}</div>
        </div>
        <div class="card" style="margin-bottom: 0;">
            <div class="stat-label">Total Modul</div>
            <div class="stat-val">{{ stats.totalModules }}</div>
        </div>
        <div class="card" style="margin-bottom: 0;">
            <div class="stat-label">Total Video Lesson</div>
            <div class="stat-val">{{ stats.totalLessons }}</div>
        </div>
        <div class="card" style="margin-bottom: 0;">
            <div class="stat-label">Student Terdaftar</div>
            <div class="stat-val">{{ stats.totalStudents }}</div>
        </div>
    </div>

    <div class="card">
        <div class="flex-between" style="margin-bottom: 12px;">
            <h3 style="font-size: 15px; font-weight: 600;">Daftar Course Terbaru</h3>
            <a href="{{ route('backoffice.courses.index') }}" target="_top" class="btn btn-sm">Lihat Semua</a>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Course</th>
                    <th>Kategori</th>
                    <th>Instruktur</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse (recentCourses as c)
                    <tr>
                        <td><strong>{{ c.title }}</strong></td>
                        <td>{{ c.category }}</td>
                        <td>{{ c.instructor }}</td>
                        <td>
                            @if (c.is_published)
                                <span class="badge badge-accent">Published</span>
                            @else
                                <span class="badge">Draft</span>
                            @endif
                        </td>
                        <td>
                            <a href="{{ route('backoffice.courses.show', { id: c.id }) }}" target="_top" class="btn btn-sm">Kelola Kurikulum</a>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" style="color: #71717A; text-align: center; padding: 20px;">Belum ada data course.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
@endsection
