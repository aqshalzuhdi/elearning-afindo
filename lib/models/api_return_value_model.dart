part of 'model.dart';

abstract class AppFailureState {
  String get message;
  Map<String, dynamic> get exception;
}

class ApiReturnValuePaginateModel {
  final int currentPage;
  final int lastPage;
  final int perPage;
  final int total;

  const ApiReturnValuePaginateModel({
    required this.currentPage,
    required this.lastPage,
    required this.perPage,
    required this.total,
  });

  factory ApiReturnValuePaginateModel.fromJson(Map<String, dynamic> json) {
    return ApiReturnValuePaginateModel(
      currentPage: int.tryParse(json['current_page']?.toString() ?? '') ?? 1,
      lastPage: int.tryParse(json['last_page']?.toString() ?? '') ?? 1,
      perPage: int.tryParse(json['per_page']?.toString() ?? '') ?? 10,
      total: int.tryParse(json['total']?.toString() ?? '') ?? 0,
    );
  }
}

class ApiReturnValueModel<T> {
  final bool status;
  final T? data;
  final String? message;
  final int recordsTotal;
  final int recordsFiltered;
  final ApiReturnValuePaginateModel? meta;
  final Map<String, dynamic>? exception;

  const ApiReturnValueModel({
    required this.status,
    this.data,
    this.message,
    this.recordsTotal = 0,
    this.recordsFiltered = 0,
    this.meta,
    this.exception,
  });
}