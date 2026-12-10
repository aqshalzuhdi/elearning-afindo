function registerWebRoutes() {
    Route.get("/", "AuthController@loginForm").name("backoffice.login");
    Route.get("login", "AuthController@loginForm").name("backoffice.login.form");
    Route.post("login", "AuthController@loginSubmit").name("backoffice.login.submit");

    Route.group({ middleware: ["webAdmin"] }, function () {
        Route.post("logout", "AuthController@logout").name("backoffice.logout");
        Route.get("dashboard", "DashboardController@index").name("backoffice.dashboard");

        Route.get("courses", "CourseController@index").name("backoffice.courses.index");
        Route.get("courses/create", "CourseController@create").name("backoffice.courses.create");
        Route.post("courses", "CourseController@store").name("backoffice.courses.store");
        Route.get("courses/{id}", "CourseController@show").name("backoffice.courses.show");
        Route.get("courses/{id}/edit", "CourseController@edit").name("backoffice.courses.edit");
        Route.put("courses", "CourseController@update").name("backoffice.courses.update");
        Route.put("courses/{id}", "CourseController@update");
        Route.delete("courses", "CourseController@destroy").name("backoffice.courses.destroy");
        Route.delete("courses/{id}", "CourseController@destroy");

        Route.post("modules", "CourseModuleController@store").name("backoffice.modules.store");
        Route.delete("modules", "CourseModuleController@destroy").name("backoffice.modules.destroy");
        Route.delete("modules/{id}", "CourseModuleController@destroy");

        Route.post("lessons", "CourseLessonController@store").name("backoffice.lessons.store");
        Route.delete("lessons", "CourseLessonController@destroy").name("backoffice.lessons.destroy");
        Route.delete("lessons/{id}", "CourseLessonController@destroy");

        Route.get("users", "UserController@index").name("backoffice.users.index");
        Route.get("users/create", "UserController@create").name("backoffice.users.create");
        Route.post("users", "UserController@store").name("backoffice.users.store");
        Route.get("users/{id}/edit", "UserController@edit").name("backoffice.users.edit");
        Route.put("users", "UserController@update").name("backoffice.users.update");
        Route.put("users/{id}", "UserController@update");
        Route.delete("users", "UserController@destroy").name("backoffice.users.destroy");
        Route.delete("users/{id}", "UserController@destroy");
    });
}
