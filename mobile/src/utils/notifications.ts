import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/**
 * Schedules a gentle daily reminder to log mood. Idempotent: cancels any
 * existing Aelora reminders before re-scheduling so toggling works cleanly.
 */
const REMINDER_ID = "aelora.daily-mood-reminder";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  const ask = await Notifications.requestPermissionsAsync();
  return ask.granted;
}

export async function scheduleDailyMoodReminder(hour = 20, minute = 0): Promise<string | null> {
  if (!(await ensureNotificationPermission())) return null;
  await cancelDailyMoodReminder();

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("aelora-reminders", {
      name: "Aelora reminders",
      importance: Notifications.AndroidImportance.LOW,
      vibrationPattern: [0, 0],
      sound: undefined,
    });
  }

  return Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: "How are you feeling?",
      body: "A 10-second mood check-in keeps your patterns honest.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour,
      minute,
      repeats: true,
      channelId: Platform.OS === "android" ? "aelora-reminders" : undefined,
    },
  });
}

export async function cancelDailyMoodReminder(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
  } catch {
    /* no-op — id may not exist */
  }
}
