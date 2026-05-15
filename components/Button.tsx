import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}

const BG: Record<Variant, string> = {
  primary: '#6366F1',
  secondary: '#EC4899',
  danger: '#EF4444',
  outline: 'transparent',
  ghost: 'transparent',
};
const BORDER: Record<Variant, string> = {
  primary: '#6366F1',
  secondary: '#EC4899',
  danger: '#EF4444',
  outline: '#6366F1',
  ghost: 'transparent',
};
const TEXT_COLOR: Record<Variant, string> = {
  primary: '#fff',
  secondary: '#fff',
  danger: '#fff',
  outline: '#6366F1',
  ghost: '#6366F1',
};
const PADDING: Record<Size, { paddingVertical: number; paddingHorizontal: number }> = {
  sm: { paddingVertical: 6, paddingHorizontal: 14 },
  md: { paddingVertical: 11, paddingHorizontal: 22 },
  lg: { paddingVertical: 15, paddingHorizontal: 30 },
};
const FONT_SIZE: Record<Size, number> = { sm: 13, md: 15, lg: 17 };

export function Button({ label, variant = 'primary', size = 'md', loading, disabled, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.base,
        { backgroundColor: BG[variant], borderColor: BORDER[variant], ...PADDING[size] },
        (disabled || loading) && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
    >
      {loading ? (
        <ActivityIndicator size="small" color={TEXT_COLOR[variant]} />
      ) : (
        <Text style={[styles.text, { color: TEXT_COLOR[variant], fontSize: FONT_SIZE[size] }]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    minWidth: 64,
  },
  text: { fontWeight: '600', letterSpacing: 0.2 },
  disabled: { opacity: 0.45 },
});
