part of 'model.dart';

class CourseProgressSummaryModel extends Equatable {
  final CourseModel course;
  final int totalLessons;
  final int completedLessons;
  final int watchedSeconds;
  final bool hasActivity;

  const CourseProgressSummaryModel({
    required this.course,
    required this.totalLessons,
    required this.completedLessons,
    required this.watchedSeconds,
    required this.hasActivity,
  });

  double get completionRatio {
    if (totalLessons <= 0) return 0.0;
    final ratio = completedLessons / totalLessons;
    if (ratio < 0.0) return 0.0;
    if (ratio > 1.0) return 1.0;
    return ratio;
  }

  int get completionPercent => (completionRatio * 100).round();

  bool get isCourseCompleted =>
      totalLessons > 0 && completedLessons >= totalLessons;

  @override
  List<Object?> get props => [
        course,
        totalLessons,
        completedLessons,
        watchedSeconds,
        hasActivity,
      ];
}

class StudentProfileSummaryModel extends Equatable {
  final UserModel user;
  final bool isSessionVerified;
  final String verifiedAtIso;
  final int totalPublishedCourses;
  final int startedCoursesCount;
  final int completedCoursesCount;
  final int completedLessonsCount;
  final int totalLessonsCount;
  final int totalWatchedSeconds;
  final List<CourseProgressSummaryModel> courseProgressList;

  const StudentProfileSummaryModel({
    required this.user,
    required this.isSessionVerified,
    required this.verifiedAtIso,
    required this.totalPublishedCourses,
    required this.startedCoursesCount,
    required this.completedCoursesCount,
    required this.completedLessonsCount,
    required this.totalLessonsCount,
    required this.totalWatchedSeconds,
    required this.courseProgressList,
  });

  String get formattedTotalWatchTime {
    if (totalWatchedSeconds <= 0) return '0 mnt';
    final hours = totalWatchedSeconds ~/ 3600;
    final minutes = (totalWatchedSeconds % 3600) ~/ 60;
    if (hours > 0) {
      return '$hours jam$minutes mnt';
    }
    if (minutes > 0) {
      return '$minutes mnt';
    }
    return '$totalWatchedSeconds dtk';
  }

  StudentProfileSummaryModel copyWith({
    UserModel? user,
    bool? isSessionVerified,
    String? verifiedAtIso,
    int? totalPublishedCourses,
    int? startedCoursesCount,
    int? completedCoursesCount,
    int? completedLessonsCount,
    int? totalLessonsCount,
    int? totalWatchedSeconds,
    List<CourseProgressSummaryModel>? courseProgressList,
  }) {
    return StudentProfileSummaryModel(
      user: user ?? this.user,
      isSessionVerified: isSessionVerified ?? this.isSessionVerified,
      verifiedAtIso: verifiedAtIso ?? this.verifiedAtIso,
      totalPublishedCourses:
          totalPublishedCourses ?? this.totalPublishedCourses,
      startedCoursesCount: startedCoursesCount ?? this.startedCoursesCount,
      completedCoursesCount:
          completedCoursesCount ?? this.completedCoursesCount,
      completedLessonsCount:
          completedLessonsCount ?? this.completedLessonsCount,
      totalLessonsCount: totalLessonsCount ?? this.totalLessonsCount,
      totalWatchedSeconds: totalWatchedSeconds ?? this.totalWatchedSeconds,
      courseProgressList: courseProgressList ?? this.courseProgressList,
    );
  }

  @override
  List<Object?> get props => [
        user,
        isSessionVerified,
        verifiedAtIso,
        totalPublishedCourses,
        startedCoursesCount,
        completedCoursesCount,
        completedLessonsCount,
        totalLessonsCount,
        totalWatchedSeconds,
        courseProgressList,
      ];
}