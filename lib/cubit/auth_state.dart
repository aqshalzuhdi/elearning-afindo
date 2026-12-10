part of 'auth_cubit.dart';

sealed class AuthState extends Equatable {
  const AuthState();

  @override
  List<Object?> get props => [];
}

final class AuthInitial extends AuthState {}

final class AuthChecking extends AuthState {}

final class AuthSubmitting extends AuthState {}

class AuthAuthenticated extends AuthState {
  final UserModel user;

  const AuthAuthenticated(this.user);

  @override
  List<Object?> get props => [user];
}

class AuthUnauthenticated extends AuthState {
  final String? message;

  const AuthUnauthenticated({this.message});

  @override
  List<Object?> get props => [message];
}

class AuthFailed extends AuthState implements AppFailureState {
  @override
  final String message;

  @override
  final Map<String, dynamic> exception;

  const AuthFailed(this.message, this.exception);

  @override
  List<Object?> get props => [message, exception];
}