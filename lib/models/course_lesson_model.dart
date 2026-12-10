part of 'model.dart';

class CourseLessonModel extends Equatable {
  final int id;
  final int courseId;
  final int courseModuleId;
  final String title;
  final String youtubeUrl;
  final String youtubeVideoId;
  final int durationSeconds;
  final String summary;
  final bool isFreePreview;
  final int displayOrder;

  const CourseLessonModel({
    required this.id,
    required this.courseId,
    required this.courseModuleId,
    required this.title,
    required this.youtubeUrl,
    required this.youtubeVideoId,
    required this.durationSeconds,
    required this.summary,
    required this.isFreePreview,
    required this.displayOrder,
  });

  String get resolvedVideoId {
    final direct = extractYoutubeId(youtubeVideoId);
    if (direct.isNotEmpty) return direct;
    return extractYoutubeId(youtubeUrl);
  }

  String get formattedDuration {
    if (durationSeconds <= 0) return '';
    final hours = durationSeconds ~/ 3600;
    final minutes = (durationSeconds % 3600) ~/ 60;
    final seconds = durationSeconds % 60;
    final mm = minutes.toString().padLeft(2, '0');
    final ss = seconds.toString().padLeft(2, '0');
    if (hours > 0) {
      return '$hours:$mm:$ss';
    }
    return '$mm:$ss';
  }

  factory CourseLessonModel.fromJson(Map<String, dynamic> json) {
    final rawVideoId = json['youtube_video_id']?.toString().trim() ?? '';
    final rawUrl = json['youtube_url']?.toString().trim() ?? '';
    final normalizedId = extractYoutubeId(
      rawVideoId.isNotEmpty ? rawVideoId : rawUrl,
    );

    return CourseLessonModel(
      id: int.tryParse(json['id']?.toString() ?? '') ?? 0,
      courseId: int.tryParse(json['course_id']?.toString() ?? '') ?? 0,
      courseModuleId:
          int.tryParse(json['course_module_id']?.toString() ?? '') ?? 0,
      title: json['title']?.toString().trim() ?? '',
      youtubeUrl: rawUrl,
      youtubeVideoId: normalizedId.isNotEmpty ? normalizedId : rawVideoId,
      durationSeconds:
          int.tryParse(json['duration_seconds']?.toString() ?? '') ?? 0,
      summary: json['summary']?.toString().trim() ?? '',
      isFreePreview: _parseBool(json['is_free_preview']),
      displayOrder: int.tryParse(json['display_order']?.toString() ?? '') ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return <String, dynamic>{
      'id': id,
      'course_id': courseId,
      'course_module_id': courseModuleId,
      'title': title,
      'youtube_url': youtubeUrl,
      'youtube_video_id': youtubeVideoId,
      'duration_seconds': durationSeconds,
      'summary': summary,
      'is_free_preview': isFreePreview ? 1 : 0,
      'display_order': displayOrder,
    };
  }

  static String extractYoutubeId(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return '';

    final directIdRegex = RegExp(r'^[a-zA-Z0-9_-]{11}$');
    if (directIdRegex.hasMatch(trimmed)) {
      return trimmed;
    }

    final urlRegex = RegExp(
      r'(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})',
      caseSensitive: false,
    );
    final match = urlRegex.firstMatch(trimmed);
    if (match != null && match.groupCount >= 1) {
      return match.group(1) ?? '';
    }

    final uri = Uri.tryParse(trimmed);
    if (uri != null) {
      final vParam = uri.queryParameters['v'] ?? '';
      if (directIdRegex.hasMatch(vParam)) {
        return vParam;
      }
    }

    return '';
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
    courseId,
    courseModuleId,
    title,
    youtubeUrl,
    youtubeVideoId,
    durationSeconds,
    summary,
    isFreePreview,
    displayOrder,
  ];
}
