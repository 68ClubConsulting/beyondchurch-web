import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { FontSize, FontWeight } from '../theme';

import HomeScreen from '../screens/HomeScreen';
import WatchScreen from '../screens/WatchScreen';
import GrowScreen from '../screens/GrowScreen';
import GiveScreen from '../screens/GiveScreen';
import ConnectScreen from '../screens/ConnectScreen';
import SettingsScreen from '../screens/SettingsScreen';
import EventDetailScreen from '../screens/EventDetailScreen';
import GrowDayScreen from '../screens/GrowDayScreen';
import type { ChurchEvent } from '../services/events';
import type { GrowContent } from '../services/grow';

export type RootTabParamList = {
  Home: undefined;
  Watch: undefined;
  Grow: undefined;
  Give: undefined;
  Connect: undefined;
};

export type RootStackParamList = {
  Tabs: undefined;
  Settings: undefined;
  EventDetail: { event: ChurchEvent };
  GrowDay: { content: GrowContent; index: number };
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof RootTabParamList, { active: IconName; inactive: IconName }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Watch: { active: 'play-circle', inactive: 'play-circle-outline' },
  Grow: { active: 'book', inactive: 'book-outline' },
  Give: { active: 'heart', inactive: 'heart-outline' },
  Connect: { active: 'people', inactive: 'people-outline' },
};

function Tabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: {
          fontWeight: FontWeight.black,
          fontSize: FontSize.md,
          color: colors.text,
        },
        headerShadowVisible: false,
        headerRight: () => (
          <TouchableOpacity
            accessibilityLabel="Settings"
            style={{ paddingHorizontal: 16 }}
            onPress={() =>
              navigation
                .getParent<NativeStackNavigationProp<RootStackParamList>>()
                ?.navigate('Settings')
            }
          >
            <Ionicons name="settings-outline" size={22} color={colors.text} />
          </TouchableOpacity>
        ),
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: FontSize.xs,
          fontWeight: FontWeight.semibold,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name as keyof RootTabParamList];
          const iconName = focused ? icons.active : icons.inactive;
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Beyond Church', tabBarLabel: 'Home' }} />
      <Tab.Screen name="Watch" component={WatchScreen} options={{ title: 'Messages' }} />
      <Tab.Screen name="Grow" component={GrowScreen} options={{ title: 'Grow' }} />
      <Tab.Screen name="Give" component={GiveScreen} options={{ title: 'Give', headerShown: false }} />
      <Tab.Screen name="Connect" component={ConnectScreen} options={{ title: 'Connect' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { colors, isDark } = useTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: 'Settings',
            headerStyle: { backgroundColor: colors.surface },
            headerTitleStyle: { color: colors.text },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="GrowDay"
          component={GrowDayScreen}
          options={{
            title: 'Grow',
            headerStyle: { backgroundColor: colors.surface },
            headerTitleStyle: { color: colors.text },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="EventDetail"
          component={EventDetailScreen}
          options={{
            title: 'Event',
            headerStyle: { backgroundColor: colors.surface },
            headerTitleStyle: { color: colors.text },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
