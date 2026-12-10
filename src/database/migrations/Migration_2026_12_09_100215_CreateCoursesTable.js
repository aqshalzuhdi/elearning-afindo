Migration.register({
    name: "2026_12_09_100215_create_courses_table",

    up: function () {
        Schema.create("courses", function (table) {
            table.id();
            table.string("title");
            table.string("slug").unique();
            table.string("category");
            table.string("instructor");
            table.string("level").default("Beginner");
            table.string("thumbnail_url").nullable();
            table.text("description").nullable();
            table.boolean("is_published").default(true);
            table.integer("display_order").default(1);
            table.timestamps();
            table.softDeletes();
        });
    },

    down: function () {
        Schema.dropIfExists("courses");
    }
});
