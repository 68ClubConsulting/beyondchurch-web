import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useGrow } from '../hooks/useGrow';
import { doneKey, todayIndex } from '../services/grow';
import { FontSize, FontWeight, Spacing, Radius } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

export default function GrowScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { content, done, loading, error, reload } = useGrow();
  const week = content?.week ?? null;

  if (!content && loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const today = week ? todayIndex(week) : 0;
  const todayDay = week?.days[today];
  const openDay = (index: number) => week && content && navigation.navigate('GrowDay', { content, index });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.accent} />}
    >
      {!content && error && (
        <Text style={[styles.note, { color: colors.textSecondary }]}>Couldn't load Grow right now. Pull down to try again.</Text>
      )}

      {week && todayDay && (
        <>
          <Text style={[styles.eyebrow, { color: colors.accent }]}>THIS WEEK</Text>
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.surface }]}
            onPress={() => openDay(today)}
            accessibilityRole="button"
            accessibilityLabel={`Open day ${todayDay.day}, ${todayDay.title}`}
          >
            <Text style={[styles.cardMeta, { color: colors.textSecondary }]}>From Sunday's message · {week.message}</Text>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{week.title}</Text>
            <View style={styles.cardRow}>
              <Text style={[styles.cardDay, { color: colors.text }]}>
                Day {todayDay.day} · {todayDay.title}
              </Text>
              <View style={[styles.pill, { backgroundColor: colors.accent }]}>
                <Text style={[styles.pillText, { color: colors.accentText }]}>
                  {done[doneKey(week.id, todayDay.day)] ? 'Read again' : 'Start today'}
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={[styles.list, { backgroundColor: colors.surface }]}>
            {week.days.map((d, i) => {
              const isDone = !!done[doneKey(week.id, d.day)];
              const isToday = i === today;
              const ring = isDone || isToday ? colors.accent : colors.textMuted;
              return (
                <TouchableOpacity
                  key={d.day}
                  style={[styles.row, i < week.days.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}
                  onPress={() => openDay(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`Day ${d.day}, ${d.title}${isDone ? ', completed' : ''}`}
                >
                  <View style={[styles.circle, { borderColor: ring, backgroundColor: isDone ? colors.accent : 'transparent' }]}>
                    {isDone ? (
                      <Ionicons name="checkmark" size={14} color={colors.accentText} />
                    ) : (
                      <Text style={[styles.circleText, { color: ring }]}>{d.day}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowTitle, { color: colors.text }]}>{d.title}</Text>
                    <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                      {d.weekday.slice(0, 3)} · {d.readings.map((r) => r.label).join('; ')}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}

      {content?.yearPlan && (
        <>
          <Text style={[styles.eyebrow, { color: colors.textSecondary, marginTop: Spacing.lg }]}>READ THE BIBLE IN 2027</Text>
          <TouchableOpacity
            style={[styles.card, styles.planCard, { backgroundColor: colors.surface }]}
            onPress={() => content.yearPlan && WebBrowser.openBrowserAsync(content.yearPlan.url)}
            accessibilityRole="link"
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.planTitle, { color: colors.text }]}>{content.yearPlan.title}</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                {content.yearPlan.subtitle ?? 'Track your progress in the Bible App'}
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.text} style={{ transform: [{ rotate: '-45deg' }] }} />
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  note: { fontSize: FontSize.base, textAlign: 'center', marginTop: Spacing.xl },
  eyebrow: { fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.6, marginBottom: Spacing.sm },
  card: { borderRadius: 16, padding: 18, gap: 8, marginBottom: Spacing.sm },
  cardMeta: { fontSize: FontSize.sm },
  cardTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, lineHeight: 27 },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, gap: 12 },
  cardDay: { fontSize: 14, fontWeight: FontWeight.semibold, flexShrink: 1 },
  pill: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: Radius.full },
  pillText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  list: { borderRadius: 16, paddingHorizontal: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: 56 },
  circle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  circleText: { fontSize: 12, fontWeight: FontWeight.bold },
  rowTitle: { fontSize: 15, fontWeight: FontWeight.semibold },
  rowSub: { fontSize: 12, marginTop: 2 },
  planCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planTitle: { fontSize: 15, fontWeight: FontWeight.bold },
});
