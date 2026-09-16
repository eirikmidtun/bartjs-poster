import Image from "next/image";
import type { PosterContent } from "../lib/types";
import styles from "./preview.module.css";

type PosterHeaderProps = Pick<PosterContent, "date" | "time" | "location">;

export default function PosterHeader({
  date,
  time,
  location,
}: PosterHeaderProps) {
  return (
    <header className={styles.posterTop}>
      <div className={styles.communityBrand}>
        <Image
          className={styles.jsMark}
          src="/bartjs-logo-mark.svg"
          alt="BartJS"
          width={168}
          height={168}
          priority
          unoptimized
        />
        <div className={styles.communityName}>
          <strong>
            FRONTEND
            <br />
            MILJØ
            <br />
            TRONDHEIM
          </strong>
          <span>
            TEKNOLOGI
            <br />
            MENNESKER
            <br />
            MINGLING
          </span>
        </div>
      </div>
      <div className={styles.dateBlock}>
        <span>{date.weekday}</span>
        <div>
          <strong>{date.day}</strong>
          <b>/{date.month}</b>
        </div>
        <time>{time || "–"}</time>
        <address className={styles.location}>{location || "<Sted>"}</address>
      </div>
    </header>
  );
}
