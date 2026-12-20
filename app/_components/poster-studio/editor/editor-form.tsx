import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { LinkSimple } from "@phosphor-icons/react";
import { WEBLLM_SUMMARIES_ENABLED } from "../ai/config";
import type {
  AgendaItem,
  FormActions,
  FormValues,
  MeetupImportProgress,
} from "../lib/types";
import AgendaEditor from "./agenda-editor";
import styles from "./editor.module.css";

type EditorFormProps = FormValues & {
  agenda: AgendaItem[];
  isScraping: boolean;
  importProgress: MeetupImportProgress;
  actions: FormActions;
};

export default function EditorForm({
  agenda,
  isScraping,
  importProgress,
  actions,
  ...values
}: EditorFormProps) {
  const [hasPastedEventUrl, setHasPastedEventUrl] = useState(false);
  const update =
    <K extends keyof FormValues>(field: K) =>
    (value: FormValues[K]) =>
      actions.onChange(field, value);
  const importStatus = getImportStatus(importProgress);

  return (
    <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
      <fieldset className={styles.fieldset}>
        <legend>Lenke og sponsorlogo</legend>
        <label>
          <span>Lenke til arrangement</span>
          <div className={styles.eventUrlControl}>
            <LinkSimple
              className={styles.eventUrlIcon}
              size={22}
              weight="regular"
              aria-hidden="true"
            />
            <input
              name="event-url"
              type="url"
              value={values.eventUrl}
              placeholder="https://www.meetup.com/bartjs/…"
              onPaste={() => setHasPastedEventUrl(true)}
              onChange={(event) => update("eventUrl")(event.target.value)}
            />
            {hasPastedEventUrl && values.eventUrl.trim() ? (
              <button
                className={styles.autofillButton}
                type="button"
                disabled={isScraping}
                onClick={actions.onScrape}
              >
                <Image
                  src="/mustache.svg"
                  className={styles.autofillIcon}
                  width={36}
                  height={18}
                  alt=""
                  aria-hidden="true"
                  unoptimized
                />
                <span>{isScraping ? importStatus : "Last inn"}</span>
              </button>
            ) : null}
          </div>
          {isScraping ? (
            <span
              className={styles.importStatus}
              role="status"
              aria-live="polite"
            >
              {importStatus}
            </span>
          ) : null}
          {WEBLLM_SUMMARIES_ENABLED ? (
            <span className={styles.aiDisclosure}>
              Første gang lastes en KI-modell på opptil ca. 3 GB ned og lagres i nettleseren, så det kan ta noen minutter. Neste gang går det raskt. Krever WebGPU.
            </span>
          ) : null}
        </label>
        <label>
          <span>Sponsorlogo</span>
          <input
            name="sponsor-logo"
            className={styles.fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              actions.onLogoUpload(event)
            }
          />
        </label>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend>Arrangement</legend>
        <div className={styles.twoColumns}>
          <label>
            <span>Dato</span>
            <input
              name="date"
              type="date"
              value={values.date}
              onChange={(event) => update("date")(event.target.value)}
            />
          </label>
          <label>
            <span>Klokkeslett</span>
            <input
              name="time"
              type="time"
              value={values.time}
              onChange={(event) => update("time")(event.target.value)}
            />
          </label>
        </div>
        <label>
          <span>Sted</span>
          <input
            name="location"
            autoComplete="off"
            value={values.location}
            maxLength={32}
            onChange={(event) => update("location")(event.target.value)}
          />
        </label>
        <label>
          <span>Speaker</span>
          <input
            name="speaker"
            value={values.speaker}
            maxLength={48}
            onChange={(event) => update("speaker")(event.target.value)}
          />
        </label>
        <label>
          <span>Tittel</span>
          <textarea
            name="title"
            value={values.title}
            maxLength={92}
            rows={3}
            onChange={(event) => update("title")(event.target.value)}
          />
          <small>{values.title.length}/92</small>
        </label>
        <label>
          <span>Beskrivelse</span>
          <textarea
            name="description"
            value={values.description}
            maxLength={420}
            rows={6}
            onChange={(event) => update("description")(event.target.value)}
          />
          <small>{values.description.length}/420</small>
        </label>
      </fieldset>

      <AgendaEditor
        items={agenda}
        onChange={actions.onAgendaChange}
        onAdd={actions.onAddAgenda}
        onRemove={actions.onRemoveAgenda}
      />
    </form>
  );
}

function getImportStatus({ stage, progress }: MeetupImportProgress) {
  const percentage =
    progress === null ? "" : ` ${Math.round(progress * 100)} %`;
  if (stage === "downloading-model") {
    return `Laster ned KI-modell (kun første gang)${percentage} …`;
  }
  if (stage === "loading-model") return `Starter KI-modell${percentage} …`;
  if (stage === "summarizing") return "Oppsummerer lokalt …";
  if (stage === "fetching") return "Henter arrangement …";
  return "Arbeider …";
}
