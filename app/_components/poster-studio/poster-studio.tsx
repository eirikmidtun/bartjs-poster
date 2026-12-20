"use client";

import { useDeferredValue, useRef } from "react";
import PosterEditor from "./editor/poster-editor";
import { usePosterQrCode } from "./hooks/poster-qr-code";
import { usePosterScale } from "./hooks/poster-scale";
import { usePosterStudio } from "./hooks/use-poster-studio";
import PosterPreview from "./preview/poster-preview";
import styles from "./poster-studio.module.css";

export default function PosterStudio() {
  const {
    values,
    agenda,
    content,
    isExporting,
    isScraping,
    importProgress,
    exportMessage,
    posterRef,
    actions,
  } = usePosterStudio();
  const posterScalerRef = useRef<HTMLDivElement>(null);
  const qrCode = usePosterQrCode(values.eventUrl);
  const posterScale = usePosterScale(posterScalerRef);
  const previewContent = useDeferredValue({ ...content, qrCode });
  const isGeneratingDescription =
    importProgress.stage === "downloading-model" ||
    importProgress.stage === "loading-model" ||
    importProgress.stage === "summarizing";
  const modelPercentage =
    importProgress.progress === null
      ? ""
      : ` ${Math.round(importProgress.progress * 100)} %`;
  const descriptionGenerationLabel =
    importProgress.stage === "downloading-model"
      ? `Laster ned lokal KI-modell, kun første gang${modelPercentage} …`
      : importProgress.stage === "loading-model"
        ? `Starter lokal KI-modell${modelPercentage} …`
        : "Skriver arrangementsbeskrivelsen …";

  return (
    <main className={styles.appShell}>
      <PosterEditor
        {...values}
        agenda={agenda}
        isExporting={isExporting}
        isScraping={isScraping}
        importProgress={importProgress}
        exportMessage={exportMessage}
        actions={{
          onChange: actions.updateValue,
          onScrape: actions.scrapeMeetup,
          onAgendaChange: actions.updateAgenda,
          onAddAgenda: actions.addAgendaItem,
          onRemoveAgenda: actions.removeAgendaItem,
          onLogoUpload: actions.handleLogoUpload,
          onDownload: actions.downloadPoster,
          onReset: actions.reset,
        }}
      />
      <PosterPreview
        {...previewContent}
        posterRef={posterRef}
        scalerRef={posterScalerRef}
        posterScale={posterScale}
        isGeneratingDescription={isGeneratingDescription}
        descriptionGenerationLabel={descriptionGenerationLabel}
      />
    </main>
  );
}
