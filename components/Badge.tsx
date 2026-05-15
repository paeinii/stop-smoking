import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Color = 'indigo' | 'pink' | 'green' | 'yellow' | 'red' | 'gray';

interface Props {
  label: string;
  color?: Color;
}

const BG: Record<Color, string> = {
  indigo: '#EEF2FF',
  pink: '#FDF2F8',
  green: '#F0FDF4',
  yellow: '#FFFBEB',
  red: '#FEF2F2',
  gray: '#F1F5F9',
};
const TEXT: Record<Color, string> = {
  indigo: '#4338CA',
  pink: '#BE185D',
  green: '#15803D',
  yellow: '#B45309',
  red: '#B91C1C',
  gray: '#475569',
};

export function Badge({ label, color = 'indigo' }: Props) {
  return (
    <View style={[styles.badge, { backgroundColor: BG[color] }]}>
      <Text style={[styles.text, { color: TEXT[color] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
});
