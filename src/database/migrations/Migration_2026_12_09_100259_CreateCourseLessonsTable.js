Migration.register({
    name: "2026_12_09_100259_create_course_lessons_table",

    up: function () {
        Schema.create("course_lessons", function (table) {
            table.id();
            table.foreignId("course_id");
            table.foreignId("course_module_id");
            table.string("title");
            table.string("youtube_url");
            table.string("youtube_video_id");
            table.integer("duration_seconds").default(0);
            table.text("summary").nullable();
            table.boolean("is_free_preview").default(true);
            table.integer("display_order").default(1);
            table.timestamps();
            table.softDeletes();
        });
    },

    down: function () {
        Schema.dropIfExists("course_lessons");
    }
});
