part of 'network.dart';

class ApiResponse<T> {
  final bool status;
  final int code;
  final String message;
  final T? data;
  final Map<String, dynamic>? meta;
  final Map<String, dynamic>? errors;
  final Map<String, dynamic>? raw;

  const ApiResponse({
    required this.status,
    required this.code,
    required this.message,
    this.data,
    this.meta,
    this.errors,
    this.raw,
  });

  factory ApiResponse.fromDynamic(
    dynamic rawBody, {
    int fallbackCode = 200,
    T Function(dynamic rawData)? mapper,
  }) {
    if (rawBody is Map<String, dynamic>) {
      final bool parsedStatus = rawBody['status'] is bool
          ? rawBody['status'] as bool
          : (fallbackCode >= 200 && fallbackCode < 300);
      final int parsedCode = rawBody['code'] is int
          ? rawBody['code'] as int
          : int.tryParse(rawBody['code']?.toString() ?? '') ?? fallbackCode;
      final String parsedMessage =
          rawBody['message']?.toString() ?? (parsedStatus ? 'OK' : 'Request failed');

      final rawData = rawBody['data'];
      final T? mappedData = mapper != null
          ? mapper(rawData)
          : (rawData is T ? rawData : null);

      Map<String, dynamic>? parsedMeta;
      if (rawBody['meta'] is Map) {
        parsedMeta = Map<String, dynamic>.from(rawBody['meta'] as Map);
      }

      Map<String, dynamic>? parsedErrors;
      if (rawBody['errors'] is Map) {
        parsedErrors = Map<String, dynamic>.from(rawBody['errors'] as Map);
      }

      return ApiResponse<T>(
        status: parsedStatus,
        code: parsedCode,
        message: parsedMessage,
        data: mappedData,
        meta: parsedMeta,
        errors: parsedErrors,
        raw: Map<String, dynamic>.from(rawBody),
      );
    }

    final T? mappedFallback = mapper != null
        ? mapper(rawBody)
        : (rawBody is T ? rawBody : null);

    return ApiResponse<T>(
      status: fallbackCode >= 200 && fallbackCode < 300,
      code: fallbackCode,
      message: 'OK',
      data: mappedFallback,
    );
  }
}