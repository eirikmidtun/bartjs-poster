import Image from "next/image";
import { useState } from "react";
import type { PosterContent } from "../lib/types";
import styles from "./preview.module.css";

type PosterFooterProps = Pick<PosterContent, "sponsorLogo">;

export default function PosterFooter({ sponsorLogo }: PosterFooterProps) {
  const [logoAspectRatio, setLogoAspectRatio] = useState(170 / 122);

  return (
    <footer className={styles.posterFooter}>
      <div>
        {sponsorLogo ? (
          <>
            <p>Arrangementet er sponset av</p>
            <div
              className={styles.sponsorLogo}
              style={
                {
                  "--logo-aspect-ratio": logoAspectRatio,
                } as React.CSSProperties
              }
            >
              <Image
                src={sponsorLogo}
                alt="Sponsorlogo"
                fill
                sizes="170px"
                unoptimized
                onLoad={(event) => {
                  const image = event.currentTarget;
                  if (image.naturalWidth && image.naturalHeight) {
                    setLogoAspectRatio(image.naturalWidth / image.naturalHeight);
                  }
                }}
              />
            </div>
          </>
        ) : null}
      </div>
      <div className={styles.organizerBlock}>
        <p>av BartJS</p>
        <Image
          src="/meetup-logo.svg"
          alt="Meetup"
          width={125}
          height={34}
          unoptimized
        />
      </div>
    </footer>
  );
}
