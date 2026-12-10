part of 'network.dart';

class ApiClient {
  final SessionStorage _sessionStorage;
  final http.Client _client;
  final Duration? _customTimeout;

  ApiClient({
    required this._sessionStorage,
    http.Client? client,
    Duration? timeout,
  })  : _client = client ?? http.Client(),
        _customTimeout = timeout;

  Duration get timeout {
    if (_customTimeout != null) {
      return _customTimeout;
    }
    return Duration(seconds: AppConfig.timeoutSeconds);
  }

  Future<ApiResponse<dynamic>> get(
    String path, {
    Map<String, dynamic>? queryParameters,
    Map<String, String>? headers,
  }) {
    return _send(
      'GET',
      path,
      queryParameters: queryParameters,
      headers: headers,
    );
  }

  Future<ApiResponse<dynamic>> post(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Map<String, String>? headers,
  }) {
    return _send(
      'POST',
      path,
      data: data,
      queryParameters: queryParameters,
      headers: headers,
    );
  }

  Future<ApiResponse<dynamic>> put(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Map<String, String>? headers,
  }) {
    return _send(
      'PUT',
      path,
      data: data,
      queryParameters: queryParameters,
      headers: headers,
    );
  }

  Future<ApiResponse<dynamic>> delete(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Map<String, String>? headers,
  }) {
    return _send(
      'DELETE',
      path,
      data: data,
      queryParameters: queryParameters,
      headers: headers,
    );
  }

  Future<http.Response> _dispatchRequest(
    String method,
    Uri uri,
    Map<String, String> headers,
    String? encodedBody,
    Duration effectiveTimeout,
  ) async {
    http.Response response;
    if (method == 'GET') {
      response = await _client
          .get(uri, headers: headers)
          .timeout(effectiveTimeout);
    } else if (method == 'POST') {
      response = await _client
          .post(uri, headers: headers, body: encodedBody)
          .timeout(effectiveTimeout);
    } else if (method == 'PUT') {
      response = await _client
          .put(uri, headers: headers, body: encodedBody)
          .timeout(effectiveTimeout);
    } else {
      response = await _client
          .delete(uri, headers: headers, body: encodedBody)
          .timeout(effectiveTimeout);
    }

    int redirectCount = 0;
    Uri currentUri = uri;
    while ((response.statusCode == 301 ||
            response.statusCode == 302 ||
            response.statusCode == 303 ||
            response.statusCode == 307 ||
            response.statusCode == 308) &&
        redirectCount < 5) {
      final location = response.headers['location'];
      if (location == null || location.trim().isEmpty) {
        break;
      }
      currentUri = currentUri.resolve(location.trim());
      redirectCount++;
      response = await _client
          .get(
            currentUri,
            headers: <String, String>{
              'Accept': 'application/json',
            },
          )
          .timeout(effectiveTimeout);
    }

    return response;
  }

  Future<ApiResponse<dynamic>> _send(
    String method,
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Map<String, String>? headers,
  }) async {
    final effectiveTimeout = timeout;
    final uri = _buildUri(path, queryParameters);
    final token = _sessionStorage.getToken();

    final requestHeaders = <String, String>{
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
      ...?headers,
    };

    try {
      final encodedBody = data == null
          ? null
          : (data is String ? data : jsonEncode(data));

      final response = await _dispatchRequest(
        method,
        uri,
        requestHeaders,
        encodedBody,
        effectiveTimeout,
      );

      final rawBody = response.body.trim();
      dynamic decoded;
      if (rawBody.isNotEmpty) {
        try {
          decoded = jsonDecode(rawBody);
        } on FormatException {
          final preview = _summarizeNonJsonBody(rawBody);
          throw ApiException(
            message:
                'Format respons server tidak valid (HTTP ${response.statusCode} pada ${uri.path}): $preview',
            statusCode: response.statusCode >= 400 ? response.statusCode : 500,
          );
        }
      }

      final apiRes = ApiResponse<dynamic>.fromDynamic(
        decoded,
        fallbackCode: response.statusCode,
      );

      if (!apiRes.status || apiRes.code >= 400) {
        throw ApiException(
          message: apiRes.message.isNotEmpty
              ? apiRes.message
              : 'Permintaan gagal dengan kode HTTP ${apiRes.code}.',
          statusCode: apiRes.code,
          errors: apiRes.errors,
        );
      }

      return apiRes;
    } on ApiException {
      rethrow;
    } on TimeoutException {
      throw ApiException(
        message:
            'Koneksi ke server melebihi batas waktu (${effectiveTimeout.inSeconds} detik). Periksa jaringan lalu coba lagi.',
        statusCode: 408,
        isNetworkError: true,
      );
    } on SocketException {
      throw const ApiException(
        message:
            'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
        statusCode: 503,
        isNetworkError: true,
      );
    } on HandshakeException {
      throw const ApiException(
        message: 'Gagal melakukan koneksi aman (SSL/TLS) ke server.',
        statusCode: 503,
        isNetworkError: true,
      );
    } on http.ClientException {
      throw const ApiException(
        message:
            'Koneksi jaringan terputus saat menghubungi server. Periksa internet Anda.',
        statusCode: 503,
        isNetworkError: true,
      );
    } on FormatException {
      throw const ApiException(
        message: 'Format respons server tidak valid.',
        statusCode: 500,
      );
    } catch (e) {
      throw ApiException(
        message: e.toString(),
      );
    }
  }

  String _summarizeNonJsonBody(String rawBody) {
    final withoutTags = rawBody
        .replaceAll(
          RegExp(r'<style[^>]*>[\s\S]*?</style>', caseSensitive: false),
          ' ',
        )
        .replaceAll(
          RegExp(r'<script[^>]*>[\s\S]*?</script>', caseSensitive: false),
          ' ',
        )
        .replaceAll(RegExp(r'<[^>]+>'), ' ')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();
    if (withoutTags.isEmpty) {
      return 'Server mengembalikan respons kosong atau HTML.';
    }
    if (withoutTags.length > 140) {
      return '${withoutTags.substring(0, 140)}...';
    }
    return withoutTags;
  }

  Uri _buildUri(String path, Map<String, dynamic>? queryParameters) {
    final base = AppConfig.normalizedBaseUrl.replaceAll(RegExp(r'/+$'), '');
    var cleanPath = path.replaceAll(RegExp(r'^/+|/+$'), '');
    final prefix = AppConfig.apiPrefix;

    if (!AppConfig.useGasQueryRoute &&
        prefix.isNotEmpty &&
        cleanPath.toLowerCase().startsWith('${prefix.toLowerCase()}/')) {
      cleanPath = cleanPath.substring(prefix.length + 1);
    }

    final mergedQuery = <String, String>{};
    final String rawUrl;

    if (AppConfig.useGasQueryRoute) {
      rawUrl = base;
      if (cleanPath.isNotEmpty) {
        mergedQuery['route'] = cleanPath;
      }
    } else {
      rawUrl = cleanPath.isEmpty ? base : '$base/$cleanPath';
    }

    final parsed = Uri.parse(rawUrl);
    mergedQuery.addAll(parsed.queryParameters);

    if (queryParameters != null) {
      for (final entry in queryParameters.entries) {
        if (entry.value != null) {
          mergedQuery[entry.key] = entry.value.toString();
        }
      }
    }

    return parsed.replace(
      queryParameters: mergedQuery.isEmpty ? null : mergedQuery,
    );
  }
}