import React, { useEffect, useRef, useMemo } from 'react';
import { Modal, View, Text, TouchableOpacity, Animated, Dimensions, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getColors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

const EMOJIS_SMALL = ['⭐', '✨', '🌟', '💫', '⭐', '✨', '🌟', '💫', '⭐', '✨'];
const EMOJIS_BIG   = ['🏆', '🎉', '🌟', '✨', '🎊', '⭐', '🏆', '🎉', '💫', '🌈', '🔥', '🎁'];

function Particle({ emoji, x, delay, key: _k }: { emoji: string; x: number; delay: number; key: number }) {
  const y       = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale   = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(scale,   { toValue: 1.3, friction: 5, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(y,       { toValue: -(height * 0.55), duration: 2200, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 2200, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.Text style={[styles.particle, { left: x, transform: [{ translateY: y }, { scale }], opacity }]}>
      {emoji}
    </Animated.Text>
  );
}

interface Props {
  visible: boolean;
  type: '30min' | '60min';
  onDismiss: () => void;
}

export function PrizeModal({ visible, type, onDismiss }: Props) {
  const { isDark } = useTheme();
  const c = getColors(isDark);
  const isBig = type === '60min';
  const emojis = isBig ? EMOJIS_BIG : EMOJIS_SMALL;

  const cardScale   = useRef(new Animated.Value(0.7)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  // Key increments to remount particles each open
  const openKey = useRef(0);
  if (visible) openKey.current += 1;

  const particles = useMemo(
    () => emojis.map((e, i) => ({ emoji: e, x: (i / emojis.length) * (width - 50) + 8, delay: i * 130 })),
    [isBig],
  );

  useEffect(() => {
    if (visible) {
      cardScale.setValue(0.7);
      cardOpacity.setValue(0);
      Animated.parallel([
        Animated.spring(cardScale,   { toValue: 1, friction: 6, tension: 100, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        {/* Floating particles */}
        <View key={openKey.current} style={StyleSheet.absoluteFill} pointerEvents="none">
          {particles.map((p, i) => (
            <Particle key={i} emoji={p.emoji} x={p.x} delay={p.delay} />
          ))}
        </View>

        {/* Prize card */}
        <Animated.View
          style={[styles.card, { backgroundColor: c.card, transform: [{ scale: cardScale }], opacity: cardOpacity }]}
        >
          <Text style={styles.mainEmoji}>{isBig ? '🏆' : '⭐'}</Text>

          <Text style={[styles.title, { color: c.text }]}>
            {isBig ? 'Outstanding!' : 'Nice Discipline!'}
          </Text>

          <Text style={[styles.sub, { color: c.textSub }]}>
            {isBig
              ? '1 hour without smoking!\nThat\'s incredible willpower 🔥'
              : '30 minutes between cigarettes!\nYou\'re doing great 🌟'}
          </Text>

          <View style={[styles.statRow, { backgroundColor: isBig ? '#FFFBEB' : '#F0FDF4' }]}>
            <Text style={[styles.statIcon]}>{isBig ? '⏱' : '⏱'}</Text>
            <Text style={[styles.statText, { color: isBig ? '#B45309' : '#15803D' }]}>
              {isBig ? '60+ minutes smoke-free' : '30+ minutes smoke-free'}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: isBig ? '#F59E0B' : '#22C55E' }]}
            onPress={onDismiss}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>🎁  Claim Prize</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  particle: {
    position: 'absolute',
    bottom: 80,
    fontSize: 28,
  },
  card: {
    borderRadius: 32,
    padding: 32,
    paddingTop: 28,
    alignItems: 'center',
    width: '84%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 16,
  },
  mainEmoji: { fontSize: 80, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 10, textAlign: 'center' },
  sub: { fontSize: 15, textAlign: 'center', lineHeight: 23, marginBottom: 20 },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 24,
  },
  statIcon: { fontSize: 18 },
  statText: { fontSize: 14, fontWeight: '700' },
  btn: {
    borderRadius: 18,
    paddingVertical: 17,
    paddingHorizontal: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  btnText: { fontSize: 18, fontWeight: '800', color: '#fff' },
});
