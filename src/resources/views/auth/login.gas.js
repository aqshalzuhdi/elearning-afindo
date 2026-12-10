<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Admin - E-Learning Backoffice</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #FAFAFA;
            color: #18181B;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 16px;
        }
        .login-box {
            width: 100%;
            max-width: 380px;
            background-color: #FFFFFF;
            border: 1px solid #E4E4E7;
            border-radius: 6px;
            padding: 24px;
        }
        h1 { font-size: 18px; font-weight: 700; margin-bottom: 4px; }
        p { font-size: 13px; color: #71717A; margin-bottom: 20px; }
        .form-group { margin-bottom: 14px; }
        label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; color: #3F3F46; }
        input[type="text"], input[type="password"] {
            width: 100%;
            padding: 9px 10px;
            font-size: 13px;
            border: 1px solid #D4D4D8;
            border-radius: 6px;
        }
        input:focus { outline: none; border-color: #0F766E; }
        .btn-submit {
            display: block;
            width: 100%;
            padding: 9px 14px;
            font-size: 13px;
            font-weight: 600;
            text-align: center;
            text-decoration: none;
            color: #FFFFFF;
            background-color: #0F766E;
            border: 1px solid #0F766E;
            border-radius: 6px;
            cursor: pointer;
        }
        .btn-submit:hover { background-color: #115E59; }
        .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
        .error {
            padding: 9px 12px;
            border: 1px solid #FECACA;
            background-color: #FEF2F2;
            color: #B91C1C;
            border-radius: 6px;
            font-size: 12px;
            margin-bottom: 14px;
        }
    </style>
</head>
<body>
    <div
        class="login-box"
        id="login-container"
        data-redirect-session="{{ (typeof redirectSession !== 'undefined' && redirectSession) ? redirectSession : '' }}"
        data-redirect-url="{{ (typeof redirectUrl !== 'undefined' && redirectUrl) ? redirectUrl : '' }}"
        data-clear-session="{{ (typeof clearSession !== 'undefined' && clearSession) ? '1' : '0' }}"
    >
        <h1>E-Learning Backoffice</h1>
        <p>Masuk menggunakan akun Administrator untuk mengelola course dan materi YouTube.</p>
        <div id="client-error" class="error" style="display: none;"></div>
        @if (typeof error !== 'undefined' && error)
            <div id="server-error" class="error">{{ error }}</div>
        @endif
        <form id="login-form" method="POST" action="{{ route('backoffice.login.submit') }}">
            @csrf
            <div class="form-group">
                <label for="username">Username</label>
                <input type="text" id="username" name="username" value="" required autocomplete="username">
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" value="" required autocomplete="current-password">
            </div>
            <button type="submit" id="login-submit-btn" class="btn-submit">Login</button>
        </form>
    </div>
    <script>
        (function () {
            var box = document.getElementById("login-container");
            if (!box) return;

            var form = document.getElementById("login-form");
            var submitBtn = document.getElementById("login-submit-btn");
            var clientError = document.getElementById("client-error");
            var serverError = document.getElementById("server-error");

            var redirectSession = box.getAttribute("data-redirect-session") || "";
            var redirectUrl = box.getAttribute("data-redirect-url") || "";
            var shouldClear = box.getAttribute("data-clear-session") === "1";
            var cookieName = "elearning_session";

            var hasGasRunner = typeof window.google !== "undefined" &&
                window.google.script &&
                window.google.script.run &&
                typeof window.google.script.run.gasNavigate === "function";

            var isEmbeddedInCustomHost = false;
            try {
                if (window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0) {
                    for (var ao = 0; ao < window.location.ancestorOrigins.length; ao++) {
                        var originItem = String(window.location.ancestorOrigins[ao] || "").toLowerCase();
                        if (
                            originItem &&
                            !/^https:\/\/([a-z0-9-]+\.)*google\.com$/i.test(originItem) &&
                            !/^https:\/\/([a-z0-9-]+\.)*googleusercontent\.com$/i.test(originItem)
                        ) {
                            isEmbeddedInCustomHost = true;
                            break;
                        }
                    }
                }
            } catch (e) {
                isEmbeddedInCustomHost = false;
            }

            function notifyHost(payload) {
                if (!isEmbeddedInCustomHost) return;
                if (window.top && window.top !== window) {
                    try {
                        window.top.postMessage(payload, "*");
                    } catch (e) {}
                }
                if (window.parent && window.parent !== window && window.parent !== window.top) {
                    try {
                        window.parent.postMessage(payload, "*");
                    } catch (e) {}
                }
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

            function extractHostPath(targetUrl, fallbackPath) {
                var parsed = parseRouteAndQuery(targetUrl, "");
                var cleanRoute = String(parsed.route || "").replace(/^\/+|\/+$/g, "");
                var basePath = cleanRoute ? "/" + cleanRoute : (fallbackPath || "/dashboard");
                var params = new URLSearchParams();
                Object.keys(parsed.query).forEach(function (k) {
                    if (k !== "session" && k !== "guest") {
                        params.set(k, parsed.query[k]);
                    }
                });
                var qs = params.toString();
                return qs ? basePath + "?" + qs : basePath;
            }

            function setStorageSession(token, targetPath) {
                if (token) {
                    document.cookie = cookieName + "=" + encodeURIComponent(token) + "; path=/; SameSite=Lax";
                    try {
                        sessionStorage.setItem(cookieName, token);
                        localStorage.setItem(cookieName, token);
                    } catch (e) {}
                    notifyHost({
                        type: "LMS_LOGIN_SUCCESS",
                        session: token,
                        path: targetPath || "/dashboard"
                    });
                } else {
                    document.cookie = cookieName + "=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
                    try {
                        sessionStorage.removeItem(cookieName);
                        localStorage.removeItem(cookieName);
                    } catch (e) {}
                    notifyHost({ type: "LMS_CLEAR_SESSION" });
                }
            }

            function getStoredSession() {
                try {
                    return sessionStorage.getItem(cookieName) || localStorage.getItem(cookieName) || "";
                } catch (e) {
                    return "";
                }
            }

            function showClientError(msg) {
                if (serverError) serverError.style.display = "none";
                if (form) form.style.display = "block";
                if (clientError) {
                    clientError.textContent = msg || "Terjadi kesalahan saat memproses permintaan.";
                    clientError.style.display = "block";
                }
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Login";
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

            function loadDashboardViaGas(targetUrl, token) {
                var activeToken = token || getStoredSession();
                var parsed = parseRouteAndQuery(targetUrl, "dashboard");
                var targetRoute = parsed.route || "dashboard";
                var hostPath = extractHostPath(targetUrl, "/dashboard");
                var dashQuery = parsed.query || {};
                if (activeToken && !dashQuery.session) {
                    dashQuery.session = activeToken;
                }

                window.google.script.run
                    .withSuccessHandler(function (dashRes) {
                        if (dashRes && dashRes.isHtml && dashRes.html) {
                            if (typeof google !== "undefined" && google.script && google.script.history) {
                                try {
                                    google.script.history.replace(null, { route: targetRoute });
                                } catch (e) {}
                            }
                            notifyHost({ type: "LMS_ROUTE_CHANGE", path: hostPath });
                            renderHtmlDocument(dashRes.html);
                            return;
                        }
                        showClientError("Gagal memuat dashboard.");
                    })
                    .withFailureHandler(function (err) {
                        var errMsg = (err && err.message) ? err.message : "Gagal memuat dashboard.";
                        showClientError(errMsg);
                    })
                    .gasNavigate({
                        method: "GET",
                        route: targetRoute,
                        query: dashQuery
                    });
            }

            function handleRedirect(targetUrl, token) {
                var cleanTargetUrl = stripSessionParam(targetUrl);
                var activeToken = token || getStoredSession();
                var hostPath = extractHostPath(cleanTargetUrl, "/dashboard");
                if (activeToken) {
                    setStorageSession(activeToken, hostPath);
                }

                if (hasGasRunner) {
                    loadDashboardViaGas(cleanTargetUrl, activeToken);
                    return;
                }

                window.location.replace(cleanTargetUrl);
            }

            if (shouldClear) {
                setStorageSession("", "");
            }

            if (redirectUrl) {
                handleRedirect(redirectUrl, redirectSession);
                return;
            }

            if (form && hasGasRunner) {
                form.addEventListener("submit", function (e) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    if (clientError) clientError.style.display = "none";
                    if (serverError) serverError.style.display = "none";
                    if (submitBtn) {
                        submitBtn.disabled = true;
                        submitBtn.textContent = "Memproses...";
                    }

                    var actionAttr = stripSessionParam(form.getAttribute("action") || "");
                    var parsedAction = parseRouteAndQuery(actionAttr, "login");
                    var formData = new FormData(form);
                    var payload = {};
                    formData.forEach(function (val, key) {
                        payload[key] = val;
                    });

                    window.google.script.run
                        .withSuccessHandler(function (res) {
                            if (!res || !res.html) {
                                showClientError("Respons server kosong.");
                                return;
                            }

                            var doc = new DOMParser().parseFromString(res.html, "text/html");
                            var nextBox = doc.getElementById("login-container");
                            if (nextBox) {
                                var nextRedirectUrl = nextBox.getAttribute("data-redirect-url") || "";
                                var nextSession = nextBox.getAttribute("data-redirect-session") || "";
                                if (nextRedirectUrl) {
                                    handleRedirect(nextRedirectUrl, nextSession);
                                    return;
                                }
                            }

                            renderHtmlDocument(res.html);
                        })
                        .withFailureHandler(function (err) {
                            var msg = (err && err.message) ? err.message : "Gagal terhubung ke server Apps Script.";
                            showClientError(msg);
                        })
                        .gasNavigate({
                            method: "POST",
                            route: parsedAction.route || "login",
                            query: parsedAction.query,
                            payload: payload
                        });
                }, true);
            }
        })();
    </script>
</body>
</html>
