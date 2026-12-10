Seeder.register("StudentUserSeeder", {
    run: function () {
        var defaultPassword = CONFIG.getOptional("STUDENT_DEFAULT_PASSWORD", "password123");
        var adminCheck = read("users", { username: "admin", with_trashed: true, with: "none" });
        if (adminCheck.status && adminCheck.data && adminCheck.data.length > 0) {
            var adminRow = adminCheck.data[0];
            if (!adminRow.role) {
                update("users", { id: adminRow.id, data: { role: "admin" } });
            }
        }

        var initialStudents = [
            {
                name: "Budi Santoso",
                username: "budi",
                email: "student@example.com",
                password: defaultPassword,
                role: "student"
            },
            {
                name: "Siti Rahmawati",
                username: "rahma",
                email: "siti.student@example.com",
                password: defaultPassword,
                role: "student"
            }
        ];

        var seeded = [];
        var skipped = [];

        for (var i = 0; i < initialStudents.length; i++) {
            var item = initialStudents[i];
            var existing = read("users", { username: item.username, with_trashed: true, with: "none" });
            if (existing.status && existing.data && existing.data.length > 0) {
                skipped.push(item.username);
                continue;
            }

            var insertRes = create("users", {
                data: {
                    session: "",
                    session_expires_at: "",
                    name: item.name,
                    username: item.username,
                    password: Hash.make(item.password),
                    email: item.email,
                    role: item.role
                }
            });

            if (!insertRes.status) {
                throw new Error("Failed to seed student '" + item.username + "': " + insertRes.message);
            }
            seeded.push(item.username);
        }

        return { table: "users", seeded: seeded, skipped: skipped, count: seeded.length };
    }
});
