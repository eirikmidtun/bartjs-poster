import type { RefObject } from "react";
import { useEffect, useState } from "react";

export function usePosterScale(scalerRef: RefObject<HTMLDivElement | null>) {
  const [posterScale, setPosterScale] = useState(1);

  useEffect(() => {
    const scaler = scalerRef.current;
    if (!scaler) return;

    const updateScale = () =>
      setPosterScale(Math.min(1, scaler.clientWidth / 794));
    updateScale();

    const observer = new ResizeObserver(updateScale);
    observer.observe(scaler);
    return () => observer.disconnect();
  }, [scalerRef]);

  return posterScale;
}
