import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { Platform, Pressable, StyleSheet, Text } from "react-native";
import { toDateValue } from "./dates";

type Mode = "date" | "datetime";
type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  mode?: Mode;
  minimumDate?: Date;
  maximumDate?: Date;
};

const pad = (value: number) => String(value).padStart(2, "0");

function toInputValue(date: Date | null | undefined, mode: Mode) {
  if (!date) return "";
  if (mode === "date") return toDateValue(date);
  return `${toDateValue(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DateField({
  label,
  value,
  onChange,
  mode = "date",
  minimumDate,
  maximumDate,
}: Props) {
  if (Platform.OS === "web") {
    return (
      <input
        type={mode === "date" ? "date" : "datetime-local"}
        aria-label={label}
        value={toInputValue(value, mode)}
        min={toInputValue(minimumDate, mode) || undefined}
        max={toInputValue(maximumDate, mode) || undefined}
        onChange={(event) => {
          const text = event.currentTarget.value;
          const date = new Date(mode === "date" ? `${text}T00:00` : text);
          if (!Number.isNaN(date.getTime())) onChange(date);
        }}
        style={webInputStyle}
      />
    );
  }

  if (Platform.OS === "ios") {
    return (
      <DateTimePicker
        value={value ?? new Date()}
        mode={mode}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        onChange={(event, date) => {
          if (event.type === "set" && date) onChange(date);
        }}
      />
    );
  }

  // Android has no combined date and time picker, so ask for the time after the date.
  function openAndroidPicker() {
    DateTimePickerAndroid.open({
      value: value ?? new Date(),
      mode: "date",
      minimumDate,
      maximumDate,
      onChange: (event, date) => {
        if (event.type !== "set" || !date) return;
        if (mode === "date") {
          onChange(date);
          return;
        }
        DateTimePickerAndroid.open({
          value: date,
          mode: "time",
          is24Hour: true,
          onChange: (timeEvent, dateWithTime) => {
            if (timeEvent.type === "set" && dateWithTime) onChange(dateWithTime);
          },
        });
      },
    });
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={openAndroidPicker}
      style={styles.field}
    >
      <Text style={value ? styles.value : styles.placeholder}>
        {value ? toInputValue(value, mode).replace("T", " ") : "Choose a date"}
      </Text>
    </Pressable>
  );
}

const webInputStyle = {
  boxSizing: "border-box" as const,
  width: "100%",
  backgroundColor: "#fff",
  border: "1px solid #99f6e4",
  borderRadius: 8,
  padding: 15,
  marginBottom: 12,
  fontSize: 16,
};
const styles = StyleSheet.create({
  field: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 15,
    marginBottom: 12,
  },
  value: { color: "#134e4a", fontSize: 16 },
  placeholder: { color: "#64748b", fontSize: 16 },
});
