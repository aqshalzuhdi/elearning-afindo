class CourseModuleApiController extends Controller {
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
        return CourseModule.datatable(request);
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
            "title",
            "description",
            "display_order"
        ]);
        if (input.display_order === undefined) input.display_order = 1;

        const validation = Validator.make(input, {
            course_id: "required|integer|exists:courses,id",
            title: "required|string|max:255",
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

        return CourseModule.create(input);
    }

    show(request, id) {
        const targetId = this._resolveId(request, id);
        const item = CourseModule.find(targetId);
        if (!item) {
            return { status: false, code: 404, message: "Course module not found." };
        }

        return { status: true, code: 200, data: item };
    }

    update(request, id) {
        const targetId = this._resolveId(request, id);
        const item = CourseModule.find(targetId);
        if (!item) {
            return { status: false, code: 404, message: "Course module not found." };
        }

        const input = this._extractInput(request, [
            "course_id",
            "title",
            "description",
            "display_order"
        ]);

        const validation = Validator.make(input, {
            course_id: "sometimes|required|integer|exists:courses,id",
            title: "sometimes|required|string|max:255",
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

        return CourseModule.update(item.id, input);
    }

    destroy(request, id) {
        const targetId = this._resolveId(request, id);
        const item = CourseModule.find(targetId);
        if (!item) {
            return { status: false, code: 404, message: "Course module not found." };
        }

        const childLessons = CourseLesson.where("course_module_id", item.id).get();
        for (let i = 0; i < childLessons.length; i++) {
            CourseLesson.destroy(childLessons[i].id);
        }

        return CourseModule.destroy(item.id);
    }

    restore(request, id) {
        const targetId = this._resolveId(request, id);
        return CourseModule.restore(targetId);
    }

    forceDelete(request, id) {
        const targetId = this._resolveId(request, id);
        return CourseModule.forceDelete(targetId);
    }
}
