import type { AgendaItem, FormValues } from "./types";

export const DEFAULT_AGENDA: AgendaItem[] = [
  { id: 1, time: "17:00", text: "Pizza og mingling" },
  { id: 2, time: "17:30", text: "Presentasjon" },
  { id: 3, time: "18:30+", text: "Mingling og diskusjoner" },
];

export const DEFAULT_VALUES: FormValues = {
  date: "2026-01-01",
  time: "17:00",
  location: "Habitat Craftbar",
  speaker: "",
  title: "",
  description: "",
  eventUrl: "",
};

export const DEFAULT_SPONSOR_LOGO = "/tdc-logo.svg";
export const NORWEGIAN_DAYS = [
  "søndag",
  "mandag",
  "tirsdag",
  "onsdag",
  "torsdag",
  "fredag",
  "lørdag",
];
