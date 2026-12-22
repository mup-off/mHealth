import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { authenticatedFetch } from "./api";
import { API_ENDPOINTS } from "./config/api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

type ReminderAppointment = {
  id: string;
  purpose: string;
  scheduledAt: string;
  status: string;
};

const identifierPrefix = "appointment-";
const reminderHours = [24, 2];

export async function cancelAppointmentReminders() {
  if (Platform.OS === "web") return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((item) => item.identifier.startsWith(identifierPrefix))
      .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)),
  );
}

// Replaces every appointment reminder on this device with ones that match the given
// appointments, so cancelled and rescheduled visits never leave an old reminder behind.
export async function syncAppointmentReminders(appointments: ReminderAppointment[]) {
  if (Platform.OS === "web") return;
  await cancelAppointmentReminders();

  const reminders = appointments
    .filter((item) => item.status === "scheduled" || item.status === "confirmed")
    .flatMap((item) =>
      reminderHours.map((hours) => ({
        identifier: `${identifierPrefix}${item.id}-${hours}h`,
        body: `Your ${item.purpose} visit is in ${hours} hours.`,
        date: new Date(new Date(item.scheduledAt).getTime() - hours * 60 * 60 * 1000),
      })),
    )
    .filter((reminder) => reminder.date > new Date());
  if (reminders.length === 0) return;

  const permissions = await Notifications.getPermissionsAsync();
  if (permissions.status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    if (requested.status !== "granted") return;
  }
  await Promise.all(
    reminders.map(({ identifier, body, date }) =>
      Notifications.scheduleNotificationAsync({
        identifier,
        content: { title: "ANC appointment reminder", body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
      }),
    ),
  );
}

// Loads the signed-in mother's appointments and updates her reminders.
export async function refreshAppointmentReminders() {
  if (Platform.OS === "web") return;
  const response = await authenticatedFetch(API_ENDPOINTS.appointments);
  if (!response.ok) return;
  await syncAppointmentReminders((await response.json()).appointments);
}
