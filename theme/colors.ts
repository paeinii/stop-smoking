export interface Colors {
  bg: string;
  card: string;
  cardAlt: string;
  border: string;
  text: string;
  textSub: string;
  textMuted: string;
  tabBg: string;
  tabBorder: string;
  inputBg: string;
}

export const light: Colors = {
  bg: '#F0F4FF',
  card: '#FFFFFF',
  cardAlt: '#F8FAFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textSub: '#475569',
  textMuted: '#94A3B8',
  tabBg: '#FFFFFF',
  tabBorder: '#E2E8F0',
  inputBg: '#F8FAFC',
};

export const dark: Colors = {
  bg: '#080E1E',
  card: '#111827',
  cardAlt: '#1E293B',
  border: '#1E293B',
  text: '#F1F5F9',
  textSub: '#94A3B8',
  textMuted: '#475569',
  tabBg: '#0F172A',
  tabBorder: '#1E293B',
  inputBg: '#1E293B',
};

export const getColors = (isDark: boolean): Colors => (isDark ? dark : light);

export const accent = {
  safe:    { main: '#22C55E', dim: '#16A34A', bg: '#F0FDF4', bgDark: '#052E16', grad: ['#22C55E', '#16A34A'] as const },
  warning: { main: '#F59E0B', dim: '#D97706', bg: '#FFFBEB', bgDark: '#1C0A00', grad: ['#F59E0B', '#D97706'] as const },
  danger:  { main: '#EF4444', dim: '#DC2626', bg: '#FFF1F2', bgDark: '#1C0008', grad: ['#EF4444', '#DC2626'] as const },
};

export function getAccent(remaining: number, limit: number) {
  if (remaining < 0) return accent.danger;
  if (remaining <= Math.ceil(limit * 0.3)) return accent.warning;
  return accent.safe;
}
