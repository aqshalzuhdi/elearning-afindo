import 'package:bloc/bloc.dart';
import 'package:elearning_student_app/models/model.dart';
import 'package:elearning_student_app/services/service.dart';
import 'package:equatable/equatable.dart';

part 'course_detail_state.dart';

class CourseDetailCubit extends Cubit<CourseDetailState> {
  final CourseDetailService _service;

  CourseDetailCubit({required CourseDetailService service})
      : _service = service,
        super(CourseDetailInitial());

  int _requestId = 0;

  Future<void> load(CourseModel course, {int? preferredLessonId}) async {
    final requestId = ++_requestId;
    emit(CourseDetailLoading(course: course));

    final result = await _service.fetchCurriculum(course.id);
    if (isClosed || requestId != _requestId) return;

    if (result.status == true && result.data != null) {
      final bundle = result.data!;
      final initialLesson = _resolveInitialLesson(
        lessons: bundle.lessons,
        progressMap: bundle.progressMap,
        preferredLessonId: preferredLessonId,
      );

      emit(
        CourseDetailLoaded(
          course: course,
          modules: bundle.modules,
          lessons: bundle.lessons,
          progressByLessonId: bundle.progressMap,
          activeLesson: initialLesson,
        ),
      );
    } else {
      emit(
        CourseDetailFailed(
          course: course,
          message: result.message ?? 'Gagal memuat kurikulum course.',
          exception: result.exception ?? const <String, dynamic>{'status': false},
        ),
      );
    }
  }

  void selectLesson(CourseLessonModel lesson) {
    final current = state;
    if (current is! CourseDetailLoaded) return;
    if (current.activeLesson?.id == lesson.id) return;

    emit(
      current.copyWith(
        activeLesson: lesson,
        clearSyncError: true,
      ),
    );
  }

  void clearSyncError() {
    final current = state;
    if (current is! CourseDetailLoaded || current.syncErrorMessage == null) {
      return;
    }
    emit(current.copyWith(clearSyncError: true));
  }

  Future<void> syncProgress({
    required int lessonId,
    required int positionSeconds,
    required int watchedSeconds,
    bool markCompleted = false,
    bool showSavingIndicator = false,
  }) async {
    final current = state;
    if (current is! CourseDetailLoaded) return;

    final existing = current.progressByLessonId[lessonId];
    final alreadyCompleted = existing?.isCompleted ?? false;
    final nextCompleted = markCompleted || alreadyCompleted;
    final nextWatched = (existing?.watchedSeconds ?? 0) > watchedSeconds
        ? (existing?.watchedSeconds ?? 0)
        : watchedSeconds;
    final safePosition = positionSeconds < 0 ? 0 : positionSeconds;

    final optimistic = StudentLessonProgressModel(
      id: existing?.id ?? 0,
      userId: existing?.userId ?? 0,
      courseId: current.course.id,
      courseLessonId: lessonId,
      lastPositionSeconds: safePosition,
      watchedSeconds: nextWatched,
      isCompleted: nextCompleted,
      completedAt: nextCompleted
          ? (existing?.completedAt.isNotEmpty == true
              ? existing!.completedAt
              : DateTime.now().toIso8601String())
          : '',
    );

    final updatedMap =
        Map<int, StudentLessonProgressModel>.from(current.progressByLessonId);
    updatedMap[lessonId] = optimistic;

    emit(
      current.copyWith(
        progressByLessonId: updatedMap,
        isSavingProgress: false,
        clearSyncError: true,
      ),
    );

    final res = await _service.upsertProgress(
      courseId: current.course.id,
      courseLessonId: lessonId,
      lastPositionSeconds: safePosition,
      watchedSeconds: nextWatched,
      isCompleted: nextCompleted,
    );

    if (isClosed) return;
    final latestState = state;
    if (latestState is! CourseDetailLoaded) return;

    final serverMap = Map<int, StudentLessonProgressModel>.from(
      latestState.progressByLessonId,
    );

    if (res.status == true && res.data != null) {
      final confirmed = res.data!;
      serverMap[lessonId] = confirmed.copyWith(
        isCompleted: confirmed.isCompleted || nextCompleted,
      );
      emit(
        latestState.copyWith(
          progressByLessonId: serverMap,
          isSavingProgress: false,
          clearSyncError: true,
        ),
      );
      return;
    }

    if (markCompleted && !alreadyCompleted) {
      if (existing != null) {
        serverMap[lessonId] = existing;
      } else {
        serverMap.remove(lessonId);
      }
      emit(
        latestState.copyWith(
          progressByLessonId: serverMap,
          isSavingProgress: false,
          syncErrorMessage:
              res.message ?? 'Gagal menyimpan status selesai ke server.',
        ),
      );
    }
  }

  CourseLessonModel? _resolveInitialLesson({
    required List<CourseLessonModel> lessons,
    required Map<int, StudentLessonProgressModel> progressMap,
    int? preferredLessonId,
  }) {
    if (lessons.isEmpty) return null;

    if (preferredLessonId != null) {
      for (final lesson in lessons) {
        if (lesson.id == preferredLessonId) {
          return lesson;
        }
      }
    }

    for (final lesson in lessons) {
      final prog = progressMap[lesson.id];
      if (prog == null || !prog.isCompleted) {
        return lesson;
      }
    }

    return lessons.first;
  }
}