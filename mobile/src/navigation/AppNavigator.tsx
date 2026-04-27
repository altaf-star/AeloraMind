import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { theme } from "../theme/colors";

import { HomeScreen } from "../screens/HomeScreen";
import { GuidedCheckinScreen } from "../screens/GuidedCheckinScreen";
import { MoodScreen } from "../screens/MoodScreen";
import { JournalListScreen } from "../screens/JournalListScreen";
import { JournalEditorScreen } from "../screens/JournalEditorScreen";
import { JournalDetailScreen } from "../screens/JournalDetailScreen";
import { InsightsScreen } from "../screens/InsightsScreen";
import { SelfHelpScreen } from "../screens/SelfHelpScreen";
import { BreathingScreen } from "../screens/BreathingScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { PrivacyScreen } from "../screens/PrivacyScreen";
import { TrustedContactScreen } from "../screens/TrustedContactScreen";

export type AppStackParamList = {
  Tabs: undefined;
  Checkin: undefined;
  JournalEditor: { entryId?: string } | undefined;
  JournalDetail: { entryId: string };
  SelfHelp: undefined;
  Breathing: undefined;
  Settings: undefined;
  Privacy: undefined;
  TrustedContact: undefined;
  Crisis: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator();

const TabNavigator: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: theme.accent,
      tabBarInactiveTintColor: theme.textMuted,
      tabBarStyle: {
        backgroundColor: theme.surface,
        borderTopColor: theme.border,
        height: 64,
        paddingBottom: 8,
        paddingTop: 8,
      },
      tabBarIcon: ({ color, size }) => {
        const map: Record<string, keyof typeof Ionicons.glyphMap> = {
          Home: "home-outline",
          Mood: "happy-outline",
          Journal: "book-outline",
          Insights: "bar-chart-outline",
        };
        return <Ionicons name={map[route.name] ?? "ellipse"} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Mood" component={MoodScreen} />
    <Tab.Screen name="Journal" component={JournalListScreen} />
    <Tab.Screen name="Insights" component={InsightsScreen} />
  </Tab.Navigator>
);

export const AppNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
    <Stack.Screen name="Tabs" component={TabNavigator} />
    <Stack.Screen name="Checkin" component={GuidedCheckinScreen} options={{ animation: "fade" }} />
    <Stack.Screen name="JournalEditor" component={JournalEditorScreen} />
    <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
    <Stack.Screen name="SelfHelp" component={SelfHelpScreen} />
    <Stack.Screen name="Breathing" component={BreathingScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="Privacy" component={PrivacyScreen} />
    <Stack.Screen name="TrustedContact" component={TrustedContactScreen} />
    <Stack.Screen name="Crisis" component={TrustedContactScreen} />
  </Stack.Navigator>
);
