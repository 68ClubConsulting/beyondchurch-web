import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import { useTheme } from '../hooks/useTheme';
import { FontSize, FontWeight, Spacing, Radius } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

export default function EventDetailScreen({ route }: Props) {
  const { event } = route.params;
  const { colors } = useTheme();

  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  const dateLine = start.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const timeLine = event.allDay
    ? 'All day'
    : `${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} – ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;

  // Signup button only when the event actually has registration.
  // Opens in a browser sheet inside the app, so people come straight back when done.
  const signupUrl = event.registrationUrl;
  const mapsUrl = event.location ? `https://maps.apple.com/?q=${encodeURIComponent(event.location)}` : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: Spacing.xxl }}>
      {event.imageUrl && <Image source={{ uri: event.imageUrl }} style={styles.image} resizeMode="cover" />}
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]}>{event.name}</Text>
        <Text style={[styles.line, { color: colors.text }]}>{dateLine}</Text>
        <Text style={[styles.line, { color: colors.textSecondary }]}>
          {timeLine}
          {event.recurrence ? ` · ${event.recurrence}` : ''}
        </Text>
        {event.location && (
          <TouchableOpacity disabled={!mapsUrl} onPress={() => mapsUrl && Linking.openURL(mapsUrl)}>
            <Text style={[styles.line, { color: colors.accent }]}>{event.location}</Text>
          </TouchableOpacity>
        )}

        {signupUrl && (
          <TouchableOpacity style={[styles.button, { backgroundColor: colors.accent }]} onPress={() => WebBrowser.openBrowserAsync(signupUrl)}>
            <Text style={[styles.buttonText, { color: colors.accentText }]}>Sign Up</Text>
          </TouchableOpacity>
        )}

        {(event.description || event.summary) && (
          <Text style={[styles.description, { color: colors.textSecondary }]}>{event.description || event.summary}</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 16 / 9 },
  body: { padding: Spacing.md, gap: 6 },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.black, marginBottom: 4 },
  line: { fontSize: FontSize.base },
  button: { marginTop: Spacing.md, paddingVertical: 12, borderRadius: Radius.full, alignItems: 'center' },
  buttonText: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  description: { fontSize: FontSize.base, lineHeight: 22, marginTop: Spacing.md },
});
