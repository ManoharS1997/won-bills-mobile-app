import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Alert } from "react-native";

class NotificationService {
  async requestPermissions() {
    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        Alert.alert("Failed to get push token for push notification!");
        return;
      }
    } else {
      Alert.alert("Must use physical device for Push Notifications");
    }
  }

  async getExpoPushToken() {
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    return token;
  }

  async sendLocalNotification(title: any, body: any, data = {}) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: "default",
        data,
      },
      trigger: null,
    });
  }

  listenForNotifications() {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    Notifications.addNotificationReceivedListener(() => {});

    Notifications.addNotificationResponseReceivedListener(() => {});
  }
}

export default new NotificationService();
