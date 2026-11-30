"use client";

import { BrandLoader } from "@/components/ui/brand-loader";
import styles from "@/components/ui/brand-loader.module.css";
import { useLocale } from "@/lib/i18n/use-locale";

export function PageLoading() {
  const bengali = useLocale() === "bn";

  return (
    <section className={styles.page}>
      <BrandLoader
        label={
          bengali
            ? "আপনার নতুন অধ্যায়ের প্রস্তুতি চলছে"
            : "Your next chapter is loading"
        }
        caption={
          bengali
            ? "পৃথিবীজুড়ে সম্ভাবনা, আর একটু অপেক্ষা।"
            : "A world of possibilities. Just a moment."
        }
      />
    </section>
  );
}
