import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getColors } from './theme/colors';
import { useSmokingData } from './hooks/useSmokingData';
import HomeScreen from './screens/HomeScreen';
import HistoryScreen from './screens/HistoryScreen';

type Tab = 'home' | 'history';

function Root() {
  const [tab, setTab] = useState<Tab>('home');
  const { isDark } = useTheme();
  const c    = getColors(isDark);
  const data = useSmokingData();

  if (!data.ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  return (
    <View style={[s.root, { backgroundColor: c.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={s.screen}>
        {tab === 'home' ? (
          <HomeScreen
            count={data.count}
            limit={data.limit}
            remaining={data.remaining}
            isOver={data.isOver}
            lastSmokedAt={data.lastSmokedAt}
            prize30Shown={data.prize30Shown}
            prize60Shown={data.prize60Shown}
            smoke={data.smoke}
            undo={data.undo}
            setLimit={data.setLimit}
            markPrize30Shown={data.markPrize30Shown}
            markPrize60Shown={data.markPrize60Shown}
            history={data.history}
          />
        ) : (
          <HistoryScreen
            history={data.history}
            todayCount={data.count}
            todayLimit={data.limit}
            todaySmokeTimes={data.todaySmokeTimes}
          />
        )}
      </View>

      <View style={[s.tabBar, { backgroundColor: c.tabBg, borderTopColor: c.tabBorder }]}>
        <TabItem label="Today"   icon={tab === 'home'    ? '🏠' : '🏡'} active={tab === 'home'}    onPress={() => setTab('home')}    isDark={isDark} />
        <TabItem label="History" icon={tab === 'history' ? '📊' : '📉'} active={tab === 'history'} onPress={() => setTab('history')} isDark={isDark} />
      </View>
    </View>
  );
}

function TabItem({ label, icon, active, onPress, isDark }: {
  label: string; icon: string; active: boolean; onPress: () => void; isDark: boolean;
}) {
  const c = getColors(isDark);
  return (
    <TouchableOpacity style={s.tab} onPress={onPress} activeOpacity={0.7}>
      <Text style={s.tabIcon}>{icon}</Text>
      <Text style={[s.tabLabel, { color: active ? '#6366F1' : c.textMuted }]}>{label}</Text>
      {active && <View style={s.tabDot} />}
    </TouchableOpacity>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1 },
  screen: { flex: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingBottom: 6 },
  tab:    { flex: 1, alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  tabIcon:  { fontSize: 22, marginBottom: 2 },
  tabLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
  tabDot:   { position: 'absolute', bottom: 0, width: 24, height: 3, backgroundColor: '#6366F1', borderRadius: 2 },
});
