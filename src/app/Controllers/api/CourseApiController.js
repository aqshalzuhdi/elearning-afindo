class CourseApiController extends Controller {
    _authUser(request) {
        const auth = request.auth;
        if (auth && auth.data) {
            return Array.isArray(auth.data) ? auth.data[0] : auth.data;
        }
        return typeof request.user === "function" ? request.user() : null;
    }

    _resolveId(request, id) {
        if (id !== undefined && id !== null && String(id).trim() !== "") {
            return String(id).trim();
        }
        const nested = request.input("data");
        if (nested && typeof nested === "object" && nested.id !== undefined && nested.id !== null) {
            return String(nested.id).trim();
        }
        const inputId = request.input("id");
        return inputId !== undefined && inputId !== null ? String(inputId).trim() : "";
    }

    _extractInput(request, fields) {
        const nested = request.input("data");
        if (nested && typeof nested === "object" && !Array.isArray(nested)) {
            const result = {};
            for (let i = 0; i < fields.length; i++) {
                const key = fields[i];
                if (Object.prototype.hasOwnProperty.call(nested, key) && nested[key] !== undefined) {
                    result[key] = nested[key];
                }
            }
            return result;
        }
        return request.only(fields);
    }

    index(request) {
        const user = this._authUser(request);
        if (!user) {
            return { status: false, code: 401, message: "Unauthorized" };
        }

        const isAdmin = String(user.role || "admin").toLowerCase() === "admin";
        const result = Course.datatable(request);
        if (!result || !result.status) {
            return result;
        }

        const allModules = CourseModule.all();
        const allLessons = CourseLesson.all();
        const progressList = StudentLessonProgress.where("user_id", user.id).get();

        const activeModuleMap = {};
        for (let m = 0; m < allModules.length; m++) {
            activeModuleMap[String(allModules[m].id)] = true;
        }

        const completedLessonMap = {};
        for (let p = 0; p < progressList.length; p++) {
            if (Boolean(progressList[p].is_completed)) {
                completedLessonMap[String(progressList[p].course_lesson_id)] = true;
            }
        }

        const items = Array.isArray(result.data) ? result.data : [];
        const enriched = [];

        for (let i = 0; i < items.length; i++) {
            const course = items[i];
            if (!isAdmin && !Boolean(course.is_published)) {
                continue;
            }

            const courseIdStr = String(course.id);
            let modCount = 0;
            let lessonCount = 0;
            let completedCount = 0;
            let totalDuration = 0;

            for (let m = 0; m < allModules.length; m++) {
                if (String(allModules[m].course_id) === courseIdStr) {
                    modCount++;
                }
            }

            for (let l = 0; l < allLessons.length; l++) {
                const lesson = allLessons[l];
                if (String(lesson.course_id) !== courseIdStr) {
                    continue;
                }
                const modIdStr = String(lesson.course_module_id || "").trim();
                if (modIdStr !== "" && modIdStr !== "0" && !activeModuleMap[modIdStr]) {
                    continue;
                }
                lessonCount++;
                totalDuration += Number(lesson.duration_seconds || 0);
                if (completedLessonMap[String(lesson.id)]) {
                    completedCount++;
                }
            }

            course.modules_count = modCount;
            course.lessons_count = lessonCount;
            course.total_duration_seconds = totalDuration;
            course.completed_lessons_count = completedCount;
            course.progress_percentage = lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0;
            enriched.push(course);
        }

        result.data = enriched;
        return result;
    }

    handleAction(request, id) {
        const action = String(request.input("action") || "").trim().toLowerCase();
        if (action === "update") {
            return this.update(request, id);
        }
        if (action === "delete") {
            return this.destroy(request, id);
        }
        return this.store(request);
    }

    store(request) {
        const input = this._extractInput(request, [
            "title",
            "slug",
            "category",
            "instructor",
            "level",
            "thumbnail_url",
            "description",
            "is_published",
            "display_order"
        ]);

        if (!input.slug && input.title) {
            input.slug = Course.generateSlug(input.title);
        }
        if (input.is_published === undefined) input.is_published = 1;
        if (input.display_order === undefined) input.display_order = 1;

        const validation = Validator.make(input, {
            title: "required|string|max:255",
            slug: "required|string|max:255|unique:courses,slug",
            category: "required|string|max:120",
            instructor: "required|string|max:180",
            level: "nullable|string|max:60",
            thumbnail_url: "nullable|string|max:500",
            description: "nullable|string",
            display_order: "nullable|integer"
        });

        if (validation.fails()) {
            return {
                status: false,
                code: 422,
                message: validation.firstError(),
                errors: validation.errors()
            };
        }

        return Course.create(input);
    }

    show(request, id) {
        const user = this._authUser(request);
        if (!user) {
            return { status: false, code: 401, message: "Unauthorized" };
        }

        const targetId = this._resolveId(request, id);
        const course = Course.find(targetId);
        if (!course) {
            return { status: false, code: 404, message: "Course not found." };
        }

        const modules = CourseModule.where("course_id", course.id)
            .orderBy("display_order", "asc")
            .get();

        const activeModuleMap = {};
        for (let m = 0; m < modules.length; m++) {
            activeModuleMap[String(modules[m].id)] = true;
        }

        const rawLessons = CourseLesson.where("course_id", course.id)
            .orderBy("display_order", "asc")
            .get();

        const lessons = [];
        for (let l = 0; l < rawLessons.length; l++) {
            const lessonItem = rawLessons[l];
            const modIdStr = String(lessonItem.course_module_id || "").trim();
            if (modIdStr !== "" && modIdStr !== "0" && !activeModuleMap[modIdStr]) {
                continue;
            }
            lessons.push(lessonItem);
        }

        const progresses = StudentLessonProgress.where("user_id", user.id)
            .where("course_id", course.id)
            .get();

        const progressByLesson = {};
        for (let p = 0; p < progresses.length; p++) {
            progressByLesson[String(progresses[p].course_lesson_id)] = progresses[p];
        }

        let completedLessons = 0;
        let totalDuration = 0;

        for (let l = 0; l < lessons.length; l++) {
            const lessonItem = lessons[l];
            totalDuration += Number(lessonItem.duration_seconds || 0);
            const prog = progressByLesson[String(lessonItem.id)] || null;
            lessonItem.progress = prog
                ? {
                    last_position_seconds: Number(prog.last_position_seconds || 0),
                    watched_seconds: Number(prog.watched_seconds || 0),
                    is_completed: Boolean(prog.is_completed),
                    completed_at: prog.completed_at || ""
                }
                : {
                    last_position_seconds: 0,
                    watched_seconds: 0,
                    is_completed: false,
                    completed_at: ""
                };

            if (lessonItem.progress.is_completed) {
                completedLessons++;
            }
        }

        for (let m = 0; m < modules.length; m++) {
            const modIdStr = String(modules[m].id);
            modules[m].lessons = lessons.filter(function (item) {
                return String(item.course_module_id) === modIdStr;
            });
        }

        course.modules = modules;
        course.modules_count = modules.length;
        course.lessons_count = lessons.length;
        course.total_duration_seconds = totalDuration;
        course.completed_lessons_count = completedLessons;
        course.progress_percentage = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;

        return {
            status: true,
            code: 200,
            data: course
        };
    }

    update(request, id) {
        const targetId = this._resolveId(request, id);
        const course = Course.find(targetId);
        if (!course) {
            return { status: false, code: 404, message: "Course not found." };
        }

        const input = this._extractInput(request, [
            "title",
            "slug",
            "category",
            "instructor",
            "level",
            "thumbnail_url",
            "description",
            "is_published",
            "display_order"
        ]);

        const validation = Validator.make(input, {
            title: "sometimes|required|string|max:255",
            slug: "sometimes|required|string|max:255|unique:courses,slug," + course.id,
            category: "sometimes|required|string|max:120",
            instructor: "sometimes|required|string|max:180",
            level: "nullable|string|max:60",
            thumbnail_url: "nullable|string|max:500",
            description: "nullable|string",
            display_order: "nullable|integer"
        });

        if (validation.fails()) {
            return {
                status: false,
                code: 422,
                message: validation.firstError(),
                errors: validation.errors()
            };
        }

        return Course.update(course.id, input);
    }

    destroy(request, id) {
        const targetId = this._resolveId(request, id);
        const course = Course.find(targetId);
        if (!course) {
            return { status: false, code: 404, message: "Course not found." };
        }

        return Course.destroy(course.id);
    }

    restore(request, id) {
        const targetId = this._resolveId(request, id);
        return Course.restore(targetId);
    }

    forceDelete(request, id) {
        const targetId = this._resolveId(request, id);
        return Course.forceDelete(targetId);
    }
}
