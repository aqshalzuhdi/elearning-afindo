@extends('layouts.app')

@section('title', 'Courses & Kurikulum - E-Learning Backoffice')

@section('content')
    <div class="flex-between" style="margin-bottom: 16px;">
        <div>
            <h2 style="font-size: 18px; font-weight: 700;">Courses &amp; Kurikulum</h2>
            <p style="font-size: 13px; color: #71717A;">Kelola daftar kelas, modul pembelajaran, dan video materi.</p>
        </div>
        <a href="{{ route('backoffice.courses.create') }}" target="_top" class="btn btn-primary">+ Tambah Course</a>
    </div>

    @if (typeof flash !== 'undefined' && flash)
        <div class="alert alert-success">{{ flash }}</div>
    @endif

    @if (typeof error !== 'undefined' && error)
        <div class="alert alert-error">{{ error }}</div>
    @endif

    <div class="card">
        <table>
            <thead>
                <tr>
                    <th>Urutan</th>
                    <th>Judul Course</th>
                    <th>Kategori</th>
                    <th>Instruktur</th>
                    <th>Level</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse (courses as c)
                    <tr>
                        <td>{{ c.display_order || 1 }}</td>
                        <td><strong>{{ c.title }}</strong></td>
                        <td>{{ c.category || '-' }}</td>
                        <td>{{ c.instructor || '-' }}</td>
                        <td>{{ c.level || 'Beginner' }}</td>
                        <td>
                            @if (Number(c.is_published) === 1)
                                <span class="badge badge-accent">Published</span>
                            @else
                                <span class="badge">Draft</span>
                            @endif
                        </td>
                        <td style="white-space: nowrap;">
                            <a href="{{ route('backoffice.courses.show', { id: c.id }) }}" target="_top" class="btn btn-sm">Kurikulum</a>
                            <a href="{{ route('backoffice.courses.edit', { id: c.id }) }}" target="_top" class="btn btn-sm">Edit</a>
                            <form method="POST" action="{{ route('backoffice.courses.destroy') }}" target="_top" onsubmit="return confirm('Hapus course ini?');" class="inline-form">
                                @csrf
                                <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
                                <input type="hidden" name="_method" value="DELETE">
                                <input type="hidden" name="id" value="{{ c.id }}">
                                <button type="submit" class="btn btn-sm btn-danger">Hapus</button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="7" style="color: #71717A; text-align: center; padding: 24px;">Belum ada data course.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <script>
    (function () {
        function resolveActiveSession() {
            var inputs = document.querySelectorAll('input[name="session"]');
            for (var i = 0; i < inputs.length; i++) {
                if (inputs[i].value && inputs[i].value.trim() !== '') {
                    return inputs[i].value.trim();
                }
            }
            try {
                var params = new URLSearchParams(window.location.search || '');
                var fromQuery = params.get('session');
                if (fromQuery && fromQuery.trim() !== '') {
                    try {
                        sessionStorage.setItem('lms_session', fromQuery.trim());
                    } catch (e) {}
                    return fromQuery.trim();
                }
            } catch (e) {}
            if (typeof window.__LMS_SESSION__ === 'string' && window.__LMS_SESSION__.trim() !== '') {
                return window.__LMS_SESSION__.trim();
            }
            try {
                var fromSession = sessionStorage.getItem('lms_session') || sessionStorage.getItem('session') || '';
                if (fromSession.trim() !== '') return fromSession.trim();
            } catch (e) {}
            try {
                var fromLocal = localStorage.getItem('lms_session') || localStorage.getItem('session') || '';
                if (fromLocal.trim() !== '') return fromLocal.trim();
            } catch (e) {}
            return '';
        }

        function attachSessionToPostForm(form) {
            if (!form || String(form.method || 'GET').toUpperCase() !== 'POST') return;
            var token = resolveActiveSession();
            if (!token) return;
            var input = form.querySelector('input[name="session"]');
            if (!input) {
                input = document.createElement('input');
                input.type = 'hidden';
                input.name = 'session';
                form.appendChild(input);
            }
            input.value = token;
        }

        var forms = document.querySelectorAll('form');
        for (var i = 0; i < forms.length; i++) {
            attachSessionToPostForm(forms[i]);
        }

        document.addEventListener('submit', function (event) {
            if (event.target && event.target.tagName === 'FORM') {
                attachSessionToPostForm(event.target);
            }
        }, true);
    })();
    </script>
@endsection
