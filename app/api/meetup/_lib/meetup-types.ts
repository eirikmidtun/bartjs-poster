import type { MeetupPosterData } from "@/app/_lib/meetup";

export type { AgendaItem, MeetupPosterData } from "@/app/_lib/meetup";

export interface MeetupEvent {
  "@type"?: unknown;
  name?: unknown;
  title?: unknown;
  startDate?: unknown;
  dateTime?: unknown;
  location?: unknown;
  venue?: unknown;
  description?: unknown;
  eventUrl?: unknown;
  [key: string]: unknown;
}

export type MeetupServiceErrorStatus = 400 | 422 | 502;

export type MeetupServiceResult =
  | { ok: true; data: MeetupPosterData }
  | { ok: false; status: MeetupServiceErrorStatus; error: string };
