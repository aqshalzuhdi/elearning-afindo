class CourseModuleController extends Controller {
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
        if (request.parameter && typeof request.parameter === "object") {
            delete request.parameter.id;
        }
        if (request.query && typeof request.query === "object") {
            delete request.query.id;
        }
        if (request.body && typeof request.body === "object") {
            delete request.body.id;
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

    _resetForwardedRequest(request, flashMessage, errorMessage) {
        this._clearId(request);
        request.method = "GET";
        request.payload = {};
        request.params = {};
        request.routeParams = {};
        if (request.body && typeof request.body === "object") {
            request.body = {};
        }
        request.parameter = {};
        if (flashMessage) {
            request.params.flash = flashMessage;
            request.parameter.flash = flashMessage;
        }
        if (errorMessage) {
            request.params.error = errorMessage;
            request.parameter.error = errorMessage;
        }
        if (request.event && request.event.parameter && typeof request.event.parameter === "object") {
            delete request.event.parameter.flash;
            delete request.event.parameter.error;
            if (flashMessage) {
                request.event.parameter.flash = flashMessage;
            }
            if (errorMessage) {
                request.event.parameter.error = errorMessage;
            }
        }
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

        const input = request.only(["course_id", "title", "description", "display_order"]);
        const courseId = Number(input.course_id || 0);

        if (!courseId) {
            this._resetForwardedRequest(request, "", "Course tidak ditemukan.");
            return new CourseController().index(request);
        }

        const payload = {
            course_id: courseId,
            title: String(input.title || "").trim(),
            description: String(input.description || "").trim(),
            display_order: Number(input.display_order || 1)
        };

        const validation = Validator.make(payload, {
            course_id: "required|integer|exists:courses,id",
            title: "required|string|max:255"
        });

        if (validation.fails()) {
            this._resetForwardedRequest(request, "", validation.firstError());
            return new CourseController().show(request, courseId);
        }

        CourseModule.create(payload);

        this._resetForwardedRequest(request, "Modul berhasil ditambahkan.", "");
        return new CourseController().show(request, courseId);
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

        const modId = this._resolveId(request, id);
        const mod = CourseModule.find(modId);
        const courseId = mod ? mod.course_id : Number(request.input("course_id") || 0);

        if (!courseId) {
            this._resetForwardedRequest(request, "", "Modul tidak ditemukan.");
            return new CourseController().index(request);
        }

        if (mod) {
            const childLessons = CourseLesson.where("course_module_id", mod.id).get();
            for (let i = 0; i < childLessons.length; i++) {
                CourseLesson.destroy(childLessons[i].id);
            }
            CourseModule.destroy(mod.id);
        }

        this._resetForwardedRequest(request, "Modul berhasil dihapus.", "");
        return new CourseController().show(request, courseId);
    }
}
