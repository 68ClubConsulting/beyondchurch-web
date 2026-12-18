import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  Linking,
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import VideoThumb from '../components/VideoThumb';
import { FontSize, FontWeight, Spacing, Radius, BrandColors } from '../theme';
import { CONTENT } from '../data/content';
import { useSermons } from '../hooks/useSermons';
import { formatDate } from '../services/youtube';
import { useEvents } from '../hooks/useEvents';
import { useAppConfig } from '../hooks/useAppConfig';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { eventDateParts } from '../services/events';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { colors } = useTheme();
  const config = useAppConfig();
  const { sermons } = useSermons(config.sermonTabs[0]?.playlistId); // latest Sunday message, no livestreams
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const latest = sermons[0];
  const { events, loading: eventsLoading, error: eventsError, reload: reloadEvents } = useEvents();

  const styles = makeStyles(colors);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero — Latest Sermon (from YouTube) */}
      <View style={styles.heroCard}>
        <TouchableOpacity
          style={styles.heroThumb}
          activeOpacity={0.85}
          disabled={!latest}
          onPress={() => latest && Linking.openURL(latest.watchUrl)}
        >
          {latest && (
            <VideoThumb key={latest.id} large={latest.largeThumbnailUrl} small={latest.thumbnailUrl} />
          )}
          <Text style={styles.heroThumbLabel}>▶</Text>
        </TouchableOpacity>
        <View style={styles.heroMeta}>
          <Text style={styles.heroSeries}>LATEST MESSAGE</Text>
          <Text style={styles.heroTitle}>{latest ? latest.shortTitle : 'Loading…'}</Text>
          <Text style={styles.heroSpeaker}>
            {latest ? [latest.series, latest.speaker, formatDate(latest.publishedAt)].filter(Boolean).join(' · ') : ' '}
          </Text>
          <TouchableOpacity
            style={styles.watchBtn}
            disabled={!latest}
            onPress={() => latest && Linking.openURL(latest.watchUrl)}
          >
            <Text style={styles.watchBtnText}>Watch Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickRow}>
        {[
          { label: 'Give', icon: '💛' },
          { label: 'Events', icon: '📅' },
          { label: 'Connect', icon: '✉️' },
          { label: 'Groups', icon: '👥' },
        ].map((item) => (
          <TouchableOpacity key={item.label} style={styles.quickBtn}>
            <Text style={styles.quickIcon}>{item.icon}</Text>
            <Text style={[styles.quickLabel, { color: colors.textSecondary }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Upcoming Events — published PCO Calendar events via Netlify */}
      <Text style={styles.sectionHeader}>Upcoming</Text>
      {events.length === 0 && (
        <TouchableOpacity onPress={reloadEvents} disabled={eventsLoading}>
          <Text style={[styles.eventTime, { color: colors.textSecondary, marginHorizontal: Spacing.md, marginBottom: Spacing.md }]}>
            {eventsLoading
              ? 'Loading events…'
              : eventsError
              ? `Couldn't load events (${eventsError}). Tap to retry.`
              : 'No upcoming events posted yet. Tap to refresh.'}
          </Text>
        </TouchableOpacity>
      )}
      {events.slice(0, 5).map((ev) => {
        const d = eventDateParts(ev.startsAt);
        return (
          <TouchableOpacity
            key={ev.id}
            style={styles.eventRow}
            onPress={() => nav.navigate('EventDetail', { event: ev })}
          >
            <View style={[styles.eventDate, { backgroundColor: colors.accent }]}>
              <Text style={[styles.eventDateNum, { color: colors.accentText }]}>{d.day}</Text>
              <Text style={[styles.eventDateMon, { color: colors.accentText }]}>{d.month}</Text>
            </View>
            <View style={styles.eventInfo}>
              <Text style={[styles.eventTitle, { color: colors.text }]}>{ev.name}</Text>
              <Text style={[styles.eventTime, { color: colors.textSecondary }]}>
                {ev.allDay ? 'All day' : d.time}
                {ev.recurrence ? ` · ${ev.recurrence}` : ''}
                {ev.location ? ` · ${ev.location}` : ''}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Today's Devotional — stub */}
      <Text style={styles.sectionHeader}>Today's Devotional</Text>
      <TouchableOpacity style={[styles.devotCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.devotDate, { color: colors.accent }]}>
          November 21
        </Text>
        <Text style={[styles.devotTitle, { color: colors.text }]}>
          A Place to Land
        </Text>
        <Text style={[styles.devotScripture, { color: colors.textSecondary }]}>
          Psalm 23:1-3 · NLT
        </Text>
        <Text style={[styles.devotTeaser, { color: colors.textMuted }]}>
          "The Lord is my shepherd; I have all that I need..."
        </Text>
        <Text style={[styles.devotCta, { color: colors.accent }]}>
          Read Today's Devotional →
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { paddingBottom: Spacing.xxl },

    heroCard: {
      backgroundColor: colors.surface,
      marginHorizontal: Spacing.md,
      marginTop: Spacing.md,
      borderRadius: Radius.lg,
      overflow: 'hidden',
    },
    heroThumb: {
      width: '100%',
      aspectRatio: 16 / 9,
      backgroundColor: BrandColors.charcoal,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    heroThumbLabel: {
      color: '#fff',
      fontSize: 44,
      textShadowColor: 'rgba(0,0,0,0.5)',
      textShadowRadius: 8,
    },
    heroMeta: { padding: Spacing.md },
    heroSeries: {
      fontSize: FontSize.xs,
      fontWeight: FontWeight.bold,
      color: colors.accent,
      letterSpacing: 2,
      marginBottom: 4,
    },
    heroTitle: {
      fontSize: FontSize.xl,
      fontWeight: FontWeight.black,
      color: colors.text,
      marginBottom: 4,
    },
    heroSpeaker: { fontSize: FontSize.sm, color: colors.textSecondary, marginBottom: Spacing.md },
    watchBtn: {
      backgroundColor: colors.accent,
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: Radius.full,
      alignSelf: 'flex-start',
    },
    watchBtnText: { fontWeight: FontWeight.bold, color: colors.accentText, fontSize: FontSize.sm },

    quickRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.lg,
    },
    quickBtn: { alignItems: 'center', gap: 4 },
    quickIcon: { fontSize: 28 },
    quickLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },

    sectionHeader: {
      fontSize: FontSize.lg,
      fontWeight: FontWeight.black,
      color: colors.text,
      marginHorizontal: Spacing.md,
      marginBottom: Spacing.sm,
      marginTop: Spacing.sm,
    },

    eventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      gap: Spacing.md,
    },
    eventDate: {
      width: 48,
      height: 56,
      borderRadius: Radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    eventDateNum: { fontSize: FontSize.lg, fontWeight: FontWeight.black },
    eventDateMon: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
    eventInfo: { flex: 1 },
    eventTitle: { fontSize: FontSize.base, fontWeight: FontWeight.semibold },
    eventTime: { fontSize: FontSize.sm },

    devotCard: {
      marginHorizontal: Spacing.md,
      padding: Spacing.md,
      borderRadius: Radius.lg,
      borderWidth: 1,
      gap: 6,
    },
    devotDate: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
    devotTitle: { fontSize: FontSize.md, fontWeight: FontWeight.black },
    devotScripture: { fontSize: FontSize.sm },
    devotTeaser: { fontSize: FontSize.sm, fontStyle: 'italic' },
    devotCta: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, marginTop: 4 },
  });
