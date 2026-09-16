import { getBartJsMeetupUrl } from "./meetup-url";
import {
  createMeetupPosterData,
  parseMeetupEventPage,
} from "./meetup-parser";
import type { MeetupServiceResult } from "./meetup-types";

const INVALID_URL_ERROR = "URL-en må være et BartJS-arrangement på Meetup.";
const NOT_FOUND_ERROR = "Fant ikke Meetup-arrangementet.";
const MISSING_DATA_ERROR = "Fant ikke arrangementsdata på Meetup-siden.";
const FETCH_ERROR = "Kunne ikke hente Meetup-arrangementet.";

export async function getMeetupPosterData(
  requestedUrl: unknown,
): Promise<MeetupServiceResult> {
  const url = getBartJsMeetupUrl(requestedUrl);
  if (!url) {
    return { ok: false, status: 400, error: INVALID_URL_ERROR };
  }

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "BartJS-plakatgenerator/1.0" },
      next: { revalidate: 300 },
    });
    if (!response.ok) {
      return { ok: false, status: 502, error: NOT_FOUND_ERROR };
    }

    const eventHtml = await response.text();
    // Meetup's JSON-LD description is truncated. __NEXT_DATA__ contains the
    // complete Markdown description rendered on the event page.
    const event = parseMeetupEventPage(eventHtml);
    if (!event) {
      return { ok: false, status: 422, error: MISSING_DATA_ERROR };
    }

    return { ok: true, data: createMeetupPosterData(event, url) };
  } catch {
    return { ok: false, status: 502, error: FETCH_ERROR };
  }
}
