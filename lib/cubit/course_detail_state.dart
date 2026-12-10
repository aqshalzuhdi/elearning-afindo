part of 'course_detail_cubit.dart';

sealed class CourseDetailState extends Equatable {
  const CourseDetailState();

  @override
  List<Object?> get props => [];
}

final class CourseDetailInitial extends CourseDetailState {}

class CourseDetailLoading extends CourseDetailState {
  final CourseModel course;

  const CourseDetailLoading({required this.course});

  @override
  List<Object?> get props => [course];
}

class CourseDetailLoaded extends CourseDetailState {
  final CourseModel course;
  final List<CourseModuleModel> modules;
  final List<CourseLessonModel> lessons;
  final Map<int, StudentLessonProgressModel> progressByLessonId;
  final CourseLessonModel? activeLesson;
  final bool isSavingProgress;
  final String? syncErrorMessage;

  const CourseDetailLoaded({
    required this.course,
    required this.modules,
    required this.lessons,
    required this.progressByLessonId,
    required this.activeLesson,
    this.isSavingProgress = false,
    this.syncErrorMessage,
  });

  int get totalLessons => lessons.length;

  int get completedLessonsCount {
    int count = 0;
    for (final lesson in lessons) {
      if (progressByLessonId[lesson.id]?.isCompleted == true) {
        count++;
      }
    }
    return count;
  }

  double get completionRatio {
    if (lessons.isEmpty) return 0.0;
    return completedLessonsCount / lessons.length;
  }

  int get activeLessonIndex {
    if (activeLesson == null) return -1;
    return lessons.indexWhere((item) => item.id == activeLesson!.id);
  }

  CourseLessonModel? get previousLesson {
    final idx = activeLessonIndex;
    if (idx <= 0) return null;
    return lessons[idx - 1];
  }

  CourseLessonModel? get nextLesson {
    final idx = activeLessonIndex;
    if (idx < 0 || idx >= lessons.length - 1) return null;
    return lessons[idx + 1];
  }

  List<CourseLessonModel> lessonsForModule(int moduleId) {
    return lessons
        .where((lesson) => lesson.courseModuleId == moduleId)
        .toList();
  }

  List<CourseLessonModel> get ungroupedLessons {
    final validModuleIds = modules.map((m) => m.id).toSet();
    return lessons
        .where((lesson) => !validModuleIds.contains(lesson.courseModuleId))
        .toList();
  }

  String moduleTitleForLesson(CourseLessonModel lesson) {
    for (final mod in modules) {
      if (mod.id == lesson.courseModuleId) {
        return mod.title;
      }
    }
    return 'Materi Pembelajaran';
  }

  CourseDetailLoaded copyWith({
    CourseModel? course,
    List<CourseModuleModel>? modules,
    List<CourseLessonModel>? lessons,
    Map<int, StudentLessonProgressModel>? progressByLessonId,
    CourseLessonModel? activeLesson,
    bool? isSavingProgress,
    String? syncErrorMessage,
    bool clearSyncError = false,
  }) {
    return CourseDetailLoaded(
      course: course ?? this.course,
      modules: modules ?? this.modules,
      lessons: lessons ?? this.lessons,
      progressByLessonId: progressByLessonId ?? this.progressByLessonId,
      activeLesson: activeLesson ?? this.activeLesson,
      isSavingProgress: isSavingProgress ?? this.isSavingProgress,
      syncErrorMessage: clearSyncError
          ? null
          : (syncErrorMessage ?? this.syncErrorMessage),
    );
  }

  @override
  List<Object?> get props => [
        course,
        modules,
        lessons,
        progressByLessonId,
        activeLesson,
        isSavingProgress,
        syncErrorMessage,
      ];
}

class CourseDetailFailed extends CourseDetailState implements AppFailureState {
  final CourseModel course;

  @override
  final String message;

  @override
  final Map<String, dynamic> exception;

  const CourseDetailFailed({
    required this.course,
    required this.message,
    required this.exception,
  });

  @override
  List<Object?> get props => [course, message, exception];
}