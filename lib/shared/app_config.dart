part of 'shared.dart';

class AppConfig {
  static String get appName {
    if (dotenv.isInitialized) {
      final val = dotenv.env['APP_NAME']?.trim() ?? '';
      if (val.isNotEmpty) return val;
    }
    return 'E-Learning Student';
  }

  static String get baseUrl {
    if (dotenv.isInitialized) {
      final val = dotenv.env['API_BASE_URL']?.trim() ?? '';
      if (val.isNotEmpty) return val;
    }
    return 'http://127.0.0.1:3000';
  }

  static String get apiPrefix {
    if (dotenv.isInitialized) {
      final val = dotenv.env['API_PREFIX']?.trim() ?? '';
      return val.replaceAll(RegExp(r'^/+|/+$'), '');
    }
    return 'api';
  }

  static bool get useGasQueryRoute {
    if (dotenv.isInitialized) {
      final raw = dotenv.env['USE_GAS_QUERY_ROUTE']?.trim().toLowerCase() ?? '';
      return raw == 'true' || raw == '1' || raw == 'yes';
    }
    return false;
  }

  static int get timeoutSeconds {
    if (dotenv.isInitialized) {
      final raw = dotenv.env['API_TIMEOUT_SECONDS']?.trim() ?? '';
      final parsed = int.tryParse(raw);
      if (parsed != null && parsed > 0) return parsed;
    }
    return 60;
  }

  static String get normalizedBaseUrl {
    final cleanBase = baseUrl.replaceAll(RegExp(r'/+$'), '');
    if (useGasQueryRoute) {
      return cleanBase;
    }
    final prefix = apiPrefix;
    if (prefix.isEmpty) {
      return cleanBase;
    }
    if (cleanBase.toLowerCase().endsWith('/${prefix.toLowerCase()}')) {
      return cleanBase;
    }
    return '$cleanBase/$prefix';
  }
}