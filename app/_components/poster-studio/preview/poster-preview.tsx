import type { PosterContent } from "../lib/types";
import PosterBody from "./poster-body";
import PosterFooter from "./poster-footer";
import PosterHeader from "./poster-header";
import styles from "./preview.module.css";

type PreviewProps = PosterContent & {
  posterRef: React.RefObject<HTMLDivElement | null>;
  scalerRef: React.RefObject<HTMLDivElement | null>;
  posterScale: number;
  isGeneratingDescription: boolean;
  descriptionGenerationLabel: string;
};

export default function PosterPreview({
  posterRef,
  scalerRef,
  posterScale,
  isGeneratingDescription,
  descriptionGenerationLabel,
  ...content
}: PreviewProps) {
  return (
    <section className={styles.previewArea} aria-labelledby="preview-title">
      <div className={styles.previewHeader}>
        <div>
          <span className={styles.eyebrow}>Forhåndsvisning</span>
          <h2 id="preview-title">A4-format</h2>
        </div>
        <span className={styles.liveStatus}>
          <i aria-hidden="true" /> Oppdateres direkte
        </span>
      </div>

      <div
        className={styles.posterScaler}
        ref={scalerRef}
        style={{ height: 1123 * posterScale }}
      >
        <div
          className={styles.poster}
          ref={posterRef}
          data-testid="poster"
          style={{ transform: `scale(${posterScale})` }}
        >
          <PosterHeader
            date={content.date}
            time={content.time}
            location={content.location}
          />
          <PosterBody
            title={content.title}
            speaker={content.speaker}
            description={content.description}
            agenda={content.agenda}
            qrCode={content.qrCode}
          />
          <PosterFooter sponsorLogo={content.sponsorLogo} />
        </div>
        {isGeneratingDescription ? (
          <div className={styles.descriptionLoadingOverlay}>
            <span className={styles.descriptionSpinner} aria-hidden="true" />
            <strong>KI lager beskrivelsen</strong>
            <span>{descriptionGenerationLabel}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
