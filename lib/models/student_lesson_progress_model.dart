part of 'model.dart';

class StudentLessonProgressModel extends Equatable {
  final int id;
  final int userId;
  final int courseId;
  final int courseLessonId;
  final int lastPositionSeconds;
  final int watchedSeconds;
  final bool isCompleted;
  final String completedAt;

  const StudentLessonProgressModel({
    required this.id,
    required this.userId,
    required this.courseId,
    required this.courseLessonId,
    required this.lastPositionSeconds,
    required this.watchedSeconds,
    required this.isCompleted,
    required this.completedAt,
  });

  factory StudentLessonProgressModel.fromJson(Map<String, dynamic> json) {
    return StudentLessonProgressModel(
      id: int.tryParse(json['id']?.toString() ?? '') ?? 0,
      userId: int.tryParse(json['user_id']?.toString() ?? '') ?? 0,
      courseId: int.tryParse(json['course_id']?.toString() ?? '') ?? 0,
      courseLessonId:
          int.tryParse(json['course_lesson_id']?.toString() ?? '') ?? 0,
      lastPositionSeconds:
          int.tryParse(json['last_position_seconds']?.toString() ?? '') ?? 0,
      watchedSeconds:
          int.tryParse(json['watched_seconds']?.toString() ?? '') ?? 0,
      isCompleted: _parseBool(json['is_completed']),
      completedAt: json['completed_at']?.toString().trim() ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return <String, dynamic>{
      'id': id,
      'user_id': userId,
      'course_id': courseId,
      'course_lesson_id': courseLessonId,
      'last_position_seconds': lastPositionSeconds,
      'watched_seconds': watchedSeconds,
      'is_completed': isCompleted ? 1 : 0,
      'completed_at': completedAt,
    };
  }

  StudentLessonProgressModel copyWith({
    int? id,
    int? userId,
    int? courseId,
    int? courseLessonId,
    int? lastPositionSeconds,
    int? watchedSeconds,
    bool? isCompleted,
    String? completedAt,
  }) {
    return StudentLessonProgressModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      courseId: courseId ?? this.courseId,
      courseLessonId: courseLessonId ?? this.courseLessonId,
      lastPositionSeconds: lastPositionSeconds ?? this.lastPositionSeconds,
      watchedSeconds: watchedSeconds ?? this.watchedSeconds,
      isCompleted: isCompleted ?? this.isCompleted,
      completedAt: completedAt ?? this.completedAt,
    );
  }

  static bool _parseBool(dynamic raw) {
    if (raw is bool) return raw;
    if (raw is num) return raw != 0;
    final val = raw?.toString().trim().toLowerCase() ?? '';
    return val == '1' || val == 'true' || val == 'yes';
  }

  @override
  List<Object?> get props => [
    id,
    userId,
    courseId,
    courseLessonId,
    lastPositionSeconds,
    watchedSeconds,
    isCompleted,
    completedAt,
  ];
}
