class AuthController extends Controller {
    _authAdmin(request) {
        const auth = request.auth;
        const user = (auth && auth.data)
            ? (Array.isArray(auth.data) ? auth.data[0] : auth.data)
            : (typeof request.user === "function" ? request.user() : null);

        if (!user) return null;
        if (String(user.role || "admin").toLowerCase() !== "admin") return null;
        return user;
    }

    _dashboardRedirectUrl() {
        const resolved = route("backoffice.dashboard");
        if (resolved.charAt(0) === "/") {
            const serviceUrl = String(ScriptApp.getService().getUrl() || "").replace(/\/+$/, "");
            if (serviceUrl) {
                return serviceUrl + "?route=dashboard";
            }
        }
        return resolved;
    }

    loginForm(request) {
        const token = WebSession.getToken(request);
        if (token) {
            const existingUser = User.where("session", token).first();
            if (
                existingUser &&
                !WebSession.isExpired(existingUser.session_expires_at) &&
                String(existingUser.role || "admin").toLowerCase() === "admin"
            ) {
                return view("auth.login", {
                    error: "",
                    clearSession: false,
                    redirectSession: "",
                    redirectUrl: this._dashboardRedirectUrl()
                });
            }
            WebSession.clearToken();
        }

        return view("auth.login", {
            error: request.input("error") || "",
            clearSession: true,
            redirectSession: "",
            redirectUrl: ""
        });
    }

    loginSubmit(request) {
        const input = request.only(["username", "password"]);
        const validation = Validator.make(input, {
            username: "required|string",
            password: "required"
        });

        if (validation.fails()) {
            return view("auth.login", {
                error: validation.firstError(),
                clearSession: false,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const username = String(input.username).trim();
        const password = input.password;

        const user = User.where("username", username)
            .withHidden("password")
            .first();

        if (!user || !Hash.check(password, user.password)) {
            return view("auth.login", {
                error: "Username atau password tidak valid.",
                clearSession: false,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        if (String(user.role || "admin").toLowerCase() !== "admin") {
            return view("auth.login", {
                error: "Akun ini tidak memiliki akses Backoffice Admin.",
                clearSession: false,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const updatePayload = {};
        if (Hash.needsRehash(user.password)) {
            updatePayload.password = Hash.make(password);
        }

        let ttlMinutes = parseInt(CONFIG.getOptional("SESSION_TTL_MINUTES", 1440), 10);
        if (isNaN(ttlMinutes) || ttlMinutes < 1) ttlMinutes = 1440;

        const session = generateSessionKey();
        const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

        updatePayload.session = session;
        updatePayload.session_expires_at = expiresAt;

        User.forceUpdate(user.id, updatePayload);
        WebSession.storeToken(session);

        return view("auth.login", {
            error: "",
            clearSession: false,
            redirectSession: session,
            redirectUrl: this._dashboardRedirectUrl()
        });
    }

    logout(request) {
        const admin = this._authAdmin(request);
        if (admin && admin.id !== undefined) {
            User.forceUpdate(admin.id, {
                session: "",
                session_expires_at: ""
            });
        }
        WebSession.clearToken();

        return view("auth.login", {
            error: "",
            clearSession: true,
            redirectSession: "",
            redirectUrl: ""
        });
    }
}
