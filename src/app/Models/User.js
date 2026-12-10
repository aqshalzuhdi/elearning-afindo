class User extends Model {
    constructor() {
        super();
        this.table = "users";
        this.primaryKey = "id";
        this.timestamps = true;
        this.softDeletes = true;

        this.fillable = [
            "name",
            "username",
            "email",
            "password",
            "role",
            "session",
            "session_expires_at"
        ];

        this.hidden = [
            "password",
            "session",
            "session_expires_at",
            "deleted_at"
        ];
    }
}
