import type { ChangeEvent } from "react";
import { useCallback, useState } from "react";
import type { MeetupPosterData } from "@/app/_lib/meetup";
import {
  DEFAULT_AGENDA,
  DEFAULT_SPONSOR_LOGO,
  DEFAULT_VALUES,
} from "../lib/constants";
import type { AgendaItem, FormValues } from "../lib/types";

export function usePosterStudioState() {
  const [values, setValues] = useState<FormValues>(DEFAULT_VALUES);
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_AGENDA);
  const [sponsorLogo, setSponsorLogo] = useState(DEFAULT_SPONSOR_LOGO);

  const updateValue = useCallback(
    <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const updateAgenda = useCallback(
    (id: number, field: "time" | "text", value: string) => {
      setAgenda((items) =>
        items.map((item) =>
          item.id === id ? { ...item, [field]: value } : item,
        ),
      );
    },
    [],
  );

  const addAgendaItem = useCallback(() => {
    setAgenda((items) => [
      ...items,
      {
        id: Math.max(0, ...items.map((item) => item.id)) + 1,
        time: "19:00",
        text: "Nytt punkt",
      },
    ]);
  }, []);

  const removeAgendaItem = useCallback((id: number) => {
    setAgenda((items) => items.filter((item) => item.id !== id));
  }, []);

  const handleLogoUpload = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.addEventListener("load", () => {
        if (typeof reader.result === "string") setSponsorLogo(reader.result);
      });
      reader.readAsDataURL(file);
    },
    [],
  );

  const applyMeetupResult = useCallback(
    (result: MeetupPosterData) => {
      setValues((current) => ({
        ...current,
        date: result.date,
        time: result.time,
        location: result.location,
        speaker: result.speaker,
        title: result.title,
        description: result.description,
        eventUrl: result.eventUrl,
      }));
      if (Array.isArray(result.agenda) && result.agenda.length > 0)
        setAgenda(result.agenda);
    },
    [],
  );

  const applyMeetupSummary = useCallback(
    (
      summary: string,
      originalDescription: string,
      importedEventUrl: string,
    ) => {
      setValues((current) =>
        current.description === originalDescription &&
        current.eventUrl === importedEventUrl
          ? { ...current, description: summary }
          : current,
      );
    },
    [],
  );

  const resetStudio = useCallback(() => {
    setValues(DEFAULT_VALUES);
    setAgenda(DEFAULT_AGENDA);
    setSponsorLogo(DEFAULT_SPONSOR_LOGO);
  }, []);

  return {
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
  };
}
