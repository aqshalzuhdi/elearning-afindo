class CourseLesson extends Model {
    constructor() {
        super();
        this.table = "course_lessons";
        this.primaryKey = "id";
        this.timestamps = true;
        this.softDeletes = true;

        this.fillable = [
            "course_id",
            "course_module_id",
            "title",
            "youtube_url",
            "youtube_video_id",
            "duration_seconds",
            "summary",
            "is_free_preview",
            "display_order"
        ];

        this.hidden = [
            "deleted_at"
        ];

        this.casts = {
            course_id: "integer",
            course_module_id: "integer",
            duration_seconds: "integer",
            is_free_preview: "boolean",
            display_order: "integer"
        };
    }

    static extractVideoId(input) {
        const raw = String(input || "").trim();
        if (!raw) return "";

        if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
            return raw;
        }

        const patterns = [
            /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
            /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
            /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
            /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
        ];

        for (let i = 0; i < patterns.length; i++) {
            const match = raw.match(patterns[i]);
            if (match && match[1]) {
                return match[1];
            }
        }

        return "";
    }

    static buildWatchUrl(videoId) {
        const cleanId = CourseLesson.extractVideoId(videoId);
        return cleanId ? "https://www.youtube.com/watch?v=" + cleanId : "";
    }

    course() {
        return this.belongsTo(Course, "course_id");
    }

    module() {
        return this.belongsTo(CourseModule, "course_module_id");
    }
}
