class StudentProgressApiController extends Controller {
    _authUser(request) {
        const auth = request.auth;
        if (auth && auth.data) {
            return Array.isArray(auth.data) ? auth.data[0] : auth.data;
        }
        return typeof request.user === "function" ? request.user() : null;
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

        let query = StudentLessonProgress.where("user_id", user.id);
        const courseId = request.input("course_id");
        if (courseId !== undefined && courseId !== null && String(courseId).trim() !== "") {
            query = query.where("course_id", Number(courseId));
        }

        return {
            status: true,
            code: 200,
            data: query.get()
        };
    }

    upsert(request) {
        const user = this._authUser(request);
        if (!user) {
            return { status: false, code: 401, message: "Unauthorized" };
        }

        const input = this._extractInput(request, [
            "course_id",
            "course_lesson_id",
            "last_position_seconds",
            "watched_seconds",
            "is_completed"
        ]);

        const validation = Validator.make(input, {
            course_id: "required|integer|exists:courses,id",
            course_lesson_id: "required|integer|exists:course_lessons,id",
            last_position_seconds: "nullable|integer",
            watched_seconds: "nullable|integer"
        });

        if (validation.fails()) {
            return {
                status: false,
                code: 422,
                message: validation.firstError(),
                errors: validation.errors()
            };
        }

        const existing = StudentLessonProgress.where("user_id", user.id)
            .where("course_lesson_id", Number(input.course_lesson_id))
            .first();

        const isCompleted = input.is_completed === true
            || input.is_completed === 1
            || String(input.is_completed) === "1"
            || String(input.is_completed).toLowerCase() === "true";
        const nowStr = new Date().toISOString();

        if (existing) {
            const nextCompleted = isCompleted || Boolean(existing.is_completed);
            return StudentLessonProgress.update(existing.id, {
                last_position_seconds: input.last_position_seconds !== undefined
                    ? Number(input.last_position_seconds)
                    : Number(existing.last_position_seconds || 0),
                watched_seconds: Math.max(Number(existing.watched_seconds || 0), Number(input.watched_seconds || 0)),
                is_completed: nextCompleted ? 1 : 0,
                completed_at: nextCompleted ? (existing.completed_at || nowStr) : ""
            });
        }

        return StudentLessonProgress.create({
            user_id: user.id,
            course_id: Number(input.course_id),
            course_lesson_id: Number(input.course_lesson_id),
            last_position_seconds: Number(input.last_position_seconds || 0),
            watched_seconds: Number(input.watched_seconds || 0),
            is_completed: isCompleted ? 1 : 0,
            completed_at: isCompleted ? nowStr : ""
        });
    }
}
