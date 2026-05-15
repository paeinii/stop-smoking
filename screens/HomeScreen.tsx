import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Pressable, Animated, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { getColors, getAccent } from '../theme/colors';
import { useTimeSinceSmoke, formatElapsed } from '../hooks/useTimer';
import { PrizeModal } from '../components/PrizeModal';
import { DayRecord } from '../hooks/useSmokingData';

interface Props {
  count: number;
  limit: number;
  remaining: number;
  isOver: boolean;
  lastSmokedAt: number | null;
  prize30Shown: boolean;
  prize60Shown: boolean;
  smoke: () => void;
  undo: () => void;
  setLimit: (n: number) => void;
  markPrize30Shown: () => void;
  markPrize60Shown: () => void;
  history: DayRecord[];
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function computeStreak(history: DayRecord[], todayOk: boolean): number {
  if (!todayOk) return 0;
  let streak = 1;
  for (const d of history) {
    if (d.smoked <= d.limit) streak++;
    else break;
  }
  return streak;
}

function TimerDisplay({ elapsed, isDark }: { elapsed: number; isDark: boolean }) {
  const c = getColors(isDark);
  let color = c.textMuted;
  let bg    = isDark ? '#1E293B' : '#F1F5F9';
  let icon  = '⏱';
  let label = 'since last smoke';

  if (elapsed >= 3600)      { color = '#F59E0B'; bg = isDark ? '#2D1A00' : '#FFFBEB'; icon = '🏆'; label = 'incredible! keep going'; }
  else if (elapsed >= 1800) { color = '#22C55E'; bg = isDark ? '#052E16' : '#F0FDF4'; icon = '⭐'; label = 'great discipline!'; }
  else if (elapsed >= 900)  { color = '#6366F1'; bg = isDark ? '#1E1B4B' : '#EEF2FF'; icon = '✨'; label = 'stay strong!'; }

  return (
    <View style={[t.chip, { backgroundColor: bg }]}>
      <Text style={t.icon}>{icon}</Text>
      <Text style={[t.time, { color }]}>{formatElapsed(elapsed)}</Text>
      <Text style={[t.label, { color: c.textMuted }]}>{label}</Text>
    </View>
  );
}
const t = StyleSheet.create({
  chip:  { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 11, gap: 8, marginBottom: 20 },
  icon:  { fontSize: 20 },
  time:  { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  label: { fontSize: 13, fontWeight: '500', flex: 1 },
});

export default function HomeScreen({
  count, limit, remaining, isOver, lastSmokedAt,
  prize30Shown, prize60Shown,
  smoke, undo, setLimit, markPrize30Shown, markPrize60Shown,
  history,
}: Props) {
  const insets = useSafeAreaInsets();
  const { isDark, toggle } = useTheme();
  const c  = getColors(isDark);
  const ac = getAccent(remaining, limit);

  const elapsed = useTimeSinceSmoke(lastSmokedAt);

  const [showLimit, setShowLimit]     = useState(false);
  const [tempLimit, setTempLimit]     = useState(limit);
  const [prizeVisible, setPrizeVisible] = useState(false);
  const [prizeType, setPrizeType]     = useState<'30min' | '60min'>('30min');

  // Tap & pulse animations
  const tapScale = useRef(new Animated.Value(1)).current;
  const pulse    = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.035, duration: 950, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,     duration: 950, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, []);

  // Prize check
  const p30Ref = useRef(prize30Shown);
  const p60Ref = useRef(prize60Shown);
  p30Ref.current = prize30Shown;
  p60Ref.current = prize60Shown;

  useEffect(() => {
    if (!lastSmokedAt) return;
    const id = setInterval(() => {
      const secs = Math.floor((Date.now() - lastSmokedAt) / 1000);
      if (!p60Ref.current && secs >= 3600) {
        p60Ref.current = true;
        markPrize60Shown(); setPrizeType('60min'); setPrizeVisible(true);
      } else if (!p30Ref.current && secs >= 1800) {
        p30Ref.current = true;
        markPrize30Shown(); setPrizeType('30min'); setPrizeVisible(true);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [lastSmokedAt]);

  const handleSmoke = () => {
    Animated.sequence([
      Animated.timing(tapScale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.spring(tapScale,  { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
    ]).start();
    smoke();
  };

  const progressPct = Math.min(count / limit, 1);
  const streak = computeStreak(history, !isOver && count <= limit);

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>

      {/* ── Scrollable info area ── */}
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={[s.headerEye,  { color: ac.main }]}>STOP SMOKING</Text>
            <Text style={[s.headerDate, { color: c.text  }]}>{formatDate()}</Text>
          </View>
          <TouchableOpacity onPress={toggle} style={[s.themeBtn, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={s.themeBtnText}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>

        {/* Timer */}
        {lastSmokedAt
          ? <TimerDisplay elapsed={elapsed} isDark={isDark} />
          : (
            <View style={[t.chip, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
              <Text style={t.icon}>⏱</Text>
              <Text style={[t.label, { color: c.textMuted }]}>Tap the button below to start tracking</Text>
            </View>
          )
        }

        {/* Main counter card */}
        <LinearGradient
          colors={isDark ? [c.card, ac.bg + '55'] : ['#FFFFFF', ac.bg]}
          style={s.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={[s.bigNumber, { color: ac.main }]}>{remaining}</Text>
          <Text style={[s.statusLabel, { color: c.textSub }]}>
            {isOver ? 'over your limit' : remaining === 0 ? 'limit reached!' : 'remaining today'}
          </Text>
          <Text style={[s.countDetail, { color: c.textMuted }]}>
            {count} smoked · {limit} daily limit
          </Text>

          {/* Progress bar */}
          <View style={[s.progressBg, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
            <View style={[s.progressFill, { width: `${progressPct * 100}%`, backgroundColor: ac.main, shadowColor: ac.main }]} />
          </View>
          <View style={s.progressLabels}>
            <Text style={[s.progressTick, { color: c.textMuted }]}>0</Text>
            <Text style={[s.progressTick, { color: c.textMuted }]}>{Math.round(limit / 2)}</Text>
            <Text style={[s.progressTick, { color: c.textMuted }]}>{limit}</Text>
          </View>
          {isOver && (
            <View style={s.overBadge}>
              <Text style={s.overBadgeText}>⚠️  {count - limit} over limit</Text>
            </View>
          )}
        </LinearGradient>

        {/* Streak */}
        {streak > 1 && (
          <View style={[s.streakRow, { backgroundColor: isDark ? '#1C1A00' : '#FFFBEB' }]}>
            <Text style={s.streakText}>🔥 {streak}-day streak within limit!</Text>
          </View>
        )}

        {/* Limit button */}
        <TouchableOpacity
          onPress={() => { setTempLimit(limit); setShowLimit(true); }}
          style={[s.limitBtn, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <Text style={[s.limitBtnText, { color: c.textSub }]}>
            Daily limit:{' '}
            <Text style={{ color: ac.main, fontWeight: '700' }}>{limit} cigarettes</Text>
            {'  ✎'}
          </Text>
        </TouchableOpacity>

      </ScrollView>

      {/* ── Fixed bottom: always-visible smoke button ── */}
      <View style={[s.bottomBar, { backgroundColor: c.bg, borderTopColor: c.border, paddingBottom: Math.max(insets.bottom, 8) + 4 }]}>
        {count > 0 && (
          <TouchableOpacity onPress={undo} style={s.undoBtn}>
            <Text style={[s.undoText, { color: c.textMuted }]}>↩  Undo last</Text>
          </TouchableOpacity>
        )}

        <Animated.View style={{ transform: [{ scale: Animated.multiply(tapScale, pulse) }] }}>
          <TouchableOpacity onPress={handleSmoke} activeOpacity={1} style={s.smokeBtnWrap}>
            <LinearGradient colors={ac.grad} style={s.smokeBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={s.smokeBtnEmoji}>🚬</Text>
              <Text style={s.smokeBtnText}>I Smoked One</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* ── Limit Modal ── */}
      <Modal visible={showLimit} transparent animationType="slide" onRequestClose={() => setShowLimit(false)}>
        <Pressable style={s.overlay} onPress={() => setShowLimit(false)}>
          <Pressable style={[s.sheet, { backgroundColor: c.card }]} onPress={() => {}}>
            <View style={[s.sheetHandle, { backgroundColor: c.border }]} />
            <Text style={[s.sheetTitle, { color: c.text }]}>Daily Cigarette Limit</Text>
            <Text style={[s.sheetSub, { color: c.textMuted }]}>How many per day is your goal?</Text>
            <View style={s.stepper}>
              <TouchableOpacity onPress={() => setTempLimit(v => Math.max(1, v - 1))} style={[s.stepBtn, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                <Text style={[s.stepBtnText, { color: c.text }]}>−</Text>
              </TouchableOpacity>
              <Text style={[s.stepValue, { color: ac.main }]}>{tempLimit}</Text>
              <TouchableOpacity onPress={() => setTempLimit(v => v + 1)} style={[s.stepBtn, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                <Text style={[s.stepBtnText, { color: c.text }]}>+</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={[s.saveBtn, { backgroundColor: ac.main }]} onPress={() => { setLimit(tempLimit); setShowLimit(false); }}>
              <Text style={s.saveBtnText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowLimit(false)} style={s.cancelBtn}>
              <Text style={[s.cancelBtnText, { color: c.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Prize Modal ── */}
      <PrizeModal visible={prizeVisible} type={prizeType} onDismiss={() => setPrizeVisible(false)} />
    </View>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1 },
  scroll: { padding: 22, paddingBottom: 12 },

  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  headerEye:  { fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  headerDate: { fontSize: 18, fontWeight: '700' },
  themeBtn:   { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  themeBtnText: { fontSize: 20 },

  card: { borderRadius: 28, padding: 26, marginBottom: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 6 },
  bigNumber:    { fontSize: 96, fontWeight: '900', letterSpacing: -4, lineHeight: 104 },
  statusLabel:  { fontSize: 17, marginTop: 2, marginBottom: 4 },
  countDetail:  { fontSize: 13, marginBottom: 20 },
  progressBg:   { width: '100%', height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 6 },
  progressFill: { height: 12, borderRadius: 6, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 6, elevation: 0 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  progressTick:   { fontSize: 11 },
  overBadge:     { marginTop: 12, backgroundColor: '#FEF2F2', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  overBadgeText: { fontSize: 13, color: '#B91C1C', fontWeight: '700' },

  streakRow: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 14, alignItems: 'center' },
  streakText: { fontSize: 14, color: '#B45309', fontWeight: '700' },

  limitBtn:    { borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 4, alignItems: 'center' },
  limitBtnText: { fontSize: 14 },

  // ── Fixed bottom bar ──
  bottomBar: {
    paddingHorizontal: 22,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  undoBtn:  { alignItems: 'center', paddingVertical: 6, marginBottom: 4 },
  undoText: { fontSize: 14, fontWeight: '500' },
  smokeBtnWrap: { borderRadius: 22, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
  smokeBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, gap: 10 },
  smokeBtnEmoji: { fontSize: 26 },
  smokeBtnText:  { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:   { borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 28, paddingBottom: 40 },
  sheetHandle:  { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 24 },
  sheetTitle:   { fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  sheetSub:     { fontSize: 14, textAlign: 'center', marginBottom: 32 },
  stepper:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 32, marginBottom: 32 },
  stepBtn:      { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  stepBtnText:  { fontSize: 30, fontWeight: '300' },
  stepValue:    { fontSize: 56, fontWeight: '900', minWidth: 90, textAlign: 'center' },
  saveBtn:      { borderRadius: 18, paddingVertical: 18, alignItems: 'center', marginBottom: 12 },
  saveBtnText:  { fontSize: 17, fontWeight: '700', color: '#fff' },
  cancelBtn:    { alignItems: 'center', paddingVertical: 12 },
  cancelBtnText: { fontSize: 15 },
});
