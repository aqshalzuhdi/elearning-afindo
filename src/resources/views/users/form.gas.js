@extends('layouts.app')

@section('title', (mode === 'edit' ? 'Edit User' : 'Tambah User') + ' - E-Learning Backoffice')

@section('content')
    <div class="flex-between" style="margin-bottom: 16px;">
        <div>
            <h2 style="font-size: 18px; font-weight: 700;">{{ mode === 'edit' ? 'Edit Pengguna' : 'Tambah Pengguna Baru' }}</h2>
            <p style="font-size: 13px; color: #71717A;">Atur kredensial login dan hak akses pengguna.</p>
        </div>
        <a href="{{ route('backoffice.users.index') }}" target="_top" class="btn">Kembali</a>
    </div>

    @if (typeof error !== 'undefined' && error)
        <div class="alert alert-error">{{ error }}</div>
    @endif

    <div class="card">
        <form method="POST" action="{{ mode === 'edit' ? route('backoffice.users.update', { id: userItem.id }) : route('backoffice.users.store') }}" target="_top">
            @csrf
            <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
            @if (mode === 'edit')
                <input type="hidden" name="_method" value="PUT">
                <input type="hidden" name="id" value="{{ userItem.id }}">
            @endif

            <div class="row-2">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap</label>
                    <input
                        type="text"
                        name="name"
                        class="form-control"
                        value="{{ (typeof userItem !== 'undefined' && userItem && userItem.name) ? userItem.name : '' }}"
                        required
                    >
                </div>
                <div class="form-group">
                    <label class="form-label">Username</label>
                    <input
                        type="text"
                        name="username"
                        class="form-control"
                        value="{{ (typeof userItem !== 'undefined' && userItem && userItem.username) ? userItem.username : '' }}"
                        required
                    >
                </div>
            </div>

            <div class="row-2">
                <div class="form-group">
                    <label class="form-label">Email</label>
                    <input
                        type="email"
                        name="email"
                        class="form-control"
                        value="{{ (typeof userItem !== 'undefined' && userItem && userItem.email) ? userItem.email : '' }}"
                        placeholder="nama@domain.com"
                    >
                </div>
                <div class="form-group">
                    <label class="form-label">Role Akses</label>
                    <select name="role" class="form-control">
                        <option value="student" {{ (typeof userItem === 'undefined' || !userItem || String(userItem.role || 'student').toLowerCase() === 'student') ? 'selected' : '' }}>Student (Aplikasi Mobile)</option>
                        <option value="admin" {{ (typeof userItem !== 'undefined' && userItem && String(userItem.role || '').toLowerCase() === 'admin') ? 'selected' : '' }}>Admin (Backoffice Web)</option>
                    </select>
                </div>
            </div>

            <div class="form-group">
                <label class="form-label">
                    {{ mode === 'edit' ? 'Password Baru (Kosongkan jika tidak ingin mengubah password)' : 'Password' }}
                </label>
                <input
                    type="password"
                    name="password"
                    class="form-control"
                    {{ mode === 'edit' ? '' : 'required' }}
                    minlength="6"
                    placeholder="{{ mode === 'edit' ? 'Minimal 6 karakter jika diisi' : 'Minimal 6 karakter' }}"
                >
            </div>

            <button type="submit" class="btn btn-primary">{{ mode === 'edit' ? 'Simpan Perubahan' : 'Buat Pengguna' }}</button>
        </form>
    </div>

    <script>
    (function () {
        function resolveActiveSession() {
            var existingInput = document.querySelector('input[name="session"]');
            if (existingInput && existingInput.value && existingInput.value.trim() !== '') {
                return existingInput.value.trim();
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

        function attachSessionToForm(form) {
            if (!form) return;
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
            attachSessionToForm(forms[i]);
        }

        document.addEventListener('submit', function (event) {
            if (event.target && event.target.tagName === 'FORM') {
                attachSessionToForm(event.target);
            }
        }, true);
    })();
    </script>
@endsection
