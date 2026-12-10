part of 'course_cubit.dart';

sealed class CourseState extends Equatable {
  const CourseState();

  @override
  List<Object?> get props => [];
}

final class CourseInitial extends CourseState {}

class CourseSuccess extends CourseState {
  final List<CourseModel> courses;
  final bool isNextPage;
  final String search;
  final String selectedCategory;
  final String selectedLevel;
  final List<String> availableCategories;

  const CourseSuccess(
    this.courses, {
    this.isNextPage = false,
    this.search = '',
    this.selectedCategory = 'Semua',
    this.selectedLevel = 'Semua',
    this.availableCategories = const ['Semua'],
  });

  @override
  List<Object?> get props => [
        courses,
        isNextPage,
        search,
        selectedCategory,
        selectedLevel,
        availableCategories,
      ];
}

class CourseFailed extends CourseState implements AppFailureState {
  @override
  final String message;

  @override
  final Map<String, dynamic> exception;

  const CourseFailed(this.message, this.exception);

  @override
  List<Object?> get props => [message, exception];
}