import Image from "next/image";
import Link from "next/link";
import {
  Check,
  GraduationCap,
  Languages,
  MapPin,
  MessageCircle,
  Plane,
  Plus,
  Wallet,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { ChinaReveal as Reveal } from "@/components/marketing/china-reveal";
import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/paths";
import type { Dictionary } from "@/lib/i18n/types";
import { malaysiaInstitutions, malaysiaProgrammes } from "@/lib/malaysia";
import { malaysiaDestinationCopy } from "@/lib/malaysia/destination-copy";
import {
  malaysiaRankingEdition,
  malaysiaRankingExamples,
  malaysiaRankingsCheckedOn,
  malaysiaGuideSources,
} from "@/lib/malaysia/destination-guide";
import base from "./china-destination-page.module.css";
import styles from "./malaysia-destination-page.module.css";

const photographs = [
  {
    src: "/images/malaysia-sunway-campus.webp",
    location: "Sunway University · Bandar Sunway",
    alt: "Sunway University’s campus entrance, landscaped grounds and distinctive curved building",
    source:
      "https://commons.wikimedia.org/wiki/File:Cmglee_Sunway_University_new_building.jpg",
    author: "Cmglee",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseName: "CC BY-SA 4.0",
  },
  {
    src: "/images/malaysia-kuala-lumpur.webp",
    location: "Kuala Lumpur · Malaysia",
    alt: "The illuminated Petronas Twin Towers and Kuala Lumpur skyline at night",
    source:
      "https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_skyline_at_night.jpg",
    author: "Lah sadzik",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseName: "CC BY-SA 4.0",
  },
  {
    src: "/images/malaysia-george-town.webp",
    location: "George Town · Penang",
    alt: "Colourful heritage shophouses along a street in George Town, Penang",
    source:
      "https://commons.wikimedia.org/wiki/File:Street_in_George_Town_-_Penang.jpg",
    author: "Christophe95",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseName: "CC BY-SA 4.0",
  },
] as const;

const heroPhotograph = {
  src: "/images/malaysia-kuala-lumpur-hero.webp",
  location: "Petronas Twin Towers & KLCC Park",
  alt: "The illuminated Petronas Twin Towers reflected in the lake at KLCC Park",
  source:
    "https://commons.wikimedia.org/wiki/File:The_Petronas_Twin_Towers_%26_KLCC_Park.jpg",
  author: "Ahmad Rithauddin",
  license: "https://creativecommons.org/licenses/by/2.0/",
  licenseName: "CC BY 2.0",
};

const programmes = malaysiaProgrammes.filter((programme) =>
  malaysiaInstitutions.some(
    (institution) =>
      institution.id === programme.institutionId &&
      (institution.kind === "university" || institution.kind === "group"),
  ),
);
const institutionCount = new Set(
  programmes.map((programme) => programme.institutionId),
).size;
const sections = [
  "why-malaysia",
  "campus-life",
  "universities",
  "your-budget",
  "pathways",
  "visa-arrival",
];
const pathwayLevels = [
  ["foundation", "diploma", "bachelor"],
  ["master", "phd"],
];

export function MalaysiaDestinationPage({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const bn = locale === "bn";
  const c = malaysiaDestinationCopy(locale);
  const href = (path: string) => localizedHref(path, locale);
  const explore = href("/programs?country=malaysia");
  const assessment = href("/consultation?destination=malaysia");
  const number = (value: number) =>
    new Intl.NumberFormat(bn ? "bn-BD" : "en-GB").format(value);
  const rankText = (rank: string) =>
    rank
      .split("–")
      .map((part) =>
        new Intl.NumberFormat(bn ? "bn-BD" : "en-GB", {
          useGrouping: false,
        }).format(Number(part)),
      )
      .join("–");
  const checked = new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(malaysiaRankingsCheckedOn));
  const reasonIcons = [Languages, GraduationCap, Wallet];
  const budgetIcons = [GraduationCap, MapPin, Plane];

  return (
    <div className={`${base.page} ${styles.page}`}>
      <section className={base.hero} aria-labelledby="malaysia-title">
        <PageShell className={base.heroGrid}>
          <div className={base.heroCopy}>
            <p className={base.eyebrow}>{c.eyebrow}</p>
            <h1 id="malaysia-title" className={base.heroTitle}>
              {c.title}
              <span>{c.accent}</span>
            </h1>
            <p className={base.heroIntro}>{c.intro}</p>
            <div className={base.actions}>
              <Link href={explore} className={base.primary}>
                {c.explore}
              </Link>
              <Link href={assessment} className={base.textLink}>
                <MessageCircle size={19} aria-hidden="true" />
                {c.assessment}
              </Link>
            </div>
            <p className={base.reassurance}>
              <Check size={16} aria-hidden="true" />
              {c.reassurance}
            </p>
          </div>
          <div className={base.heroVisual}>
            <figure className={base.heroPhoto}>
              <Image
                src={heroPhotograph.src}
                alt={
                  bn
                    ? "KLCC Park থেকে পেট্রোনাস টুইন টাওয়ার"
                    : heroPhotograph.alt
                }
                fill
                priority
                sizes="(max-width: 760px) 100vw, 48vw"
              />
              <figcaption>
                <MapPin size={15} aria-hidden="true" />
                Kuala Lumpur
              </figcaption>
            </figure>
            <figure className={base.cityPhoto}>
              <Image
                src={photographs[0].src}
                alt={
                  bn
                    ? "Bandar Sunway-এ Sunway University-এর ক্যাম্পাস"
                    : photographs[0].alt
                }
                fill
                sizes="(max-width: 760px) 45vw, 260px"
              />
              <figcaption>Sunway University</figcaption>
            </figure>
            <div className={base.heroNote}>
              <GraduationCap size={24} aria-hidden="true" />
              <p>{c.heroNote}</p>
            </div>
          </div>
        </PageShell>
        <PageShell>
          <dl className={base.stats}>
            {[
              [number(programmes.length), c.programmeCount],
              [number(institutionCount), c.institutionCount],
              ["1:1", c.personal],
            ].map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </PageShell>
      </section>
      <nav
        className={base.sectionNav}
        aria-label={
          bn ? "মালয়েশিয়ায় পড়াশোনার গাইড" : "Explore the Malaysia guide"
        }
      >
        <PageShell className={base.navInner}>
          {c.nav.map((label, index) => (
            <a key={label} href={`#${sections[index]}`}>
              {label}
            </a>
          ))}
        </PageShell>
      </nav>
      <section id="why-malaysia" className={base.section}>
        <PageShell className={base.whyGrid}>
          <Reveal>
            <p className={base.eyebrow}>{c.whyEyebrow}</p>
            <h2 className={base.title}>{c.whyTitle}</h2>
            <p className={base.body}>{c.whyBody}</p>
            <div className={base.personalNote}>
              <p>{c.note}</p>
              <span>{c.noteBody}</span>
            </div>
          </Reveal>
          <div className={base.reasons}>
            {c.reasons.map(([title, body], index) => {
              const Icon = reasonIcons[index] ?? GraduationCap;
              return (
                <Reveal key={title} delay={index * 70}>
                  <div className={base.reason}>
                    <span className={base.icon}>
                      <Icon size={23} aria-hidden="true" />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{body}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </PageShell>
      </section>
      <section id="campus-life" className={base.life}>
        <PageShell>
          <Reveal className={base.sectionHeading}>
            <div>
              <p className={base.eyebrow}>{c.lifeEyebrow}</p>
              <h2 className={base.title}>{c.lifeTitle}</h2>
            </div>
            <p className={base.body}>{c.lifeBody}</p>
          </Reveal>
          <div className={base.gallery}>
            {photographs.map((photo, index) => (
              <Reveal
                key={photo.src}
                className={index === 0 ? base.galleryMain : base.gallerySmall}
                delay={index * 80}
              >
                <figure className={base.galleryPhoto}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={
                      index === 0
                        ? "(max-width: 760px) 100vw, 62vw"
                        : "(max-width: 760px) 50vw, 32vw"
                    }
                  />
                  <figcaption>
                    <span>{c.lifeLabels[index]}</span>
                    <strong>{photo.location}</strong>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <Reveal className={base.practical}>
            <h3>{c.practicalTitle}</h3>
            <div>
              {c.practical.map(([title, body]) => (
                <div key={title}>
                  <h4>{title}</h4>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </PageShell>
      </section>
      <section id="universities" className={base.section}>
        <PageShell>
          <Reveal className={base.sectionHeading}>
            <div>
              <p className={base.eyebrow}>{c.universitiesEyebrow}</p>
              <h2 className={base.title}>{c.universitiesTitle}</h2>
            </div>
            <p className={base.body}>{c.universitiesBody}</p>
          </Reveal>
          <div className={base.rankingMeta}>
            <span>QS World University Rankings {malaysiaRankingEdition}</span>
            <span>
              {bn ? "যাচাই: " : "Checked "}
              <time dateTime={malaysiaRankingsCheckedOn}>{checked}</time>
            </span>
          </div>
          <ul className={base.rankings}>
            {malaysiaRankingExamples.map((university, index) => (
              <li key={university.id}>
                <Reveal className={base.rankCard} delay={index * 45}>
                  <div className={base.rankTop}>
                    <span>{university.city}</span>
                    <span>{c.worldRank}</span>
                  </div>
                  <div
                    className={`${base.rankNumber} ${university.rank.includes("–") ? styles.rankRange : ""}`}
                  >
                    {rankText(university.rank)}
                    {university.tied ? <span>{c.tied}</span> : null}
                  </div>
                  <h3>{university.name}</h3>
                  <Link
                    href={href(
                      `/destinations/malaysia/universities/${university.id}`,
                    )}
                    className={base.rankCta}
                  >
                    {c.viewProgrammes}
                  </Link>
                  <a
                    href={university.url}
                    target="_blank"
                    rel="noreferrer"
                    className={base.sourceLink}
                  >
                    {c.rankSource}
                    <span className="sr-only">: {university.name}</span>
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
          <Link href={explore} className={base.secondary}>
            {c.allUniversities}
          </Link>
        </PageShell>
      </section>
      <section id="your-budget" className={base.funding}>
        <PageShell className={base.fundingGrid}>
          <Reveal>
            <p className={base.eyebrow}>{c.fundingEyebrow}</p>
            <h2 className={base.title}>{c.fundingTitle}</h2>
            <p className={base.body}>{c.fundingBody}</p>
            <Link href={explore} className={base.primary}>
              {c.fundingCta}
            </Link>
            <Link href={assessment} className={base.costLink}>
              {c.assessment}
            </Link>
          </Reveal>
          <Reveal className={base.fundingDetails}>
            {c.budget.map(([title, body], index) => {
              const Icon = budgetIcons[index] ?? Wallet;
              return (
                <div className={base.award} key={title}>
                  <Icon size={22} aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </div>
              );
            })}
            <p className={base.fundingNote}>{c.fundingNote}</p>
          </Reveal>
        </PageShell>
      </section>
      <section id="pathways" className={base.section}>
        <PageShell>
          <Reveal className={base.sectionHeading}>
            <div>
              <p className={base.eyebrow}>{c.pathwaysEyebrow}</p>
              <h2 className={base.title}>{c.pathwaysTitle}</h2>
            </div>
            <p className={base.body}>{c.pathwaysBody}</p>
          </Reveal>
          <div className={base.intakes}>
            {c.pathways.map((pathway, index) => (
              <Reveal
                key={pathway.label}
                className={base.intakeCard}
                delay={index * 90}
              >
                <p className={base.eyebrow}>{pathway.label}</p>
                <h3>{pathway.title}</h3>
                <p>{pathway.body}</p>
                <div className={styles.pathwayOptions}>
                  {pathway.options.map((label, optionIndex) => (
                    <Link
                      key={label}
                      href={href(
                        `/programs?country=malaysia&level=${pathwayLevels[index]?.[optionIndex] ?? "bachelor"}`,
                      )}
                    >
                      {label}
                      <span aria-hidden="true">→</span>
                    </Link>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
          <div className={base.otherIntakes}>
            <p>{c.pathwayNote}</p>
          </div>
          <Reveal className={base.csca}>
            <Languages size={25} aria-hidden="true" />
            <div>
              <h3>{c.englishTitle}</h3>
              <p>{c.englishBody}</p>
            </div>
            <Link href={assessment}>{c.assessment}</Link>
          </Reveal>
        </PageShell>
      </section>
      <section
        id="visa-arrival"
        className={`${base.section} ${styles.visaSection}`}
      >
        <PageShell>
          <Reveal className={base.sectionHeading}>
            <div>
              <p className={base.eyebrow}>{c.visaEyebrow}</p>
              <h2 className={base.title}>{c.visaTitle}</h2>
            </div>
            <p className={base.body}>{c.visaBody}</p>
          </Reveal>
          <ol className={styles.journey}>
            {c.visaSteps.map(([title, body], index) => (
              <li key={title}>
                <Reveal delay={index * 70}>
                  <span className={styles.stepNumber}>
                    {number(index + 1).padStart(2, bn ? "০" : "0")}
                  </span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <div className={styles.visaLinks}>
            <Link href={assessment}>{c.assessment}</Link>
            <Link href={href("/destinations/malaysia/pre-departure")}>
              {c.arrival}
            </Link>
            <a
              href={malaysiaGuideSources.studentPass}
              target="_blank"
              rel="noreferrer"
            >
              {c.officialVisa}
              <span className="sr-only">
                {" "}
                ({bn ? "নতুন ট্যাবে খুলবে" : "opens in a new tab"})
              </span>
            </a>
          </div>
        </PageShell>
      </section>
      <section className={base.faq}>
        <PageShell className={base.faqGrid}>
          <Reveal>
            <p className={base.eyebrow}>{c.faqEyebrow}</p>
            <h2 className={base.title}>{c.faqTitle}</h2>
          </Reveal>
          <div>
            {c.questions.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={22} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </PageShell>
      </section>
      <section className={base.support}>
        <PageShell className={base.supportGrid}>
          <Reveal>
            <p className={base.eyebrow}>{c.supportEyebrow}</p>
            <h2 className={base.title}>{c.supportTitle}</h2>
            <p className={base.body}>{c.supportBody}</p>
            <div className={base.actions}>
              <Link href={assessment} className={base.primary}>
                {c.assessment}
              </Link>
              <Link href={explore} className={base.lightLink}>
                {c.explore}
              </Link>
            </div>
            <p className={base.reassurance}>{c.reassurance}</p>
          </Reveal>
          <figure className={base.supportPhoto}>
            <Image
              src={photographs[0].src}
              alt={photographs[0].alt}
              fill
              sizes="(max-width: 760px) 100vw, 40vw"
            />
            <figcaption>{photographs[0].location}</figcaption>
          </figure>
        </PageShell>
      </section>
      <PageShell>
        <div className={styles.otherDestinations}>
          <p>{c.moreDestinations}</p>
          <div>
            {(["china", "india", "south-korea"] as const).map((slug) => (
              <Link key={slug} href={href(`/destinations/${slug}`)}>
                {dict.destinations[slug].name}
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </PageShell>
      <div className={base.credits}>
        <PageShell>
          <details>
            <summary>{c.photoCredits}</summary>
            <p>{c.photoNote}</p>
            <ul>
              {[...photographs, heroPhotograph].map((photo) => (
                <li key={photo.src}>
                  <a href={photo.source} target="_blank" rel="noreferrer">
                    {photo.location}
                  </a>{" "}
                  — {photo.author},{" "}
                  <a href={photo.license} target="_blank" rel="noreferrer">
                    {photo.licenseName}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </PageShell>
      </div>
    </div>
  );
}
