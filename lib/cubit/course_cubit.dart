import 'package:bloc/bloc.dart';
import 'package:elearning_student_app/models/model.dart';
import 'package:elearning_student_app/services/service.dart';
import 'package:equatable/equatable.dart';

part 'course_state.dart';

class CourseCubit extends Cubit<CourseState> {
  final CourseService _service;

  CourseCubit({required CourseService service})
      : _service = service,
        super(CourseInitial());

  int _currentPage = 1;
  int _lastPage = 1;
  bool _isNextPage = false;
  String _search = '';
  String _selectedCategory = 'Semua';
  String _selectedLevel = 'Semua';
  final int _perPage = 20;
  int _requestId = 0;
  List<String> _knownCategories = const ['Semua'];

  String get search => _search;
  String get selectedCategory => _selectedCategory;
  String get selectedLevel => _selectedLevel;

  Future<void> fetch({
    String? search,
    String? category,
    String? level,
  }) async {
    final requestId = ++_requestId;
    final resolvedSearch = search ?? _search;
    final resolvedCategory = category ?? _selectedCategory;
    final resolvedLevel = level ?? _selectedLevel;

    try {
      _currentPage = 1;
      _lastPage = 1;
      _isNextPage = false;
      _search = resolvedSearch;
      _selectedCategory = resolvedCategory;
      _selectedLevel = resolvedLevel;

      emit(CourseInitial());

      final result = await _service.list(
        page: 1,
        perPage: _perPage,
        search: resolvedSearch,
        category: resolvedCategory,
        level: resolvedLevel,
      );

      if (isClosed || requestId != _requestId) return;

      if (result.status == true && result.data != null) {
        _currentPage = result.meta?.currentPage ?? 1;
        _lastPage = result.meta?.lastPage ?? 1;
        _mergeCategories(result.data!);

        emit(
          CourseSuccess(
            result.data!,
            search: _search,
            selectedCategory: _selectedCategory,
            selectedLevel: _selectedLevel,
            availableCategories: _knownCategories,
          ),
        );
      } else {
        emit(
          CourseFailed(
            result.message ?? 'Gagal memuat daftar course.',
            result.exception ?? const <String, dynamic>{'status': false},
          ),
        );
      }
    } catch (e, stackTrace) {
      if (isClosed || requestId != _requestId) return;
      emit(
        CourseFailed(
          e.toString(),
          <String, dynamic>{
            'status': true,
            'title': 'Cubit Exception',
            'subTitle': e.runtimeType.toString(),
            'message': e.toString(),
            'stackOffset': stackTrace.toString().split('\n').first,
          },
        ),
      );
    }
  }

  Future<void> fetchNextPage() async {
    if (_isNextPage || _currentPage >= _lastPage || state is! CourseSuccess) {
      return;
    }

    final requestId = _requestId;
    _isNextPage = true;
    final currentState = state as CourseSuccess;

    emit(
      CourseSuccess(
        currentState.courses,
        isNextPage: true,
        search: _search,
        selectedCategory: _selectedCategory,
        selectedLevel: _selectedLevel,
        availableCategories: _knownCategories,
      ),
    );

    try {
      final nextPage = _currentPage + 1;
      final result = await _service.list(
        page: nextPage,
        perPage: _perPage,
        search: _search,
        category: _selectedCategory,
        level: _selectedLevel,
      );

      if (isClosed || requestId != _requestId) return;

      if (result.status == true && result.data != null) {
        _currentPage = result.meta?.currentPage ?? nextPage;
        _lastPage = result.meta?.lastPage ?? _lastPage;
        _mergeCategories(result.data!);

        final merged = <CourseModel>[...currentState.courses];
        final existingIds = merged.map((c) => c.id).toSet();
        for (final item in result.data!) {
          if (!existingIds.contains(item.id)) {
            merged.add(item);
          }
        }

        emit(
          CourseSuccess(
            merged,
            isNextPage: false,
            search: _search,
            selectedCategory: _selectedCategory,
            selectedLevel: _selectedLevel,
            availableCategories: _knownCategories,
          ),
        );
      } else {
        emit(
          CourseSuccess(
            currentState.courses,
            isNextPage: false,
            search: _search,
            selectedCategory: _selectedCategory,
            selectedLevel: _selectedLevel,
            availableCategories: _knownCategories,
          ),
        );
      }
    } catch (_) {
      if (!isClosed && requestId == _requestId) {
        emit(
          CourseSuccess(
            currentState.courses,
            isNextPage: false,
            search: _search,
            selectedCategory: _selectedCategory,
            selectedLevel: _selectedLevel,
            availableCategories: _knownCategories,
          ),
        );
      }
    } finally {
      _isNextPage = false;
    }
  }

  void _mergeCategories(List<CourseModel> items) {
    final set = <String>{..._knownCategories};
    for (final item in items) {
      if (item.category.trim().isNotEmpty) {
        set.add(item.category.trim());
      }
    }
    final dynamicCats = set.where((c) => c != 'Semua').toList()..sort();
    _knownCategories = <String>['Semua', ...dynamicCats];
  }
}