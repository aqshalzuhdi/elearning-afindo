@extends('layouts.app')

@section('title', 'Management User - E-Learning Backoffice')

@section('content')
    <div class="flex-between" style="margin-bottom: 16px;">
        <div>
            <h2 style="font-size: 18px; font-weight: 700;">Management User</h2>
            <p style="font-size: 13px; color: #71717A;">Kelola akun Administrator backoffice dan Student aplikasi mobile.</p>
        </div>
        <a href="{{ route('backoffice.users.create') }}" target="_top" class="btn btn-primary">+ Tambah User</a>
    </div>

    @if (typeof flash !== 'undefined' && flash)
        <div class="alert alert-success">{{ flash }}</div>
    @endif

    @if (typeof error !== 'undefined' && error)
        <div class="alert alert-error">{{ error }}</div>
    @endif

    <div class="card">
        <form method="GET" action="{{ route('backoffice.users.index') }}" target="_top" class="flex-between" style="margin-bottom: 16px;">
            <input type="hidden" name="route" value="users">
            <div style="display: flex; gap: 8px; flex: 1; min-width: 240px; flex-wrap: wrap;">
                <input
                    type="text"
                    name="q"
                    class="form-control"
                    style="flex: 1; min-width: 180px;"
                    placeholder="Cari nama, username, atau email..."
                    value="{{ (typeof search !== 'undefined' && search) ? search : '' }}"
                >
                <select name="role" class="form-control" style="max-width: 160px;">
                    <option value="">Semua Role</option>
                    <option value="admin" {{ (typeof roleFilter !== 'undefined' && roleFilter === 'admin') ? 'selected' : '' }}>Admin</option>
                    <option value="student" {{ (typeof roleFilter !== 'undefined' && roleFilter === 'student') ? 'selected' : '' }}>Student</option>
                </select>
                <button type="submit" class="btn">Filter</button>
                @if ((typeof search !== 'undefined' && search) || (typeof roleFilter !== 'undefined' && roleFilter))
                    <a href="{{ route('backoffice.users.index') }}" target="_top" class="btn">Reset</a>
                @endif
            </div>
        </form>

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nama Lengkap</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse (users as u)
                    <tr>
                        <td>#{{ u.id }}</td>
                        <td>
                            <strong>{{ u.name || '-' }}</strong>
                            @if (String(u.id) === String(admin.id))
                                <span class="badge" style="margin-left: 4px;">Akun Anda</span>
                            @endif
                        </td>
                        <td>{{ u.username }}</td>
                        <td>{{ u.email || '-' }}</td>
                        <td>
                            @if (String(u.role || 'student').toLowerCase() === 'admin')
                                <span class="badge badge-accent">Admin</span>
                            @else
                                <span class="badge">Student</span>
                            @endif
                        </td>
                        <td style="white-space: nowrap;">
                            <a href="{{ route('backoffice.users.edit', { id: u.id }) }}" target="_top" class="btn btn-sm">Edit</a>
                            @if (String(u.id) !== String(admin.id))
                                <form method="POST" action="{{ route('backoffice.users.destroy') }}" target="_top" onsubmit="return confirm('Hapus pengguna ini?');" class="inline-form">
                                    @csrf
                                    <input type="hidden" name="_method" value="DELETE">
                                    <input type="hidden" name="id" value="{{ u.id }}">
                                    <button type="submit" class="btn btn-sm btn-danger">Hapus</button>
                                </form>
                            @endif
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="6" style="color: #71717A; text-align: center; padding: 24px;">Tidak ada data pengguna yang sesuai.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
@endsection
