Migration.register({
    name: "2026_12_09_100044_add_role_to_users_table",

    up: function () {
        Schema.table("users", function (table) {
            table.string("role").after("email").default("admin");
        });
    },

    down: function () {
        Schema.table("users", function (table) {
            table.dropColumn("role");
        });
    }
});
