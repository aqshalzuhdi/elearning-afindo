Migration.register({
    name: "2026_12_09_100328_create_student_lesson_progresses_table",

    up: function () {
        Schema.create("student_lesson_progresses", function (table) {
            table.id();
            table.foreignId("user_id");
            table.foreignId("course_id");
            table.foreignId("course_lesson_id");
            table.integer("last_position_seconds").default(0);
            table.integer("watched_seconds").default(0);
            table.boolean("is_completed").default(false);
            table.datetime("completed_at").nullable();
            table.timestamps();
            table.softDeletes();
        });
    },

    down: function () {
        Schema.dropIfExists("student_lesson_progresses");
    }
});
