part of 'shared.dart';

class SessionStorage {
  static const String _tokenKey = 'elearning_student_session_token';
  static const String _userKey = 'elearning_student_user_data';

  final SharedPreferences _prefs;

  SessionStorage(this._prefs);

  String? getToken() {
    final token = _prefs.getString(_tokenKey);
    if (token == null || token.trim().isEmpty) {
      return null;
    }
    return token.trim();
  }

  Future<void> saveToken(String token) async {
    await _prefs.setString(_tokenKey, token.trim());
  }

  Map<String, dynamic>? getUserMap() {
    final raw = _prefs.getString(_userKey);
    if (raw == null || raw.trim().isEmpty) {
      return null;
    }
    try {
      final decoded = jsonDecode(raw);
      if (decoded is Map<String, dynamic>) {
        return decoded;
      }
      if (decoded is Map) {
        return Map<String, dynamic>.from(decoded);
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  Future<void> saveUserMap(Map<String, dynamic> user) async {
    await _prefs.setString(_userKey, jsonEncode(user));
  }

  Future<void> saveSession({
    required String token,
    Map<String, dynamic>? user,
  }) async {
    await saveToken(token);
    if (user != null) {
      await saveUserMap(user);
    }
  }

  bool hasSession() {
    return getToken() != null;
  }

  Future<void> clear() async {
    await _prefs.remove(_tokenKey);
    await _prefs.remove(_userKey);
  }
}