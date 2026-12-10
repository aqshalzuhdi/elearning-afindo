part of 'profile_cubit.dart';

sealed class ProfileState extends Equatable {
  const ProfileState();

  @override
  List<Object?> get props => [];
}

final class ProfileInitial extends ProfileState {}

final class ProfileLoading extends ProfileState {}

class ProfileLoaded extends ProfileState {
  final StudentProfileSummaryModel summary;
  final bool isVerifyingSession;
  final String? statusMessage;

  const ProfileLoaded(
    this.summary, {
    this.isVerifyingSession = false,
    this.statusMessage,
  });

  ProfileLoaded copyWith({
    StudentProfileSummaryModel? summary,
    bool? isVerifyingSession,
    String? statusMessage,
    bool clearStatusMessage = false,
  }) {
    return ProfileLoaded(
      summary ?? this.summary,
      isVerifyingSession: isVerifyingSession ?? this.isVerifyingSession,
      statusMessage:
          clearStatusMessage ? null : (statusMessage ?? this.statusMessage),
    );
  }

  @override
  List<Object?> get props => [
        summary,
        isVerifyingSession,
        statusMessage,
      ];
}

class ProfileUnauthorized extends ProfileState {
  final String message;

  const ProfileUnauthorized(this.message);

  @override
  List<Object?> get props => [message];
}

class ProfileFailed extends ProfileState implements AppFailureState {
  @override
  final String message;

  @override
  final Map<String, dynamic> exception;

  const ProfileFailed(this.message, this.exception);

  @override
  List<Object?> get props => [message, exception];
}