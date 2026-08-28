import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function scheduleAppointmentReminder(
  id: string,
  purpose: string,
  scheduledAt: string,
) {
  const date = new Date(scheduledAt);
  const reminderDate = new Date(date.getTime() - 24 * 60 * 60 * 1000);
  if (reminderDate <= new Date()) return;
  const permissions = await Notifications.getPermissionsAsync();
  if (permissions.status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    if (requested.status !== "granted") return;
  }
  await Notifications.scheduleNotificationAsync({
    identifier: `appointment-${id}`,
    content: {
      title: "ANC appointment reminder",
      body: `Your ${purpose} visit is tomorrow.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });
}
