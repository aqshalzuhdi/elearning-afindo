class CourseLessonApiController extends Controller {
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
        return CourseLesson.datatable(request);
    }

    handleAction(request, id) {
        const action = String(request.input("action") || "").trim().toLowerCase();
        if (action === "update") return this.update(request, id);
        if (action === "delete") return this.destroy(request, id);
        return this.store(request);
    }

    store(request) {
        const input = this._extractInput(request, [
            "course_id",
            "course_module_id",
            "title",
            "youtube_url",
            "youtube_video_id",
            "duration_seconds",
            "summary",
            "is_free_preview",
            "display_order"
        ]);

        const extractedVideoId = CourseLesson.extractVideoId(input.youtube_video_id || input.youtube_url);
        if (!extractedVideoId) {
            return {
                status: false,
                code: 422,
                message: "Invalid YouTube URL or video ID."
            };
        }

        input.youtube_video_id = extractedVideoId;
        input.youtube_url = CourseLesson.buildWatchUrl(extractedVideoId);
        if (input.duration_seconds === undefined) input.duration_seconds = 0;
        if (input.is_free_preview === undefined) input.is_free_preview = 1;
        if (input.display_order === undefined) input.display_order = 1;

        const validation = Validator.make(input, {
            course_id: "required|integer|exists:courses,id",
            course_module_id: "required|integer|exists:course_modules,id",
            title: "required|string|max:255",
            youtube_url: "required|string|max:500",
            youtube_video_id: "required|string|max:32",
            duration_seconds: "nullable|integer",
            summary: "nullable|string",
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

        return CourseLesson.create(input);
    }

    show(request, id) {
        const targetId = this._resolveId(request, id);
        const item = CourseLesson.find(targetId);
        if (!item) {
            return { status: false, code: 404, message: "Course lesson not found." };
        }

        return { status: true, code: 200, data: item };
    }

    update(request, id) {
        const targetId = this._resolveId(request, id);
        const item = CourseLesson.find(targetId);
        if (!item) {
            return { status: false, code: 404, message: "Course lesson not found." };
        }

        const input = this._extractInput(request, [
            "course_id",
            "course_module_id",
            "title",
            "youtube_url",
            "youtube_video_id",
            "duration_seconds",
            "summary",
            "is_free_preview",
            "display_order"
        ]);

        if (input.youtube_url !== undefined || input.youtube_video_id !== undefined) {
            const extractedVideoId = CourseLesson.extractVideoId(input.youtube_video_id || input.youtube_url);
            if (!extractedVideoId) {
                return {
                    status: false,
                    code: 422,
                    message: "Invalid YouTube URL or video ID."
                };
            }
            input.youtube_video_id = extractedVideoId;
            input.youtube_url = CourseLesson.buildWatchUrl(extractedVideoId);
        }

        const validation = Validator.make(input, {
            course_id: "sometimes|required|integer|exists:courses,id",
            course_module_id: "sometimes|required|integer|exists:course_modules,id",
            title: "sometimes|required|string|max:255",
            youtube_url: "sometimes|required|string|max:500",
            youtube_video_id: "sometimes|required|string|max:32",
            duration_seconds: "nullable|integer",
            summary: "nullable|string",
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

        return CourseLesson.update(item.id, input);
    }

    destroy(request, id) {
        const targetId = this._resolveId(request, id);
        const item = CourseLesson.find(targetId);
        if (!item) {
            return { status: false, code: 404, message: "Course lesson not found." };
        }

        return CourseLesson.destroy(item.id);
    }

    restore(request, id) {
        const targetId = this._resolveId(request, id);
        return CourseLesson.restore(targetId);
    }

    forceDelete(request, id) {
        const targetId = this._resolveId(request, id);
        return CourseLesson.forceDelete(targetId);
    }
}
