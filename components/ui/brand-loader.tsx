import { Plane } from "lucide-react";

import { cn } from "@/lib/utils";

import styles from "./brand-loader.module.css";

type BrandLoaderProps = {
  label?: string;
  caption?: string;
  compact?: boolean;
  decorative?: boolean;
  className?: string;
};

export function BrandLoader({
  label = "Loading your next chapter",
  caption,
  compact = false,
  decorative = false,
  className,
}: BrandLoaderProps) {
  return (
    <div
      role={decorative ? undefined : "status"}
      aria-live={decorative ? undefined : "polite"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      className={cn(styles.loader, compact && styles.compact, className)}
    >
      <div className={styles.art} aria-hidden="true">
        <div className={styles.halo} />
        <svg className={styles.globe} viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="35" className={styles.globeFill} />
          <g stroke="currentColor" strokeWidth="0.85">
            <circle cx="50" cy="50" r="35" />
            <ellipse cx="50" cy="50" rx="16" ry="35" />
            <ellipse cx="50" cy="50" rx="28" ry="35" />
            <path d="M15 50h70M20 32c18 8 42 8 60 0M20 68c18-8 42-8 60 0M50 15v70" />
          </g>
          <circle cx="70" cy="29" r="3" className={styles.destination} />
          <circle cx="70" cy="29" r="6" className={styles.beacon} />
        </svg>
        <div className={styles.route} />
        <div className={styles.orbit}>
          <Plane className={styles.plane} strokeWidth={1.6} />
          <span className={styles.trail} />
        </div>
        <span className={styles.star} />
        <span className={styles.starSmall} />
      </div>
      <div className={styles.copy} aria-hidden="true">
        {!compact && (
          <span className={styles.eyebrow}>Study Abroad Consultancy</span>
        )}
        <p className={styles.label}>
          {label}
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
        </p>
        {caption && <p className={styles.caption}>{caption}</p>}
      </div>
      {!compact && (
        <div className={styles.track} aria-hidden="true">
          <span />
        </div>
      )}
    </div>
  );
}
