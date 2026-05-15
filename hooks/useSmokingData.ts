import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@smokes_v3';

export interface DayRecord {
  date: string;
  smoked: number;
  limit: number;
  smokeTimes: number[]; // Unix timestamps of each smoke
}

interface Data {
  limit: number;
  date: string;
  count: number;
  history: DayRecord[];
  lastSmokedAt: number | null;
  prize30Shown: boolean;
  prize60Shown: boolean;
  todaySmokeTimes: number[];
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

const DEFAULT: Data = {
  limit: 10,
  date: todayStr(),
  count: 0,
  history: [],
  lastSmokedAt: null,
  prize30Shown: false,
  prize60Shown: false,
  todaySmokeTimes: [],
};

export function useSmokingData() {
  const [data, setData] = useState<Data>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const saved: Data = JSON.parse(raw);
        const today = todayStr();
        if (saved.date !== today) {
          const archived: DayRecord = {
            date: saved.date,
            smoked: saved.count,
            limit: saved.limit,
            smokeTimes: saved.todaySmokeTimes || [],
          };
          const next: Data = {
            ...DEFAULT,
            limit: saved.limit,
            date: today,
            history: [archived, ...saved.history],
          };
          await AsyncStorage.setItem(KEY, JSON.stringify(next));
          setData(next);
        } else {
          setData({ ...DEFAULT, ...saved });
        }
      }
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (next: Data) => {
    setData(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const smoke = useCallback(() => {
    const now = Date.now();
    persist({
      ...data,
      count: data.count + 1,
      lastSmokedAt: now,
      prize30Shown: false,
      prize60Shown: false,
      todaySmokeTimes: [...(data.todaySmokeTimes ?? []), now],
    });
  }, [data, persist]);

  const undo = useCallback(() => {
    if (data.count > 0) {
      const times = [...(data.todaySmokeTimes ?? [])];
      times.pop();
      persist({
        ...data,
        count: data.count - 1,
        todaySmokeTimes: times,
        lastSmokedAt: times.length > 0 ? times[times.length - 1] : null,
      });
    }
  }, [data, persist]);

  const setLimit = useCallback((limit: number) => persist({ ...data, limit }), [data, persist]);

  const markPrize30Shown = useCallback(() => persist({ ...data, prize30Shown: true }), [data, persist]);
  const markPrize60Shown = useCallback(() => persist({ ...data, prize60Shown: true }), [data, persist]);

  return {
    ready,
    count: data.count,
    limit: data.limit,
    history: data.history,
    remaining: data.limit - data.count,
    isOver: data.limit - data.count < 0,
    lastSmokedAt: data.lastSmokedAt,
    prize30Shown: data.prize30Shown,
    prize60Shown: data.prize60Shown,
    todaySmokeTimes: data.todaySmokeTimes ?? [],
    smoke,
    undo,
    setLimit,
    markPrize30Shown,
    markPrize60Shown,
  };
}
