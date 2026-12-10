part of 'service.dart';

class CourseCurriculumBundle {
  final List<CourseModuleModel> modules;
  final List<CourseLessonModel> lessons;
  final Map<int, StudentLessonProgressModel> progressMap;

  const CourseCurriculumBundle({
    required this.modules,
    required this.lessons,
    required this.progressMap,
  });
}

class CourseDetailService {
  final ApiClient _apiClient;
  final SessionStorage _sessionStorage;

  CourseDetailService({
    required ApiClient apiClient,
    required SessionStorage sessionStorage,
  })  : _apiClient = apiClient,
        _sessionStorage = sessionStorage;

  Future<ApiReturnValueModel<CourseCurriculumBundle>> fetchCurriculum(
    int courseId,
  ) async {
    try {
      final token = _sessionStorage.getToken();
      final baseQuery = <String, dynamic>{
        'course_id': courseId.toString(),
        if (token != null && token.isNotEmpty) 'session': token,
      };

      final results = await Future.wait<ApiResponse<dynamic>>([
        _apiClient.get(
          'course-module',
          queryParameters: <String, dynamic>{
            ...baseQuery,
            'per_page': '200',
            'sort': 'display_order',
          },
        ),
        _apiClient.get(
          'course-lesson',
          queryParameters: <String, dynamic>{
            ...baseQuery,
            'per_page': '500',
            'sort': 'display_order',
          },
        ),
        _apiClient.get(
          'lesson-progress',
          queryParameters: baseQuery,
        ),
      ]);

      final moduleResponse = results[0];
      final lessonResponse = results[1];
      final progressResponse = results[2];

      final rawModules = _extractList(moduleResponse.data, moduleResponse.raw);
      final modules = rawModules
          .map((item) => CourseModuleModel.fromJson(item))
          .where((m) => m.courseId == courseId)
          .toList()
        ..sort((a, b) {
          final orderCmp = a.displayOrder.compareTo(b.displayOrder);
          return orderCmp != 0 ? orderCmp : a.id.compareTo(b.id);
        });

      final moduleOrderMap = <int, int>{};
      for (int i = 0; i < modules.length; i++) {
        moduleOrderMap[modules[i].id] = i;
      }

      final rawLessons = _extractList(lessonResponse.data, lessonResponse.raw);
      final lessons = rawLessons
          .map((item) => CourseLessonModel.fromJson(item))
          .where(
            (l) =>
                l.courseId == courseId &&
                (l.courseModuleId == 0 ||
                    moduleOrderMap.containsKey(l.courseModuleId)),
          )
          .toList()
        ..sort((a, b) {
          final modA = moduleOrderMap[a.courseModuleId] ?? 999999;
          final modB = moduleOrderMap[b.courseModuleId] ?? 999999;
          if (modA != modB) return modA.compareTo(modB);
          final orderCmp = a.displayOrder.compareTo(b.displayOrder);
          return orderCmp != 0 ? orderCmp : a.id.compareTo(b.id);
        });

      final rawProgress =
          _extractList(progressResponse.data, progressResponse.raw);
      final progressMap = <int, StudentLessonProgressModel>{};
      for (final item in rawProgress) {
        final parsed = StudentLessonProgressModel.fromJson(item);
        if (parsed.courseId == courseId && parsed.courseLessonId > 0) {
          progressMap[parsed.courseLessonId] = parsed;
        }
      }

      return ApiReturnValueModel<CourseCurriculumBundle>(
        status: true,
        data: CourseCurriculumBundle(
          modules: modules,
          lessons: lessons,
          progressMap: progressMap,
        ),
      );
    } on ApiException catch (e) {
      return ApiReturnValueModel<CourseCurriculumBundle>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Gagal Memuat Kurikulum',
          'subTitle': 'HTTP ${e.statusCode ?? 400}',
          'message': e.message,
        },
      );
    } catch (e) {
      return ApiReturnValueModel<CourseCurriculumBundle>(
        status: false,
        message: e.toString(),
        exception: <String, dynamic>{
          'status': true,
          'title': 'Service Exception',
          'subTitle': e.runtimeType.toString(),
          'message': e.toString(),
        },
      );
    }
  }

  Future<ApiReturnValueModel<StudentLessonProgressModel>> upsertProgress({
    required int courseId,
    required int courseLessonId,
    required int lastPositionSeconds,
    required int watchedSeconds,
    required bool isCompleted,
  }) async {
    try {
      final token = _sessionStorage.getToken();
      final payload = <String, dynamic>{
        'course_id': courseId,
        'course_lesson_id': courseLessonId,
        'last_position_seconds': lastPositionSeconds,
        'watched_seconds': watchedSeconds,
        'is_completed': isCompleted ? 1 : 0,
        if (token != null && token.isNotEmpty) 'session': token,
      };

      final response = await _apiClient.post(
        'lesson-progress',
        data: payload,
        queryParameters: <String, dynamic>{
          if (token != null && token.isNotEmpty) 'session': token,
        },
      );

      final itemMap = _extractMap(response.data);
      final parsed = itemMap != null
          ? StudentLessonProgressModel.fromJson(itemMap)
          : StudentLessonProgressModel(
              id: 0,
              userId: 0,
              courseId: courseId,
              courseLessonId: courseLessonId,
              lastPositionSeconds: lastPositionSeconds,
              watchedSeconds: watchedSeconds,
              isCompleted: isCompleted,
              completedAt: isCompleted ? DateTime.now().toIso8601String() : '',
            );

      return ApiReturnValueModel<StudentLessonProgressModel>(
        status: true,
        data: parsed,
        message: response.message,
      );
    } on ApiException catch (e) {
      return ApiReturnValueModel<StudentLessonProgressModel>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Gagal Menyimpan Progres',
          'subTitle': 'HTTP ${e.statusCode ?? 400}',
          'message': e.message,
        },
      );
    } catch (e) {
      return ApiReturnValueModel<StudentLessonProgressModel>(
        status: false,
        message: e.toString(),
        exception: <String, dynamic>{
          'status': true,
          'title': 'Service Exception',
          'subTitle': e.runtimeType.toString(),
          'message': e.toString(),
        },
      );
    }
  }

  List _extractList(
    dynamic rawData,
    Map<String, dynamic>? rawRoot,
  ) {
    dynamic candidate = rawData;
    if (candidate is Map && candidate['data'] is Iterable) {
      candidate = candidate['data'];
    } else if (candidate == null &&
        rawRoot != null &&
        rawRoot['data'] is Iterable) {
      candidate = rawRoot['data'];
    }

    if (candidate is Iterable) {
      return candidate
          .whereType()
          .map((item) => Map<String, dynamic>.from(item))
          .toList();
    }
    return [];
  }

  Map<String, dynamic>? _extractMap(dynamic rawData) {
    if (rawData is Map<String, dynamic>) {
      if (rawData['data'] is Map) {
        return Map<String, dynamic>.from(rawData['data'] as Map);
      }
      return rawData;
    }
    if (rawData is Map) {
      return Map<String, dynamic>.from(rawData);
    }
    if (rawData is List && rawData.isNotEmpty && rawData.first is Map) {
      return Map<String, dynamic>.from(rawData.first as Map);
    }
    return null;
  }
}