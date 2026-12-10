@extends('layouts.app')

@section('title', (mode === 'edit' ? 'Edit Course' : 'Tambah Course') + ' - E-Learning Backoffice')

@section('content')
    <div class="flex-between" style="margin-bottom: 16px;">
        <div>
            <h2 style="font-size: 18px; font-weight: 700;">{{ mode === 'edit' ? 'Edit Course' : 'Tambah Course Baru' }}</h2>
            <p style="font-size: 13px; color: #71717A;">Kelola informasi utama materi pembelajaran.</p>
        </div>
        <a href="{{ route('backoffice.courses.index') }}" target="_top" class="btn">Kembali</a>
    </div>

    @if (typeof error !== 'undefined' && error)
        <div class="alert alert-error">{{ error }}</div>
    @endif

    <div class="card">
        <form method="POST" action="{{ mode === 'edit' ? route('backoffice.courses.update', { id: course.id }) : route('backoffice.courses.store') }}" target="_top" class="course-form">
            @csrf
            <input type="hidden" name="session" value="{{ (typeof session !== 'undefined' && session) ? session : ((typeof admin !== 'undefined' && admin && (admin.session || admin.session_token)) ? (admin.session || admin.session_token) : '') }}">
            @if (mode === 'edit')
                <input type="hidden" name="_method" value="PUT">
                <input type="hidden" name="id" value="{{ course.id }}">
            @endif

            <div class="form-group">
                <label class="form-label">Judul Course</label>
                <input
                    type="text"
                    name="title"
                    class="form-control"
                    value="{{ (typeof course !== 'undefined' && course && course.title) ? course.title : '' }}"
                    required
                >
            </div>

            <div class="row-2">
                <div class="form-group">
                    <label class="form-label">Kategori</label>
                    <input
                        type="text"
                        name="category"
                        class="form-control"
                        value="{{ (typeof course !== 'undefined' && course && course.category) ? course.category : '' }}"
                        placeholder="Contoh: Pemrograman Web"
                        required
                    >
                </div>
                <div class="form-group">
                    <label class="form-label">Instruktur</label>
                    <input
                        type="text"
                        name="instructor"
                        class="form-control"
                        value="{{ (typeof course !== 'undefined' && course && course.instructor) ? course.instructor : '' }}"
                        required
                    >
                </div>
            </div>

            <div class="row-2">
                <div class="form-group">
                    <label class="form-label">Tingkat Kesulitan</label>
                    <select name="level" class="form-control">
                        <option value="Beginner" {{ (typeof course === 'undefined' || !course || String(course.level || 'Beginner') === 'Beginner') ? 'selected' : '' }}>Beginner</option>
                        <option value="Intermediate" {{ (typeof course !== 'undefined' && course && String(course.level || '') === 'Intermediate') ? 'selected' : '' }}>Intermediate</option>
                        <option value="Advanced" {{ (typeof course !== 'undefined' && course && String(course.level || '') === 'Advanced') ? 'selected' : '' }}>Advanced</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Status Publikasi</label>
                    <select
                        name="is_published"
                        class="form-control"
                        data-initial-value="{{ (typeof course !== 'undefined' && course && (course.is_published === true || Number(course.is_published) === 1 || String(course.is_published || '').trim().toLowerCase() === '1' || String(course.is_published || '').trim().toLowerCase() === 'true' || String(course.is_published || '').trim().toLowerCase() === 'published')) ? '1' : '0' }}"
                    >
                        <option value="1" {{ (typeof course !== 'undefined' && course && (course.is_published === true || Number(course.is_published) === 1 || String(course.is_published || '').trim().toLowerCase() === '1' || String(course.is_published || '').trim().toLowerCase() === 'true' || String(course.is_published || '').trim().toLowerCase() === 'published')) ? 'selected' : '' }}>Published</option>
                        <option value="0" {{ (typeof course === 'undefined' || !course || !(course.is_published === true || Number(course.is_published) === 1 || String(course.is_published || '').trim().toLowerCase() === '1' || String(course.is_published || '').trim().toLowerCase() === 'true' || String(course.is_published || '').trim().toLowerCase() === 'published')) ? 'selected' : '' }}>Draft</option>
                    </select>
                </div>
            </div>

            <div class="form-group">
                <label class="form-label">URL Video Preview YouTube (Opsional - Deteksi Embed &amp; Thumbnail Otomatis)</label>
                <input
                    type="url"
                    name="youtube_url"
                    class="form-control"
                    value="{{ (typeof course !== 'undefined' && course && course.youtube_url) ? course.youtube_url : '' }}"
                    placeholder="https://www.youtube.com/watch?v=..."
                >
            </div>

            <div class="yt-embed-check-box" style="display: none; margin-bottom: 12px; padding: 10px 12px; border: 1px solid #E4E4E7; border-radius: 6px; background: #FAFAFA; font-size: 12px;">
                <div class="yt-embed-status" style="font-weight: 600; color: #18181B;">Memeriksa izin pemutaran video...</div>
                <div class="yt-embed-preview" style="display: none; margin-top: 8px;">
                    <iframe class="yt-embed-iframe" width="100%" height="220" style="border: 1px solid #E4E4E7; border-radius: 4px; background: #09090B;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>
            </div>

            <div class="row-2">
                <div class="form-group">
                    <label class="form-label">Sumber Thumbnail</label>
                    <select class="form-control thumbnail-source-select">
                        <option value="url">URL Gambar</option>
                        <option value="youtube">YouTube</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Urutan Tampil</label>
                    <input
                        type="number"
                        name="display_order"
                        class="form-control"
                        min="1"
                        value="{{ (typeof course !== 'undefined' && course && course.display_order !== undefined && course.display_order !== null && course.display_order !== '') ? course.display_order : 1 }}"
                    >
                </div>
            </div>

            <div class="form-group">
                <label class="form-label">URL Thumbnail</label>
                <input
                    type="text"
                    name="thumbnail_url"
                    class="form-control"
                    value="{{ (typeof course !== 'undefined' && course && course.thumbnail_url) ? course.thumbnail_url : '' }}"
                    placeholder="https://..."
                >
            </div>

            <div class="thumb-preview-box" style="display: none; margin-bottom: 12px; padding: 10px 12px; border: 1px solid #E4E4E7; border-radius: 6px; background: #FAFAFA; font-size: 12px;">
                <div class="thumb-preview-status" style="font-weight: 600; color: #3F3F46; margin-bottom: 8px;">Pratinjau Thumbnail</div>
                <img class="thumb-preview-img" alt="Pratinjau Thumbnail Course" style="display: none; max-width: 260px; max-height: 150px; border: 1px solid #E4E4E7; border-radius: 4px; object-fit: cover;">
            </div>

            <div class="form-group">
                <label class="form-label">Deskripsi</label>
                <textarea
                    name="description"
                    class="form-control"
                    rows="4"
                    placeholder="Ringkasan materi yang dipelajari pada course ini..."
                >{{ (typeof course !== 'undefined' && course && course.description) ? course.description : '' }}</textarea>
            </div>

            <button type="submit" class="btn btn-primary">{{ mode === 'edit' ? 'Simpan Perubahan' : 'Buat Course' }}</button>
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

        var allForms = document.querySelectorAll('form');
        for (var i = 0; i < allForms.length; i++) {
            attachSessionToForm(allForms[i]);
        }

        function extractYoutubeId(raw) {
            var val = String(raw || '').trim();
            if (!val) return '';
            if (/^[a-zA-Z0-9_-]{11}$/.test(val)) return val;

            var thumbMatch = val.match(/(?:i\.ytimg\.com|img\.youtube\.com)\/vi\/([a-zA-Z0-9_-]{11})\//i);
            if (thumbMatch && thumbMatch[1]) {
                return thumbMatch[1];
            }

            var patternMatch = val.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
            if (patternMatch && patternMatch[1]) {
                return patternMatch[1];
            }

            try {
                var parsed = new URL(val);
                var vParam = parsed.searchParams.get('v') || '';
                if (/^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
                    return vParam;
                }
            } catch (e) {}

            return '';
        }

        function isYoutubeThumbnailUrl(url) {
            return /^https?:\/\/(?:i\.ytimg\.com|img\.youtube\.com)\/vi\/[a-zA-Z0-9_-]{11}\//i.test(String(url || '').trim());
        }

        function buildYoutubeThumbnailUrl(videoId) {
            return 'https://i.ytimg.com/vi/' + encodeURIComponent(videoId) + '/hqdefault.jpg';
        }

        function formatDurationLabel(totalSeconds) {
            var sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
            var hours = Math.floor(sec / 3600);
            var minutes = Math.floor((sec % 3600) / 60);
            var seconds = sec % 60;
            var mm = String(minutes).padStart(2, '0');
            var ss = String(seconds).padStart(2, '0');
            if (hours > 0) {
                return hours + ':' + mm + ':' + ss;
            }
            return mm + ':' + ss;
        }

        var form = document.querySelector('form.course-form');
        if (!form) return;

        var publishedSelect = form.querySelector('select[name="is_published"]');
        if (publishedSelect && publishedSelect.dataset.initialValue) {
            publishedSelect.value = publishedSelect.dataset.initialValue;
        }

        var youtubeInput = form.querySelector('input[name="youtube_url"]');
        var titleInput = form.querySelector('input[name="title"]');
        var thumbnailSourceSelect = form.querySelector('select.thumbnail-source-select');
        var thumbnailInput = form.querySelector('input[name="thumbnail_url"]');
        var submitBtn = form.querySelector('button[type="submit"]');
        var statusBox = form.querySelector('.yt-embed-check-box');
        var statusText = form.querySelector('.yt-embed-status');
        var previewWrap = form.querySelector('.yt-embed-preview');
        var previewIframe = form.querySelector('.yt-embed-iframe');
        var thumbBox = form.querySelector('.thumb-preview-box');
        var thumbStatus = form.querySelector('.thumb-preview-status');
        var thumbImg = form.querySelector('.thumb-preview-img');

        var debounceTimer = null;
        var thumbDebounceTimer = null;
        var activeToken = 0;
        var isEmbedBlocked = false;
        var detectedSeconds = 0;
        var lastDetectedVideoId = '';
        var lastDetectedOembedThumb = '';

        if (titleInput) {
            titleInput.addEventListener('input', function () {
                delete titleInput.dataset.autofilled;
            });
        }

        function renderThumbnailPreview(url) {
            if (!thumbBox || !thumbStatus || !thumbImg) return;
            var cleanUrl = String(url || '').trim();
            if (!cleanUrl) {
                thumbBox.style.display = 'none';
                thumbImg.style.display = 'none';
                thumbImg.removeAttribute('src');
                return;
            }

            thumbBox.style.display = 'block';
            thumbBox.style.borderColor = '#E4E4E7';
            thumbBox.style.background = '#FAFAFA';
            thumbStatus.style.color = '#3F3F46';
            thumbStatus.textContent = 'Memuat pratinjau thumbnail...';
            thumbImg.style.display = 'none';

            var probe = new Image();
            probe.onload = function () {
                thumbBox.style.borderColor = '#BBF7D0';
                thumbBox.style.background = '#F0FDF4';
                thumbStatus.style.color = '#15803D';
                thumbStatus.textContent = 'Thumbnail valid (' + probe.naturalWidth + 'x' + probe.naturalHeight + ' px)';
                thumbImg.src = cleanUrl;
                thumbImg.style.display = 'block';
            };
            probe.onerror = function () {
                thumbBox.style.borderColor = '#FCA5A5';
                thumbBox.style.background = '#FEF2F2';
                thumbStatus.style.color = '#B91C1C';
                thumbStatus.textContent = 'Gambar thumbnail gagal dimuat. Pastikan URL mengarah langsung ke file gambar.';
                thumbImg.style.display = 'none';
                thumbImg.removeAttribute('src');
            };
            probe.src = cleanUrl;
        }

        function resolveCurrentYoutubeVideoId() {
            if (youtubeInput && youtubeInput.value.trim()) {
                var fromYoutubeInput = extractYoutubeId(youtubeInput.value.trim());
                if (fromYoutubeInput) return fromYoutubeInput;
            }
            if (lastDetectedVideoId) {
                return lastDetectedVideoId;
            }
            if (thumbnailInput && thumbnailInput.value.trim()) {
                var fromThumbInput = extractYoutubeId(thumbnailInput.value.trim());
                if (fromThumbInput) return fromThumbInput;
            }
            return '';
        }

        function syncThumbnailFromYoutube() {
            if (!thumbnailInput) return;
            var videoId = resolveCurrentYoutubeVideoId();
            if (!videoId) {
                thumbnailInput.value = '';
                if (thumbBox && thumbStatus && thumbImg) {
                    thumbBox.style.display = 'block';
                    thumbBox.style.borderColor = '#E4E4E7';
                    thumbBox.style.background = '#FAFAFA';
                    thumbStatus.style.color = '#71717A';
                    thumbStatus.textContent = 'Masukkan URL Video Preview YouTube di atas untuk mengambil thumbnail otomatis.';
                    thumbImg.style.display = 'none';
                    thumbImg.removeAttribute('src');
                }
                return;
            }

            var ytThumbUrl = (videoId === lastDetectedVideoId && lastDetectedOembedThumb)
                ? lastDetectedOembedThumb
                : buildYoutubeThumbnailUrl(videoId);
            thumbnailInput.value = ytThumbUrl;
            thumbnailInput.dataset.autofilled = '1';
            renderThumbnailPreview(ytThumbUrl);
        }

        function applyThumbnailSourceMode(sourceMode, preserveExistingUrl) {
            if (!thumbnailInput) return;
            if (sourceMode === 'youtube') {
                thumbnailInput.readOnly = true;
                thumbnailInput.style.background = '#F4F4F5';
                thumbnailInput.placeholder = 'Otomatis diambil dari video YouTube...';
                syncThumbnailFromYoutube();
            } else {
                thumbnailInput.readOnly = false;
                thumbnailInput.style.background = '';
                thumbnailInput.placeholder = 'https://...';
                if (!preserveExistingUrl && thumbnailInput.dataset.autofilled === '1') {
                    thumbnailInput.value = '';
                    delete thumbnailInput.dataset.autofilled;
                }
                renderThumbnailPreview(thumbnailInput.value.trim());
            }
        }

        if (thumbnailSourceSelect) {
            thumbnailSourceSelect.addEventListener('change', function () {
                applyThumbnailSourceMode(thumbnailSourceSelect.value, false);
            });
        }

        if (thumbnailInput) {
            thumbnailInput.addEventListener('input', function () {
                if (thumbnailSourceSelect && thumbnailSourceSelect.value === 'youtube') return;
                delete thumbnailInput.dataset.autofilled;
                clearTimeout(thumbDebounceTimer);
                thumbDebounceTimer = setTimeout(function () {
                    renderThumbnailPreview(thumbnailInput.value.trim());
                }, 350);
            });
            thumbnailInput.addEventListener('paste', function () {
                if (thumbnailSourceSelect && thumbnailSourceSelect.value === 'youtube') return;
                clearTimeout(thumbDebounceTimer);
                thumbDebounceTimer = setTimeout(function () {
                    renderThumbnailPreview(thumbnailInput.value.trim());
                }, 100);
            });
        }

        function applyDetectedTitle(videoTitle) {
            if (!titleInput || !videoTitle) return;
            var currentVal = titleInput.value.trim();
            if (!currentVal || titleInput.dataset.autofilled === '1') {
                titleInput.value = videoTitle;
                titleInput.dataset.autofilled = '1';
            }
        }

        function applyDetectedDuration(seconds) {
            if (isEmbedBlocked || seconds <= 0) return;
            detectedSeconds = seconds;
            statusText.textContent = 'Video valid (durasi ' + seconds + ' detik / ' + formatDurationLabel(seconds) + ') dan mengizinkan pemutaran embed.';
        }

        function resetAutofilledFields() {
            detectedSeconds = 0;
            lastDetectedVideoId = '';
            lastDetectedOembedThumb = '';
            if (titleInput && titleInput.dataset.autofilled === '1') {
                titleInput.value = '';
                delete titleInput.dataset.autofilled;
            }
            if (thumbnailSourceSelect && thumbnailSourceSelect.value === 'youtube') {
                syncThumbnailFromYoutube();
            }
        }

        function setNeutralState(message, disableSubmit) {
            isEmbedBlocked = false;
            statusBox.style.display = 'block';
            statusBox.style.borderColor = '#E4E4E7';
            statusBox.style.background = '#FAFAFA';
            statusText.style.color = '#3F3F46';
            statusText.textContent = message;
            if (submitBtn) submitBtn.disabled = Boolean(disableSubmit);
        }

        function setBlockedState(message) {
            isEmbedBlocked = true;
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

        function setAllowedState(videoId, videoTitle, oembedThumb) {
            isEmbedBlocked = false;
            lastDetectedVideoId = videoId;
            lastDetectedOembedThumb = String(oembedThumb || '').trim() || buildYoutubeThumbnailUrl(videoId);
            statusBox.style.display = 'block';
            statusBox.style.borderColor = '#BBF7D0';
            statusBox.style.background = '#F0FDF4';
            statusText.style.color = '#15803D';
            if (detectedSeconds > 0) {
                statusText.textContent = 'Video valid (durasi ' + detectedSeconds + ' detik / ' + formatDurationLabel(detectedSeconds) + ') dan mengizinkan pemutaran embed.';
            } else {
                statusText.textContent = 'Video valid dan mengizinkan pemutaran embed. Memuat pratinjau...';
            }
            previewWrap.style.display = 'block';
            previewIframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?enablejsapi=1&rel=0';
            applyDetectedTitle(videoTitle);
            if (thumbnailSourceSelect && thumbnailSourceSelect.value === 'youtube') {
                syncThumbnailFromYoutube();
            }
            if (submitBtn) submitBtn.disabled = false;
        }

        window.addEventListener('message', function (event) {
            if (!event.origin || (event.origin.indexOf('youtube.com') === -1 && event.origin.indexOf('youtube-nocookie.com') === -1)) {
                return;
            }
            if (!previewIframe || previewIframe.contentWindow !== event.source) {
                return;
            }
            var payload = event.data;
            if (typeof payload === 'string') {
                try {
                    payload = JSON.parse(payload);
                } catch (e) {
                    return;
                }
            }
            if (!payload || typeof payload !== 'object') return;

            if (payload.event === 'onError') {
                var code = Number(payload.info || 0);
                if (code === 101 || code === 150) {
                    setBlockedState('Pemilik video menonaktifkan pemutaran di aplikasi lain (error ' + code + '). Gunakan video lain.');
                } else if (code === 100) {
                    setBlockedState('Video tidak ditemukan atau bersifat pribadi (error 100).');
                } else if (code > 0) {
                    setBlockedState('Video tidak dapat diputar di pemutar eksternal (error ' + code + ').');
                }
                return;
            }

            if ((payload.event === 'initialDelivery' || payload.event === 'infoDelivery') && payload.info && typeof payload.info === 'object') {
                var rawDuration = Number(payload.info.duration || 0);
                if (rawDuration > 0) {
                    applyDetectedDuration(Math.round(rawDuration));
                }
                if (payload.info.videoData && payload.info.videoData.title) {
                    applyDetectedTitle(String(payload.info.videoData.title).trim());
                }
            }
        });

        if (previewIframe) {
            previewIframe.addEventListener('load', function () {
                if (!previewIframe.src) return;
                try {
                    previewIframe.contentWindow.postMessage(JSON.stringify({ event: 'listening' }), '*');
                } catch (e) {}
            });
        }

        async function checkYoutubeUrl() {
            if (!youtubeInput) return;
            var rawVal = youtubeInput.value.trim();
            resetAutofilledFields();

            if (!rawVal) {
                isEmbedBlocked = false;
                statusBox.style.display = 'none';
                previewWrap.style.display = 'none';
                previewIframe.src = '';
                if (submitBtn) submitBtn.disabled = false;
                return;
            }

            var videoId = extractYoutubeId(rawVal);
            if (!videoId) {
                setBlockedState('Format URL YouTube tidak valid. Masukkan tautan watch, youtu.be, atau shorts.');
                return;
            }

            lastDetectedVideoId = videoId;
            lastDetectedOembedThumb = buildYoutubeThumbnailUrl(videoId);
            if (thumbnailSourceSelect && thumbnailSourceSelect.value === 'youtube') {
                syncThumbnailFromYoutube();
            }

            var token = ++activeToken;
            previewWrap.style.display = 'none';
            previewIframe.src = '';
            setNeutralState('Memeriksa izin embed video YouTube...', true);

            try {
                var watchUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId);
                var res = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(watchUrl) + '&format=json');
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
                    setNeutralState('Gagal memverifikasi via browser (HTTP ' + res.status + ').', false);
                    return;
                }

                var data = await res.json();
                if (token !== activeToken) return;
                setAllowedState(
                    videoId,
                    data && data.title ? data.title : '',
                    data && data.thumbnail_url ? data.thumbnail_url : ''
                );
            } catch (e) {
                if (token !== activeToken) return;
                setNeutralState('Pengecekan browser dilewati.', false);
            }
        }

        if (youtubeInput) {
            youtubeInput.addEventListener('input', function () {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(checkYoutubeUrl, 400);
            });
            youtubeInput.addEventListener('paste', function () {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(checkYoutubeUrl, 100);
            });
        }

        var initialThumb = thumbnailInput ? thumbnailInput.value.trim() : '';
        if (initialThumb && isYoutubeThumbnailUrl(initialThumb)) {
            var existingYtId = extractYoutubeId(initialThumb);
            if (existingYtId) {
                lastDetectedVideoId = existingYtId;
                lastDetectedOembedThumb = initialThumb;
                if (youtubeInput && !youtubeInput.value.trim()) {
                    youtubeInput.value = 'https://www.youtube.com/watch?v=' + encodeURIComponent(existingYtId);
                }
            }
            if (thumbnailSourceSelect) {
                thumbnailSourceSelect.value = 'youtube';
            }
            applyThumbnailSourceMode('youtube', true);
        } else if (thumbnailSourceSelect) {
            applyThumbnailSourceMode(thumbnailSourceSelect.value, true);
        }

        if (youtubeInput && youtubeInput.value.trim()) {
            checkYoutubeUrl();
        }

        document.addEventListener('submit', function (event) {
            if (event.target && event.target.tagName === 'FORM') {
                if (event.target === form && isEmbedBlocked) {
                    event.preventDefault();
                    return;
                }
                attachSessionToForm(event.target);
            }
        }, true);
    })();
    </script>
@endsection
