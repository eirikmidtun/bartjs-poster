import { useCallback, useState } from "react";
import type { MeetupPosterData } from "@/app/_lib/meetup";

const MIN_SCRAPE_LOADING_MS = 200;

type MeetupImportOptions = {
  eventUrl: string;
  onSuccess: (result: MeetupPosterData) => void;
  onMessage: (message: string) => void;
};

export function useMeetupImport({
  eventUrl,
  onSuccess,
  onMessage,
}: MeetupImportOptions) {
  const [isScraping, setIsScraping] = useState(false);

  const scrapeMeetup = useCallback(async () => {
    setIsScraping(true);
    onMessage("");
    const minimumLoadingTime = new Promise<void>((resolve) => {
      window.setTimeout(resolve, MIN_SCRAPE_LOADING_MS);
    });

    try {
      const response = await fetch("/api/meetup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: eventUrl }),
      });
      const result = (await response.json()) as MeetupPosterData & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || "Kunne ikke hente Meetup-data.");
      }

      onSuccess(result);
      onMessage("Meetup-data er hentet inn.");
    } catch (error) {
      onMessage(
        error instanceof Error
          ? error.message
          : "Kunne ikke hente Meetup-data.",
      );
    } finally {
      await minimumLoadingTime;
      setIsScraping(false);
    }
  }, [eventUrl, onMessage, onSuccess]);

  return { isScraping, scrapeMeetup };
}
