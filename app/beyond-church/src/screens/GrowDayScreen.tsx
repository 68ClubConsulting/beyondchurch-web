import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { bibleUrl, doneKey, loadDone, setDone } from '../services/grow';
import { FontSize, FontWeight, Spacing, Radius } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'GrowDay'>;

export default function GrowDayScreen({ route, navigation }: Props) {
  const { content, index } = route.params;
  const { colors } = useTheme();
  const week = content.week!;
  const day = week.days[index];
  const next = week.days[index + 1];
  const key = doneKey(week.id, day.day);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    loadDone().then((all) => setIsDone(!!all[key]));
  }, [key]);

  const toggle = async () => {
    const all = await setDone(key, !isDone);
    setIsDone(!!all[key]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.eyebrow, { color: colors.accent }]}>
        DAY {day.day} OF {week.days.length} · {day.weekday.toUpperCase()}
      </Text>
      <Text style={[styles.title, { color: colors.text }]}>{day.title}</Text>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>{week.title}</Text>

      <View style={[styles.readingCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>TODAY'S READING</Text>
        {day.readings.map((r) => (
          <View key={r.ref} style={{ gap: 10 }}>
            <Text style={[styles.ref, { color: colors.text }]}>{r.label}</Text>
            <TouchableOpacity
              style={[styles.primary, { backgroundColor: colors.accent }]}
              onPress={() => WebBrowser.openBrowserAsync(bibleUrl(r.ref, content.bibleVersion))}
              accessibilityRole="link"
              accessibilityLabel={`Read ${r.label} in the Bible App`}
            >
              <Text style={[styles.primaryText, { color: colors.accentText }]}>Read in the Bible App</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.accentText} style={{ transform: [{ rotate: '-45deg' }] }} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={{ gap: 16 }}>
        {day.body.map((p, i) => (
          <Text key={i} style={[styles.body, { color: colors.text }]}>{p}</Text>
        ))}
      </View>

      <View style={[styles.actionBlock, { borderTopColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.accent }]}>TODAY</Text>
        <Text style={[styles.body, { color: colors.text }]}>{day.action}</Text>
      </View>

      <TouchableOpacity
        style={[styles.secondary, { borderColor: isDone ? colors.accent : colors.border }]}
        onPress={toggle}
        accessibilityRole="button"
      >
        {isDone && <Ionicons name="checkmark" size={18} color={colors.accent} />}
        <Text style={[styles.secondaryText, { color: isDone ? colors.accent : colors.text }]}>
          {isDone ? `Day ${day.day} complete` : `Mark Day ${day.day} complete`}
        </Text>
      </TouchableOpacity>

      {next && (
        <TouchableOpacity onPress={() => navigation.replace('GrowDay', { content, index: index + 1 })} accessibilityRole="button">
          <Text style={[styles.next, { color: colors.textSecondary }]}>
            Next · {next.title} · {next.readings.map((r) => r.label).join('; ')}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingBottom: Spacing.xxl, gap: 22 },
  eyebrow: { fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.6 },
  title: { fontSize: 30, fontWeight: FontWeight.black, marginTop: -14, lineHeight: 35 },
  sub: { fontSize: FontSize.sm, marginTop: -16 },
  readingCard: { borderRadius: 16, padding: 18, gap: 12 },
  label: { fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.6 },
  ref: { fontSize: 20, fontWeight: FontWeight.bold },
  primary: { minHeight: 48, borderRadius: Radius.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryText: { fontSize: 15, fontWeight: FontWeight.bold },
  body: { fontSize: FontSize.base, lineHeight: 25 },
  actionBlock: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 20, gap: 8 },
  secondary: { minHeight: 48, borderRadius: Radius.full, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondaryText: { fontSize: 15, fontWeight: FontWeight.semibold },
  next: { fontSize: FontSize.sm, textAlign: 'center', paddingVertical: 8 },
});
