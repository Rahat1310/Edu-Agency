"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/paths";
import styles from "./hero-globe.module.css";

const GlobeScene = dynamic(
  () => import("./hero-globe-scene").then((module) => module.HeroGlobe),
  { ssr: false },
);

export function HeroGlobe({ locale = "en" }: { locale?: Locale }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        // Let navigation and the heading hydrate before starting WebGL.
        if ("requestIdleCallback" in window) {
          idleId = window.requestIdleCallback(() => setReady(true), {
            timeout: 1500,
          });
        } else {
          timer = setTimeout(() => setReady(true), 200);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(container);
    return () => {
      observer.disconnect();
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.deferredGlobe}>
      <div className={styles.globePreview}>
        <div className={styles.explorer}>
          <div className={styles.stage}>
            <div
              className={styles.fallback}
              role="img"
              aria-label={
                locale === "bn"
                  ? "পৃথিবীর উপগ্রহচিত্র"
                  : "Satellite view of Earth"
              }
            />
          </div>
          <nav
            className={styles.destinationNav}
            aria-label={locale === "bn" ? "গন্তব্য" : "Destinations"}
          >
            <span className={styles.navCaption}>
              {locale === "bn" ? "আপনার পরবর্তী অধ্যায়" : "YOUR NEXT CHAPTER"}
            </span>
            {[
              ["china", "China", "চীন", "CN"],
              ["malaysia", "Malaysia", "মালয়েশিয়া", "MY"],
              ["south-korea", "South Korea", "দক্ষিণ কোরিয়া", "KR"],
              ["india", "India", "ভারত", "IN"],
            ].map(([slug, en, bn, code]) => (
              <Link
                key={slug}
                className={styles.destinationButton}
                href={localizedHref(`/destinations/${slug}`, locale)}
              >
                <span className={styles.countryCode}>{code}</span>
                {locale === "bn" ? bn : en}
                <span className={styles.selectionDot} />
              </Link>
            ))}
          </nav>
          <div className={styles.routeCard}>
            <div className={styles.routeIdentity} aria-hidden="true">
              <div>
                <span className={styles.routeOverline}>
                  {locale === "bn" ? "ঢাকা থেকে" : "FROM DHAKA TO"}
                </span>
                <span className={styles.routeCity}>
                  {locale === "bn" ? "কুয়ালালামপুর" : "Kuala Lumpur"}
                  <span>MY</span>
                </span>
              </div>
            </div>
            <div className={styles.routeDescription}>
              <p>
                {locale === "bn"
                  ? "মালয়েশিয়া পড়তে যান"
                  : "Your future in Malaysia"}
              </p>
              <span>
                {locale === "bn"
                  ? "দক্ষিণ-পূর্ব এশিয়ার প্রাণকেন্দ্রে আন্তর্জাতিক শিক্ষার সুযোগ জানুন।"
                  : "Explore a global education in the heart of Southeast Asia."}
              </span>
            </div>
            <Link
              className={styles.exploreLink}
              href={localizedHref("/destinations/malaysia", locale)}
            >
              {locale === "bn" ? "গন্তব্য দেখুন" : "Explore destination"}
            </Link>
          </div>
        </div>
      </div>
      {ready && (
        <div className={styles.globeScene}>
          <GlobeScene locale={locale} />
        </div>
      )}
    </div>
  );
}
