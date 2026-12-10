<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'E-Learning Backoffice')</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body {
            max-width: 100%;
            overflow-x: clip;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #FAFAFA;
            color: #18181B;
            font-size: 14px;
            line-height: 1.5;
        }
        body.is-navigating {
            cursor: progress;
            user-select: none;
        }
        .nav-progress {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 3px;
            background-color: #E4E4E7;
            z-index: 200;
            overflow: hidden;
        }
        .nav-progress.is-active {
            display: block;
        }
        .nav-progress-bar {
            width: 35%;
            height: 100%;
            background-color: #0F766E;
            animation: navProgressSlide 1s infinite ease-in-out;
        }
        @keyframes navProgressSlide {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(320%); }
        }
        .nav-shield {
            display: none;
            position: fixed;
            inset: 0;
            background-color: rgba(250, 250, 250, 0.28);
            z-index: 150;
            cursor: progress;
            pointer-events: all;
        }
        .nav-shield.is-active {
            display: block;
        }
        .shell {
            display: block;
            min-height: 100vh;
            width: 100%;
        }
        .sidebar {
            width: 240px;
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            height: 100vh;
            height: 100dvh;
            overflow-y: auto;
            background-color: #FFFFFF;
            border-right: 1px solid #E4E4E7;
            padding: 20px 16px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 20px;
            z-index: 60;
            transition: opacity 0.12s ease;
        }
        .sidebar.is-loading {
            opacity: 0.6;
            pointer-events: none;
        }
        .sidebar-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 8px;
            padding-bottom: 16px;
            border-bottom: 1px solid #E4E4E7;
            margin-bottom: 16px;
        }
        .brand {
            font-size: 15px;
            font-weight: 700;
            letter-spacing: -0.01em;
            color: #18181B;
        }
        .brand span {
            display: block;
            font-size: 11px;
            font-weight: 500;
            color: #71717A;
            margin-top: 2px;
        }
        .sidebar-close {
            display: none;
            padding: 4px 8px;
            font-size: 12px;
            font-weight: 600;
            line-height: 1.2;
            color: #3F3F46;
            background-color: #FFFFFF;
            border: 1px solid #D4D4D8;
            border-radius: 6px;
            cursor: pointer;
        }
        .sidebar-close:hover {
            background-color: #F4F4F5;
            color: #18181B;
        }
        .sidebar-backdrop {
            display: none;
            position: fixed;
            inset: 0;
            background-color: rgba(24, 24, 27, 0.35);
            z-index: 50;
        }
        .sidebar-backdrop.is-open {
            display: block;
        }
        .nav-list { list-style: none; display: flex; flex-direction: column; gap: 4px; }
        .nav-link {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            text-align: left;
            text-decoration: none;
            background: transparent;
            border: 1px solid transparent;
            border-radius: 6px;
            padding: 9px 12px;
            font-size: 13px;
            font-weight: 500;
            color: #3F3F46;
            cursor: pointer;
        }
        .nav-link:hover { background-color: #F4F4F5; color: #18181B; }
        .nav-link:disabled { opacity: 0.6; cursor: not-allowed; pointer-events: none; }
        .nav-link.active {
            background-color: #F0FDFA;
            border-color: #99F6E4;
            color: #0F766E;
            font-weight: 600;
        }
        .nav-link.is-pending {
            background-color: #F4F4F5;
            border-color: #D4D4D8;
            color: #18181B;
            font-weight: 600;
        }
        .nav-dot {
            display: none;
            width: 6px;
            height: 6px;
            border-radius: 6px;
            background-color: #0F766E;
            flex-shrink: 0;
        }
        .nav-link.active .nav-dot { display: inline-block; }
        .main {
            min-width: 0;
            margin-left: 240px;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        }
        .topbar {
            min-height: 56px;
            position: sticky;
            top: 0;
            z-index: 30;
            background-color: #FFFFFF;
            border-bottom: 1px solid #E4E4E7;
            padding: 10px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            transition: opacity 0.12s ease;
        }
        .topbar.is-loading {
            opacity: 0.6;
            pointer-events: none;
        }
        .topbar-left {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }
        .menu-toggle {
            display: none;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 3px;
            width: 34px;
            height: 34px;
            flex-shrink: 0;
            background-color: #FFFFFF;
            border: 1px solid #D4D4D8;
            border-radius: 6px;
            cursor: pointer;
        }
        .menu-toggle:hover {
            background-color: #F4F4F5;
        }
        .menu-toggle-bar {
            display: block;
            width: 15px;
            height: 1.5px;
            background-color: #18181B;
        }
        .topbar-title {
            font-size: 14px;
            font-weight: 600;
            color: #18181B;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .topbar-user {
            font-size: 12px;
            color: #71717A;
            flex-shrink: 0;
            max-width: 240px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .content {
            padding: 24px;
            max-width: 1120px;
            width: 100%;
            margin: 0 auto;
            transition: opacity 0.12s ease;
        }
        .content.is-loading {
            opacity: 0.55;
            pointer-events: none;
        }
        .nav-error-banner {
            display: none;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
            padding: 10px 14px;
            border-radius: 6px;
            border: 1px solid #FECACA;
            background-color: #FEF2F2;
            color: #B91C1C;
            margin-bottom: 16px;
            font-size: 13px;
        }
        .nav-error-banner.is-visible {
            display: flex;
        }
        .card {
            background-color: #FFFFFF;
            border: 1px solid #E4E4E7;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 16px;
            min-width: 0;
        }
        .btn {
            display: inline-block;
            padding: 8px 14px;
            font-size: 13px;
            font-weight: 500;
            line-height: 1.3;
            border-radius: 6px;
            border: 1px solid #D4D4D8;
            background-color: #FFFFFF;
            color: #18181B;
            cursor: pointer;
            text-decoration: none;
            text-align: center;
        }
        .btn:hover { background-color: #F4F4F5; }
        .btn-primary {
            background-color: #0F766E;
            border-color: #0F766E;
            color: #FFFFFF;
        }
        .btn-primary:hover { background-color: #115E59; }
        .btn-danger {
            background-color: #FFFFFF;
            border-color: #FCA5A5;
            color: #B91C1C;
        }
        .btn-danger:hover { background-color: #FEF2F2; }
        .btn-sm { padding: 5px 10px; font-size: 12px; }
        .grid-4 {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
            gap: 12px;
            margin-bottom: 20px;
        }
        .stat-label { font-size: 12px; color: #71717A; margin-bottom: 4px; }
        .stat-val { font-size: 24px; font-weight: 700; color: #18181B; }
        .table-wrap {
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            text-align: left;
            padding: 10px 12px;
            border-bottom: 1px solid #E4E4E7;
            font-size: 13px;
            vertical-align: top;
        }
        th {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: #71717A;
            background-color: #FAFAFA;
            white-space: nowrap;
        }
        .badge {
            display: inline-block;
            padding: 2px 8px;
            font-size: 11px;
            font-weight: 600;
            border-radius: 4px;
            border: 1px solid #E4E4E7;
            background-color: #F4F4F5;
            color: #3F3F46;
        }
        .badge-accent {
            border-color: #99F6E4;
            background-color: #F0FDFA;
            color: #0F766E;
        }
        .form-group { margin-bottom: 14px; }
        .form-label { display: block; font-size: 12px; font-weight: 600; color: #3F3F46; margin-bottom: 5px; }
        .form-control {
            width: 100%;
            padding: 8px 10px;
            font-size: 13px;
            border: 1px solid #D4D4D8;
            border-radius: 6px;
            background-color: #FFFFFF;
            color: #18181B;
        }
        .form-control:focus { outline: none; border-color: #0F766E; }
        .alert {
            padding: 10px 14px;
            border-radius: 6px;
            border: 1px solid #E4E4E7;
            margin-bottom: 16px;
            font-size: 13px;
            word-break: break-word;
        }
        .alert-success { border-color: #99F6E4; background-color: #F0FDFA; color: #0F766E; }
        .alert-error { border-color: #FECACA; background-color: #FEF2F2; color: #B91C1C; }
        .inline-form { display: inline; }
        .flex-between {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
        }
        .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .logout-overlay {
            display: none;
            position: fixed;
            inset: 0;
            background-color: rgba(250, 250, 250, 0.92);
            z-index: 250;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }
        .logout-overlay.is-active {
            display: flex;
        }
        .logout-overlay-box {
            background-color: #FFFFFF;
            border: 1px solid #E4E4E7;
            border-radius: 6px;
            padding: 18px 22px;
            font-size: 13px;
            font-weight: 500;
            color: #18181B;
            text-align: center;
            max-width: 340px;
            width: 100%;
        }
        .logout-overlay-actions {
            margin-top: 12px;
            display: none;
            justify-content: center;
            gap: 8px;
        }
        .logout-overlay-actions.is-visible {
            display: flex;
        }

        @media (max-width: 1024px) {
            .sidebar {
                width: 210px;
                padding: 16px 12px;
            }
            .main {
                margin-left: 210px;
            }
            .content {
                padding: 20px;
            }
        }

        @media (max-width: 768px) {
            .sidebar {
                width: 256px;
                max-width: 82vw;
                padding: 18px 14px;
                transform: translateX(-100%);
                transition: transform 0.2s ease;
            }
            .sidebar.is-open {
                transform: translateX(0);
            }
            .sidebar-close {
                display: inline-block;
            }
            .menu-toggle {
                display: inline-flex;
            }
            .main {
                margin-left: 0;
            }
            .topbar {
                padding: 10px 16px;
            }
            .topbar-user {
                max-width: 140px;
            }
            .content {
                padding: 16px;
            }
            .card {
                padding: 16px;
            }
            .row-2 {
                grid-template-columns: 1fr;
            }
            .form-control {
                font-size: 16px;
            }
        }

        @media (max-width: 480px) {
            .grid-4 {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
            }
            .stat-val {
                font-size: 20px;
            }
            .topbar-title {
                font-size: 13px;
            }
            .topbar-user {
                max-width: 105px;
                font-size: 11px;
            }
            th, td {
                padding: 8px 10px;
                font-size: 12px;
            }
        }
    </style>
</head>
<body>
    <div class="nav-progress" id="nav-progress" aria-hidden="true"><div class="nav-progress-bar"></div></div>
    <div class="nav-shield" id="nav-shield" aria-hidden="true"></div>
    <div
        id="app-route-state"
        data-route="{{ (typeof currentRoute !== 'undefined' && currentRoute) ? currentRoute : '' }}"
        hidden
    ></div>
    <div class="logout-overlay" id="logout-overlay" aria-live="polite">
        <div class="logout-overlay-box">
            <div id="logout-overlay-text">Memproses logout dari sesi...</div>
            <div class="logout-overlay-actions" id="logout-overlay-actions">
                <button type="button" class="btn btn-primary btn-sm" id="logout-open-login-btn">Buka Halaman Login</button>
            </div>
        </div>
    </div>
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <div class="shell">
        <aside class="sidebar" id="app-sidebar">
            <div>
                <div class="sidebar-header">
                    <div class="brand">
                        E-Learning App
                        <span>Backoffice</span>
                    </div>
                    <button type="button" class="sidebar-close" id="sidebar-close" aria-label="Tutup Menu">Tutup</button>
                </div>
                <ul class="nav-list" id="sidebar-nav">
                    <li>
                        <a
                            href="{{ route('backoffice.dashboard') }}"
                            data-nav="dashboard"
                            class="nav-link {{ (typeof activeMenu !== 'undefined' && activeMenu === 'dashboard') ? 'active' : '' }}"
                        >
                            <span>Dashboard</span>
                            <span class="nav-dot"></span>
                        </a>
                    </li>
                    <li>
                        <a
                            href="{{ route('backoffice.courses.index') }}"
                            data-nav="courses"
                            class="nav-link {{ (typeof activeMenu !== 'undefined' && activeMenu === 'courses') ? 'active' : '' }}"
                        >
                            <span>Courses &amp; Kurikulum</span>
                            <span class="nav-dot"></span>
                        </a>
                    </li>
                    <li>
                        <a
                            href="{{ route('backoffice.users.index') }}"
                            data-nav="users"
                            class="nav-link {{ (typeof activeMenu !== 'undefined' && activeMenu === 'users') ? 'active' : '' }}"
                        >
                            <span>Management User</span>
                            <span class="nav-dot"></span>
                        </a>
                    </li>
                </ul>
            </div>
            <div>
                <form id="logout-form" method="POST" action="{{ route('backoffice.logout') }}">
                    @csrf
                    <button type="submit" id="logout-btn" class="nav-link">Logout</button>
                </form>
            </div>
        </aside>
        <div class="main">
            <header class="topbar" id="app-topbar">
                <div class="topbar-left">
                    <button
                        type="button"
                        class="menu-toggle"
                        id="menu-toggle"
                        aria-label="Buka Menu Navigasi"
                        aria-controls="app-sidebar"
                        aria-expanded="false"
                    >
                        <span class="menu-toggle-bar"></span>
                        <span class="menu-toggle-bar"></span>
                        <span class="menu-toggle-bar"></span>
                    </button>
                    <div class="topbar-title">Manajemen Konten E-Learning</div>
                </div>
                <div class="topbar-user">{{ admin.name }} ({{ admin.username }})</div>
            </header>
            <main class="content" id="main-content">
                <div class="nav-error-banner" id="nav-error-banner" role="alert">
                    <span id="nav-error-text">Gagal memuat halaman.</span>
                    <button type="button" class="btn btn-sm" id="nav-retry-btn">Coba Lagi</button>
                </div>
                @yield('content')
            </main>
        </div>
    </div>
    <script>
        (function () {
            var hasGasRunner = typeof window.google !== "undefined" &&
                window.google.script &&
                window.google.script.run &&
                typeof window.google.script.run.gasNavigate === "function";

            var isEmbeddedInIframe = false;
            try {
                isEmbeddedInIframe = window.top !== window;
            } catch (e) {
                isEmbeddedInIframe = true;
            }

            var navProgress = document.getElementById("nav-progress");
            var navShield = document.getElementById("nav-shield");
            var appSidebar = document.getElementById("app-sidebar");
            var appTopbar = document.getElementById("app-topbar");
            var mainContent = document.getElementById("main-content");
            var navErrorBanner = document.getElementById("nav-error-banner");
            var navErrorText = document.getElementById("nav-error-text");
            var navRetryBtn = document.getElementById("nav-retry-btn");
            var isNavigating = false;
            var navTimeoutId = null;
            var lastFailedAction = null;
            var pendingSessionCallbacks = [];

            function setNavigationLoading(active, clickedLink) {
                isNavigating = Boolean(active);
                if (document.body) {
                    if (active) {
                        document.body.classList.add("is-navigating");
                    } else {
                        document.body.classList.remove("is-navigating");
                    }
                }
                if (navProgress) {
                    if (active) {
                        navProgress.classList.add("is-active");
                    } else {
                        navProgress.classList.remove("is-active");
                    }
                }
                if (navShield) {
                    if (active) {
                        navShield.classList.add("is-active");
                    } else {
                        navShield.classList.remove("is-active");
                    }
                }
                if (appSidebar) {
                    if (active) {
                        appSidebar.classList.add("is-loading");
                    } else {
                        appSidebar.classList.remove("is-loading");
                    }
                }
                if (appTopbar) {
                    if (active) {
                        appTopbar.classList.add("is-loading");
                    } else {
                        appTopbar.classList.remove("is-loading");
                    }
                }
                if (mainContent) {
                    if (active) {
                        mainContent.classList.add("is-loading");
                    } else {
                        mainContent.classList.remove("is-loading");
                    }
                }
                var navLinks = document.querySelectorAll("#sidebar-nav .nav-link");
                for (var i = 0; i < navLinks.length; i++) {
                    navLinks[i].classList.remove("is-pending");
                }
                if (active && clickedLink && clickedLink.classList) {
                    clickedLink.classList.add("is-pending");
                }
                if (active && navErrorBanner) {
                    navErrorBanner.classList.remove("is-visible");
                }
                if (active && document.activeElement && typeof document.activeElement.blur === "function") {
                    try {
                        document.activeElement.blur();
                    } catch (_) {}
                }
            }

            function showNavigationError(message, retryFn) {
                setNavigationLoading(false, null);
                lastFailedAction = typeof retryFn === "function" ? retryFn : null;
                if (navErrorText) {
                    navErrorText.textContent = message || "Gagal memuat halaman. Silakan coba lagi.";
                }
                if (navErrorBanner) {
                    navErrorBanner.classList.add("is-visible");
                }
            }

            if (navRetryBtn) {
                navRetryBtn.addEventListener("click", function () {
                    if (isNavigating) return;
                    if (typeof lastFailedAction === "function") {
                        lastFailedAction();
                    } else {
                        window.location.reload();
                    }
                });
            }

            function postMessageToTop(payload) {
                if (!isEmbeddedInIframe) return;
                try {
                    window.top.postMessage(payload, "*");
                } catch (e) {}
            }

            function stripSessionParam(rawUrl) {
                if (!rawUrl) return rawUrl;
                try {
                    var parsed = new URL(String(rawUrl), window.location.href);
                    parsed.searchParams.delete("session");
                    return parsed.toString();
                } catch (e) {
                    return String(rawUrl)
                        .replace(/([?&])session=[^&]*(&|$)/i, function (_, sep, tail) {
                            return tail ? sep : "";
                        })
                        .replace(/[?&]$/, "");
                }
            }

            function sanitizeCurrentUrlSession() {
                try {
                    var u = new URL(window.location.href);
                    if (u.searchParams.has("session")) {
                        u.searchParams.delete("session");
                        if (window.history && typeof window.history.replaceState === "function") {
                            window.history.replaceState(null, "", u.toString());
                        }
                    }
                } catch (e) {}
            }

            function normalizeCleanRoute(rawPath) {
                var val = String(rawPath || "").trim();
                if (!val) return "";
                if (/(\/|^)(exec|dev|userCodeAppPanel)$/i.test(val)) return "";
                return val.replace(/^\/+|\/+$/g, "");
            }

            function parseRouteAndQuery(targetUrl, fallbackRoute) {
                var parsedRoute = fallbackRoute || "";
                var queryObj = {};
                try {
                    var u = new URL(targetUrl, window.location.href);
                    var routeParam = u.searchParams.get("route");
                    if (routeParam === null || String(routeParam).trim() === "") {
                        routeParam = u.searchParams.get("action");
                    }
                    if (routeParam !== null && String(routeParam).trim() !== "") {
                        parsedRoute = String(routeParam).trim().replace(/^\/+|\/+$/g, "");
                    } else {
                        var cleanPath = String(u.pathname || "").replace(/^\/+|\/+$/g, "");
                        if (cleanPath && !/(\/|^)(exec|dev|userCodeAppPanel)$/i.test(cleanPath)) {
                            parsedRoute = cleanPath;
                        }
                    }
                    u.searchParams.forEach(function (val, key) {
                        if (key !== "route" && key !== "action" && key !== "session") {
                            queryObj[key] = val;
                        }
                    });
                } catch (e) {}
                return { route: parsedRoute, query: queryObj };
            }

            function buildTopHostPath(rawRoute, queryObj) {
                var clean = normalizeCleanRoute(rawRoute);
                if (!clean) return "";
                var params = new URLSearchParams();
                if (queryObj && typeof queryObj === "object") {
                    Object.keys(queryObj).forEach(function (k) {
                        if (k !== "session" && k !== "route" && k !== "action" && k !== "guest") {
                            var v = queryObj[k];
                            if (v !== undefined && v !== null && String(v) !== "") {
                                params.set(k, String(v));
                            }
                        }
                    });
                }
                var qs = params.toString();
                return "/" + clean + (qs ? "?" + qs : "");
            }

            function syncRouteToTopHost(rawRoute, queryObj, skipPush) {
                if (!isEmbeddedInIframe || skipPush) return;
                var clean = normalizeCleanRoute(rawRoute);
                if (!clean || clean === "login") return;
                if (clean === "logout" || clean === "api/auth/logout") {
                    postMessageToTop({ type: "LMS_LOGOUT" });
                    return;
                }
                var fullPath = buildTopHostPath(clean, queryObj);
                if (fullPath) {
                    postMessageToTop({ type: "LMS_ROUTE_CHANGE", path: fullPath });
                }
            }

            if (isEmbeddedInIframe || hasGasRunner) {
                var topTargetedLinks = document.querySelectorAll('a[target="_top"]');
                for (var tl = 0; tl < topTargetedLinks.length; tl++) {
                    topTargetedLinks[tl].setAttribute("target", "_self");
                }
                var topTargetedForms = document.querySelectorAll('form[target="_top"]');
                for (var tf = 0; tf < topTargetedForms.length; tf++) {
                    topTargetedForms[tf].setAttribute("target", "_self");
                }
            }

            function readStoredSession() {
                var token = "";
                if (window.name && window.name.indexOf("ELEARNING_SESSION:") === 0) {
                    token = window.name.slice("ELEARNING_SESSION:".length).trim();
                }
                if (!token) {
                    var domSessionInputs = document.querySelectorAll('input[name="session"]');
                    for (var s = 0; s < domSessionInputs.length; s++) {
                        if (domSessionInputs[s].value && String(domSessionInputs[s].value).trim()) {
                            token = String(domSessionInputs[s].value).trim();
                            break;
                        }
                    }
                }
                if (!token) {
                    try {
                        token = (sessionStorage.getItem("elearning_session") || "").trim();
                    } catch (e) {}
                }
                if (!token) {
                    try {
                        token = (localStorage.getItem("elearning_session") || "").trim();
                    } catch (e) {}
                }
                if (!token) {
                    try {
                        var m = document.cookie.match(/(?:^|;\s*)elearning_session=([^;]*)/);
                        if (m && m[1]) token = decodeURIComponent(m[1]).trim();
                    } catch (e) {}
                }
                return token;
            }

            function writeStoredSession(token) {
                if (!token) return;
                window.name = "ELEARNING_SESSION:" + token;
                try {
                    sessionStorage.setItem("elearning_session", token);
                } catch (e) {}
                try {
                    localStorage.setItem("elearning_session", token);
                } catch (e) {}
            }

            function clearStoredSession() {
                if (window.name && window.name.indexOf("ELEARNING_SESSION:") === 0) {
                    window.name = "";
                }
                try {
                    document.cookie = "elearning_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
                } catch (e) {}
                try {
                    sessionStorage.removeItem("elearning_session");
                } catch (e) {}
                try {
                    localStorage.removeItem("elearning_session");
                } catch (e) {}
                sanitizeCurrentUrlSession();
            }

            function flushPendingSessionCallbacks(token) {
                var list = pendingSessionCallbacks.slice();
                pendingSessionCallbacks = [];
                for (var i = 0; i < list.length; i++) {
                    try {
                        list[i](token);
                    } catch (_) {}
                }
            }

            function resolveSessionToken(callback) {
                var current = activeSessionToken || readStoredSession();
                if (current) {
                    activeSessionToken = current;
                    writeStoredSession(current);
                    callback(current);
                    return;
                }

                pendingSessionCallbacks.push(callback);
                if (pendingSessionCallbacks.length > 1) return;

                var done = false;
                var finish = function (foundToken) {
                    if (done) return;
                    done = true;
                    var cleanToken = String(foundToken || "").trim();
                    if (cleanToken) {
                        activeSessionToken = cleanToken;
                        writeStoredSession(cleanToken);
                        applySessionToDom(cleanToken);
                    }
                    flushPendingSessionCallbacks(cleanToken);
                };

                var fallbackTimer = setTimeout(function () {
                    finish(activeSessionToken || readStoredSession());
                }, 650);

                if (isEmbeddedInIframe) {
                    postMessageToTop({ type: "LMS_REQUEST_SESSION" });
                }

                if (typeof google !== "undefined" && google.script && google.script.url && typeof google.script.url.getLocation === "function") {
                    try {
                        google.script.url.getLocation(function (loc) {
                            var params = (loc && loc.parameter) ? loc.parameter : {};
                            var urlSession = params.session ? String(params.session).trim() : "";
                            if (urlSession) {
                                clearTimeout(fallbackTimer);
                                finish(urlSession);
                            }
                        });
                    } catch (_) {}
                }
            }

            function renderHtmlDocument(html) {
                try {
                    delete window.__ASAL_GAS_RUNTIME__;
                } catch (e) {
                    window.__ASAL_GAS_RUNTIME__ = false;
                }
                document.open();
                document.write(String(html || ""));
                document.close();
            }

            function isSafeAppUrl(rawUrl) {
                var val = String(rawUrl || "").trim();
                if (!val) return false;
                try {
                    var parsed = new URL(val, window.location.href);
                    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
                    var host = String(parsed.hostname || "").toLowerCase();
                    if (host === "developers.google.com") return false;
                    var isGasExec = /^https:\/\/script\.google\.com$/i.test(parsed.origin) && /\/(exec|dev)$/i.test(parsed.pathname);
                    var isSameOrigin = parsed.origin === window.location.origin;
                    return isGasExec || isSameOrigin;
                } catch (e) {
                    return false;
                }
            }

            function resolveGasLoginUrl(fallbackAction) {
                var candidates = [fallbackAction, window.location.href];
                for (var i = 0; i < candidates.length; i++) {
                    var cand = String(candidates[i] || "").trim();
                    if (!cand) continue;
                    try {
                        var base = new URL(cand, window.location.href);
                        if (/^https:\/\/script\.google\.com$/i.test(base.origin) && /\/(exec|dev)$/i.test(base.pathname)) {
                            var cleanExec = new URL(base.origin + base.pathname);
                            cleanExec.searchParams.set("route", "login");
                            return cleanExec.toString();
                        }
                        if (base.origin === window.location.origin && !/\/(exec|dev|userCodeAppPanel)$/i.test(base.pathname)) {
                            var cleanLocal = new URL(base.origin + base.pathname);
                            cleanLocal.searchParams.delete("session");
                            return cleanLocal.toString();
                        }
                    } catch (e) {}
                }
                return "";
            }

            function showManualLoginAction(loginHref) {
                if (logoutOverlayText) {
                    logoutOverlayText.textContent = "Sesi telah di-revoke. Silakan lanjutkan ke halaman login.";
                }
                if (logoutOverlayActions) {
                    if (hasGasRunner || isSafeAppUrl(loginHref)) {
                        logoutOverlayActions.classList.add("is-visible");
                    } else {
                        logoutOverlayActions.classList.remove("is-visible");
                    }
                }
                if (logoutOpenLoginBtn) {
                    logoutOpenLoginBtn.onclick = function () {
                        if (hasGasRunner) {
                            try {
                                window.google.script.run
                                    .withSuccessHandler(function (loginRes) {
                                        if (loginRes && loginRes.isHtml && loginRes.html) {
                                            renderHtmlDocument(loginRes.html);
                                        }
                                    })
                                    .gasNavigate({
                                        method: "GET",
                                        route: "login",
                                        query: {}
                                    });
                                return;
                            } catch (e) {}
                        }
                        if (isSafeAppUrl(loginHref)) {
                            try {
                                window.location.replace(loginHref);
                            } catch (e) {}
                        }
                    };
                }
            }

            function redirectToLoginPage(fallbackAction) {
                var loginHref = resolveGasLoginUrl(fallbackAction);

                if (typeof google !== "undefined" && google.script && google.script.history) {
                    try {
                        google.script.history.replace(null, { route: "login" });
                    } catch (e) {}
                }

                if (hasGasRunner) {
                    var navigatedToLoginHtml = false;
                    var manualFallbackTimer = setTimeout(function () {
                        if (!navigatedToLoginHtml) {
                            showManualLoginAction(loginHref);
                        }
                    }, 2000);

                    try {
                        window.google.script.run
                            .withSuccessHandler(function (loginRes) {
                                if (loginRes && loginRes.isHtml && loginRes.html) {
                                    navigatedToLoginHtml = true;
                                    clearTimeout(manualFallbackTimer);
                                    renderHtmlDocument(loginRes.html);
                                    return;
                                }
                                showManualLoginAction(loginHref);
                            })
                            .withFailureHandler(function () {
                                showManualLoginAction(loginHref);
                            })
                            .gasNavigate({
                                method: "GET",
                                route: "login",
                                query: {}
                            });
                        return;
                    } catch (e) {
                        clearTimeout(manualFallbackTimer);
                        showManualLoginAction(loginHref);
                        return;
                    }
                }

                if (isSafeAppUrl(loginHref)) {
                    try {
                        window.location.replace(loginHref);
                        return;
                    } catch (e) {}
                }

                showManualLoginAction(loginHref);
            }

            function navigateViaGas(method, route, queryObj, payloadObj, options) {
                var opts = options || {};
                if (isNavigating) return;

                var targetRoute = normalizeCleanRoute(route) || "dashboard";
                var retryFn = function () {
                    navigateViaGas(method, targetRoute, queryObj, payloadObj, opts);
                };

                setNavigationLoading(true, opts.triggerEl || null);
                if (navTimeoutId) clearTimeout(navTimeoutId);
                navTimeoutId = setTimeout(function () {
                    showNavigationError("Waktu muat habis atau batas eksekusi tercapai. Silakan coba lagi.", retryFn);
                }, 20000);

                resolveSessionToken(function (resolvedToken) {
                    var reqQuery = Object.assign({}, queryObj || {});
                    if (resolvedToken && !reqQuery.session) {
                        reqQuery.session = resolvedToken;
                    }
                    var reqPayload = payloadObj ? Object.assign({}, payloadObj) : undefined;
                    if (reqPayload && resolvedToken && !reqPayload.session) {
                        reqPayload.session = resolvedToken;
                    }

                    try {
                        window.google.script.run
                            .withSuccessHandler(function (res) {
                                if (navTimeoutId) clearTimeout(navTimeoutId);
                                if (res && res.isHtml && res.html) {
                                    if (typeof google !== "undefined" && google.script && google.script.history) {
                                        try {
                                            google.script.history.replace(null, { route: targetRoute });
                                        } catch (e) {}
                                    }
                                    syncRouteToTopHost(targetRoute, reqQuery, Boolean(opts.skipHostPush));
                                    renderHtmlDocument(res.html);
                                    return;
                                }
                                showNavigationError("Respons halaman tidak valid. Silakan coba lagi.", retryFn);
                            })
                            .withFailureHandler(function (err) {
                                if (navTimeoutId) clearTimeout(navTimeoutId);
                                var errText = (err && err.message) ? String(err.message) : "Gagal memuat halaman.";
                                if (/limit exceeded|too many/i.test(errText)) {
                                    errText = "Batas permintaan Google Apps Script tercapai (LIMIT EXCEEDED). Tunggu beberapa detik lalu klik Coba Lagi.";
                                }
                                showNavigationError(errText, retryFn);
                            })
                            .gasNavigate({
                                method: method || "GET",
                                route: targetRoute,
                                query: reqQuery,
                                payload: reqPayload
                            });
                    } catch (e) {
                        if (navTimeoutId) clearTimeout(navTimeoutId);
                        showNavigationError("Gagal menjalankan permintaan navigasi.", retryFn);
                    }
                });
            }

            function applySessionToDom(token) {
                var allLinks = document.querySelectorAll("a[href]");
                for (var idx = 0; idx < allLinks.length; idx++) {
                    var curHref = allLinks[idx].getAttribute("href");
                    if (curHref) {
                        var cleanedHref = stripSessionParam(curHref);
                        if (cleanedHref !== curHref) {
                            allLinks[idx].setAttribute("href", cleanedHref);
                        }
                    }
                }

                var allForms = document.querySelectorAll("form");
                for (var fIdx = 0; fIdx < allForms.length; fIdx++) {
                    var curForm = allForms[fIdx];
                    var curAct = curForm.getAttribute("action");
                    if (curAct) {
                        var cleanedAct = stripSessionParam(curAct);
                        if (cleanedAct !== curAct) {
                            curForm.setAttribute("action", cleanedAct);
                        }
                    }
                    if (token) {
                        var existingInput = curForm.querySelector('input[name="session"]');
                        if (!existingInput) {
                            var hiddenSession = document.createElement("input");
                            hiddenSession.type = "hidden";
                            hiddenSession.name = "session";
                            hiddenSession.value = token;
                            curForm.appendChild(hiddenSession);
                        } else if (!existingInput.value) {
                            existingInput.value = token;
                        }
                    }
                }
            }

            window.addEventListener("message", function (event) {
                var data = event.data;
                if (!data || typeof data !== "object") return;

                if (data.type === "LMS_SESSION_TOKEN" && data.session) {
                    var hostToken = String(data.session).trim();
                    if (hostToken) {
                        activeSessionToken = hostToken;
                        writeStoredSession(hostToken);
                        applySessionToDom(hostToken);
                        flushPendingSessionCallbacks(hostToken);
                    }
                } else if (data.type === "LMS_HOST_POPSTATE" && data.path) {
                    postMessageToTop({ type: "LMS_POPSTATE_ACK" });
                    if (hasGasRunner && !isNavigating) {
                        var parsedPop = parseRouteAndQuery(data.path, "dashboard");
                        navigateViaGas("GET", parsedPop.route || "dashboard", parsedPop.query, null, { skipHostPush: true });
                    }
                }
            });

            var activeSessionToken = readStoredSession();
            if (activeSessionToken) {
                writeStoredSession(activeSessionToken);
            } else if (isEmbeddedInIframe) {
                postMessageToTop({ type: "LMS_REQUEST_SESSION" });
            }
            applySessionToDom(activeSessionToken);
            sanitizeCurrentUrlSession();

            var routeStateEl = document.getElementById("app-route-state");
            var currentRoute = routeStateEl ? (routeStateEl.getAttribute("data-route") || "") : "";
            if (currentRoute) {
                if (typeof google !== "undefined" && google.script && google.script.history) {
                    google.script.history.replace(null, { route: currentRoute });
                }
                syncRouteToTopHost(currentRoute, null, false);
            }

            if (typeof google !== "undefined" && google.script && google.script.url && typeof google.script.url.getLocation === "function") {
                google.script.url.getLocation(function (loc) {
                    var params = (loc && loc.parameter) ? loc.parameter : {};
                    var urlSession = params.session ? String(params.session).trim() : "";
                    if (urlSession && urlSession !== activeSessionToken) {
                        activeSessionToken = urlSession;
                        writeStoredSession(urlSession);
                        applySessionToDom(urlSession);
                        flushPendingSessionCallbacks(urlSession);
                    }
                    sanitizeCurrentUrlSession();
                    var resolvedRoute = currentRoute || (params.route ? String(params.route) : "") || (params.action ? String(params.action) : "");
                    if (resolvedRoute) {
                        syncRouteToTopHost(resolvedRoute, params, false);
                    }
                });
            }

            var sidebar = document.getElementById("app-sidebar");
            var backdrop = document.getElementById("sidebar-backdrop");
            var toggleBtn = document.getElementById("menu-toggle");
            var closeBtn = document.getElementById("sidebar-close");

            function setSidebarOpen(isOpen) {
                if (!sidebar || !backdrop) return;
                if (isOpen) {
                    sidebar.classList.add("is-open");
                    backdrop.classList.add("is-open");
                    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "true");
                } else {
                    sidebar.classList.remove("is-open");
                    backdrop.classList.remove("is-open");
                    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
                }
            }

            var logoutForm = document.getElementById("logout-form");
            var logoutBtn = document.getElementById("logout-btn");
            var logoutOverlay = document.getElementById("logout-overlay");
            var logoutOverlayText = document.getElementById("logout-overlay-text");
            var logoutOverlayActions = document.getElementById("logout-overlay-actions");
            var logoutOpenLoginBtn = document.getElementById("logout-open-login-btn");
            var isLoggingOut = false;

            function startLogoutLoading() {
                isLoggingOut = true;
                setSidebarOpen(false);
                if (logoutBtn) {
                    logoutBtn.disabled = true;
                    logoutBtn.textContent = "Memproses logout...";
                }
                if (logoutOverlayText) {
                    logoutOverlayText.textContent = "Memproses logout dari sesi...";
                }
                if (logoutOverlayActions) {
                    logoutOverlayActions.classList.remove("is-visible");
                }
                if (logoutOverlay) {
                    logoutOverlay.classList.add("is-active");
                }
            }

            if (logoutForm) {
                logoutForm.addEventListener("submit", function (e) {
                    if (isLoggingOut || isNavigating) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        return;
                    }

                    var actionAttr = stripSessionParam(logoutForm.getAttribute("action") || "");
                    var parsedAction = parseRouteAndQuery(actionAttr, "logout");
                    var sessionInput = logoutForm.querySelector('input[name="session"]');
                    var currentToken = (sessionInput && sessionInput.value)
                        ? String(sessionInput.value).trim()
                        : (activeSessionToken || readStoredSession());
                    if (sessionInput) {
                        sessionInput.value = "";
                    }
                    activeSessionToken = "";

                    startLogoutLoading();
                    clearStoredSession();
                    postMessageToTop({ type: "LMS_LOGOUT" });

                    if (hasGasRunner) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        var logoutQuery = parsedAction.query || {};
                        if (currentToken && !logoutQuery.session) {
                            logoutQuery.session = currentToken;
                        }
                        var logoutPayload = {};
                        var formData = new FormData(logoutForm);
                        formData.forEach(function (val, key) {
                            if (key !== "session") {
                                logoutPayload[key] = val;
                            }
                        });
                        if (currentToken) {
                            logoutPayload.session = currentToken;
                        }

                        var didRedirect = false;
                        var triggerLoginRedirect = function (loginHtml) {
                            if (didRedirect) return;
                            didRedirect = true;
                            if (loginHtml) {
                                renderHtmlDocument(loginHtml);
                                return;
                            }
                            redirectToLoginPage(actionAttr);
                        };

                        var immediateRedirectTimer = setTimeout(function () {
                            triggerLoginRedirect("");
                        }, 1200);

                        try {
                            window.google.script.run
                                .withSuccessHandler(function (res) {
                                    clearTimeout(immediateRedirectTimer);
                                    if (res && res.isHtml && res.html) {
                                        triggerLoginRedirect(res.html);
                                    } else {
                                        triggerLoginRedirect("");
                                    }
                                })
                                .withFailureHandler(function () {
                                    clearTimeout(immediateRedirectTimer);
                                    triggerLoginRedirect("");
                                })
                                .gasNavigate({
                                    method: "POST",
                                    route: parsedAction.route || "logout",
                                    query: logoutQuery,
                                    payload: logoutPayload
                                });
                        } catch (err) {
                            clearTimeout(immediateRedirectTimer);
                            triggerLoginRedirect("");
                        }
                    }
                }, true);
            }

            document.addEventListener("click", function (e) {
                if (isNavigating) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    return;
                }

                var link = e.target && e.target.closest ? e.target.closest("a[href]") : null;
                if (!link) return;
                var tAttr = (link.getAttribute("target") || "").toLowerCase();
                if (tAttr === "_blank") return;
                var href = link.getAttribute("href") || "";
                if (!href || href.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(href)) return;

                var parsed = parseRouteAndQuery(href, "dashboard");
                var targetRoute = parsed.route || "dashboard";

                if (hasGasRunner) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    setSidebarOpen(false);
                    navigateViaGas("GET", targetRoute, parsed.query || {}, null, { triggerEl: link });
                    return;
                }

                if (isEmbeddedInIframe) {
                    var hostPath = buildTopHostPath(targetRoute, parsed.query);
                    if (hostPath) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        setSidebarOpen(false);
                        setNavigationLoading(true, link);
                        postMessageToTop({ type: "LMS_NAVIGATE", path: hostPath });
                    }
                }
            }, true);

            document.addEventListener("submit", function (e) {
                if (isNavigating) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    return;
                }

                var targetForm = e.target;
                if (!targetForm || targetForm.id === "logout-form") return;
                if (e.defaultPrevented) return;
                var actionAttr = stripSessionParam(targetForm.getAttribute("action") || "");
                var methodAttr = String(targetForm.getAttribute("method") || "POST").toUpperCase();
                var parsed = parseRouteAndQuery(actionAttr, currentRoute || "dashboard");

                var formData = new FormData(targetForm);
                var payload = {};
                formData.forEach(function (val, key) {
                    payload[key] = val;
                });
                var sessionInput = targetForm.querySelector('input[name="session"]');
                var token = (sessionInput && sessionInput.value)
                    ? String(sessionInput.value).trim()
                    : (activeSessionToken || readStoredSession());
                if (token && !payload.session) {
                    payload.session = token;
                }

                if (methodAttr === "GET") {
                    var mergedQuery = Object.assign({}, parsed.query, payload);
                    delete mergedQuery.session;
                    if (hasGasRunner) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        navigateViaGas("GET", parsed.route, mergedQuery, null);
                        return;
                    }
                    if (isEmbeddedInIframe) {
                        var getHostPath = buildTopHostPath(parsed.route, mergedQuery);
                        if (getHostPath) {
                            e.preventDefault();
                            e.stopImmediatePropagation();
                            setNavigationLoading(true, null);
                            postMessageToTop({ type: "LMS_NAVIGATE", path: getHostPath });
                        }
                    }
                    return;
                }

                if (hasGasRunner) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    navigateViaGas(methodAttr, parsed.route, parsed.query, payload);
                }
            }, true);

            if (toggleBtn) {
                toggleBtn.addEventListener("click", function () {
                    if (isNavigating) return;
                    var currentlyOpen = sidebar && sidebar.classList.contains("is-open");
                    setSidebarOpen(!currentlyOpen);
                });
            }

            if (closeBtn) {
                closeBtn.addEventListener("click", function () {
                    if (isNavigating) return;
                    setSidebarOpen(false);
                });
            }

            if (backdrop) {
                backdrop.addEventListener("click", function () {
                    if (isNavigating) return;
                    setSidebarOpen(false);
                });
            }

            document.addEventListener("keydown", function (e) {
                if (isNavigating) {
                    if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                    }
                    return;
                }
                if (e.key === "Escape") {
                    setSidebarOpen(false);
                }
            }, true);

            window.addEventListener("resize", function () {
                if (window.innerWidth > 768) {
                    setSidebarOpen(false);
                }
            });

            if (mainContent) {
                var tables = mainContent.querySelectorAll("table");
                for (var t = 0; t < tables.length; t++) {
                    var tbl = tables[t];
                    if (tbl.parentElement && !tbl.parentElement.classList.contains("table-wrap")) {
                        var wrapper = document.createElement("div");
                        wrapper.className = "table-wrap";
                        tbl.parentNode.insertBefore(wrapper, tbl);
                        wrapper.appendChild(tbl);
                    }
                }
            }

            var nav = document.getElementById("sidebar-nav");
            if (!nav) return;

            var links = nav.querySelectorAll("a[data-nav]");
            var hasActive = false;
            for (var i = 0; i < links.length; i++) {
                links[i].addEventListener("click", function () {
                    setSidebarOpen(false);
                });
                if (links[i].classList.contains("active")) {
                    links[i].setAttribute("aria-current", "page");
                    hasActive = true;
                }
            }
            if (hasActive) return;

            function applyActiveNav(rawRoute) {
                var cleanRoute = String(rawRoute || "").replace(/^\/+|\/+$/g, "").toLowerCase();
                var targetKey = "";
                if (cleanRoute === "" || cleanRoute === "dashboard" || cleanRoute.indexOf("dashboard/") === 0) {
                    targetKey = "dashboard";
                } else if (
                    cleanRoute === "courses" ||
                    cleanRoute.indexOf("courses/") === 0 ||
                    cleanRoute === "modules" ||
                    cleanRoute.indexOf("modules/") === 0 ||
                    cleanRoute === "lessons" ||
                    cleanRoute.indexOf("lessons/") === 0
                ) {
                    targetKey = "courses";
                } else if (cleanRoute === "users" || cleanRoute.indexOf("users/") === 0) {
                    targetKey = "users";
                }

                if (!targetKey) return;

                for (var j = 0; j < links.length; j++) {
                    if (links[j].getAttribute("data-nav") === targetKey) {
                        links[j].classList.add("active");
                        links[j].setAttribute("aria-current", "page");
                        break;
                    }
                }
            }

            if (currentRoute) {
                applyActiveNav(currentRoute);
                return;
            }

            if (typeof google !== "undefined" && google.script && google.script.url) {
                google.script.url.getLocation(function (loc) {
                    var routeParam = (loc && loc.parameter && (loc.parameter.route || loc.parameter.action))
                        ? String(loc.parameter.route || loc.parameter.action)
                        : "";
                    applyActiveNav(routeParam);
                });
            }
        })();
    </script>
</body>
</html>
