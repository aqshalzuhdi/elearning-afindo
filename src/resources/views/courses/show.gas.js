@extends('layouts.app')

@section('title', course.title + ' - Kurikulum')

@section('content')
    <div class="flex-between" style="margin-bottom: 16px;">
        <div>
            <h2 style="font-size: 18px; font-weight: 700;">{{ course.title }}</h2>
            <p style="font-size: 13px; color: #71717A;">{{ course.category }} | Instruktur: {{ course.instructor }}</p>
        </div>
        <div style="display: flex; gap: 8px;">
            <a href="{{ route('backoffice.courses.edit', { id: course.id }) }}" target="_top" class="btn">Edit Course</a>
            <a href="{{ route('backoffice.courses.index') }}" target="_top" class="btn">Kembali</a>
        </div>
    </div>

    @if (typeof flash !== 'undefined' && flash)
        <div class="alert alert-success">{{ flash }}</div>
    @endif

    @if (typeof error !== 'undefined' && error)
        <div class="alert alert-error">{{ error }}</div>
    @endif

    <div class="card">
        <h3 style="font-size: 15px; font-weight: 700; margin-bottom: 12px;">Tambah Modul Baru</h3>
        <form method="POST" action="{{ route('backoffice.modules.store') }}" target="_top">
            @csrf
            <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
            <input type="hidden" name="course_id" value="{{ course.id }}">
            <div class="row-2">
                <div class="form-group">
                    <label class="form-label">Judul Modul</label>
                    <input type="text" name="title" class="form-control" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Urutan Modul</label>
                    <input type="number" name="display_order" class="form-control" min="1" value="{{ modules.length + 1 }}">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Deskripsi Modul</label>
                <input type="text" name="description" class="form-control">
            </div>
            <button type="submit" class="btn btn-primary">+ Tambah Modul</button>
        </form>
    </div>

    @forelse (modules as mod)
        <div class="card">
            <div class="flex-between" style="margin-bottom: 12px;">
                <div>
                    <strong style="font-size: 15px;">Modul {{ mod.display_order }}: {{ mod.title }}</strong>
                    @if (mod.description)
                        <p style="font-size: 12px; color: #71717A;">{{ mod.description }}</p>
                    @endif
                </div>
                <form method="POST" action="{{ route('backoffice.modules.destroy') }}" target="_top" onsubmit="return confirm('Hapus modul ini beserta materinya?');" class="inline-form">
                    @csrf
                    <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
                    <input type="hidden" name="_method" value="DELETE">
                    <input type="hidden" name="id" value="{{ mod.id }}">
                    <input type="hidden" name="course_id" value="{{ course.id }}">
                    <button type="submit" class="btn btn-sm btn-danger">Hapus Modul</button>
                </form>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Urutan</th>
                        <th>Judul Lesson</th>
                        <th>Video YouTube</th>
                        <th>Durasi</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse (mod.lessons as lesson)
                        <tr>
                            <td>{{ lesson.display_order }}</td>
                            <td><strong>{{ lesson.title }}</strong></td>
                            <td>
                                <a href="{{ lesson.youtube_url }}" target="_blank" rel="noopener">{{ lesson.youtube_video_id }}</a>
                            </td>
                            <td>{{ lesson.duration_seconds || 0 }} dtk</td>
                            <td>
                                <form method="POST" action="{{ route('backoffice.lessons.destroy') }}" target="_top" onsubmit="return confirm('Hapus lesson ini?');" class="inline-form">
                                    @csrf
                                    <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
                                    <input type="hidden" name="_method" value="DELETE">
                                    <input type="hidden" name="id" value="{{ lesson.id }}">
                                    <input type="hidden" name="course_id" value="{{ course.id }}">
                                    <button type="submit" class="btn btn-sm btn-danger">Hapus</button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" style="color: #71717A; text-align: center;">Belum ada lesson pada modul ini.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>

            <div style="margin-top: 14px; padding-top: 14px; border-top: 1px solid #E4E4E7;">
                <strong style="display: block; font-size: 13px; margin-bottom: 10px;">Tambah Lesson Video ke Modul Ini</strong>
                <form method="POST" action="{{ route('backoffice.lessons.store') }}" target="_top" class="lesson-store-form">
                    @csrf
                    <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
                    <input type="hidden" name="course_id" value="{{ course.id }}">
                    <input type="hidden" name="course_module_id" value="{{ mod.id }}">
                    <div class="row-2">
                        <div class="form-group">
                            <label class="form-label">Judul Lesson</label>
                            <input type="text" name="title" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">URL YouTube</label>
                            <input type="url" name="youtube_url" class="form-control" placeholder="https://www.youtube.com/watch?v=..." required>
                        </div>
                    </div>
                    <div class="yt-embed-check-box" style="display: none; margin-bottom: 12px; padding: 10px 12px; border: 1px solid #E4E4E7; border-radius: 6px; background: #FAFAFA; font-size: 12px;">
                        <div class="yt-embed-status" style="font-weight: 600; color: #18181B;">Memeriksa izin pemutaran video...</div>
                        <div class="yt-embed-preview" style="display: none; margin-top: 8px;">
                            <iframe class="yt-embed-iframe" width="100%" height="200" style="border: 1px solid #E4E4E7; border-radius: 4px; background: #09090B;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                        </div>
                    </div>
                    <div class="row-2">
                        <div class="form-group">
                            <label class="form-label">Durasi (Detik)</label>
                            <input type="number" name="duration_seconds" class="form-control" min="0" value="0">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Urutan Lesson</label>
                            <input type="number" name="display_order" class="form-control" min="1" value="{{ mod.lessons.length + 1 }}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Ringkasan Materi</label>
                        <input type="text" name="summary" class="form-control">
                    </div>
                    <button type="submit" class="btn btn-sm btn-primary">+ Tambah Lesson</button>
                </form>
            </div>
        </div>
    @empty
        <div class="card" style="color: #71717A; text-align: center;">
            Belum ada modul. Tambahkan modul pertama menggunakan form di atas.
        </div>
    @endforelse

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

        var allForms = document.querySelectorAll('form');
        for (var f = 0; f < allForms.length; f++) {
            attachSessionToForm(allForms[f]);
        }

        document.addEventListener('submit', function (event) {
            if (event.target && event.target.tagName === 'FORM') {
                attachSessionToForm(event.target);
            }
        }, true);

        function extractYoutubeId(raw) {
            const val = String(raw || '').trim();
            if (!val) return '';
            if (/^[a-zA-Z0-9_-]{11}$/.test(val)) return val;

            const patternMatch = val.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
            if (patternMatch && patternMatch[1]) {
                return patternMatch[1];
            }

            try {
                const parsed = new URL(val);
                const vParam = parsed.searchParams.get('v') || '';
                if (/^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
                    return vParam;
                }
            } catch (e) {}

            return '';
        }

        function formatDurationLabel(totalSeconds) {
            const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
            const hours = Math.floor(sec / 3600);
            const minutes = Math.floor((sec % 3600) / 60);
            const seconds = sec % 60;
            const mm = String(minutes).padStart(2, '0');
            const ss = String(seconds).padStart(2, '0');
            if (hours > 0) {
                return hours + ':' + mm + ':' + ss;
            }
            return mm + ':' + ss;
        }

        const forms = document.querySelectorAll('form.lesson-store-form');
        const iframeHandlers = [];

        window.addEventListener('message', function (event) {
            if (!event.origin || (event.origin.indexOf('youtube.com') === -1 && event.origin.indexOf('youtube-nocookie.com') === -1)) {
                return;
            }
            let payload = event.data;
            if (typeof payload === 'string') {
                try {
                    payload = JSON.parse(payload);
                } catch (e) {
                    return;
                }
            }
            if (!payload || typeof payload !== 'object') return;

            for (let i = 0; i < iframeHandlers.length; i++) {
                const item = iframeHandlers[i];
                if (!item.iframe || item.iframe.contentWindow !== event.source) {
                    continue;
                }

                if (payload.event === 'onError') {
                    const code = Number(payload.info || 0);
                    if (code === 101 || code === 150) {
                        item.onBlocked('Pemilik video menonaktifkan pemutaran di aplikasi lain (error ' + code + '). Gunakan video lain.');
                    } else if (code === 100) {
                        item.onBlocked('Video tidak ditemukan atau bersifat pribadi (error 100).');
                    } else if (code > 0) {
                        item.onBlocked('Video tidak dapat diputar di pemutar eksternal (error ' + code + ').');
                    }
                    break;
                }

                if ((payload.event === 'initialDelivery' || payload.event === 'infoDelivery') && payload.info && typeof payload.info === 'object') {
                    const rawDuration = Number(payload.info.duration || 0);
                    if (rawDuration > 0 && typeof item.onDurationDetected === 'function') {
                        item.onDurationDetected(Math.round(rawDuration));
                    }
                    if (payload.info.videoData && payload.info.videoData.title && typeof item.onTitleDetected === 'function') {
                        item.onTitleDetected(String(payload.info.videoData.title).trim());
                    }
                }
                break;
            }
        });

        forms.forEach(function (form) {
            const urlInput = form.querySelector('input[name="youtube_url"]');
            const titleInput = form.querySelector('input[name="title"]');
            const durationInput = form.querySelector('input[name="duration_seconds"]');
            const submitBtn = form.querySelector('button[type="submit"]');
            const statusBox = form.querySelector('.yt-embed-check-box');
            const statusText = form.querySelector('.yt-embed-status');
            const previewWrap = form.querySelector('.yt-embed-preview');
            const previewIframe = form.querySelector('.yt-embed-iframe');

            if (!urlInput || !statusBox || !statusText || !previewWrap || !previewIframe) return;

            let debounceTimer = null;
            let activeToken = 0;
            let isBlocked = false;
            let detectedSeconds = 0;

            if (durationInput) {
                durationInput.addEventListener('input', function () {
                    delete durationInput.dataset.autofilled;
                });
            }

            if (titleInput) {
                titleInput.addEventListener('input', function () {
                    delete titleInput.dataset.autofilled;
                });
            }

            function applyDetectedTitle(videoTitle) {
                if (!titleInput || !videoTitle) return;
                const currentVal = titleInput.value.trim();
                if (!currentVal || titleInput.dataset.autofilled === '1') {
                    titleInput.value = videoTitle;
                    titleInput.dataset.autofilled = '1';
                }
            }

            function applyDetectedDuration(seconds) {
                if (isBlocked || seconds <= 0) return;
                detectedSeconds = seconds;
                if (durationInput) {
                    const currentVal = String(durationInput.value || '').trim();
                    if (!currentVal || currentVal === '0' || durationInput.dataset.autofilled === '1') {
                        durationInput.value = String(seconds);
                        durationInput.dataset.autofilled = '1';
                    }
                }
                statusText.textContent = 'Video valid (durasi ' + seconds + ' detik / ' + formatDurationLabel(seconds) + ') dan mengizinkan pemutaran di aplikasi.';
            }

            function resetAutofilledFields() {
                detectedSeconds = 0;
                if (durationInput && durationInput.dataset.autofilled === '1') {
                    durationInput.value = '0';
                    delete durationInput.dataset.autofilled;
                }
                if (titleInput && titleInput.dataset.autofilled === '1') {
                    titleInput.value = '';
                    delete titleInput.dataset.autofilled;
                }
            }

            function setNeutralState(message, disableSubmit) {
                isBlocked = false;
                statusBox.style.display = 'block';
                statusBox.style.borderColor = '#E4E4E7';
                statusBox.style.background = '#FAFAFA';
                statusText.style.color = '#3F3F46';
                statusText.textContent = message;
                if (submitBtn) submitBtn.disabled = Boolean(disableSubmit);
            }

            function setBlockedState(message) {
                isBlocked = true;
                resetAutofilledFields();
                statusBox.style.display = 'block';
                statusBox.style.borderColor = '#FCA5A5';
                statusBox.style.background = '#FEF2F2';
                statusText.style.color = '#B91C1C';
                statusText.textContent = message;
                previewWrap.style.display = 'none';
                previewIframe.src = '';
                if (submitBtn) submitBtn.disabled = true;
            }

            function setAllowedState(videoId, videoTitle) {
                isBlocked = false;
                statusBox.style.display = 'block';
                statusBox.style.borderColor = '#BBF7D0';
                statusBox.style.background = '#F0FDF4';
                statusText.style.color = '#15803D';
                if (detectedSeconds > 0) {
                    statusText.textContent = 'Video valid (durasi ' + detectedSeconds + ' detik / ' + formatDurationLabel(detectedSeconds) + ') dan mengizinkan pemutaran di aplikasi.';
                } else {
                    statusText.textContent = 'Video valid dan mengizinkan pemutaran di aplikasi. Mendeteksi durasi video...';
                }
                previewWrap.style.display = 'block';
                previewIframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?enablejsapi=1&rel=0';
                applyDetectedTitle(videoTitle);
                if (submitBtn) submitBtn.disabled = false;
            }

            previewIframe.addEventListener('load', function () {
                if (!previewIframe.src) return;
                try {
                    previewIframe.contentWindow.postMessage(JSON.stringify({ event: 'listening' }), '*');
                } catch (e) {}
            });

            iframeHandlers.push({
                iframe: previewIframe,
                onBlocked: setBlockedState,
                onDurationDetected: applyDetectedDuration,
                onTitleDetected: applyDetectedTitle
            });

            async function checkUrl() {
                const rawVal = urlInput.value.trim();
                resetAutofilledFields();

                if (!rawVal) {
                    isBlocked = false;
                    statusBox.style.display = 'none';
                    previewWrap.style.display = 'none';
                    previewIframe.src = '';
                    if (submitBtn) submitBtn.disabled = false;
                    return;
                }

                const videoId = extractYoutubeId(rawVal);
                if (!videoId) {
                    setBlockedState('Format URL YouTube tidak valid. Masukkan tautan watch, youtu.be, atau shorts.');
                    return;
                }

                const token = ++activeToken;
                previewWrap.style.display = 'none';
                previewIframe.src = '';
                setNeutralState('Memeriksa izin embed video YouTube...', true);

                try {
                    const watchUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId);
                    const res = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(watchUrl) + '&format=json');
                    if (token !== activeToken) return;

                    if (res.status === 401 || res.status === 403) {
                        setBlockedState('Pemilik video menonaktifkan pemutaran di aplikasi lain (embed disabled). Gunakan video lain.');
                        return;
                    }
                    if (res.status === 404 || res.status === 400) {
                        setBlockedState('Video YouTube tidak ditemukan, dihapus, atau bersifat pribadi (private).');
                        return;
                    }
                    if (!res.ok) {
                        setNeutralState('Gagal memverifikasi via browser (HTTP ' + res.status + '). Validasi akhir dijalankan server saat disimpan.', false);
                        return;
                    }

                    const data = await res.json();
                    if (token !== activeToken) return;
                    setAllowedState(videoId, data && data.title ? data.title : '');
                } catch (e) {
                    if (token !== activeToken) return;
                    setNeutralState('Pengecekan browser dilewati. Validasi akhir akan dijalankan server saat disimpan.', false);
                }
            }

            urlInput.addEventListener('input', function () {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(checkUrl, 400);
            });

            urlInput.addEventListener('paste', function () {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(checkUrl, 100);
            });

            form.addEventListener('submit', function (e) {
                if (isBlocked) {
                    e.preventDefault();
                    return;
                }
                attachSessionToForm(form);
            });
        });
    })();
    </script>
@endsection
