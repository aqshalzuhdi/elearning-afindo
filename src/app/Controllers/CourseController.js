class CourseController extends Controller {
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

    _normalizePublishedValue(val) {
        if (val === true || val === 1) return 1;
        const text = String(val !== undefined && val !== null ? val : "").trim().toLowerCase();
        return (text === "1" || text === "true" || text === "published") ? 1 : 0;
    }

    _resolvePublishedInput(request, input) {
        const candidates = [
            input ? input.is_published : undefined,
            typeof request.input === "function" ? request.input("is_published") : undefined,
            request && request.payload ? request.payload.is_published : undefined,
            request && request.params ? request.params.is_published : undefined,
            request && request.event && request.event.parameter ? request.event.parameter.is_published : undefined
        ];
        for (let i = 0; i < candidates.length; i++) {
            const val = candidates[i];
            if (val !== undefined && val !== null && String(val).trim() !== "") {
                return this._normalizePublishedValue(val);
            }
        }
        return 0;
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
        const courses = Course.orderBy("display_order", "asc").get();

        return view("courses.index", {
            admin: admin,
            activeMenu: "courses",
            currentRoute: "courses",
            courses: courses,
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

        return view("courses.form", {
            admin: admin,
            activeMenu: "courses",
            currentRoute: "courses/create",
            mode: "create",
            course: null,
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

        const input = request.only([
            "title",
            "category",
            "instructor",
            "level",
            "thumbnail_url",
            "description",
            "is_published",
            "display_order"
        ]);

        const payload = {
            title: String(input.title || "").trim(),
            slug: Course.generateSlug(input.title),
            category: String(input.category || "").trim(),
            instructor: String(input.instructor || "").trim(),
            level: String(input.level || "Beginner").trim(),
            thumbnail_url: String(input.thumbnail_url || "").trim(),
            description: String(input.description || "").trim(),
            is_published: this._resolvePublishedInput(request, input),
            display_order: Number(input.display_order || 1)
        };

        const validation = Validator.make(payload, {
            title: "required|string|max:255",
            category: "required|string|max:120",
            instructor: "required|string|max:180"
        });

        if (validation.fails()) {
            return view("courses.form", {
                admin: admin,
                activeMenu: "courses",
                currentRoute: "courses/create",
                mode: "create",
                course: payload,
                error: validation.firstError()
            });
        }

        Course.create(payload);

        this._resetToIndexRequest(request, "Course berhasil ditambahkan.", "");
        return this.index(request);
    }

    show(request, id) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const courseId = this._resolveId(request, id);
        const course = Course.find(courseId);
        if (!course) {
            this._resetToIndexRequest(request, "", "Course tidak ditemukan.");
            return this.index(request);
        }

        const modules = CourseModule.where("course_id", course.id)
            .orderBy("display_order", "asc")
            .get();

        const lessons = CourseLesson.where("course_id", course.id)
            .orderBy("display_order", "asc")
            .get();

        for (let m = 0; m < modules.length; m++) {
            const mId = String(modules[m].id);
            modules[m].lessons = lessons.filter(function (l) {
                return String(l.course_module_id) === mId;
            });
        }

        return view("courses.show", {
            admin: admin,
            activeMenu: "courses",
            currentRoute: "courses/" + course.id,
            course: course,
            modules: modules,
            flash: request.input("flash") || "",
            error: request.input("error") || ""
        });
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

        const courseId = this._resolveId(request, id);
        const course = Course.find(courseId);
        if (!course) {
            this._resetToIndexRequest(request, "", "Course tidak ditemukan.");
            return this.index(request);
        }

        course.is_published = this._normalizePublishedValue(course.is_published);

        return view("courses.form", {
            admin: admin,
            activeMenu: "courses",
            currentRoute: "courses/" + course.id + "/edit",
            mode: "edit",
            course: course,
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

        const courseId = this._resolveId(request, id);
        const course = Course.find(courseId);
        if (!course) {
            this._resetToIndexRequest(request, "", "Course tidak ditemukan.");
            return this.index(request);
        }

        const input = request.only([
            "title",
            "category",
            "instructor",
            "level",
            "thumbnail_url",
            "description",
            "is_published",
            "display_order"
        ]);

        const publishedValue = this._resolvePublishedInput(request, input);

        const payload = {
            title: String(input.title || "").trim(),
            category: String(input.category || "").trim(),
            instructor: String(input.instructor || "").trim(),
            level: String(input.level || "Beginner").trim(),
            thumbnail_url: String(input.thumbnail_url || "").trim(),
            description: String(input.description || "").trim(),
            is_published: publishedValue,
            display_order: Number(input.display_order || 1)
        };

        const validation = Validator.make(payload, {
            title: "required|string|max:255",
            category: "required|string|max:120",
            instructor: "required|string|max:180"
        });

        if (validation.fails()) {
            payload.id = course.id;
            return view("courses.form", {
                admin: admin,
                activeMenu: "courses",
                currentRoute: "courses/" + course.id + "/edit",
                mode: "edit",
                course: payload,
                error: validation.firstError()
            });
        }

        Course.update(course.id, payload);

        const updatedCourse = Course.find(course.id);
        if (updatedCourse && this._normalizePublishedValue(updatedCourse.is_published) !== publishedValue) {
            Course.update(course.id, {
                is_published: publishedValue === 1 ? "1" : "0"
            });
        }

        this._resetToIndexRequest(request, "Course berhasil diperbarui.", "");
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

        const courseId = this._resolveId(request, id);
        const course = Course.find(courseId);

        if (!course) {
            this._resetToIndexRequest(request, "", "Course tidak ditemukan.");
            return this.index(request);
        }

        Course.destroy(course.id);

        this._resetToIndexRequest(request, "Course berhasil dihapus.", "");
        return this.index(request);
    }
}
