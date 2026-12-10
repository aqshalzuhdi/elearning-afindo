part of 'service.dart';

class AuthService {
  final ApiClient _apiClient;
  final SessionStorage _sessionStorage;

  AuthService({
    required this._apiClient,
    required this._sessionStorage,
  });

  bool hasSavedSession() {
    return _sessionStorage.hasSession();
  }

  UserModel? getCachedUser() {
    final map = _sessionStorage.getUserMap();
    if (map == null || map.isEmpty) {
      return null;
    }
    return UserModel.fromJson(map);
  }

  Future<ApiReturnValueModel<UserModel>> login({
    required String username,
    required String password,
  }) async {
    try {
      final response = await _apiClient.post(
        'auth/login',
        data: <String, dynamic>{
          'username': username.trim(),
          'password': password,
        },
      );

      final rawMap = response.raw ?? <String, dynamic>{};
      final dynamic rawSession = rawMap['session'] ??
          (response.data is Map ? (response.data as Map)['session'] : null);
      final String token = rawSession?.toString().trim() ?? '';

      if (token.isEmpty) {
        return const ApiReturnValueModel<UserModel>(
          status: false,
          message: 'Token sesi tidak ditemukan pada respons server.',
          exception: <String, dynamic>{'status': false},
        );
      }

      final String? expiresAt = rawMap['expires_at']?.toString().trim();
      final userMap = _extractUserMap(response.data);
      final user = UserModel.fromJson(
        userMap,
        overrideExpiresAt: expiresAt,
      );

      if (!user.isStudent) {
        await _sessionStorage.saveToken(token);
        try {
          await _apiClient.post(
            'auth/logout',
            data: <String, dynamic>{'session': token},
            queryParameters: <String, dynamic>{'session': token},
          );
        } catch (_) {}
        await _sessionStorage.clear();

        return const ApiReturnValueModel<UserModel>(
          status: false,
          message:
              'Akun ini bukan akun Student. Gunakan Backoffice Web untuk akun Admin.',
          exception: <String, dynamic>{'status': false},
        );
      }

      await _sessionStorage.saveSession(
        token: token,
        user: user.toJson(),
      );

      return ApiReturnValueModel<UserModel>(
        status: true,
        data: user,
        message: 'Login berhasil.',
      );
    } on ApiException catch (e) {
      return ApiReturnValueModel<UserModel>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Authentication Failed',
          'subTitle': 'HTTP ${e.statusCode ?? 400}',
          'message': e.errors,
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

  Future<ApiReturnValueModel<UserModel>> verifySession() async {
    final token = _sessionStorage.getToken();
    if (token == null || token.isEmpty) {
      return const ApiReturnValueModel<UserModel>(
        status: false,
        message: 'Sesi tidak ditemukan.',
        exception: <String, dynamic>{'status': false},
      );
    }

    try {
      final response = await _apiClient.post(
        'auth/verify-session',
        data: <String, dynamic>{'session': token},
        queryParameters: <String, dynamic>{'session': token},
      );

      final userMap = _extractUserMap(response.data);
      final user = UserModel.fromJson(userMap);

      if (!user.isStudent) {
        await _sessionStorage.clear();
        return const ApiReturnValueModel<UserModel>(
          status: false,
          message: 'Akses ditolak. Akun tidak memiliki role Student.',
          exception: <String, dynamic>{'status': false},
        );
      }

      await _sessionStorage.saveUserMap(user.toJson());

      return ApiReturnValueModel<UserModel>(
        status: true,
        data: user,
        message: 'Sesi aktif.',
      );
    } on ApiException catch (e) {
      if (e.isUnauthorized) {
        await _sessionStorage.clear();
        return const ApiReturnValueModel<UserModel>(
          status: false,
          message: 'Sesi telah berakhir. Silakan login kembali.',
          exception: <String, dynamic>{'status': false},
        );
      }

      if (e.isNetworkError) {
        final cached = getCachedUser();
        if (cached != null && cached.isStudent) {
          return ApiReturnValueModel<UserModel>(
            status: true,
            data: cached,
            message: 'Offline mode.',
          );
        }
      }

      return ApiReturnValueModel<UserModel>(
        status: false,
        message: e.message,
        exception: <String, dynamic>{
          'status': true,
          'title': 'Session Verification Failed',
          'subTitle': 'HTTP ${e.statusCode ?? 401}',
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

  Future<ApiReturnValueModel<bool>> logout() async {
    final token = _sessionStorage.getToken();
    try {
      if (token != null && token.isNotEmpty) {
        await _apiClient.post(
          'auth/logout',
          data: <String, dynamic>{'session': token},
          queryParameters: <String, dynamic>{'session': token},
        );
      }
    } catch (_) {
    } finally {
      await _sessionStorage.clear();
    }

    return const ApiReturnValueModel<bool>(
      status: true,
      data: true,
      message: 'Berhasil keluar dari akun.',
    );
  }

  Map<String, dynamic> _extractUserMap(dynamic rawData) {
    if (rawData is Map<String, dynamic>) {
      return rawData;
    }
    if (rawData is Map) {
      return Map<String, dynamic>.from(rawData);
    }
    if (rawData is List && rawData.isNotEmpty) {
      final first = rawData.first;
      if (first is Map<String, dynamic>) {
        return first;
      }
      if (first is Map) {
        return Map<String, dynamic>.from(first);
      }
    }
    throw const ApiException(
      message: 'Data pengguna tidak valid dari server.',
      statusCode: 500,
    );
  }
}