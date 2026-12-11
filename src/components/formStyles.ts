import { StyleSheet } from 'react-native';

import { colors, font, radius, spacing } from '@/constants/theme';

/** Shared look for form labels and TextInputs across screens. */
export const formStyles = StyleSheet.create({
  label: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.muted,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: font.body,
    color: colors.text,
  },
});
