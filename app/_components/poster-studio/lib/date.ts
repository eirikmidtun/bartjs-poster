import { NORWEGIAN_DAYS } from "./constants";

export function formatDate(dateValue: string) {
  const [year, month, day] = dateValue.split("-").map(Number);
  if (!year || !month || !day) return { weekday: "DATO", day: "–", month: "–" };

  return {
    weekday:
      NORWEGIAN_DAYS[new Date(year, month - 1, day).getDay()].toUpperCase(),
    day: String(day).padStart(2, "0"),
    month: String(month).padStart(2, "0"),
  };
}
