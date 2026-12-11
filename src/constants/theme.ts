/**
 * Stride design tokens: one teal accent on calm neutrals, plus green for
 * progress and success. Every screen takes its colours and spacing from here.
 */
export const colors = {
  primary: '#0E7C86', // Stride teal
  primarySoft: '#E2F3F4',
  health: '#2B8A3E', // success green, distinct from the teal
  bg: '#F6F6F4',
  card: '#FFFFFF',
  text: '#1C1C1E',
  muted: '#6E6E73',
  border: '#E4E4E0',
  danger: '#D93025',
  white: '#FFFFFF',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 12, lg: 20, pill: 999 };
export const font = { hero: 30, title: 22, heading: 17, body: 15, small: 13 };

/** Light card shadow for Android (elevation) and iOS. */
export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};
