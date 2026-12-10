part of 'model.dart';

class CourseModel extends Equatable {
  final int id;
  final String title;
  final String slug;
  final String category;
  final String instructor;
  final String level;
  final String thumbnailUrl;
  final String description;
  final bool isPublished;
  final int displayOrder;

  const CourseModel({
    required this.id,
    required this.title,
    required this.slug,
    required this.category,
    required this.instructor,
    required this.level,
    required this.thumbnailUrl,
    required this.description,
    required this.isPublished,
    required this.displayOrder,
  });

  factory CourseModel.fromJson(Map<String, dynamic> json) {
    return CourseModel(
      id: int.tryParse(json['id']?.toString() ?? '') ?? 0,
      title: json['title']?.toString().trim() ?? '',
      slug: json['slug']?.toString().trim() ?? '',
      category: json['category']?.toString().trim() ?? '',
      instructor: json['instructor']?.toString().trim() ?? '',
      level: _normalizeLevel(json['level']),
      thumbnailUrl: json['thumbnail_url']?.toString().trim() ?? '',
      description: json['description']?.toString().trim() ?? '',
      isPublished: _parseBool(json['is_published']),
      displayOrder: int.tryParse(json['display_order']?.toString() ?? '') ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return <String, dynamic>{
      'id': id,
      'title': title,
      'slug': slug,
      'category': category,
      'instructor': instructor,
      'level': level,
      'thumbnail_url': thumbnailUrl,
      'description': description,
      'is_published': isPublished ? 1 : 0,
      'display_order': displayOrder,
    };
  }

  CourseModel copyWith({
    int? id,
    String? title,
    String? slug,
    String? category,
    String? instructor,
    String? level,
    String? thumbnailUrl,
    String? description,
    bool? isPublished,
    int? displayOrder,
  }) {
    return CourseModel(
      id: id ?? this.id,
      title: title ?? this.title,
      slug: slug ?? this.slug,
      category: category ?? this.category,
      instructor: instructor ?? this.instructor,
      level: level ?? this.level,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      description: description ?? this.description,
      isPublished: isPublished ?? this.isPublished,
      displayOrder: displayOrder ?? this.displayOrder,
    );
  }

  static String _normalizeLevel(dynamic raw) {
    final val = raw?.toString().trim() ?? '';
    return val.isEmpty ? 'Beginner' : val;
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
        title,
        slug,
        category,
        instructor,
        level,
        thumbnailUrl,
        description,
        isPublished,
        displayOrder,
      ];
}