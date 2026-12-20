import type { ChangeEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate } from "../lib/date";
import type { FormValues, PosterContent } from "../lib/types";
import { useMeetupImport } from "./meetup-import";
import { usePosterExport } from "./poster-export";
import { usePosterStudioState } from "./studio-state";

type PosterStudioActions = {
  updateValue: <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => void;
  updateAgenda: (id: number, field: "time" | "text", value: string) => void;
  addAgendaItem: () => void;
  removeAgendaItem: (id: number) => void;
  handleLogoUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  reset: () => void;
  downloadPoster: () => Promise<void>;
  scrapeMeetup: () => Promise<void>;
};

export function usePosterStudio() {
  const {
    values,
    agenda,
    sponsorLogo,
    updateValue,
    updateAgenda,
    addAgendaItem,
    removeAgendaItem,
    handleLogoUpload,
    applyMeetupResult,
    applyMeetupSummary,
    resetStudio,
  } = usePosterStudioState();
  const [exportMessage, setExportMessage] = useState("");
  const posterRef = useRef<HTMLDivElement>(null);

  const { isScraping, importProgress, scrapeMeetup } = useMeetupImport({
    eventUrl: values.eventUrl,
    onSuccess: applyMeetupResult,
    onSummary: applyMeetupSummary,
    onMessage: setExportMessage,
  });
  const { isExporting, downloadPoster } = usePosterExport({
    posterRef,
    date: values.date,
    onMessage: setExportMessage,
  });

  const reset = useCallback(() => {
    resetStudio();
    setExportMessage("");
  }, [resetStudio]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        !event.repeat &&
        ["p", "s"].includes(event.key.toLowerCase())
      ) {
        event.preventDefault();
        if (event.key.toLowerCase() === "p") window.print();
        if (event.key.toLowerCase() === "s") void downloadPoster();
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [downloadPoster]);

  const content: PosterContent = {
    date: formatDate(values.date),
    time: values.time,
    location: values.location,
    speaker: values.speaker,
    title: values.title,
    description: values.description,
    agenda,
    qrCode: "",
    sponsorLogo,
  };

  const actions = {
    updateValue,
    updateAgenda,
    addAgendaItem,
    removeAgendaItem,
    handleLogoUpload,
    reset,
    downloadPoster,
    scrapeMeetup,
  } satisfies PosterStudioActions;

  return {
    values,
    agenda,
    content,
    isExporting,
    isScraping,
    importProgress,
    exportMessage,
    posterRef,
    actions,
  };
}
