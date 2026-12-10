part of 'page.dart';

class CourseDetailPage extends StatelessWidget {
  final CourseModel course;

  const CourseDetailPage({
    super.key,
    required this.course,
  });

  @override
  Widget build(BuildContext context) {
    return BlocProvider<CourseDetailCubit>(
      create: (ctx) => CourseDetailCubit(
        service: ctx.read<CourseDetailService>(),
      )..load(course),
      child: _CourseDetailView(course: course),
    );
  }
}

class _CourseDetailView extends StatefulWidget {
  final CourseModel course;

  const _CourseDetailView({required this.course});

  @override
  State<_CourseDetailView> createState() => _CourseDetailViewState();
}

class _CourseDetailViewState extends State<_CourseDetailView> {
  YoutubePlayerController? _playerController;
  int? _boundLessonId;
  String _boundVideoId = '';
  int _maxWatchedSeconds = 0;
  int _lastSyncedSeconds = -1;
  Timer? _syncTimer;

  @override
  void initState() {
    super.initState();
    _syncTimer = Timer.periodic(const Duration(seconds: 15), (_) {
      _flushCurrentPlayback(markCompleted: false);
    });
  }

  @override
  void dispose() {
    _syncTimer?.cancel();
    _playerController?.removeListener(_onPlayerTick);
    _playerController?.dispose();
    super.dispose();
  }

  void _onPlayerTick() {
    final controller = _playerController;
    if (controller == null || !controller.value.isReady) return;
    final pos = controller.value.position.inSeconds;
    if (pos > _maxWatchedSeconds) {
      _maxWatchedSeconds = pos;
    }
  }

  void _syncPlayerWithState(CourseDetailLoaded state) {
    final lesson = state.activeLesson;
    if (lesson == null) return;

    final videoId = lesson.resolvedVideoId;
    if (_boundLessonId == lesson.id && _boundVideoId == videoId) {
      return;
    }

    _boundLessonId = lesson.id;
    _boundVideoId = videoId;

    final existingProgress = state.progressByLessonId[lesson.id];
    final startAt = existingProgress?.lastPositionSeconds ?? 0;
    _maxWatchedSeconds = existingProgress?.watchedSeconds ?? startAt;
    _lastSyncedSeconds = startAt;

    if (videoId.isEmpty) {
      return;
    }

    if (_playerController == null) {
      _playerController = YoutubePlayerController(
        initialVideoId: videoId,
        flags: YoutubePlayerFlags(
          autoPlay: false,
          mute: false,
          enableCaption: true,
          startAt: startAt > 0 ? startAt : 0,
        ),
      )..addListener(_onPlayerTick);
    } else {
      _playerController!.load(
        videoId,
        startAt: startAt > 0 ? startAt : 0,
      );
    }
  }

  void _flushCurrentPlayback({
    required bool markCompleted,
    bool showSavingIndicator = false,
  }) {
    if (!mounted) return;
    final state = context.read<CourseDetailCubit>().state;
    if (state is! CourseDetailLoaded || state.activeLesson == null) return;

    final lessonId = state.activeLesson!.id;
    int currentPos = _lastSyncedSeconds < 0 ? 0 : _lastSyncedSeconds;

    final controller = _playerController;
    if (controller != null &&
        controller.value.isReady &&
        _boundLessonId == lessonId) {
      currentPos = controller.value.position.inSeconds;
      if (currentPos > _maxWatchedSeconds) {
        _maxWatchedSeconds = currentPos;
      }
    }

    if (!markCompleted &&
        currentPos == _lastSyncedSeconds &&
        _maxWatchedSeconds <= currentPos) {
      return;
    }

    _lastSyncedSeconds = currentPos;
    context.read<CourseDetailCubit>().syncProgress(
          lessonId: lessonId,
          positionSeconds: currentPos,
          watchedSeconds: _maxWatchedSeconds,
          markCompleted: markCompleted,
          showSavingIndicator: showSavingIndicator,
        );
  }

  void _switchToLesson(CourseLessonModel target) {
    _flushCurrentPlayback(markCompleted: false);
    context.read<CourseDetailCubit>().selectLesson(target);
  }

  void _handleMarkCompleted(CourseDetailLoaded state) {
    final lesson = state.activeLesson;
    if (lesson == null) return;
    if (state.progressByLessonId[lesson.id]?.isCompleted == true) return;
    _flushCurrentPlayback(
      markCompleted: true,
      showSavingIndicator: false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return BlocConsumer<CourseDetailCubit, CourseDetailState>(
      listener: (context, state) {
        if (state is CourseDetailLoaded) {
          final activeLesson = state.activeLesson;
          if (activeLesson != null &&
              (_boundLessonId != activeLesson.id ||
                  _boundVideoId != activeLesson.resolvedVideoId)) {
            setState(() {
              _syncPlayerWithState(state);
            });
          }

          if (state.syncErrorMessage != null &&
              state.syncErrorMessage!.trim().isNotEmpty) {
            ScaffoldMessenger.of(context)
              ..hideCurrentSnackBar()
              ..showSnackBar(
                SnackBar(
                  content: Text(
                    state.syncErrorMessage!,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                      color: Colors.white,
                    ),
                  ),
                  backgroundColor: AppColors.danger,
                  behavior: SnackBarBehavior.floating,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                  ),
                  margin: const EdgeInsets.all(16),
                  duration: const Duration(seconds: 3),
                ),
              );
            context.read<CourseDetailCubit>().clearSyncError();
          }
        }
      },
      builder: (context, state) {
        if (state is CourseDetailLoaded &&
            state.activeLesson != null &&
            _boundLessonId != state.activeLesson!.id) {
          _syncPlayerWithState(state);
        }

        final playerWidget =
            (_playerController != null && _boundVideoId.isNotEmpty)
                ? YoutubePlayer(
                    controller: _playerController!,
                    showVideoProgressIndicator: true,
                    progressIndicatorColor: AppColors.accent,
                    progressColors: const ProgressBarColors(
                      playedColor: AppColors.accent,
                      handleColor: AppColors.accent,
                      backgroundColor: AppColors.borderStrong,
                      bufferedColor: AppColors.textMuted,
                    ),
                    onEnded: (_) {
                      _flushCurrentPlayback(markCompleted: true);
                    },
                  )
                : Container(
                    color: AppColors.textPrimary,
                    alignment: Alignment.center,
                    padding: const EdgeInsets.all(20),
                    child: const Text(
                      'Video YouTube belum tersedia untuk materi ini.',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 13,
                        color: Colors.white,
                      ),
                    ),
                  );

        return PopScope(
          onPopInvokedWithResult: (didPop, _) {
            if (didPop) {
              _flushCurrentPlayback(markCompleted: false);
            }
          },
          child: YoutubePlayerBuilder(
            player: YoutubePlayer(
              controller: _playerController ??
                  YoutubePlayerController(
                    initialVideoId: 'dQw4w9WgXcQ',
                    flags: const YoutubePlayerFlags(autoPlay: false),
                  ),
              showVideoProgressIndicator: true,
              progressIndicatorColor: AppColors.accent,
              onEnded: (_) {
                _flushCurrentPlayback(markCompleted: true);
              },
            ),
            builder: (context, builtPlayer) {
              final activePlayer =
                  (_playerController != null && _boundVideoId.isNotEmpty)
                      ? builtPlayer
                      : playerWidget;

              return Scaffold(
                backgroundColor: AppColors.background,
                appBar: AppBar(
                  title: Text(
                    widget.course.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                body: _buildBody(context, state, activePlayer),
              );
            },
          ),
        );
      },
    );
  }

  Widget _buildBody(
    BuildContext context,
    CourseDetailState state,
    Widget playerView,
  ) {
    if (state is CourseDetailInitial || state is CourseDetailLoading) {
      return const Center(
        child: SizedBox(
          width: 24,
          height: 24,
          child: CircularProgressIndicator(
            strokeWidth: 2.2,
            valueColor: AlwaysStoppedAnimation<Color>(AppColors.accent),
          ),
        ),
      );
    }

    if (state is CourseDetailFailed) {
      return Padding(
        padding: const EdgeInsets.all(16),
        child: Center(
          child: Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(AppTheme.radiusMd),
              border: Border.all(color: AppColors.dangerBorder, width: 1),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  state.message,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.danger,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: 140,
                  child: Material(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                    child: InkWell(
                      onTap: () {
                        context.read<CourseDetailCubit>().load(widget.course);
                      },
                      borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(
                            AppTheme.radiusMd,
                          ),
                          border: Border.all(
                            color: AppColors.borderStrong,
                            width: 1,
                          ),
                        ),
                        alignment: Alignment.center,
                        child: const Text(
                          'Muat Ulang',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    if (state is! CourseDetailLoaded) {
      return const SizedBox.shrink();
    }

    if (state.lessons.isEmpty) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _buildCourseSummaryCard(state),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 32),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(AppTheme.radiusMd),
              border: Border.all(color: AppColors.border, width: 1),
            ),
            child: const Column(
              children: [
                Text(
                  'Belum ada materi video',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                SizedBox(height: 6),
                Text(
                  'Admin belum menambahkan modul atau lesson pada course ini.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    color: AppColors.textMuted,
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    }

    final activeLesson = state.activeLesson!;
    final isLessonCompleted =
        state.progressByLessonId[activeLesson.id]?.isCompleted == true;

    return RefreshIndicator(
      color: AppColors.accent,
      onRefresh: () async {
        _flushCurrentPlayback(markCompleted: false);
        await context.read<CourseDetailCubit>().load(
              widget.course,
              preferredLessonId: activeLesson.id,
            );
      },
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            decoration: BoxDecoration(
              color: AppColors.textPrimary,
              borderRadius: BorderRadius.circular(AppTheme.radiusMd),
              border: Border.all(color: AppColors.border, width: 1),
            ),
            clipBehavior: Clip.antiAlias,
            child: AspectRatio(
              aspectRatio: 16 / 9,
              child: playerView,
            ),
          ),
          const SizedBox(height: 12),
          _buildActiveLessonCard(
            state: state,
            lesson: activeLesson,
            isCompleted: isLessonCompleted,
          ),
          const SizedBox(height: 12),
          _buildCourseSummaryCard(state),
          const SizedBox(height: 16),
          const Text(
            'Daftar Kurikulum',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 10),
          ...List.generate(state.modules.length, (modIdx) {
            final module = state.modules[modIdx];
            final moduleLessons = state.lessonsForModule(module.id);
            return Padding(
              padding: EdgeInsets.only(
                bottom: modIdx == state.modules.length - 1 ? 0 : 12,
              ),
              child: _buildModuleCard(
                state: state,
                moduleIndex: modIdx + 1,
                moduleTitle: module.title,
                moduleDescription: module.description,
                lessons: moduleLessons,
              ),
            );
          }),
          if (state.ungroupedLessons.isNotEmpty) ...[
            if (state.modules.isNotEmpty) const SizedBox(height: 12),
            _buildModuleCard(
              state: state,
              moduleIndex: state.modules.length + 1,
              moduleTitle: 'Materi Tambahan',
              moduleDescription: '',
              lessons: state.ungroupedLessons,
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildActiveLessonCard({
    required CourseDetailLoaded state,
    required CourseLessonModel lesson,
    required bool isCompleted,
  }) {
    final prevLesson = state.previousLesson;
    final nextLesson = state.nextLesson;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
        border: Border.all(color: AppColors.border, width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                decoration: BoxDecoration(
                  color: AppColors.surfaceMuted,
                  borderRadius: BorderRadius.circular(AppTheme.radiusSm),
                  border: Border.all(color: AppColors.border, width: 1),
                ),
                child: Text(
                  state.moduleTitleForLesson(lesson),
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
              if (lesson.formattedDuration.isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 7,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceMuted,
                    borderRadius: BorderRadius.circular(AppTheme.radiusSm),
                    border: Border.all(color: AppColors.border, width: 1),
                  ),
                  child: Text(
                    lesson.formattedDuration,
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textMuted,
                    ),
                  ),
                ),
              if (isCompleted)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 7,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.accentSoft,
                    borderRadius: BorderRadius.circular(AppTheme.radiusSm),
                    border: Border.all(color: AppColors.accentBorder, width: 1),
                  ),
                  child: const Text(
                    'Selesai',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.accent,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            lesson.title,
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
              height: 1.35,
            ),
          ),
          if (lesson.summary.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              lesson.summary,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
                height: 1.45,
              ),
            ),
          ],
          const SizedBox(height: 12),
          const Divider(),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: _LessonNavButton(
                  label: 'Sebelumnya',
                  enabled: prevLesson != null,
                  onTap: prevLesson != null
                      ? () => _switchToLesson(prevLesson)
                      : null,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Material(
                  color: isCompleted ? AppColors.accentSoft : AppColors.accent,
                  borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                  child: InkWell(
                    onTap: isCompleted
                        ? null
                        : () => _handleMarkCompleted(state),
                    borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                    child: Container(
                      height: 36,
                      padding: const EdgeInsets.symmetric(horizontal: 10),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                        border: Border.all(
                          color: isCompleted
                              ? AppColors.accentBorder
                              : AppColors.accent,
                          width: 1,
                        ),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        isCompleted ? 'Sudah Selesai' : 'Tandai Selesai',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: isCompleted
                              ? AppColors.accent
                              : Colors.white,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _LessonNavButton(
                  label: 'Berikutnya',
                  enabled: nextLesson != null,
                  onTap: nextLesson != null
                      ? () => _switchToLesson(nextLesson)
                      : null,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCourseSummaryCard(CourseDetailLoaded state) {
    final percent = (state.completionRatio * 100).round();

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
        border: Border.all(color: AppColors.border, width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Progres Belajar',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
              Text(
                '${state.completedLessonsCount}/${state.totalLessons} Materi ($percent%)',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: AppColors.accent,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          ClipRRect(
            borderRadius: BorderRadius.circular(AppTheme.radiusSm),
            child: LinearProgressIndicator(
              value: state.completionRatio,
              minHeight: 6,
              backgroundColor: AppColors.surfaceMuted,
              valueColor: const AlwaysStoppedAnimation<Color>(AppColors.accent),
            ),
          ),
          if (widget.course.instructor.isNotEmpty ||
              widget.course.description.isNotEmpty) ...[
            const SizedBox(height: 12),
            const Divider(),
            const SizedBox(height: 10),
            if (widget.course.instructor.isNotEmpty)
              Text(
                'Instruktur: ${widget.course.instructor}',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textSecondary,
                ),
              ),
            if (widget.course.description.isNotEmpty) ...[
              const SizedBox(height: 4),
              Text(
                widget.course.description,
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.textMuted,
                  height: 1.45,
                ),
              ),
            ],
          ],
        ],
      ),
    );
  }

  Widget _buildModuleCard({
    required CourseDetailLoaded state,
    required int moduleIndex,
    required String moduleTitle,
    required String moduleDescription,
    required List<CourseLessonModel> lessons,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
        border: Border.all(color: AppColors.border, width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Modul $moduleIndex: $moduleTitle',
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                if (moduleDescription.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(
                    moduleDescription,
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textMuted,
                      height: 1.4,
                    ),
                  ),
                ],
              ],
            ),
          ),
          const Divider(),
          if (lessons.isEmpty)
            const Padding(
              padding: EdgeInsets.all(14),
              child: Text(
                'Belum ada materi di modul ini.',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.textMuted,
                ),
              ),
            )
          else
            ...List.generate(lessons.length, (idx) {
              final lesson = lessons[idx];
              final isSelected = state.activeLesson?.id == lesson.id;
              final isDone =
                  state.progressByLessonId[lesson.id]?.isCompleted == true;

              return Column(
                children: [
                  Material(
                    color: isSelected
                        ? AppColors.accentSoft
                        : AppColors.surface,
                    child: InkWell(
                      onTap: () => _switchToLesson(lesson),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 11,
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 22,
                              height: 22,
                              decoration: BoxDecoration(
                                color: isDone
                                    ? AppColors.accent
                                    : AppColors.surfaceMuted,
                                borderRadius: BorderRadius.circular(
                                  AppTheme.radiusSm,
                                ),
                                border: Border.all(
                                  color: isDone
                                      ? AppColors.accent
                                      : AppColors.borderStrong,
                                  width: 1,
                                ),
                              ),
                              alignment: Alignment.center,
                              child: isDone
                                  ? const Icon(
                                      Icons.check,
                                      size: 14,
                                      color: Colors.white,
                                    )
                                  : Text(
                                      '${idx + 1}',
                                      style: const TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.textSecondary,
                                      ),
                                    ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    lesson.title,
                                    style: TextStyle(
                                      fontSize: 13,
                                      fontWeight: isSelected
                                          ? FontWeight.w700
                                          : FontWeight.w500,
                                      color: isSelected
                                          ? AppColors.accent
                                          : AppColors.textPrimary,
                                    ),
                                  ),
                                  if (lesson.formattedDuration.isNotEmpty) ...[
                                    const SizedBox(height: 2),
                                    Text(
                                      'Durasi ${lesson.formattedDuration}',
                                      style: const TextStyle(
                                        fontSize: 11,
                                        color: AppColors.textMuted,
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            Icon(
                              isSelected
                                  ? Icons.play_circle_filled
                                  : Icons.play_circle_outline,
                              size: 18,
                              color: isSelected
                                  ? AppColors.accent
                                  : AppColors.textMuted,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  if (idx < lessons.length - 1) const Divider(),
                ],
              );
            }),
        ],
      ),
    );
  }
}

class _LessonNavButton extends StatelessWidget {
  final String label;
  final bool enabled;
  final VoidCallback? onTap;

  const _LessonNavButton({
    required this.label,
    required this.enabled,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(AppTheme.radiusMd),
      child: InkWell(
        onTap: enabled ? onTap : null,
        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
        child: Container(
          height: 36,
          padding: const EdgeInsets.symmetric(horizontal: 8),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(AppTheme.radiusMd),
            border: Border.all(
              color: enabled ? AppColors.borderStrong : AppColors.border,
              width: 1,
            ),
          ),
          alignment: Alignment.center,
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: enabled ? AppColors.textPrimary : AppColors.textMuted,
            ),
          ),
        ),
      ),
    );
  }
}