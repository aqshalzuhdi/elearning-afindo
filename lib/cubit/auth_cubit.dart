import 'package:bloc/bloc.dart';
import 'package:elearning_student_app/models/model.dart';
import 'package:elearning_student_app/services/service.dart';
import 'package:equatable/equatable.dart';

part 'auth_state.dart';

class AuthCubit extends Cubit<AuthState> {
  final AuthService _service;

  AuthCubit({required AuthService service})
      : _service = service,
        super(AuthInitial());

  Future<void> checkSession() async {
    if (!_service.hasSavedSession()) {
      emit(const AuthUnauthenticated());
      return;
    }

    emit(AuthChecking());

    final result = await _service.verifySession();
    if (isClosed) return;

    if (result.status == true && result.data != null) {
      emit(AuthAuthenticated(result.data!));
    } else {
      emit(
        AuthUnauthenticated(
          message: result.message ?? 'Sesi telah berakhir. Silakan login kembali.',
        ),
      );
    }
  }

  void syncAuthenticatedUser(UserModel user) {
    if (isClosed) return;
    if (state is AuthAuthenticated) {
      emit(AuthAuthenticated(user));
    }
  }

  Future<void> login({
    required String username,
    required String password,
  }) async {
    emit(AuthSubmitting());

    final result = await _service.login(
      username: username,
      password: password,
    );

    if (isClosed) return;

    if (result.status == true && result.data != null) {
      emit(AuthAuthenticated(result.data!));
    } else {
      emit(
        AuthFailed(
          result.message ?? 'Username atau password tidak valid.',
          result.exception ?? const <String, dynamic>{'status': false},
        ),
      );
    }
  }

  Future<void> logout() async {
    emit(AuthChecking());
    final result = await _service.logout();
    if (isClosed) return;

    emit(
      AuthUnauthenticated(
        message: result.message ?? 'Berhasil keluar dari akun.',
      ),
    );
  }
}