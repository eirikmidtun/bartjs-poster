import type { AgendaItem } from "../lib/types";
import styles from "./editor.module.css";

type AgendaEditorProps = {
  items: AgendaItem[];
  onChange: (id: number, field: "time" | "text", value: string) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
};

export default function AgendaEditor({
  items,
  onChange,
  onAdd,
  onRemove,
}: AgendaEditorProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend>Agenda</legend>
      <div className={styles.agendaEditor}>
        {items.map((item) => (
          <div className={styles.agendaEditorRow} key={item.id}>
            <input
              name={`agenda-time-${item.id}`}
              aria-label="Tidspunkt"
              value={item.time}
              maxLength={7}
              onChange={(event) =>
                onChange(item.id, "time", event.target.value)
              }
            />
            <input
              name={`agenda-text-${item.id}`}
              aria-label="Agendapunkt"
              value={item.text}
              maxLength={40}
              onChange={(event) =>
                onChange(item.id, "text", event.target.value)
              }
            />
            <button
              className={styles.removeButton}
              type="button"
              aria-label={`Fjern ${item.text}`}
              onClick={() => onRemove(item.id)}
            >
              Fjern
            </button>
          </div>
        ))}
      </div>
      <button
        className={styles.secondaryButton}
        type="button"
        disabled={items.length >= 4}
        onClick={onAdd}
      >
        Legg til agendapunkt
      </button>
    </fieldset>
  );
}
