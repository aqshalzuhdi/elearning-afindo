Migration.register({
    name: "2026_12_09_100241_create_course_modules_table",

    up: function () {
        Schema.create("course_modules", function (table) {
            table.id();
            table.foreignId("course_id");
            table.string("title");
            table.text("description").nullable();
            table.integer("display_order").default(1);
            table.timestamps();
            table.softDeletes();
        });
    },

    down: function () {
        Schema.dropIfExists("course_modules");
    }
});
