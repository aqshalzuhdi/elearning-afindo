class UserController extends Controller {
    _authAdmin(request) {
        const auth = request.auth;
        return (auth && auth.data)
            ? (Array.isArray(auth.data) ? auth.data[0] : auth.data)
            : (typeof request.user === "function" ? request.user() : null);
    }

    _resolveId(request, id) {
        if (id !== undefined && id !== null && String(id).trim() !== "") {
            return String(id).trim();
        }
        const inputId = request.input("id");
        return inputId !== undefined && inputId !== null ? String(inputId).trim() : "";
    }

    _clearId(request) {
        if (!request) return;
        if (request.routeParams && typeof request.routeParams === "object") {
            delete request.routeParams.id;
        }
        if (request.params && typeof request.params === "object") {
            delete request.params.id;
        }
        if (request.payload && typeof request.payload === "object") {
            delete request.payload.id;
            if (request.payload.data && typeof request.payload.data === "object") {
                delete request.payload.data.id;
            }
        }
        if (request.event && request.event.parameter && typeof request.event.parameter === "object") {
            delete request.event.parameter.id;
        }
        if (request.event && request.event.parameters && typeof request.event.parameters === "object") {
            delete request.event.parameters.id;
        }
    }

    _resetToIndexRequest(request, flashMessage, errorMessage) {
        this._clearId(request);
        request.method = "GET";
        request.payload = {};
        request.params = {};
        request.routeParams = {};
        if (flashMessage) {
            request.params.flash = flashMessage;
        }
        if (errorMessage) {
            request.params.error = errorMessage;
        }
    }

    _normalizeRole(rawRole) {
        const role = String(rawRole || "student").trim().toLowerCase();
        return role === "admin" ? "admin" : "student";
    }

    index(request) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        this._clearId(request);
        const roleFilter = String(request.query("role", "") || "").trim().toLowerCase();
        const rawSearch = String(request.query("q", "") || "").trim();
        const search = rawSearch.toLowerCase();

        let users = User.orderBy("id", "asc").get();

        if (roleFilter === "admin" || roleFilter === "student") {
            users = users.filter(function (u) {
                return String(u.role || "student").trim().toLowerCase() === roleFilter;
            });
        }

        if (search) {
            users = users.filter(function (u) {
                const name = String(u.name || "").toLowerCase();
                const username = String(u.username || "").toLowerCase();
                const email = String(u.email || "").toLowerCase();
                return name.indexOf(search) !== -1 ||
                    username.indexOf(search) !== -1 ||
                    email.indexOf(search) !== -1;
            });
        }

        return view("users.index", {
            admin: admin,
            activeMenu: "users",
            currentRoute: "users",
            users: users,
            roleFilter: roleFilter,
            search: rawSearch,
            flash: request.input("flash") || "",
            error: request.input("error") || ""
        });
    }

    create(request) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        return view("users.form", {
            admin: admin,
            activeMenu: "users",
            currentRoute: "users/create",
            mode: "create",
            userItem: null,
            error: ""
        });
    }

    store(request) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const input = request.only(["name", "username", "email", "role", "password"]);
        const payload = {
            name: String(input.name || "").trim(),
            username: String(input.username || "").trim(),
            email: String(input.email || "").trim().toLowerCase(),
            role: this._normalizeRole(input.role),
            password: String(input.password || "")
        };

        const rules = {
            name: "required|string|max:100",
            username: "required|string|min:3|max:50|unique:users,username",
            role: "required|string",
            password: "required|string|min:6"
        };
        if (payload.email !== "") {
            rules.email = "email|unique:users,email";
        }

        const validation = Validator.make(payload, rules);
        if (validation.fails()) {
            return view("users.form", {
                admin: admin,
                activeMenu: "users",
                currentRoute: "users/create",
                mode: "create",
                userItem: payload,
                error: validation.firstError()
            });
        }

        payload.password = Hash.make(payload.password);
        User.create(payload);

        this._resetToIndexRequest(request, "Pengguna baru berhasil ditambahkan.", "");
        return this.index(request);
    }

    edit(request, id) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const userId = this._resolveId(request, id);
        const userItem = User.find(userId);
        if (!userItem) {
            this._resetToIndexRequest(request, "", "Pengguna tidak ditemukan.");
            return this.index(request);
        }

        return view("users.form", {
            admin: admin,
            activeMenu: "users",
            currentRoute: "users/" + userItem.id + "/edit",
            mode: "edit",
            userItem: userItem,
            error: ""
        });
    }

    update(request, id) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const userId = this._resolveId(request, id);
        const userItem = User.find(userId);
        if (!userItem) {
            this._resetToIndexRequest(request, "", "Pengguna tidak ditemukan.");
            return this.index(request);
        }

        const input = request.only(["name", "username", "email", "role", "password"]);
        const nextRole = this._normalizeRole(input.role);

        if (String(userItem.id) === String(admin.id) && nextRole !== "admin") {
            return view("users.form", {
                admin: admin,
                activeMenu: "users",
                currentRoute: "users/" + userItem.id + "/edit",
                mode: "edit",
                userItem: Object.assign({}, userItem, {
                    name: String(input.name || "").trim(),
                    username: String(input.username || "").trim(),
                    email: String(input.email || "").trim().toLowerCase(),
                    role: nextRole
                }),
                error: "Tidak dapat mengubah role akun yang sedang digunakan login."
            });
        }

        const rawPassword = String(input.password || "").trim();
        const payload = {
            name: String(input.name || "").trim(),
            username: String(input.username || "").trim(),
            email: String(input.email || "").trim().toLowerCase(),
            role: nextRole
        };

        if (rawPassword !== "") {
            payload.password = rawPassword;
        }

        const rules = {
            name: "required|string|max:100",
            username: "required|string|min:3|max:50|unique:users,username," + userItem.id,
            role: "required|string"
        };
        if (payload.email !== "") {
            rules.email = "email|unique:users,email," + userItem.id;
        }
        if (rawPassword !== "") {
            rules.password = "string|min:6";
        }

        const validation = Validator.make(payload, rules);
        if (validation.fails()) {
            const viewModel = Object.assign({}, userItem, payload);
            return view("users.form", {
                admin: admin,
                activeMenu: "users",
                currentRoute: "users/" + userItem.id + "/edit",
                mode: "edit",
                userItem: viewModel,
                error: validation.firstError()
            });
        }

        if (rawPassword !== "") {
            payload.password = Hash.make(rawPassword);
        }

        User.update(userItem.id, payload);

        this._resetToIndexRequest(request, "Data pengguna berhasil diperbarui.", "");
        return this.index(request);
    }

    destroy(request, id) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const userId = this._resolveId(request, id);
        const userItem = User.find(userId);

        if (!userItem) {
            this._resetToIndexRequest(request, "", "Pengguna tidak ditemukan.");
            return this.index(request);
        }

        if (String(userItem.id) === String(admin.id)) {
            this._resetToIndexRequest(request, "", "Tidak dapat menghapus akun yang sedang login.");
            return this.index(request);
        }

        User.destroy(userItem.id);

        this._resetToIndexRequest(request, "Pengguna berhasil dihapus.", "");
        return this.index(request);
    }
}
