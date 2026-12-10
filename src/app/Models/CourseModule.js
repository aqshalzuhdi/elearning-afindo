class CourseModule extends Model {
    constructor() {
        super();
        this.table = "course_modules";
        this.primaryKey = "id";
        this.timestamps = true;
        this.softDeletes = true;

        this.fillable = [
            "course_id",
            "title",
            "description",
            "display_order"
        ];

        this.hidden = [
            "deleted_at"
        ];

        this.casts = {
            course_id: "integer",
            display_order: "integer"
        };
    }

    course() {
        return this.belongsTo(Course, "course_id");
    }

    lessons() {
        return this.hasMany(CourseLesson, "course_module_id");
    }
}
