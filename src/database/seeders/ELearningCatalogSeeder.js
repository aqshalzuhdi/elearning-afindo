Seeder.register("ELearningCatalogSeeder", {
    run: function () {
        var catalog = [
            {
                course: {
                    title: "Frontend Web Fundamental: HTML, CSS & JavaScript",
                    slug: "frontend-web-fundamental-wpu",
                    category: "Web Development",
                    instructor: "Sandhika Galih (Web Programming UNPAS)",
                    level: "Beginner",
                    thumbnail_url: "https://img.youtube.com/vi/NBZ9Ro6iVEQ/hqdefault.jpg",
                    description: "Panduan terstruktur membangun fondasi halaman web modern mulai dari struktur semantik HTML, tata letak CSS, hingga logika pemrograman JavaScript.",
                    is_published: 1,
                    display_order: 1
                },
                modules: [
                    {
                        title: "Modul 1: Struktur Dasar HTML & Styling CSS",
                        description: "Memahami anatomi dokumen HTML dan aturan dasar selektor CSS.",
                        display_order: 1,
                        lessons: [
                            {
                                title: "Pendahuluan HTML Dasar",
                                youtube_url: "https://www.youtube.com/watch?v=NBZ9Ro6iVEQ",
                                youtube_video_id: "NBZ9Ro6iVEQ",
                                duration_seconds: 840,
                                summary: "Pengenalan cara kerja browser merender dokumen HTML serta struktur tag dasar.",
                                is_free_preview: 1,
                                display_order: 1
                            },
                            {
                                title: "Pendahuluan CSS Dasar",
                                youtube_url: "https://www.youtube.com/watch?v=CleFk3BZB3g",
                                youtube_video_id: "CleFk3BZB3g",
                                duration_seconds: 920,
                                summary: "Memisahkan struktur konten dan presentasi visual menggunakan Cascading Style Sheets.",
                                is_free_preview: 1,
                                display_order: 2
                            }
                        ]
                    },
                    {
                        title: "Modul 2: Logika Pemrograman JavaScript",
                        description: "Pengenalan variabel, tipe data, dan alur eksekusi JavaScript di browser.",
                        display_order: 2,
                        lessons: [
                            {
                                title: "Intro Pemrograman dengan JavaScript",
                                youtube_url: "https://www.youtube.com/watch?v=RUTV_5m4VeI",
                                youtube_video_id: "RUTV_5m4VeI",
                                duration_seconds: 1080,
                                summary: "Konsep dasar bahasa pemrograman JavaScript untuk membuat halaman web interaktif.",
                                is_free_preview: 1,
                                display_order: 1
                            }
                        ]
                    }
                ]
            },
            {
                course: {
                    title: "Version Control System: Git & GitHub Workflow",
                    slug: "git-github-workflow-pzn-wpu",
                    category: "DevOps & Collaboration",
                    instructor: "Eko Kurniawan Khannedy & Sandhika Galih",
                    level: "Beginner",
                    thumbnail_url: "https://img.youtube.com/vi/fQbTeNX1mvM/hqdefault.jpg",
                    description: "Menguasai manajemen riwayat kode sumber menggunakan Git lokal dan kolaborasi repositori jarak jauh di GitHub.",
                    is_published: 1,
                    display_order: 2
                },
                modules: [
                    {
                        title: "Modul 1: Konsep Dasar Git & Repositori",
                        description: "Inisialisasi repositori, staging area, commit, dan branching dasar.",
                        display_order: 1,
                        lessons: [
                            {
                                title: "Tutorial Git Dasar untuk Pemula (Programmer Zaman Now)",
                                youtube_url: "https://www.youtube.com/watch?v=fQbTeNX1mvM",
                                youtube_video_id: "fQbTeNX1mvM",
                                duration_seconds: 1560,
                                summary: "Praktik lengkap perintah dasar Git mulai dari init, add, commit, log, hingga branch.",
                                is_free_preview: 1,
                                display_order: 1
                            },
                            {
                                title: "Apa itu Git & GitHub? (Web Programming UNPAS)",
                                youtube_url: "https://www.youtube.com/watch?v=lTMZxWMjXQU",
                                youtube_video_id: "lTMZxWMjXQU",
                                duration_seconds: 1140,
                                summary: "Perbedaan antara Git sebagai version control terdistribusi dan GitHub sebagai layanan hosting repositori.",
                                is_free_preview: 1,
                                display_order: 2
                            }
                        ]
                    }
                ]
            }
        ];

        var seededCourses = 0;
        var skippedCourses = 0;

        for (var c = 0; c < catalog.length; c++) {
            var entry = catalog[c];
            var existingCourse = read("courses", {
                slug: entry.course.slug,
                with_trashed: true,
                with: "none"
            });

            if (existingCourse.status && existingCourse.data && existingCourse.data.length > 0) {
                skippedCourses++;
                continue;
            }

            var createdCourse = create("courses", { data: entry.course });
            if (!createdCourse.status || !createdCourse.data) {
                throw new Error("Failed to seed course: " + entry.course.title);
            }
            var courseId = createdCourse.data.id;
            seededCourses++;

            for (var m = 0; m < entry.modules.length; m++) {
                var modSpec = entry.modules[m];
                var createdModule = create("course_modules", {
                    data: {
                        course_id: courseId,
                        title: modSpec.title,
                        description: modSpec.description,
                        display_order: modSpec.display_order
                    }
                });
                if (!createdModule.status || !createdModule.data) {
                    throw new Error("Failed to seed module: " + modSpec.title);
                }
                var moduleId = createdModule.data.id;

                for (var l = 0; l < modSpec.lessons.length; l++) {
                    var lessonSpec = modSpec.lessons[l];
                    var createdLesson = create("course_lessons", {
                        data: {
                            course_id: courseId,
                            course_module_id: moduleId,
                            title: lessonSpec.title,
                            youtube_url: lessonSpec.youtube_url,
                            youtube_video_id: lessonSpec.youtube_video_id,
                            duration_seconds: lessonSpec.duration_seconds,
                            summary: lessonSpec.summary,
                            is_free_preview: lessonSpec.is_free_preview,
                            display_order: lessonSpec.display_order
                        }
                    });
                    if (!createdLesson.status) {
                        throw new Error("Failed to seed lesson: " + lessonSpec.title);
                    }
                }
            }
        }

        return {
            table: "courses",
            seeded: seededCourses,
            skipped: skippedCourses
        };
    }
});
