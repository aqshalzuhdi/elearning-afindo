part of 'network.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;
  final Map<String, dynamic>? errors;
  final bool _isNetworkError;

  const ApiException({
    required this.message,
    this.statusCode,
    this.errors,
    this._isNetworkError = false,
  });

  bool get isUnauthorized => statusCode == 401 || statusCode == 405;

  bool get isNetworkError =>
      _isNetworkError ||
      statusCode == 408 ||
      statusCode == 503 ||
      statusCode == 504;

  @override
  String toString() => message;
}