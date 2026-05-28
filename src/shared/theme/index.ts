import { StyleSheet } from 'react-native';

export const COLORS = {
  accent: '#6366f1',
  background: '#09090b',
  border: '#27272a',
  card: '#18181b',
  error: '#ef4444',
  success: '#10b981',
  textMuted: '#a1a1aa',
  textPrimary: '#ffffff',
  textSecondary: '#d4d4d8',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const TYPOGRAPHY = {
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  h2: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
};

export const globalStyles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});
