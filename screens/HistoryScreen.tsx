import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { getColors } from '../theme/colors';
import { DayRecord } from '../hooks/useSmokingData';
import { DayDetail, DayDetailData } from '../components/DayDetail';

interface Props {
  history: DayRecord[];
  todayCount: number;
  todayLimit: number;
  todaySmokeTimes: number[];
}

function shortDate(dateStr: string) {
  if (dateStr === 'today') return 'Today';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}

// ── Summary stats card ───────────────────────────────────────────────────────
function SummaryCard({ history, todayCount, todayLimit, isDark }: Props & { isDark: boolean }) {
  const c   = getColors(isDark);
  const all = [{ date: 'today', smoked: todayCount, limit: todayLimit, smokeTimes: [] }, ...history];
  const within = all.filter(d => d.smoked <= d.limit).length;
  const total  = all.reduce((s, d) => s + d.smoked, 0);
  const saved  = all.reduce((s, d) => s + Math.max(0, d.limit - d.smoked), 0);

  return (
    <View style={[sc.card, { backgroundColor: c.card }]}>
      <StatCell num={within} label={'days within\nlimit'}  color={c.text}   c={c} />
      <View style={[sc.div, { backgroundColor: c.border }]} />
      <StatCell num={total}  label={'total\nsmoked'}       color={c.text}   c={c} />
      <View style={[sc.div, { backgroundColor: c.border }]} />
      <StatCell num={saved}  label={'cigarettes\nsaved'}   color='#22C55E'  c={c} />
    </View>
  );
}
function StatCell({ num, label, color, c }: { num: number; label: string; color: string; c: ReturnType<typeof getColors> }) {
  return (
    <View style={sc.cell}>
      <Text style={[sc.num, { color }]}>{num}</Text>
      <Text style={[sc.label, { color: c.textMuted }]}>{label}</Text>
    </View>
  );
}
const sc = StyleSheet.create({
  card:  { flexDirection: 'row', borderRadius: 20, padding: 20, marginHorizontal: 22, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
  cell:  { flex: 1, alignItems: 'center' },
  num:   { fontSize: 28, fontWeight: '800' },
  label: { fontSize: 11, textAlign: 'center', marginTop: 3, lineHeight: 16 },
  div:   { width: 1, marginHorizontal: 8 },
});

// ── Day row ──────────────────────────────────────────────────────────────────
function DayRow({ item, onPress, isDark }: { item: DayRecord; onPress: () => void; isDark: boolean }) {
  const c     = getColors(isDark);
  const over  = item.smoked > item.limit;
  const diff  = Math.abs(item.smoked - item.limit);
  const color = over ? '#EF4444' : '#22C55E';
  const pct   = Math.min(item.smoked / item.limit, 1);
  const hasTimes = (item.smokeTimes?.length ?? 0) > 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[dr.row, { backgroundColor: c.card, borderColor: c.border }]}
    >
      <View style={[dr.dot, { backgroundColor: color }]} />
      <View style={dr.body}>
        <View style={dr.topRow}>
          <Text style={[dr.date, { color: c.text }]}>{shortDate(item.date)}</Text>
          <View style={dr.right}>
            <Text style={[dr.count, { color: c.textSub }]}>{item.smoked}/{item.limit}</Text>
            <View style={[dr.badge, { backgroundColor: color + '18' }]}>
              <Text style={[dr.badgeText, { color }]}>
                {over ? `+${diff} over` : diff === 0 ? 'exact' : `−${diff} saved`}
              </Text>
            </View>
            {hasTimes && <Text style={dr.chartIcon}>📊</Text>}
          </View>
        </View>
        <View style={[dr.track, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
          <View style={[dr.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
        </View>
      </View>
    </TouchableOpacity>
  );
}
const dr = StyleSheet.create({
  row:      { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  dot:      { width: 10, height: 10, borderRadius: 5, marginTop: 5, marginRight: 12 },
  body:     { flex: 1 },
  topRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  date:     { fontSize: 15, fontWeight: '600' },
  right:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  count:    { fontSize: 13, fontWeight: '500' },
  badge:    { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText:{ fontSize: 12, fontWeight: '700' },
  chartIcon:{ fontSize: 14 },
  track:    { height: 5, borderRadius: 3, overflow: 'hidden' },
  fill:     { height: 5, borderRadius: 3 },
});

// ── Screen ───────────────────────────────────────────────────────────────────
export default function HistoryScreen({ history, todayCount, todayLimit, todaySmokeTimes }: Props) {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const [selected, setSelected] = useState<DayDetailData | null>(null);

  const todayRow: DayDetailData = {
    date: 'today',
    smoked: todayCount,
    limit: todayLimit,
    smokeTimes: todaySmokeTimes,
  };

  const allRows: DayDetailData[] = [todayRow, ...history.map(h => ({ ...h, smokeTimes: h.smokeTimes ?? [] }))];

  return (
    <View style={[hs.container, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Text style={[hs.title, { color: c.text }]}>History</Text>

      <FlatList
        data={allRows}
        keyExtractor={item => item.date}
        ListHeaderComponent={
          <SummaryCard
            history={history}
            todayCount={todayCount}
            todayLimit={todayLimit}
            todaySmokeTimes={todaySmokeTimes}
            isDark={isDark}
          />
        }
        renderItem={({ item }) => (
          <DayRow item={item} onPress={() => setSelected(item)} isDark={isDark} />
        )}
        ListEmptyComponent={
          <View style={hs.empty}>
            <Text style={hs.emptyIcon}>📋</Text>
            <Text style={[hs.emptyText, { color: c.text }]}>No history yet</Text>
            <Text style={[hs.emptySub, { color: c.textMuted }]}>
              Come back tomorrow to see your first day recorded here.
            </Text>
          </View>
        }
        contentContainerStyle={hs.list}
        showsVerticalScrollIndicator={false}
      />

      <DayDetail day={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const hs = StyleSheet.create({
  container: { flex: 1 },
  title:     { fontSize: 28, fontWeight: '800', padding: 22, paddingBottom: 14 },
  list:      { paddingHorizontal: 22, paddingBottom: 32 },
  empty:     { alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptySub:  { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
