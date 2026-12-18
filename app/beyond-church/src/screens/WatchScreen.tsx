import React from 'react';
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
import { FontSize, FontWeight, Spacing, Radius } from '../theme';
import { useSermons } from '../hooks/useSermons';
import { formatDate } from '../services/youtube';

export default function WatchScreen() {
  const { colors } = useTheme();
  const { sermons, loading, error, reload } = useSermons();
  const styles = makeStyles(colors);

  const latest = sermons[0];
  const rest = sermons.slice(1, 30);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading && sermons.length > 0} onRefresh={reload} />}
    >
      {loading && sermons.length === 0 && (
        <ActivityIndicator style={{ marginTop: Spacing.xl }} color={colors.accent} />
      )}

      {error && sermons.length === 0 && (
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
            <Image source={{ uri: latest.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <Text style={styles.featuredPlay}>▶</Text>
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>LATEST</Text>
            </View>
          </View>
          <View style={styles.featuredMeta}>
            <Text style={[styles.featuredTitle, { color: colors.text }]}>{latest.title}</Text>
            <Text style={[styles.featuredSub, { color: colors.textSecondary }]}>
              {formatDate(latest.publishedAt)}
            </Text>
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
              {sermon.title}
            </Text>
            <Text style={[styles.sermonSub, { color: colors.textSecondary }]}>
              {formatDate(sermon.publishedAt)}
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      {sermons.length > 0 && (
        <TouchableOpacity onPress={() => Linking.openURL('https://www.youtube.com/c/BeyondChurch')}>
          <Text style={[styles.moreNote, { color: colors.accent }]}>See everything on YouTube →</Text>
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
      height: 200,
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
      width: 80,
      height: 56,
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
