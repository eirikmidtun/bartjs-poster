import { useEffect, useState } from "react";

export function usePosterQrCode(eventUrl: string) {
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    const trimmedEventUrl = eventUrl.trim();
    if (!trimmedEventUrl) return;

    let isCurrent = true;
    const timeout = window.setTimeout(async () => {
      const QRCode = await import("qrcode");
      const image = await QRCode.toDataURL(trimmedEventUrl, {
        width: 220,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: "#202221", light: "#ffffff" },
      });
      if (isCurrent) setQrCode(image);
    }, 180);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeout);
    };
  }, [eventUrl]);

  return eventUrl.trim() ? qrCode : "";
}
