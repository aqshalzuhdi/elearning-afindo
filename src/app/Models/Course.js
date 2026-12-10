class Course extends Model {
    constructor() {
        super();
        this.table = "courses";
        this.primaryKey = "id";
        this.timestamps = true;
        this.softDeletes = true;

        this.fillable = [
            "title",
            "slug",
            "category",
            "instructor",
            "level",
            "thumbnail_url",
            "description",
            "is_published",
            "display_order"
        ];

        this.hidden = [
            "deleted_at"
        ];

        this.casts = {
            is_published: "boolean",
            display_order: "integer"
        };
    }

    static generateSlug(title) {
        const base = String(title || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        const suffix = Math.floor(1000 + Math.random() * 9000);
        return (base || "course") + "-" + suffix;
    }

    modules() {
        return this.hasMany(CourseModule, "course_id");
    }

    lessons() {
        return this.hasMany(CourseLesson, "course_id");
    }
}
