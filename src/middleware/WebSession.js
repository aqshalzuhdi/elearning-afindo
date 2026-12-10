var WebSession = {
    _parseCookies: function (cookieHeader) {
        var result = {};
        if (!cookieHeader) return result;
        var pairs = String(cookieHeader).split(";");
        for (var i = 0; i < pairs.length; i++) {
            var part = pairs[i];
            var eqIdx = part.indexOf("=");
            if (eqIdx > 0) {
                var key = part.slice(0, eqIdx).trim();
                var val = part.slice(eqIdx + 1).trim();
                try {
                    result[key] = decodeURIComponent(val);
                } catch (_) {
                    result[key] = val;
                }
            }
        }
        return result;
    },

    getToken: function (source) {
        if (source.query && source.query.session) {
            var queryToken = String(source.query.session).trim();
            if (queryToken) return queryToken;
        }

        if (source.payload && source.payload.session) {
            var payloadToken = String(source.payload.session).trim();
            if (payloadToken) return payloadToken;
        }

        if (source.sessionToken) {
            var ctxTok = String(source.sessionToken).trim();
            if (ctxTok) return ctxTok;
        }

        var eventObj = source.event ? source.event : source;
        var isPostLike = Boolean(
            (source.method && source.method !== "GET" && source.method !== "HEAD") ||
            (eventObj && eventObj.postData)
        );

        if (typeof extractSessionToken === "function") {
            var extracted = extractSessionToken(eventObj, isPostLike);
            if (extracted) {
                return String(extracted).trim();
            }
        }

        if (source.request && typeof source.request.input === "function") {
            var reqInput = String(source.request.input("session") || "").trim();
            if (reqInput) return reqInput;
        }

        if (typeof source.input === "function") {
            var directInput = String(source.input("session") || "").trim();
            if (directInput) return directInput;
        }

        if (eventObj && eventObj.parameter && eventObj.parameter.session) {
            var paramToken = String(eventObj.parameter.session).trim();
            if (paramToken) return paramToken;
        }

        var headers = (eventObj && eventObj.headers) || source.headers || null;
        if (headers && typeof headers === "object") {
            var keys = Object.keys(headers);
            for (var i = 0; i < keys.length; i++) {
                var lower = String(keys[i]).toLowerCase();
                var val = String(headers[keys[i]] || "").trim();
                if (!val) continue;

                if (lower === "x-session-key") {
                    return val;
                }
                if (lower === "authorization" && /^Bearer\s+/i.test(val)) {
                    return val.replace(/^Bearer\s+/i, "").trim();
                }
                if (lower === "cookie") {
                    var cookies = this._parseCookies(val);
                    var cookieToken = cookies.elearning_session || cookies.lms_session || "";
                    if (cookieToken) return String(cookieToken).trim();
                }
            }
        }

        return "";
    },

    storeToken: function (token) {
        return String(token || "").trim();
    },

    clearToken: function () {},

    isExpired: function (expiresAt) {
        if (!expiresAt) return false;
        const parsed = Date.parse(String(expiresAt));
        if (isNaN(parsed)) return false;
        return Date.now() > parsed;
    },

    _findUserBySession: function (token) {
        const cleanToken = String(token || "").trim();
        if (!cleanToken) return null;

        const rows = typeof sheetRows === "function"
            ? sheetRows("users")
            : (typeof sheetRowsCached === "function" ? sheetRowsCached("users") : null);

        if (rows && rows.length >= 2) {
            const headers = rows[0].map(function (h, idx) {
                return h !== null && h !== undefined && String(h).trim() !== ""
                    ? String(h).trim()
                    : "col_" + idx;
            });

            const sessionIndex = headers.indexOf("session");
            if (sessionIndex !== -1) {
                const deletedAtIndex = headers.indexOf("deleted_at");

                for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    const cellSession = row[sessionIndex] !== null && row[sessionIndex] !== undefined
                        ? String(row[sessionIndex]).trim()
                        : "";

                    if (cellSession !== "" && cellSession === cleanToken) {
                        if (
                            deletedAtIndex !== -1 &&
                            row[deletedAtIndex] !== "" &&
                            row[deletedAtIndex] !== null &&
                            row[deletedAtIndex] !== undefined
                        ) {
                            return null;
                        }

                        const record = {};
                        for (let j = 0; j < headers.length; j++) {
                            if (headers[j] === "password") continue;
                            record[headers[j]] = row[j] !== undefined ? row[j] : "";
                        }
                        return record;
                    }
                }
            }
        }

        if (typeof User !== "undefined" && User && typeof User.where === "function") {
            try {
                const matched = User.where("session", cleanToken).first();
                if (matched && String(matched.session || "").trim() === cleanToken) {
                    return matched;
                }
            } catch (_) {}
        }

        return null;
    },

    _revokeUserSession: function (userRecord, token) {
        const cleanToken = String(token || "").trim();

        if (userRecord && userRecord.id !== undefined && userRecord.id !== null && String(userRecord.id).trim() !== "") {
            if (typeof User !== "undefined" && User && typeof User.forceUpdate === "function") {
                try {
                    User.forceUpdate(userRecord.id, {
                        session: "",
                        session_expires_at: ""
                    });
                } catch (_) {}
            }
        }

        if (cleanToken && typeof sheetRows === "function" && typeof SpreadsheetApp !== "undefined") {
            try {
                const rows = sheetRows("users");
                if (rows && rows.length >= 2) {
                    const headers = rows[0].map(function (h) { return String(h || "").trim(); });
                    const sessionColIdx = headers.indexOf("session");
                    const expiresColIdx = headers.indexOf("session_expires_at");
                    if (sessionColIdx !== -1) {
                        const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("users");
                        if (sheet) {
                            for (let r = 1; r < rows.length; r++) {
                                const val = rows[r][sessionColIdx] !== null && rows[r][sessionColIdx] !== undefined
                                    ? String(rows[r][sessionColIdx]).trim()
                                    : "";
                                if (val === cleanToken) {
                                    sheet.getRange(r + 1, sessionColIdx + 1).setValue("");
                                    if (expiresColIdx !== -1) {
                                        sheet.getRange(r + 1, expiresColIdx + 1).setValue("");
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (_) {}
        }

        this.clearToken();
    },

    forceLogoutResponse: function (errorMessage) {
        this.clearToken();
        return {
            passed: false,
            response: view("auth.login", {
                error: errorMessage || "",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            })
        };
    }
};

Middlewares.admin = function (ctx) {
    let authRes = ctx && ctx.auth ? ctx.auth : null;
    if (!authRes || !authRes.status || !authRes.data) {
        const isPostLike = (ctx.method !== "GET" && ctx.method !== "HEAD") || Boolean(ctx.event && ctx.event.postData);
        authRes = middlewareAuth(ctx.event, isPostLike);
        if (!authRes || !authRes.status || !authRes.data) {
            return {
                passed: false,
                response: authRes || { status: false, code: 401, message: "Unauthorized" }
            };
        }
        ctx.auth = authRes;
    }

    const authUser = Array.isArray(authRes.data) ? authRes.data[0] : authRes.data;
    const role = String((authUser && authUser.role) || "admin").trim().toLowerCase();
    if (role !== "admin") {
        return {
            passed: false,
            response: { status: false, code: 403, message: "Forbidden: Admin access required." }
        };
    }

    return { passed: true };
};

Middlewares.webAdmin = function (ctx) {
    const token = WebSession.getToken(ctx);

    // if (!token) {
    //     return {
    //         passed: false,
    //         response: view("auth.login", {
    //             error: "",
    //             clearSession: false,
    //             redirectSession: "",
    //             redirectUrl: ""
    //         })
    //     };
    // }

    const user = WebSession._findUserBySession(token);
    if (!user) {
        WebSession._revokeUserSession(null, token);
        return WebSession.forceLogoutResponse("Sesi tidak valid atau sudah logout. Silakan login kembali.");
    }

    if (WebSession.isExpired(user.session_expires_at)) {
        WebSession._revokeUserSession(user, token);
        return WebSession.forceLogoutResponse("Sesi telah berakhir. Silakan login kembali.");
    }

    const role = String(user.role || "admin").trim().toLowerCase();
    if (role !== "admin") {
        WebSession._revokeUserSession(user, token);
        return WebSession.forceLogoutResponse("Akses ditolak. Akun bukan Administrator.");
    }

    user.session = token;
    ctx.sessionToken = token;
    ctx.auth = {
        status: true,
        message: "Authorized",
        data: user
    };

    return { passed: true };
};
