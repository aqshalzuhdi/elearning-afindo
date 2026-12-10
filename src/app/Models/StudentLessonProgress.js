class StudentLessonProgress extends Model {
    constructor() {
        super();
        this.table = "student_lesson_progresses";
        this.primaryKey = "id";
        this.timestamps = true;
        this.softDeletes = true;

        this.fillable = [
            "user_id",
            "course_id",
            "course_lesson_id",
            "last_position_seconds",
            "watched_seconds",
            "is_completed",
            "completed_at"
        ];

        this.hidden = [
            "deleted_at"
        ];

        this.casts = {
            user_id: "integer",
            course_id: "integer",
            course_lesson_id: "integer",
            last_position_seconds: "integer",
            watched_seconds: "integer",
            is_completed: "boolean"
        };
    }
}
