import type { RefObject } from "react";
import { useCallback, useState } from "react";

type SaveFileHandle = {
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>;
    close: () => Promise<void>;
  }>;
};

type WindowWithSaveFilePicker = Window & {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{
      description?: string;
      accept: Record<string, string[]>;
    }>;
  }) => Promise<SaveFileHandle>;
};

type PosterExportOptions = {
  posterRef: RefObject<HTMLDivElement | null>;
  date: string;
  onMessage: (message: string) => void;
};

function getDefaultFilename(date: string) {
  return `bartjs-${date || "arrangement"}.pdf`;
}

function withPdfExtension(filename: string, fallback: string) {
  const trimmedFilename = filename.trim();
  if (!trimmedFilename) return fallback;
  return /\.pdf$/i.test(trimmedFilename)
    ? trimmedFilename
    : `${trimmedFilename}.pdf`;
}

export function usePosterExport({
  posterRef,
  date,
  onMessage,
}: PosterExportOptions) {
  const [isExporting, setIsExporting] = useState(false);

  const downloadPoster = useCallback(async () => {
    const poster = posterRef.current;
    if (!poster || isExporting) return;

    setIsExporting(true);
    onMessage("");
    const defaultFilename = getDefaultFilename(date);
    let saveFileHandle: SaveFileHandle | null = null;
    let filename = defaultFilename;

    try {
      const showSaveFilePicker = (window as WindowWithSaveFilePicker)
        .showSaveFilePicker;

      if (showSaveFilePicker) {
        saveFileHandle = await showSaveFilePicker.call(window, {
          suggestedName: defaultFilename,
          types: [
            {
              description: "PDF-dokument",
              accept: { "application/pdf": [".pdf"] },
            },
          ],
        });
      } else {
        const requestedFilename = window.prompt(
          "Hva skal plakaten hete?",
          defaultFilename,
        );
        if (requestedFilename === null) {
          onMessage("Lagring avbrutt.");
          return;
        }
        filename = withPdfExtension(requestedFilename, defaultFilename);
      }

      await document.fonts.ready;
      const { toPng } = await import("html-to-image");
      const { jsPDF } = await import("jspdf");
      const dataUrl = await toPng(poster, {
        cacheBust: true,
        pixelRatio: 2,
        width: 794,
        height: 1123,
        style: { transform: "none" },
      });
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
        compress: true,
      });
      pdf.addImage(
        dataUrl,
        "PNG",
        0,
        0,
        pdf.internal.pageSize.getWidth(),
        pdf.internal.pageSize.getHeight(),
      );
      const pdfBlob = pdf.output("blob");

      if (saveFileHandle) {
        const writable = await saveFileHandle.createWritable();
        await writable.write(pdfBlob);
        await writable.close();
      } else {
        const link = document.createElement("a");
        link.download = filename;
        const downloadUrl = URL.createObjectURL(pdfBlob);
        link.href = downloadUrl;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      }
      onMessage("PDF er lastet ned.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        onMessage("Lagring avbrutt.");
        return;
      }
      onMessage("Kunne ikke lage PDF. Prøv en annen sponsorlogo.");
    } finally {
      setIsExporting(false);
    }
  }, [date, isExporting, onMessage, posterRef]);

  return { isExporting, downloadPoster };
}
