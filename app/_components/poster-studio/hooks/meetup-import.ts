import { useCallback, useRef, useState } from "react";
import type { MeetupPosterData } from "@/app/_lib/meetup";
import { WEBLLM_SUMMARIES_ENABLED } from "../ai/config";
import {
  SummaryUnavailableError,
  type SummaryProgress,
} from "../ai/types";
import type {
  MeetupImportProgress,
  MeetupImportStage,
} from "../lib/types";

const MIN_SCRAPE_LOADING_MS = 200;

type MeetupImportOptions = {
  eventUrl: string;
  onSuccess: (result: MeetupPosterData) => void;
  onSummary?: (
    summary: string,
    originalDescription: string,
    importedEventUrl: string,
  ) => void;
  onMessage: (message: string) => void;
};

export function useMeetupImport({
  eventUrl,
  onSuccess,
  onSummary,
  onMessage,
}: MeetupImportOptions) {
  const [isScraping, setIsScraping] = useState(false);
  const [importProgress, setImportProgress] =
    useState<MeetupImportProgress>({ stage: "idle", progress: null });
  const requestId = useRef(0);
  const activeRequest = useRef(false);

  const scrapeMeetup = useCallback(async () => {
    if (activeRequest.current) return;

    const currentRequestId = ++requestId.current;
    activeRequest.current = true;
    setIsScraping(true);
    setImportProgress({ stage: "fetching", progress: null });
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

      if (currentRequestId !== requestId.current) return;
      onSuccess(result);

      // Keep the default path identical to the original import: no feature
      // module is loaded, no capability check is made, and no model is fetched.
      if (!WEBLLM_SUMMARIES_ENABLED) {
        onMessage("Meetup-data er hentet inn.");
        setImportProgress({ stage: "complete", progress: null });
        return;
      }

      setImportProgress({ stage: "loading-model", progress: null });
      onMessage("Meetup-data er hentet inn. Klargjør lokal oppsummering …");

      try {
        // This import intentionally lives behind the opt-in flag. The normal
        // build does not initialize WebLLM or download any model artifacts.
        const { summarizeMeetupDescription } = await import(
          "../ai/meetup-summarizer"
        );

        if (currentRequestId !== requestId.current) return;

        const summary = await summarizeMeetupDescription(
          result,
          (progress: SummaryProgress) => {
            if (currentRequestId !== requestId.current) return;

            const normalized = normalizeSummaryProgress(progress);
            setImportProgress(normalized);
          },
        );

        if (currentRequestId !== requestId.current) return;
        if (summary.trim()) {
          onSummary?.(summary, result.description, result.eventUrl);
          onMessage("Meetup-data er hentet inn og oppsummert lokalt.");
        } else {
          onMessage("Meetup-data er hentet inn.");
        }
        setImportProgress({ stage: "complete", progress: null });
      } catch (error) {
        // AI is an enhancement. WebGPU support, model loading, and inference
        // failures must never prevent the normal Meetup import from working.
        if (currentRequestId !== requestId.current) return;
        const reason =
          error instanceof SummaryUnavailableError ? ` ${error.message}` : "";
        if (!(error instanceof SummaryUnavailableError)) {
          console.warn("Lokal oppsummering feilet.", error);
        }
        onMessage(
          `Meetup-data er hentet inn, med beskrivelsen fra Meetup. Lokal oppsummering er ikke tilgjengelig.${reason}`,
        );
        setImportProgress({ stage: "complete", progress: null });
      }
    } catch (error) {
      if (currentRequestId !== requestId.current) return;
      setImportProgress({ stage: "error", progress: null });
      onMessage(
        error instanceof Error
          ? error.message
          : "Kunne ikke hente Meetup-data.",
      );
    } finally {
      await minimumLoadingTime;
      if (currentRequestId === requestId.current) {
        activeRequest.current = false;
        setIsScraping(false);
      }
    }
  }, [eventUrl, onMessage, onSuccess, onSummary]);

  return { isScraping, importProgress, scrapeMeetup };
}

function normalizeSummaryProgress(
  progress: SummaryProgress,
): MeetupImportProgress {
  const stage: MeetupImportStage = progress.phase;
  const rawProgress = progress.progress;
  const normalizedProgress =
    typeof rawProgress === "number"
      ? rawProgress > 1
        ? rawProgress / 100
        : rawProgress
      : null;

  return {
    stage,
    progress:
      normalizedProgress === null
        ? null
        : Math.max(0, Math.min(1, normalizedProgress)),
  };
}
