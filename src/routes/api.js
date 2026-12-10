function registerApiRoutes() {
    Route.post("auth/login", "AuthApiController@login");

    Route.group({ middleware: ["auth"] }, function () {
        Route.post("auth/verify-session", "AuthApiController@verifySession");
        Route.post("auth/logout", "AuthApiController@logout");

        Route.get("course", "CourseApiController@index");
        Route.get("course/{id}", "CourseApiController@show");

        Route.get("course-module", "CourseModuleApiController@index");
        Route.get("course-module/{id}", "CourseModuleApiController@show");

        Route.get("course-lesson", "CourseLessonApiController@index");
        Route.get("course-lesson/{id}", "CourseLessonApiController@show");

        Route.get("lesson-progress", "StudentProgressApiController@index");
        Route.post("lesson-progress", "StudentProgressApiController@upsert");
    });

    Route.group({ middleware: ["auth", "admin"] }, function () {
        Route.post("course", "CourseApiController@handleAction");
        Route.post("course/{id}", "CourseApiController@handleAction");
        Route.put("course/{id}", "CourseApiController@update");
        Route.delete("course/{id}", "CourseApiController@destroy");
        Route.post("course/{id}/restore", "CourseApiController@restore");
        Route.post("course/{id}/force-delete", "CourseApiController@forceDelete");

        Route.post("course-module", "CourseModuleApiController@handleAction");
        Route.post("course-module/{id}", "CourseModuleApiController@handleAction");
        Route.put("course-module/{id}", "CourseModuleApiController@update");
        Route.delete("course-module/{id}", "CourseModuleApiController@destroy");
        Route.post("course-module/{id}/restore", "CourseModuleApiController@restore");
        Route.post("course-module/{id}/force-delete", "CourseModuleApiController@forceDelete");

        Route.post("course-lesson", "CourseLessonApiController@handleAction");
        Route.post("course-lesson/{id}", "CourseLessonApiController@handleAction");
        Route.put("course-lesson/{id}", "CourseLessonApiController@update");
        Route.delete("course-lesson/{id}", "CourseLessonApiController@destroy");
        Route.post("course-lesson/{id}/restore", "CourseLessonApiController@restore");
        Route.post("course-lesson/{id}/force-delete", "CourseLessonApiController@forceDelete");
    });
}
