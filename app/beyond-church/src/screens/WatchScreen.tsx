import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import VideoThumb from '../components/VideoThumb';
import { FontSize, FontWeight, Spacing, Radius } from '../theme';
import { useSermons } from '../hooks/useSermons';
import { useAppConfig } from '../hooks/useAppConfig';
import { formatDate } from '../services/youtube';

export default function WatchScreen() {
  const { colors } = useTheme();
  const config = useAppConfig();
  const [tabIndex, setTabIndex] = useState(0);
  const [openSeries, setOpenSeries] = useState<string | null>(null); // playlistId of the series being viewed
  const tabs = [...config.sermonTabs, ...(config.series.length ? [{ label: 'Series', playlistId: '__series__' }] : [])];
  const tab = tabs[Math.min(tabIndex, tabs.length - 1)];
  const onSeriesTab = tab.playlistId === '__series__';
  const showSeriesList = onSeriesTab && !openSeries;
  const activePlaylist = onSeriesTab ? openSeries ?? undefined : tab.playlistId;
  const feed = useSermons(showSeriesList ? config.sermonTabs[0]?.playlistId : activePlaylist);
  const { loading, error, reload } = feed;
  const sermons = showSeriesList ? [] : feed.sermons;
  const openSeriesName = config.series.find((x) => x.playlistId === openSeries)?.name;
  const meta = (s: { series: string | null; speaker: string | null; publishedAt: string }) =>
    [s.series, s.speaker, formatDate(s.publishedAt)].filter(Boolean).join(' · ');
  const styles = makeStyles(colors);

  const latest = sermons[0];
  const rest = sermons.slice(1, 30);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading && sermons.length > 0} onRefresh={reload} />}
    >
      <View style={styles.filters}>
        {tabs.map((t, i) => {
          const active = i === tabIndex;
          return (
            <TouchableOpacity
              key={t.playlistId}
              onPress={() => {
                setTabIndex(i);
                setOpenSeries(null);
              }}
              style={[styles.filterChip, { backgroundColor: active ? colors.accent : colors.surface, borderColor: active ? colors.accent : colors.border }]}
            >
              <Text style={[styles.filterText, { color: active ? colors.accentText : colors.textSecondary }]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {showSeriesList &&
        config.series.map((sr) => (
          <TouchableOpacity
            key={sr.playlistId}
            style={[styles.sermonRow, { borderBottomColor: colors.border }]}
            onPress={() => setOpenSeries(sr.playlistId)}
          >
            <Text style={[styles.sermonTitle, { color: colors.text, flex: 1 }]}>{sr.name}</Text>
            <Text style={{ color: colors.textMuted, fontSize: FontSize.lg }}>›</Text>
          </TouchableOpacity>
        ))}

      {onSeriesTab && openSeries && (
        <TouchableOpacity onPress={() => setOpenSeries(null)} style={{ paddingHorizontal: Spacing.md, paddingTop: Spacing.md }}>
          <Text style={{ color: colors.accent, fontWeight: FontWeight.semibold }}>‹ All series</Text>
          <Text style={[styles.featuredTitle, { color: colors.text, marginTop: 4 }]}>{openSeriesName}</Text>
        </TouchableOpacity>
      )}

      {!showSeriesList && loading && sermons.length === 0 && (
        <ActivityIndicator style={{ marginTop: Spacing.xl }} color={colors.accent} />
      )}

      {!showSeriesList && error && sermons.length === 0 && (
        <TouchableOpacity onPress={reload} style={{ padding: Spacing.lg }}>
          <Text style={[styles.moreNote, { color: colors.textSecondary }]}>
            Couldn't load messages ({error}). Tap to try again.
          </Text>
        </TouchableOpacity>
      )}

      {latest && (
        <TouchableOpacity
          style={styles.featured}
          onPress={() => Linking.openURL(latest.watchUrl)}
          activeOpacity={0.85}
        >
          <View style={styles.featuredThumb}>
            <VideoThumb key={latest.id} large={latest.largeThumbnailUrl} small={latest.thumbnailUrl} />
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>LATEST</Text>
            </View>
          </View>
          <View style={styles.featuredMeta}>
            <Text style={[styles.featuredTitle, { color: colors.text }]}>{latest.shortTitle}</Text>
            <Text style={[styles.featuredSub, { color: colors.textSecondary }]}>{meta(latest)}</Text>
          </View>
        </TouchableOpacity>
      )}

      {rest.map((sermon) => (
        <TouchableOpacity
          key={sermon.id}
          style={[styles.sermonRow, { borderBottomColor: colors.border }]}
          onPress={() => Linking.openURL(sermon.watchUrl)}
        >
          <View style={styles.sermonThumb}>
            <Image source={{ uri: sermon.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          </View>
          <View style={styles.sermonMeta}>
            <Text style={[styles.sermonTitle, { color: colors.text }]} numberOfLines={2}>
              {sermon.shortTitle}
            </Text>
            <Text style={[styles.sermonSub, { color: colors.textSecondary }]} numberOfLines={1}>
              {meta(sermon)}
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      {(sermons.length > 0 || showSeriesList) && (
        <TouchableOpacity onPress={() => Linking.openURL(config.youtubeChannelUrl)}>
          <Text style={[styles.moreNote, { color: colors.accent }]}>Full archive on YouTube →</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { paddingBottom: Spacing.xxl },

    featured: {
      backgroundColor: colors.surface,
      marginHorizontal: Spacing.md,
      marginTop: Spacing.md,
      borderRadius: Radius.lg,
      overflow: 'hidden',
    },
    featuredThumb: {
      width: '100%',
      aspectRatio: 16 / 9,
      overflow: 'hidden',
      backgroundColor: '#0d0d1a',
      alignItems: 'center',
      justifyContent: 'center',
    },
    featuredPlay: { fontSize: 48, color: '#fff' },
    featuredBadge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: colors.accent,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: Radius.sm,
    },
    featuredBadgeText: {
      fontSize: FontSize.xs,
      fontWeight: FontWeight.bold,
      color: colors.accentText,
      letterSpacing: 1,
    },
    featuredMeta: { padding: Spacing.md },
    filters: { flexDirection: 'row', gap: 8, paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
    filterChip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: Radius.full, borderWidth: 1 },
    filterText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
    featuredSeries: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 2, marginBottom: 4 },
    featuredTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.black, marginBottom: 4 },
    featuredSub: { fontSize: FontSize.sm },


    sermonRow: {
      flexDirection: 'row',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      gap: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      alignItems: 'center',
    },
    sermonThumb: {
      width: 96,
      aspectRatio: 16 / 9,
      backgroundColor: '#1a1a2e',
      borderRadius: Radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      overflow: 'hidden',
    },
    sermonPlay: { fontSize: 20, color: '#fff' },
    sermonMeta: { flex: 1 },
    sermonSeries: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
    sermonTitle: { fontSize: FontSize.base, fontWeight: FontWeight.semibold },
    sermonSub: { fontSize: FontSize.xs },

    moreNote: {
      textAlign: 'center',
      fontSize: FontSize.xs,
      padding: Spacing.lg,
    },
  });
