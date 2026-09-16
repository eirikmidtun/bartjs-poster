import type {
  AgendaItem,
  MeetupEvent,
  MeetupPosterData,
} from "./meetup-types";

const PRESENTATION_MARKER_PATTERN =
  /^(?:[^A-Za-zÆØÅæøå0-9]*\s*)?(?:dagens\s+)?(?:presentasjon|presentation|foredrag)\s*:?\s*(.*)$/i;
const TITLE_SPEAKER_SEPARATOR_PATTERN = /\s+[-–—]\s+/g;
const AGENDA_MARKER_PATTERN = /\n\s*(?:\*{0,2}agenda|agenda)\s*(?:\*{0,2})/i;
const LEADING_PARENTHETICAL_PATTERN = /^(?:[*_~]+\s*)?\([\s\S]*?\)(?:\s*[*_~]+)?\s*/;

export function parseMeetupEventPage(html: string): MeetupEvent | null {
  return parseEmbeddedEvent(html) ?? parseJsonLd(html);
}

export function createMeetupPosterData(
  event: MeetupEvent,
  url: string,
): MeetupPosterData {
  const location = event.location ?? event.venue;
  const eventTitle = cleanText(event.name ?? event.title);
  const eventStartDate = event.startDate ?? event.dateTime;
  const locationText = getLocationText(location);
  const rawDescription = plainDescription(event.description);
  const presentation = extractPresentation(rawDescription, eventTitle);

  return {
    date:
      typeof eventStartDate === "string" ? eventStartDate.slice(0, 10) : "",
    time: formatTime(eventStartDate),
    location: cleanText(locationText),
    speaker: presentation.speaker,
    title: presentation.title || eventTitle,
    description: presentation.description,
    agenda: parseAgenda(rawDescription),
    eventUrl: typeof event.eventUrl === "string" ? event.eventUrl : url,
  };
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function cleanText(value: unknown) {
  return typeof value === "string"
    ? decodeHtml(
        value
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
      )
    : "";
}

function plainDescription(value: unknown) {
  return typeof value === "string"
    ? decodeHtml(
        value
          .replace(/<[^>]+>/g, " ")
          .replace(/\r/g, "")
          .trim(),
      )
    : "";
}

function parseJsonLd(html: string): MeetupEvent | null {
  const scripts = [
    ...html.matchAll(
      /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];

  for (const match of scripts) {
    try {
      const parsed: unknown = JSON.parse(match[1]);
      const candidates = Array.isArray(parsed)
        ? parsed
        : [
            parsed,
            ...getArrayProperty(parsed, "itemListElement"),
            ...getArrayProperty(parsed, "@graph"),
          ];
      const event = candidates.find(
        (item) =>
          isRecord(item) &&
          (item["@type"] === "Event" || item.startDate),
      );
      if (isRecord(event)) return event;
    } catch {
      // Meetup can include JSON-LD fragments that are not valid JSON.
    }
  }

  return null;
}

function parseEmbeddedEvent(html: string): MeetupEvent | null {
  const script = html.match(
    /<script[^>]+id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i,
  )?.[1];
  if (!script) return null;

  try {
    const parsed: unknown = JSON.parse(script);
    const event = getNestedProperty(parsed, ["props", "pageProps", "event"]);
    return isRecord(event) ? event : null;
  } catch {
    // Fall back to JSON-LD if Meetup changes or omits its page data.
    return null;
  }
}

function getLocationText(location: unknown) {
  if (typeof location === "string") return location;
  if (!isRecord(location)) return "";

  const address = location.address;
  const addressText =
    typeof address === "string"
      ? address
      : isRecord(address)
        ? address.streetAddress
        : undefined;
  const city =
    location.city ??
    (isRecord(address) ? address.addressLocality : undefined);

  return [location.name, addressText, city]
    .filter(
      (part): part is string =>
        typeof part === "string" && Boolean(part.trim()),
    )
    .join(", ");
}

function formatTime(startDate: unknown) {
  if (typeof startDate !== "string") return "";
  const date = new Date(startDate);
  return Number.isNaN(date.valueOf())
    ? ""
    : new Intl.DateTimeFormat("nb-NO", {
        hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Oslo",
    }).format(date);
}

function cleanDescriptionLine(line: string) {
  return line
    .replace(/\\([\\*_#-])/g, "$1")
    .replace(/\*+/g, "")
    .replace(/^[#\s]+/, "")
    .trim();
}

function parseAgenda(description: string): AgendaItem[] {
  return description
    .split(/\n/)
    .map((line) => cleanDescriptionLine(line).replace(/\s+/g, " "))
    .map((line) =>
      line.match(
        /^(\d{1,2}:\d{2})(?:\s*[-–]\s*(?:\d{1,2}:\d{2})|\+)?\s*:\s*(.+)$/,
      ),
    )
    .filter((match): match is RegExpMatchArray => Boolean(match?.[2]))
    .slice(0, 4)
    .map(([, time, text], index) => ({
      id: index + 1,
      time,
      text: cleanText(text),
    }));
}

function extractPresentation(description: string, title: string) {
  const lines = description.split(/\n/).map(cleanDescriptionLine);
  const presentationMarker = lines.findIndex((line) =>
    PRESENTATION_MARKER_PATTERN.test(line),
  );

  if (presentationMarker >= 0) {
    const marker = lines[presentationMarker].match(
      PRESENTATION_MARKER_PATTERN,
    );
    const inlineTitle = marker?.[1]?.trim() ?? "";
    const titleIndex = inlineTitle
      ? presentationMarker
      : findNextContentLine(lines, presentationMarker + 1);
    const titleLine = inlineTitle || (titleIndex >= 0 ? lines[titleIndex] : "");
    const { title: presentationTitle, speaker: inlineSpeaker } =
      splitTitleAndSpeaker(titleLine);
    const speakerIndex = inlineSpeaker
      ? -1
      : findNextContentLine(
          lines,
          (titleIndex >= 0 ? titleIndex : presentationMarker) + 1,
        );
    const speaker = speakerIndex >= 0 ? lines[speakerIndex] : "";
    const descriptionStart = inlineSpeaker
      ? (titleIndex >= 0 ? titleIndex : presentationMarker) + 1
      : speakerIndex >= 0
        ? speakerIndex + 1
        : titleIndex >= 0
          ? titleIndex + 1
          : presentationMarker + 1;

    return {
      speaker: cleanSpeaker(inlineSpeaker || speaker),
      title: cleanText(presentationTitle),
      description: extractMainDescription(
        lines.slice(descriptionStart).join("\n"),
      ),
    };
  }

  // Keep a fallback for older events that do not use the presentation marker.
  const titleIndex = lines.findIndex((line) => cleanText(line) === title);
  const speakerIndex =
    titleIndex >= 0 ? findNextContentLine(lines, titleIndex + 1) : -1;
  const descriptionStart =
    speakerIndex >= 0
      ? speakerIndex + 1
      : titleIndex >= 0
        ? titleIndex + 1
        : 0;

  return {
    speaker: speakerIndex >= 0 ? cleanSpeaker(lines[speakerIndex]) : "",
    title: titleIndex >= 0 ? cleanText(lines[titleIndex]) : "",
    description: extractMainDescription(
      lines.slice(descriptionStart).join("\n"),
    ),
  };
}

function findNextContentLine(lines: string[], start: number) {
  return lines.findIndex(
    (line, index) => index >= start && Boolean(line) && !isSeparatorLine(line),
  );
}

function isSeparatorLine(line: string) {
  return /^[-_*]{3,}$/.test(line.replace(/\s+/g, ""));
}

function splitTitleAndSpeaker(line: string) {
  const separators = [...line.matchAll(TITLE_SPEAKER_SEPARATOR_PATTERN)];
  const separator = separators[separators.length - 1];
  if (!separator || separator.index === undefined) {
    return { title: line, speaker: "" };
  }

  const parsedTitle = line.slice(0, separator.index).trim();
  const speaker = line.slice(separator.index + separator[0].length).trim();
  return parsedTitle && speaker
    ? { title: parsedTitle, speaker }
    : { title: line, speaker: "" };
}

function cleanSpeaker(value: string) {
  return cleanText(value).replace(/^[-–—]\s*/, "").trim();
}

function extractMainDescription(description: string) {
  const mainDescription = description
    .split(AGENDA_MARKER_PATTERN)[0]
    .replace(/(?:speaker|foredragsholder)\s*:\s*[^\n*_]+/i, "")
    .trim();

  let withoutLeadingNotes = mainDescription;
  let parenthetical = withoutLeadingNotes.match(LEADING_PARENTHETICAL_PATTERN);
  while (parenthetical) {
    withoutLeadingNotes = withoutLeadingNotes
      .slice(parenthetical[0].length)
      .trimStart();
    parenthetical = withoutLeadingNotes.match(LEADING_PARENTHETICAL_PATTERN);
  }

  return withoutLeadingNotes.replace(/\n{3,}/g, "\n\n").trim();
}

function getArrayProperty(value: unknown, key: string): unknown[] {
  if (!isRecord(value) || !Array.isArray(value[key])) return [];
  return value[key];
}

function getNestedProperty(value: unknown, path: string[]): unknown {
  let current = value;
  for (const key of path) {
    if (!isRecord(current)) return null;
    current = current[key];
  }
  return current;
}

function isRecord(value: unknown): value is MeetupEvent {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
