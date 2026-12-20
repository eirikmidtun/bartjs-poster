import { DownloadSimple } from "@phosphor-icons/react";
import type {
  AgendaItem,
  FormActions,
  FormValues,
  MeetupImportProgress,
} from "../lib/types";
import EditorForm from "./editor-form";
import styles from "./editor.module.css";

type EditorProps = FormValues & {
  agenda: AgendaItem[];
  isExporting: boolean;
  isScraping: boolean;
  importProgress: MeetupImportProgress;
  exportMessage: string;
  actions: FormActions;
};

function EditorHeader() {
  return (
    <header className={styles.editorHeader}>
      <div className={styles.brandRow}>
        <span className={styles.brandDot} aria-hidden="true" />
        BartJS / Plakatgenerator
      </div>
      <h1>Meetup-plakat</h1>
      <p>Lim inn lenken til arrangementet, så hentes resten automatisk.</p>
    </header>
  );
}

function EditorActions({
  isExporting,
  exportMessage,
  actions,
}: Pick<EditorProps, "isExporting" | "exportMessage" | "actions">) {
  return (
    <div className={styles.actions}>
      <button
        className={styles.primaryButton}
        type="button"
        disabled={isExporting}
        onClick={actions.onDownload}
      >
        <DownloadSimple size={19} weight="bold" aria-hidden="true" />
        {isExporting ? "Gjør klar PDF …" : "Last ned"}
      </button>
      <button
        className={styles.resetButton}
        type="button"
        onClick={actions.onReset}
      >
        Tilbakestill
      </button>
      <span className={styles.exportMessage} role="status" aria-live="polite">
        {exportMessage}
      </span>
    </div>
  );
}

export default function PosterEditor({
  agenda,
  isExporting,
  isScraping,
  importProgress,
  exportMessage,
  actions,
  ...values
}: EditorProps) {
  return (
    <aside className={styles.editor} aria-label="Plakatinnhold">
      <EditorHeader />
      <EditorForm
        {...values}
        agenda={agenda}
        isScraping={isScraping}
        importProgress={importProgress}
        actions={actions}
      />
      <EditorActions
        isExporting={isExporting}
        exportMessage={exportMessage}
        actions={actions}
      />
    </aside>
  );
}
