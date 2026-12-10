part of 'model.dart';

class UserModel extends Equatable {
  final int id;
  final String name;
  final String username;
  final String email;
  final String role;
  final String? sessionExpiresAt;

  const UserModel({
    required this.id,
    required this.name,
    required this.username,
    required this.email,
    required this.role,
    this.sessionExpiresAt,
  });

  bool get isStudent => role.trim().toLowerCase() == 'student';

  factory UserModel.fromJson(
    Map<String, dynamic> json, {
    String? overrideExpiresAt,
  }) {
    final rawRole = json['role']?.toString().trim() ?? '';
    final normalizedRole = rawRole.isEmpty ? 'student' : rawRole.toLowerCase();

    return UserModel(
      id: int.tryParse(json['id']?.toString() ?? '') ?? 0,
      name: json['name']?.toString().trim() ?? '',
      username: json['username']?.toString().trim() ?? '',
      email: json['email']?.toString().trim() ?? '',
      role: normalizedRole,
      sessionExpiresAt: overrideExpiresAt ??
          json['session_expires_at']?.toString().trim(),
    );
  }

  Map<String, dynamic> toJson() {
    return <String, dynamic>{
      'id': id,
      'name': name,
      'username': username,
      'email': email,
      'role': role,
      if (sessionExpiresAt != null && sessionExpiresAt!.isNotEmpty)
        'session_expires_at': sessionExpiresAt,
    };
  }

  UserModel copyWith({
    int? id,
    String? name,
    String? username,
    String? email,
    String? role,
    String? sessionExpiresAt,
  }) {
    return UserModel(
      id: id ?? this.id,
      name: name ?? this.name,
      username: username ?? this.username,
      email: email ?? this.email,
      role: role ?? this.role,
      sessionExpiresAt: sessionExpiresAt ?? this.sessionExpiresAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        name,
        username,
        email,
        role,
        sessionExpiresAt,
      ];
}