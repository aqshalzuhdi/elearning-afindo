var PayloadHelper = {
    getBodyObject: function (request) {
        if (!request) return {};
        if (typeof request.all === "function") {
            var allInputs = request.all();
            if (allInputs && typeof allInputs === "object") {
                return allInputs;
            }
        }
        return {};
    },

    extractData: function (request, allowedKeys) {
        var body = this.getBodyObject(request);
        var source = body.data && typeof body.data === "object" && !Array.isArray(body.data)
            ? body.data
            : body;

        var extracted = {};
        for (var i = 0; i < allowedKeys.length; i++) {
            var key = allowedKeys[i];
            if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
                extracted[key] = source[key];
            }
        }
        return extracted;
    },

    extractAction: function (request) {
        var body = this.getBodyObject(request);
        return String(body.action || "").trim().toLowerCase();
    },

    extractId: function (request, routeId) {
        if (routeId !== undefined && routeId !== null && String(routeId).trim() !== "") {
            return String(routeId).trim();
        }
        var body = this.getBodyObject(request);
        if (body.id !== undefined && body.id !== null && String(body.id).trim() !== "") {
            return String(body.id).trim();
        }
        if (body.data && body.data.id !== undefined && body.data.id !== null && String(body.data.id).trim() !== "") {
            return String(body.data.id).trim();
        }
        return "";
    },

    requireAuth: function (request, requireAdmin) {
        if (request && request.user && typeof request.user === "object") {
            if (requireAdmin && String(request.user.role || "admin").toLowerCase() !== "admin") {
                return failResponse("Forbidden: Admin access required.", 403);
            }
            return { status: true, message: "Authorized", data: request.user };
        }

        var authRes = middlewareAuth(request, true);
        if (!authRes || !authRes.status || !authRes.data) {
            return authRes || failResponse("Unauthorized", 401);
        }
        if (requireAdmin && String(authRes.data.role || "admin").toLowerCase() !== "admin") {
            return failResponse("Forbidden: Admin access required.", 403);
        }
        return authRes;
    },

    slugify: function (text) {
        return String(text || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }
};
