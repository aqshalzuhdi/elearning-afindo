import 'package:bloc/bloc.dart';
import 'package:elearning_student_app/models/model.dart';
import 'package:elearning_student_app/services/service.dart';
import 'package:equatable/equatable.dart';

part 'profile_state.dart';

class ProfileCubit extends Cubit<ProfileState> {
  final ProfileService _service;

  ProfileCubit({required ProfileService service})
      : _service = service,
        super(ProfileInitial());

  int _requestId = 0;

  Future<void> load({UserModel? fallbackUser}) async {
    final requestId = ++_requestId;
    if (state is! ProfileLoaded) {
      emit(ProfileLoading());
    }

    final result = await _service.fetchProfileSummary(
      fallbackUser: fallbackUser,
    );
    if (isClosed || requestId != _requestId) return;

    if (result.status == true && result.data != null) {
      emit(ProfileLoaded(result.data!));
      return;
    }

    if (result.exception?['unauthorized'] == true) {
      emit(
        ProfileUnauthorized(
          result.message ?? 'Sesi telah berakhir. Silakan login kembali.',
        ),
      );
      return;
    }

    emit(
      ProfileFailed(
        result.message ?? 'Gagal memuat data profil.',
        result.exception ?? const <String, dynamic>{'status': false},
      ),
    );
  }

  Future<void> verifySessionOnly() async {
    final current = state;
    if (current is! ProfileLoaded || current.isVerifyingSession) return;

    emit(
      current.copyWith(
        isVerifyingSession: true,
        clearStatusMessage: true,
      ),
    );

    final result = await _service.verifyActiveSession();
    if (isClosed) return;

    if (result.status == true && result.data != null) {
      final updatedSummary = current.summary.copyWith(
        user: result.data!,
        isSessionVerified: true,
        verifiedAtIso: DateTime.now().toIso8601String(),
      );
      emit(
        ProfileLoaded(
          updatedSummary,
          isVerifyingSession: false,
          statusMessage: result.message ?? 'Sesi terverifikasi aktif.',
        ),
      );
      return;
    }

    if (result.exception?['unauthorized'] == true) {
      emit(
        ProfileUnauthorized(
          result.message ?? 'Sesi telah berakhir. Silakan login kembali.',
        ),
      );
      return;
    }

    emit(
      current.copyWith(
        isVerifyingSession: false,
        statusMessage: result.message ?? 'Gagal memverifikasi sesi.',
      ),
    );
  }
}