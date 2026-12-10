part of 'service.dart';

class ProfileService {
  final ApiClient _apiClient;
  final SessionStorage _sessionStorage;

  ProfileService({
    required this._apiClient,
    required this._sessionStorage,
  });

  String? getCurrentToken() {
    return _sessionStorage.getToken();
  }

  UserModel? getCachedUser() {
    final map = _sessionStorage.getUserMap();
    if (map == null || map.isEmpty) {
      return null;
    }
    return UserModel.fromJson(map);
  }

  Future<ApiReturnValueModel<UserModel>> verifyActiveSession() async {
    final token = _sessionStorage.getToken();
    if (token == null || token.isEmpty) {
      return const ApiReturnValueModel<UserModel>(
        status: false,
        message: 'Sesi tidak ditemukan. Silakan login kembali.',
        exception: <String, dynamic>{
          'status': true,
          'unauthorized': true,
        },
      );
    }

    try {
      final response = await _apiClient.post(
        'auth/verify-session',
        data: <String, dynamic>{'session': token},
        queryParameters: <String, dynamic>{'session': token},
      );

      final rawMap = response.raw ?? <String, dynamic>{};
      final String? expiresAt = rawMap['expires_at']?.toString().trim();
      final userMap = _extractMap(response.data);
      if (userMap == null) {
        return const ApiReturnValueModel<UserModel>(
          status: false,
          message: 'Data akun tidak valid dari server.',
          exception: <String, dynamic>{'status': false},
        );
      }

      final cachedUser = getCachedUser();
      final parsedUser = UserModel.fromJson(
        userMap,
        overrideExpiresAt: (expiresAt != null && expiresAt.isNotEmpty)
            ? expiresAt
            : cachedUser?.sessionExpiresAt,
      );

      if (!parsedUser.isStudent) {
        await _sessionStorage.clear();
        return const ApiReturnValueModel<UserModel>(
          status: false,
          message: 'Akses ditolak. Akun bukan role Student.',
          exception: <String, dynamic>{
            'status': true,
            'unauthorized': true,
          },
        );
      }

      await _sessionStorage.saveUserMap(parsedUser.toJson());

      return ApiReturnValueModel<UserModel>(
        status: true,
        data: parsedUser,
        message: 'Sesi terverifikasi aktif.',
      );
    } on ApiException catch (e) {
      if (e.isUnauthorized) {
        await _sessionStorage.clear();
        return const ApiReturnValueModel<UserModel>(
          status: false,
          message: 'Sesi telah berakhir. Silakan login kembali.',
          exception: <String, dynamic>{
            'status': true,
            'unauthorized': true,
          },
        );
      }

      return ApiReturnValueModel<UserModel>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Verifikasi Sesi Gagal',
          'subTitle': 'HTTP ${e.statusCode ?? 400}',
          'message': e.message,
        },
      );
    } catch (e) {
      return ApiReturnValueModel<UserModel>(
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

  Future<ApiReturnValueModel<StudentProfileSummaryModel>> fetchProfileSummary({
    UserModel? fallbackUser,
  }) async {
    final token = _sessionStorage.getToken();
    if (token == null || token.isEmpty) {
      return const ApiReturnValueModel<StudentProfileSummaryModel>(
        status: false,
        message: 'Sesi tidak ditemukan. Silakan login kembali.',
        exception: <String, dynamic>{
          'status': true,
          'unauthorized': true,
        },
      );
    }

    try {
      final sessionRes = await verifyActiveSession();
      if (!sessionRes.status &&
          sessionRes.exception?['unauthorized'] == true) {
        return ApiReturnValueModel<StudentProfileSummaryModel>(
          status: false,
          message: sessionRes.message ?? 'Sesi telah berakhir.',
          exception: sessionRes.exception,
        );
      }

      final activeUser = sessionRes.data ?? fallbackUser ?? getCachedUser();
      if (activeUser == null) {
        return const ApiReturnValueModel<StudentProfileSummaryModel>(
          status: false,
          message: 'Data profil student tidak tersedia.',
          exception: <String, dynamic>{'status': false},
        );
      }

      final baseQuery = <String, dynamic>{'session': token};
      final results = await Future.wait<ApiResponse<dynamic>>([
        _apiClient.get(
          'course',
          queryParameters: <String, dynamic>{
            ...baseQuery,
            'per_page': '200',
            'sort': 'display_order',
            'is_published': '1',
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

      final courses = _extractList(results[0].data, results[0].raw)
          .map((item) => CourseModel.fromJson(item))
          .where((c) => c.isPublished)
          .toList()
        ..sort((a, b) => a.displayOrder.compareTo(b.displayOrder));

      final lessons = _extractList(results[1].data, results[1].raw)
          .map((item) => CourseLessonModel.fromJson(item))
          .toList();

      final progressRecords = _extractList(results[2].data, results[2].raw)
          .map((item) => StudentLessonProgressModel.fromJson(item))
          .toList();

      final lessonsByCourse = <int, List<CourseLessonModel>>{};
      for (final lesson in lessons) {
        lessonsByCourse
            .putIfAbsent(lesson.courseId, () => <CourseLessonModel>[])
            .add(lesson);
      }

      final progressByLessonId = <int, StudentLessonProgressModel>{};
      final progressByCourse = <int, List<StudentLessonProgressModel>>{};
      int totalWatchedSeconds = 0;

      for (final prog in progressRecords) {
        if (prog.courseLessonId > 0) {
          progressByLessonId[prog.courseLessonId] = prog;
        }
        if (prog.courseId > 0) {
          progressByCourse
              .putIfAbsent(prog.courseId, () => <StudentLessonProgressModel>[])
              .add(prog);
        }
        if (prog.watchedSeconds > 0) {
          totalWatchedSeconds += prog.watchedSeconds;
        }
      }

      int totalLessonsCount = 0;
      int completedLessonsCount = 0;
      int startedCoursesCount = 0;
      int completedCoursesCount = 0;
      final summaries = <CourseProgressSummaryModel>[];

      for (final course in courses) {
        final courseLessons =
            lessonsByCourse[course.id] ?? const <CourseLessonModel>[];
        final courseProgress = progressByCourse[course.id] ??
            const <StudentLessonProgressModel>[];

        int courseCompletedCount = 0;
        for (final lesson in courseLessons) {
          if (progressByLessonId[lesson.id]?.isCompleted == true) {
            courseCompletedCount++;
          }
        }

        int courseWatched = 0;
        bool hasActivity = false;
        for (final prog in courseProgress) {
          courseWatched += prog.watchedSeconds;
          if (prog.isCompleted ||
              prog.watchedSeconds > 0 ||
              prog.lastPositionSeconds > 0) {
            hasActivity = true;
          }
        }

        totalLessonsCount += courseLessons.length;
        completedLessonsCount += courseCompletedCount;

        if (hasActivity) {
          startedCoursesCount++;
        }
        if (courseLessons.isNotEmpty &&
            courseCompletedCount >= courseLessons.length) {
          completedCoursesCount++;
        }

        summaries.add(
          CourseProgressSummaryModel(
            course: course,
            totalLessons: courseLessons.length,
            completedLessons: courseCompletedCount,
            watchedSeconds: courseWatched,
            hasActivity: hasActivity,
          ),
        );
      }

      summaries.sort((a, b) {
        if (a.hasActivity != b.hasActivity) {
          return a.hasActivity ? -1 : 1;
        }
        return a.course.displayOrder.compareTo(b.course.displayOrder);
      });

      final profileSummary = StudentProfileSummaryModel(
        user: activeUser,
        isSessionVerified: sessionRes.status,
        verifiedAtIso: DateTime.now().toIso8601String(),
        totalPublishedCourses: courses.length,
        startedCoursesCount: startedCoursesCount,
        completedCoursesCount: completedCoursesCount,
        completedLessonsCount: completedLessonsCount,
        totalLessonsCount: totalLessonsCount,
        totalWatchedSeconds: totalWatchedSeconds,
        courseProgressList: summaries,
      );

      return ApiReturnValueModel<StudentProfileSummaryModel>(
        status: true,
        data: profileSummary,
      );
    } on ApiException catch (e) {
      if (e.isUnauthorized) {
        await _sessionStorage.clear();
        return const ApiReturnValueModel<StudentProfileSummaryModel>(
          status: false,
          message: 'Sesi telah berakhir. Silakan login kembali.',
          exception: <String, dynamic>{
            'status': true,
            'unauthorized': true,
          },
        );
      }

      return ApiReturnValueModel<StudentProfileSummaryModel>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Gagal Memuat Profil',
          'subTitle': 'HTTP ${e.statusCode ?? 400}',
          'message': e.message,
        },
      );
    } catch (e) {
      return ApiReturnValueModel<StudentProfileSummaryModel>(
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