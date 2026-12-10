part of 'model.dart';

class CourseModuleModel extends Equatable {
  final int id;
  final int courseId;
  final String title;
  final String description;
  final int displayOrder;

  const CourseModuleModel({
    required this.id,
    required this.courseId,
    required this.title,
    required this.description,
    required this.displayOrder,
  });

  factory CourseModuleModel.fromJson(Map<String, dynamic> json) {
    return CourseModuleModel(
      id: int.tryParse(json['id']?.toString() ?? '') ?? 0,
      courseId: int.tryParse(json['course_id']?.toString() ?? '') ?? 0,
      title: json['title']?.toString().trim() ?? '',
      description: json['description']?.toString().trim() ?? '',
      displayOrder: int.tryParse(json['display_order']?.toString() ?? '') ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return <String, dynamic>{
      'id': id,
      'course_id': courseId,
      'title': title,
      'description': description,
      'display_order': displayOrder,
    };
  }

  @override
  List<Object?> get props => [
        id,
        courseId,
        title,
        description,
        displayOrder,
      ];
}