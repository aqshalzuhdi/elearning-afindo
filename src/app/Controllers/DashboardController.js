class DashboardController extends Controller {
    _authAdmin(request) {
        const auth = request.auth;
        return (auth && auth.data)
            ? (Array.isArray(auth.data) ? auth.data[0] : auth.data)
            : (typeof request.user === "function" ? request.user() : null);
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

        const courses = Course.orderBy("display_order", "asc").get();
        const modules = CourseModule.all();
        const lessons = CourseLesson.all();
        const allUsers = User.all();

        let publishedCount = 0;
        for (let i = 0; i < courses.length; i++) {
            if (Boolean(courses[i].is_published)) {
                publishedCount++;
            }
        }

        let studentCount = 0;
        let adminCount = 0;
        for (let u = 0; u < allUsers.length; u++) {
            const role = String(allUsers[u].role || "student").trim().toLowerCase();
            if (role === "admin") {
                adminCount++;
            } else {
                studentCount++;
            }
        }

        return view("dashboard.index", {
            admin: admin,
            activeMenu: "dashboard",
            currentRoute: "dashboard",
            stats: {
                totalCourses: courses.length,
                publishedCourses: publishedCount,
                totalModules: modules.length,
                totalLessons: lessons.length,
                totalStudents: studentCount,
                totalAdmins: adminCount
            },
            recentCourses: courses.slice(0, 6)
        });
    }
}
