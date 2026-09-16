import Image from "next/image";
import type { PosterContent } from "../lib/types";
import styles from "./preview.module.css";

type PosterBodyProps = Pick<
  PosterContent,
  "title" | "speaker" | "description" | "agenda" | "qrCode"
>;

function SectionLabel({ children }: { children: string }) {
  return (
    <div className={styles.sectionLabel}>
      <span>{children}</span>
      <i />
    </div>
  );
}

function AgendaPanel({
  agenda,
  qrCode,
}: Pick<PosterBodyProps, "agenda" | "qrCode">) {
  return (
    <div className={styles.agendaPanel}>
      <SectionLabel>AGENDA</SectionLabel>
      <ol>
        {agenda.map((item) => (
          <li key={item.id}>
            <strong>{item.time}</strong>
            <span>{item.text}</span>
          </li>
        ))}
      </ol>
      <div
        className={`${styles.qrArea} ${agenda.length >= 4 ? styles.compactQr : ""}`}
      >
        {qrCode ? (
          <Image
            src={qrCode}
            alt="QR-kode til arrangementet"
            width={172}
            height={172}
            unoptimized
          />
        ) : (
          <div className={styles.qrLoading}>Lager QR …</div>
        )}
        <p>
          <span>MELD DEG</span>
          <br />
          <span>PÅ MEETUP</span>
          <br />
          HER
        </p>
      </div>
    </div>
  );
}

export default function PosterBody({
  title,
  speaker,
  description,
  agenda,
  qrCode,
}: PosterBodyProps) {
  const titleSize =
    title.length > 62
      ? styles.longTitle
      : title.length > 42
        ? styles.mediumTitle
        : "";

  return (
    <>
      <section className={styles.posterHero}>
        <SectionLabel>DAGENS PRESENTASJON</SectionLabel>
        <h3 className={titleSize}>{title || "<Tittel på presentasjonen>"}</h3>
        <p>{speaker || "<Navn på speaker>"}</p>
      </section>
      <section className={styles.posterDetails}>
        <p className={styles.posterDescription}>
          {description || "<Legg inn en kort beskrivelse av presentasjonen>"}
        </p>
        <AgendaPanel agenda={agenda} qrCode={qrCode} />
      </section>
    </>
  );
}
