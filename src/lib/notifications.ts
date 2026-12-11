import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * One local notification: "Weekly goal reached", shown right after the user
 * saves an activity that takes this week's total past their goal.
 * Local notifications need no server, so they work in Expo Go.
 */

// Show the banner even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Ask for permission (called once at startup). Android needs a notification
 * channel first; Expo Go already has one and rejects new ones, so we only
 * create ours in a real build of the app.
 */
export async function setupNotifications(): Promise<void> {
  try {
    if (Platform.OS === 'android' && !isRunningInExpoGo()) {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Stride',
        importance: AndroidImportance.HIGH,
      });
    }
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') await Notifications.requestPermissionsAsync();
  } catch (e) {
    console.warn('Notification setup failed', e);
  }
}

/** Show the "goal reached" notification immediately. */
export async function notifyGoalReached(weekMiles: number, goalMiles: number): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Weekly goal reached! 🎉',
      body: `You've covered ${weekMiles.toFixed(2)} mi this week (goal ${goalMiles} mi). Great work!`,
    },
    trigger: null, // null = show now
  });
}
