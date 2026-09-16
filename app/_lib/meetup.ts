export type AgendaItem = {
  id: number;
  time: string;
  text: string;
};

export type MeetupPosterData = {
  date: string;
  time: string;
  location: string;
  speaker: string;
  title: string;
  description: string;
  agenda: AgendaItem[];
  eventUrl: string;
};
