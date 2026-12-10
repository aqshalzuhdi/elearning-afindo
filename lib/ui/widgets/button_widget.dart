part of 'widget.dart';

enum ButtonWidgetVariant { primary, secondary, danger }

class ButtonWidget extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final ButtonWidgetVariant variant;
  final bool isLoading;
  final bool fullWidth;
  final EdgeInsetsGeometry padding;

  const ButtonWidget({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = ButtonWidgetVariant.primary,
    this.isLoading = false,
    this.fullWidth = false,
    this.padding = const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
  });

  @override
  Widget build(BuildContext context) {
    final bool enabled = onPressed != null && !isLoading;

    Color bgColor;
    Color borderColor;
    Color textColor;

    switch (variant) {
      case ButtonWidgetVariant.primary:
        bgColor = enabled ? AppColors.accent : AppColors.accent.withValues(alpha: 0.55);
        borderColor = bgColor;
        textColor = Colors.white;
        break;
      case ButtonWidgetVariant.secondary:
        bgColor = AppColors.surface;
        borderColor = AppColors.borderStrong;
        textColor = enabled ? AppColors.textPrimary : AppColors.textMuted;
        break;
      case ButtonWidgetVariant.danger:
        bgColor = AppColors.surface;
        borderColor = AppColors.dangerBorder;
        textColor = enabled ? AppColors.danger : AppColors.danger.withValues(alpha: 0.5);
        break;
    }

    final child = isLoading
        ? SizedBox(
            width: 16,
            height: 16,
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor: AlwaysStoppedAnimation<Color>(textColor),
            ),
          )
        : Text(
            label,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: textColor,
            ),
          );

    final button = Material(
      color: bgColor,
      borderRadius: BorderRadius.circular(AppTheme.radiusMd),
      child: InkWell(
        onTap: enabled ? onPressed : null,
        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(AppTheme.radiusMd),
            border: Border.all(color: borderColor, width: 1),
          ),
          alignment: Alignment.center,
          child: child,
        ),
      ),
    );

    if (fullWidth) {
      return SizedBox(width: double.infinity, child: button);
    }

    return button;
  }
}