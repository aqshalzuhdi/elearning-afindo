import 'package:elearning_student_app/cubit/auth_cubit.dart';
import 'package:elearning_student_app/cubit/course_cubit.dart';
import 'package:elearning_student_app/network/network.dart';
import 'package:elearning_student_app/ui/pages/page.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_native_splash/flutter_native_splash.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'services/service.dart';
import 'shared/shared.dart';

Future<void> main() async {
  WidgetsBinding widgetsBinding = WidgetsFlutterBinding.ensureInitialized();

  FlutterNativeSplash.preserve(widgetsBinding: widgetsBinding);

  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
  ]);

  try {
    await dotenv.load(fileName: '.env');
  } catch (_) {}

  final prefs = await SharedPreferences.getInstance();
  final sessionStorage = SessionStorage(prefs);
  final apiClient = ApiClient(sessionStorage: sessionStorage);

  final authService = AuthService(
    apiClient: apiClient,
    sessionStorage: sessionStorage,
  );
  final courseService = CourseService(
    apiClient: apiClient,
    sessionStorage: sessionStorage,
  );
  final courseDetailService = CourseDetailService(
    apiClient: apiClient,
    sessionStorage: sessionStorage,
  );
  final profileService = ProfileService(
    apiClient: apiClient,
    sessionStorage: sessionStorage,
  );

  FlutterNativeSplash.remove();

  runApp(
    ElearningStudentApp(
      sessionStorage: sessionStorage,
      apiClient: apiClient,
      authService: authService,
      courseService: courseService,
      courseDetailService: courseDetailService,
      profileService: profileService,
    ),
  );
}

class ElearningStudentApp extends StatelessWidget {
  final SessionStorage sessionStorage;
  final ApiClient apiClient;
  final AuthService authService;
  final CourseService courseService;
  final CourseDetailService courseDetailService;
  final ProfileService profileService;

  const ElearningStudentApp({
    super.key,
    required this.sessionStorage,
    required this.apiClient,
    required this.authService,
    required this.courseService,
    required this.courseDetailService,
    required this.profileService,
  });

  @override
  Widget build(BuildContext context) {
    return MultiRepositoryProvider(
      providers: [
        RepositoryProvider<SessionStorage>.value(value: sessionStorage),
        RepositoryProvider<ApiClient>.value(value: apiClient),
        RepositoryProvider<AuthService>.value(value: authService),
        RepositoryProvider<CourseService>.value(value: courseService),
        RepositoryProvider<CourseDetailService>.value(
          value: courseDetailService,
        ),
        RepositoryProvider<ProfileService>.value(value: profileService),
      ],
      child: MultiBlocProvider(
        providers: [
          BlocProvider<AuthCubit>(
            create: (_) => AuthCubit(service: authService)..checkSession(),
          ),
          BlocProvider<CourseCubit>(
            create: (_) => CourseCubit(service: courseService),
          ),
        ],
        child: MaterialApp(
          title: AppConfig.appName,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.light(),
          home: const AuthGatePage(),
        ),
      ),
    );
  }
}
