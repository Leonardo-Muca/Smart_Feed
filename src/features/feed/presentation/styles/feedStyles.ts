import { StyleSheet } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../../../../shared/theme';

export const feedStyles = StyleSheet.create({
  centerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  connectionBar: {
    alignItems: 'center',
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    paddingVertical: SPACING.xs,
  },
  connectionText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    ...TYPOGRAPHY.caption,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  emptyText: {
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    textAlign: 'center',
    ...TYPOGRAPHY.body,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
    ...TYPOGRAPHY.h2,
  },
  errorText: {
    color: COLORS.error,
    marginTop: SPACING.sm,
    textAlign: 'center',
    ...TYPOGRAPHY.body,
  },
  errorTitle: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
    ...TYPOGRAPHY.h2,
  },
  header: {
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    ...TYPOGRAPHY.h1,
  },
  listContainer: {
    paddingVertical: SPACING.md,
  },
  loader: {
    marginVertical: SPACING.md,
  },
  retryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  retryText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    ...TYPOGRAPHY.caption,
  },
});
