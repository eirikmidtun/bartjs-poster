import type { AgendaItem } from "@/app/_lib/meetup";

export type { AgendaItem } from "@/app/_lib/meetup";

export type FormValues = {
  date: string;
  time: string;
  location: string;
  speaker: string;
  title: string;
  description: string;
  eventUrl: string;
};

export type MeetupImportStage =
  | "idle"
  | "fetching"
  | "downloading-model"
  | "loading-model"
  | "summarizing"
  | "complete"
  | "error";

export type MeetupImportProgress = {
  stage: MeetupImportStage;
  progress: number | null;
};

export type FormActions = {
  onChange: <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => void;
  onScrape: () => Promise<void>;
  onAgendaChange: (id: number, field: "time" | "text", value: string) => void;
  onAddAgenda: () => void;
  onRemoveAgenda: (id: number) => void;
  onLogoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDownload: () => Promise<void>;
  onReset: () => void;
};

export type FormattedDate = {
  weekday: string;
  day: string;
  month: string;
};

export type PosterContent = Pick<
  FormValues,
  "time" | "location" | "speaker" | "title" | "description"
> & {
  date: FormattedDate;
  agenda: AgendaItem[];
  qrCode: string;
  sponsorLogo: string;
};
