class CourseLessonController extends Controller {
    _authAdmin(request) {
        const auth = request.auth;
        return (auth && auth.data)
            ? (Array.isArray(auth.data) ? auth.data[0] : auth.data)
            : (typeof request.user === "function" ? request.user() : null);
    }

    _resolveId(request, id) {
        if (id !== undefined && id !== null && String(id).trim() !== "") {
            return String(id).trim();
        }
        const inputId = request.input("id");
        return inputId !== undefined && inputId !== null ? String(inputId).trim() : "";
    }

    _clearId(request) {
        if (!request) return;
        if (request.routeParams && typeof request.routeParams === "object") {
            delete request.routeParams.id;
        }
        if (request.params && typeof request.params === "object") {
            delete request.params.id;
        }
        if (request.parameter && typeof request.parameter === "object") {
            delete request.parameter.id;
        }
        if (request.query && typeof request.query === "object") {
            delete request.query.id;
        }
        if (request.body && typeof request.body === "object") {
            delete request.body.id;
        }
        if (request.payload && typeof request.payload === "object") {
            delete request.payload.id;
            if (request.payload.data && typeof request.payload.data === "object") {
                delete request.payload.data.id;
            }
        }
        if (request.event && request.event.parameter && typeof request.event.parameter === "object") {
            delete request.event.parameter.id;
        }
        if (request.event && request.event.parameters && typeof request.event.parameters === "object") {
            delete request.event.parameters.id;
        }
    }

    _resetForwardedRequest(request, flashMessage, errorMessage) {
        this._clearId(request);
        request.method = "GET";
        request.payload = {};
        request.params = {};
        request.routeParams = {};
        if (request.body && typeof request.body === "object") {
            request.body = {};
        }
        request.parameter = {};
        if (flashMessage) {
            request.params.flash = flashMessage;
            request.parameter.flash = flashMessage;
        }
        if (errorMessage) {
            request.params.error = errorMessage;
            request.parameter.error = errorMessage;
        }
        if (request.event && request.event.parameter && typeof request.event.parameter === "object") {
            delete request.event.parameter.flash;
            delete request.event.parameter.error;
            if (flashMessage) {
                request.event.parameter.flash = flashMessage;
            }
            if (errorMessage) {
                request.event.parameter.error = errorMessage;
            }
        }
    }

    _inspectYoutubeVideo(videoId) {
        const cleanId = String(videoId || "").trim();
        if (!cleanId) {
            return {
                embeddable: false,
                message: "ID video YouTube tidak valid.",
                title: "",
                durationSeconds: 0
            };
        }

        const watchUrl = "https://www.youtube.com/watch?v=" + encodeURIComponent(cleanId);
        const oembedUrl = "https://www.youtube.com/oembed?url=" + encodeURIComponent(watchUrl) + "&format=json";

        let detectedTitle = "";
        let detectedDuration = 0;
        let oembedVerified = false;

        try {
            const oembedRes = UrlFetchApp.fetch(oembedUrl, {
                muteHttpExceptions: true,
                followRedirects: true
            });
            const oembedCode = oembedRes.getResponseCode();

            if (oembedCode === 401 || oembedCode === 403) {
                return {
                    embeddable: false,
                    message: "Video ditolak: pemilik video menonaktifkan pemutaran di aplikasi lain (embed disabled).",
                    title: "",
                    durationSeconds: 0
                };
            }

            if (oembedCode === 404 || oembedCode === 400) {
                return {
                    embeddable: false,
                    message: "Video YouTube tidak ditemukan, dihapus, atau bersifat pribadi (private).",
                    title: "",
                    durationSeconds: 0
                };
            }

            if (oembedCode === 200) {
                oembedVerified = true;
                const parsedOembed = JSON.parse(oembedRes.getContentText() || "{}");
                if (parsedOembed && parsedOembed.title) {
                    detectedTitle = String(parsedOembed.title).trim();
                }
            }
        } catch (err) {
        }

        try {
            const watchRes = UrlFetchApp.fetch(watchUrl, {
                muteHttpExceptions: true,
                followRedirects: true,
                headers: {
                    "Accept-Language": "en-US,en;q=0.9"
                }
            });
            const watchCode = watchRes.getResponseCode();
            const html = watchRes.getContentText() || "";

            if (watchCode === 200 && html) {
                if (/"playableInEmbed"\s*:\s*false/i.test(html)) {
                    return {
                        embeddable: false,
                        message: "Video ditolak: pemilik video menonaktifkan pemutaran di aplikasi lain (embed disabled).",
                        title: detectedTitle,
                        durationSeconds: 0
                    };
                }

                if (!oembedVerified && /"status"\s*:\s*"(ERROR|UNPLAYABLE)"/i.test(html)) {
                    return {
                        embeddable: false,
                        message: "Video tidak dapat diputar di pemutar eksternal.",
                        title: detectedTitle,
                        durationSeconds: 0
                    };
                }

                const durationMatch = html.match(/"lengthSeconds"\s*:\s*"(\d+)"/);
                if (durationMatch && durationMatch[1]) {
                    detectedDuration = Number(durationMatch[1]) || 0;
                }
            }
        } catch (err) {
        }

        return {
            embeddable: true,
            message: "",
            title: detectedTitle,
            durationSeconds: detectedDuration
        };
    }

    store(request) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const input = request.only([
            "course_id",
            "course_module_id",
            "title",
            "youtube_url",
            "duration_seconds",
            "summary",
            "display_order"
        ]);

        const courseId = Number(input.course_id || 0);
        const moduleId = Number(input.course_module_id || 0);

        if (!courseId) {
            this._resetForwardedRequest(request, "", "Course tidak ditemukan.");
            return new CourseController().index(request);
        }

        if (!moduleId) {
            this._resetForwardedRequest(request, "", "Modul course tidak valid.");
            return new CourseController().show(request, courseId);
        }

        const videoId = CourseLesson.extractVideoId(input.youtube_url);
        if (!videoId) {
            this._resetForwardedRequest(request, "", "URL YouTube tidak valid.");
            return new CourseController().show(request, courseId);
        }

        const videoCheck = this._inspectYoutubeVideo(videoId);
        if (!videoCheck.embeddable) {
            this._resetForwardedRequest(request, "", videoCheck.message);
            return new CourseController().show(request, courseId);
        }

        const rawTitle = String(input.title || "").trim();
        const rawDuration = Number(input.duration_seconds || 0);
        const watchUrl = typeof CourseLesson.buildWatchUrl === "function"
            ? CourseLesson.buildWatchUrl(videoId)
            : ("https://www.youtube.com/watch?v=" + videoId);

        const payload = {
            course_id: courseId,
            course_module_id: moduleId,
            title: rawTitle || videoCheck.title,
            youtube_url: watchUrl,
            youtube_video_id: videoId,
            duration_seconds: rawDuration > 0 ? rawDuration : videoCheck.durationSeconds,
            summary: String(input.summary || "").trim(),
            is_free_preview: 1,
            display_order: Number(input.display_order || 1)
        };

        const validation = Validator.make(payload, {
            course_id: "required|integer|exists:courses,id",
            course_module_id: "required|integer|exists:course_modules,id",
            title: "required|string|max:255"
        });

        if (validation.fails()) {
            this._resetForwardedRequest(request, "", validation.firstError());
            return new CourseController().show(request, courseId);
        }

        CourseLesson.create(payload);

        this._resetForwardedRequest(request, "Lesson video YouTube berhasil ditambahkan.", "");
        return new CourseController().show(request, courseId);
    }

    destroy(request, id) {
        const admin = this._authAdmin(request);
        if (!admin) {
            return view("auth.login", {
                error: "Silakan login terlebih dahulu.",
                clearSession: true,
                redirectSession: "",
                redirectUrl: ""
            });
        }

        const lessonId = this._resolveId(request, id);
        const lesson = CourseLesson.find(lessonId);
        const courseId = lesson ? lesson.course_id : Number(request.input("course_id") || 0);

        if (!courseId) {
            this._resetForwardedRequest(request, "", "Lesson tidak ditemukan.");
            return new CourseController().index(request);
        }

        if (lesson) {
            CourseLesson.destroy(lesson.id);
        }

        this._resetForwardedRequest(request, "Lesson berhasil dihapus.", "");
        return new CourseController().show(request, courseId);
    }
}
