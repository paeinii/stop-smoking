import React from 'react';
import {
  Modal, View, Text, TouchableOpacity, Pressable,
  ScrollView, StyleSheet, useWindowDimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getColors } from '../theme/colors';
import { DayRecord } from '../hooks/useSmokingData';

export interface DayDetailData extends DayRecord {
  // smokeTimes is already required in DayRecord
}

interface Props {
  day: DayDetailData | null;
  onClose: () => void;
}

function fullDate(dateStr: string) {
  if (dateStr === 'today') {
    return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const PERIOD_NAMES = ['Night', 'Morning', 'Noon', 'Afternoon', 'Evening', 'Late'];

// ── Timeline ────────────────────────────────────────────────────────────────
function Timeline({ times, trackWidth, color, isDark }: {
  times: number[]; trackWidth: number; color: string; isDark: boolean;
}) {
  const c = getColors(isDark);
  return (
    <View>
      {/* Hour labels */}
      <View style={tl.labelRow}>
        {['0h', '6h', '12h', '18h', '24h'].map(l => (
          <Text key={l} style={[tl.label, { color: c.textMuted }]}>{l}</Text>
        ))}
      </View>

      {/* Track */}
      <View style={{ width: trackWidth, height: 44, position: 'relative' }}>
        {/* Guide line */}
        <View style={[tl.line, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }]} />

        {/* Dots */}
        {times.map((ts, i) => {
          const d   = new Date(ts);
          const min = d.getHours() * 60 + d.getMinutes();
          const x   = (min / 1440) * trackWidth;
          return (
            <View
              key={i}
              style={[tl.dot, { left: x - 6, backgroundColor: color }]}
            />
          );
        })}
      </View>

      {/* Time labels under dense clusters (only when ≤ 8 smokes) */}
      {times.length <= 8 && (
        <View style={{ width: trackWidth, height: 18, position: 'relative' }}>
          {times.map((ts, i) => {
            const d   = new Date(ts);
            const min = d.getHours() * 60 + d.getMinutes();
            const x   = (min / 1440) * trackWidth;
            return (
              <Text key={i} style={[tl.timeLabel, { left: x - 14, color: c.textMuted }]}>
                {fmtTime(ts)}
              </Text>
            );
          })}
        </View>
      )}
    </View>
  );
}
const tl = StyleSheet.create({
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  label:    { fontSize: 10 },
  line:     { position: 'absolute', left: 0, right: 0, top: 21, height: 2, borderRadius: 1 },
  dot:      { position: 'absolute', top: 16, width: 12, height: 12, borderRadius: 6 },
  timeLabel:{ position: 'absolute', fontSize: 8, width: 28, textAlign: 'center' },
});

// ── Bar chart by 4-hour period ───────────────────────────────────────────────
function PeriodChart({ times, color, isDark }: { times: number[]; color: string; isDark: boolean }) {
  const c = getColors(isDark);
  const blocks = Array(6).fill(0) as number[];
  times.forEach(ts => { blocks[Math.floor(new Date(ts).getHours() / 4)]++; });
  const maxVal = Math.max(...blocks, 1);
  const peak   = blocks.indexOf(Math.max(...blocks));

  return (
    <View>
      <View style={bc.barsRow}>
        {blocks.map((count, i) => {
          const barH   = count > 0 ? (count / maxVal) * 72 + 8 : 4;
          const isPeak = i === peak && count > 0;
          return (
            <View key={i} style={bc.col}>
              {count > 0 && (
                <Text style={[bc.countLabel, { color: isPeak ? color : c.textSub }]}>{count}</Text>
              )}
              <View style={[bc.bar, { height: barH, backgroundColor: isPeak ? color : color + '55' }]} />
              <Text style={[bc.periodName, { color: c.textMuted }]}>{PERIOD_NAMES[i]}</Text>
            </View>
          );
        })}
      </View>
      {blocks[peak] > 0 && (
        <Text style={[bc.insight, { color: c.textSub }]}>
          📊  Most cigarettes during {PERIOD_NAMES[peak].toLowerCase()} ({blocks[peak]})
        </Text>
      )}
    </View>
  );
}
const bc = StyleSheet.create({
  barsRow:    { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 4 },
  col:        { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  countLabel: { fontSize: 11, fontWeight: '700' },
  bar:        { width: '75%', borderRadius: 5, minHeight: 4 },
  periodName: { fontSize: 9, textAlign: 'center' },
  insight:    { fontSize: 13, marginTop: 12, fontStyle: 'italic' },
});

// ── Smoke log list ───────────────────────────────────────────────────────────
function SmokeLog({ times, isDark }: { times: number[]; isDark: boolean }) {
  const c = getColors(isDark);
  return (
    <View style={[lg.wrap, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
      {times.map((ts, i) => {
        const gapMin = i > 0 ? Math.round((ts - times[i - 1]) / 60000) : null;
        const gapColor = gapMin !== null && gapMin >= 60 ? '#F59E0B' : gapMin !== null && gapMin >= 30 ? '#22C55E' : c.textMuted;
        return (
          <View key={i} style={[lg.row, { borderBottomColor: c.border }]}>
            <Text style={[lg.num, { color: c.textMuted }]}>#{i + 1}</Text>
            <Text style={[lg.time, { color: c.text }]}>{fmtTime(ts)}</Text>
            {gapMin !== null && (
              <Text style={[lg.gap, { color: gapColor }]}>
                +{gapMin >= 60 ? `${Math.floor(gapMin / 60)}h ${gapMin % 60}m` : `${gapMin}m`} gap
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}
const lg = StyleSheet.create({
  wrap: { borderRadius: 16, overflow: 'hidden' },
  row:  { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 11, borderBottomWidth: 1, gap: 12 },
  num:  { fontSize: 12, width: 26 },
  time: { fontSize: 15, fontWeight: '600', flex: 1 },
  gap:  { fontSize: 12, fontWeight: '500' },
});

// ── Main DayDetail modal ─────────────────────────────────────────────────────
export function DayDetail({ day, onClose }: Props) {
  const { isDark } = useTheme();
  const c = getColors(isDark);
  const { width } = useWindowDimensions();

  if (!day) return null;

  const over        = day.smoked > day.limit;
  const statusColor = over ? '#EF4444' : '#22C55E';
  const times       = day.smokeTimes ?? [];
  // track width = screen - sheet padding (24×2) - section padding (16×2)
  const trackWidth  = width - 80;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={d.overlay} onPress={onClose}>
        <Pressable style={[d.sheet, { backgroundColor: c.card }]} onPress={() => {}}>
          <View style={[d.handle, { backgroundColor: c.border }]} />

          {/* Header */}
          <Text style={[d.title, { color: c.text }]}>{fullDate(day.date)}</Text>
          <View style={d.headerRow}>
            <Text style={[d.headerSub, { color: c.textSub }]}>{day.smoked} smoked · {day.limit} limit</Text>
            <View style={[d.badge, { backgroundColor: statusColor + '1A' }]}>
              <Text style={[d.badgeText, { color: statusColor }]}>
                {over ? `+${day.smoked - day.limit} over` : day.smoked === day.limit ? 'exact' : `−${day.limit - day.smoked} saved`}
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
            {times.length === 0 ? (
              <Text style={[d.noData, { color: c.textMuted }]}>
                ⏱  Detailed time data not available for this day.{'\n'}
                Time tracking started with the latest update.
              </Text>
            ) : (
              <>
                {/* Timeline */}
                <Text style={[d.section, { color: c.textMuted }]}>TIMELINE</Text>
                <View style={[d.block, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                  <Timeline times={times} trackWidth={trackWidth} color={statusColor} isDark={isDark} />
                </View>

                {/* Period chart */}
                <Text style={[d.section, { color: c.textMuted }]}>BY TIME OF DAY</Text>
                <View style={[d.block, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                  <PeriodChart times={times} color={statusColor} isDark={isDark} />
                </View>

                {/* Smoke log */}
                <Text style={[d.section, { color: c.textMuted }]}>SMOKE LOG</Text>
                <SmokeLog times={times} isDark={isDark} />
              </>
            )}
          </ScrollView>

          <TouchableOpacity
            onPress={onClose}
            style={[d.closeBtn, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}
          >
            <Text style={[d.closeBtnText, { color: c.textSub }]}>Close</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const d = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet:   { borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 28, maxHeight: '92%' },
  handle:  { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },

  title:     { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 },
  headerSub: { fontSize: 14 },
  badge:     { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 13, fontWeight: '700' },

  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginBottom: 10, marginTop: 2 },
  block:   { borderRadius: 16, padding: 16, marginBottom: 20 },
  noData:  { fontSize: 14, textAlign: 'center', lineHeight: 22, paddingVertical: 24, color: '#94A3B8' },

  closeBtn:     { borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  closeBtnText: { fontSize: 16, fontWeight: '600' },
});
