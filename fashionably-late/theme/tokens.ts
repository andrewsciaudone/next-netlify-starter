export const colors = {
  bg: '#FFF7EA', // warm paper
  surface: '#FFFFFF',
  ink: '#121212',
  inkMuted: '#5B5650',
  line: '#121212',
  accent: '#FF4A1C', // the one bold accent: "late-orange"
  accentInk: '#FFFFFF',
  accentSoft: '#FFE1D6',
  dark: '#121212',
};

export const type = {
  hero: { fontSize: 40, lineHeight: 44, fontWeight: '900' as const, letterSpacing: -1 },
  h1: { fontSize: 30, lineHeight: 34, fontWeight: '900' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, lineHeight: 26, fontWeight: '800' as const },
  body: { fontSize: 17, lineHeight: 23, fontWeight: '500' as const },
  label: { fontSize: 13, lineHeight: 16, fontWeight: '800' as const, letterSpacing: 1, textTransform: 'uppercase' as const },
  small: { fontSize: 14, lineHeight: 19, fontWeight: '500' as const },
  stat: { fontSize: 34, lineHeight: 38, fontWeight: '900' as const, letterSpacing: -1 },
};

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

/** Chunky offset-shadow look: thick ink border + hard shadow. */
export const card = {
  backgroundColor: colors.surface,
  borderColor: colors.line,
  borderWidth: 2.5,
  borderRadius: radius.md,
};
