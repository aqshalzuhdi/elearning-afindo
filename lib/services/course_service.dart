part of 'service.dart';

class CourseService {
  final ApiClient _apiClient;
  final SessionStorage _sessionStorage;

  CourseService({
    required this._apiClient,
    required this._sessionStorage,
  });

  Future<ApiReturnValueModel<List<CourseModel>>> list({
    int page = 1,
    int perPage = 20,
    String? search,
    String? category,
    String? level,
  }) async {
    try {
      final token = _sessionStorage.getToken();
      final queryParams = <String, dynamic>{
        'page': page.toString(),
        'per_page': perPage.toString(),
        'sort': 'display_order',
        'is_published': '1',
        if (token != null && token.isNotEmpty) 'session': token,
        if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
        if (category != null &&
            category.trim().isNotEmpty &&
            category.trim() != 'Semua')
          'category': category.trim(),
        if (level != null &&
            level.trim().isNotEmpty &&
            level.trim() != 'Semua')
          'level': level.trim(),
      };

      final response = await _apiClient.get(
        'course',
        queryParameters: queryParams,
      );

      final rawItems = _extractList(response.data, response.raw);
      final parsedCourses = rawItems
          .map((item) => CourseModel.fromJson(item))
          .where((course) => course.isPublished)
          .toList()
        ..sort((a, b) => a.displayOrder.compareTo(b.displayOrder));

      final filteredCourses = _applyLocalFilters(
        parsedCourses,
        search: search,
        category: category,
        level: level,
      );

      final meta = response.meta != null
          ? ApiReturnValuePaginateModel.fromJson(response.meta!)
          : null;

      return ApiReturnValueModel<List<CourseModel>>(
        status: true,
        data: filteredCourses,
        recordsTotal: filteredCourses.length,
        recordsFiltered: filteredCourses.length,
        meta: meta,
      );
    } on ApiException catch (e) {
      return ApiReturnValueModel<List<CourseModel>>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Gagal Memuat Course',
          'subTitle': 'HTTP ${e.statusCode ?? 400}',
          'message': e.message,
        },
      );
    } catch (e) {
      return ApiReturnValueModel<List<CourseModel>>(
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

  Future<ApiReturnValueModel<CourseModel>> find(int id) async {
    try {
      final token = _sessionStorage.getToken();
      final response = await _apiClient.get(
        'course/$id',
        queryParameters: <String, dynamic>{
          if (token != null && token.isNotEmpty) 'session': token,
        },
      );

      final itemMap = _extractMap(response.data);
      if (itemMap == null) {
        return const ApiReturnValueModel<CourseModel>(
          status: false,
          message: 'Course tidak ditemukan.',
          exception: <String, dynamic>{'status': false},
        );
      }

      return ApiReturnValueModel<CourseModel>(
        status: true,
        data: CourseModel.fromJson(itemMap),
      );
    } on ApiException catch (e) {
      return ApiReturnValueModel<CourseModel>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Gagal Memuat Detail Course',
          'subTitle': 'HTTP ${e.statusCode ?? 404}',
          'message': e.message,
        },
      );
    } catch (e) {
      return ApiReturnValueModel<CourseModel>(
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

  List<CourseModel> _applyLocalFilters(
    List<CourseModel> source, {
    String? search,
    String? category,
    String? level,
  }) {
    final cleanSearch = (search ?? '').trim().toLowerCase();
    final cleanCategory = (category ?? '').trim();
    final cleanLevel = (level ?? '').trim();

    return source.where((course) {
      if (cleanCategory.isNotEmpty &&
          cleanCategory != 'Semua' &&
          course.category.toLowerCase() != cleanCategory.toLowerCase()) {
        return false;
      }

      if (cleanLevel.isNotEmpty &&
          cleanLevel != 'Semua' &&
          course.level.toLowerCase() != cleanLevel.toLowerCase()) {
        return false;
      }

      if (cleanSearch.isNotEmpty) {
        final matchTitle = course.title.toLowerCase().contains(cleanSearch);
        final matchCategory =
            course.category.toLowerCase().contains(cleanSearch);
        final matchInstructor =
            course.instructor.toLowerCase().contains(cleanSearch);
        final matchDesc =
            course.description.toLowerCase().contains(cleanSearch);
        if (!matchTitle && !matchCategory && !matchInstructor && !matchDesc) {
          return false;
        }
      }

      return true;
    }).toList();
  }

  List _extractList(
    dynamic rawData,
    Map<String, dynamic>? rawRoot,
  ) {
    dynamic candidate = rawData;
    if (candidate is Map && candidate['data'] is Iterable) {
      candidate = candidate['data'];
    } else if (candidate == null && rawRoot != null && rawRoot['data'] is Iterable) {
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