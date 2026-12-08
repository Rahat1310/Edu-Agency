// QS World University Rankings 2027, checked against the linked QS profiles.
// These profiles describe the named universities, not every partner/group campus.
export const malaysiaRankingEdition = 2027;
export const malaysiaRankingsCheckedOn = "2026-12-08";
export const malaysiaRankingExamples = [
  {
    id: "taylors",
    name: "Taylor’s University",
    city: "Subang Jaya",
    rank: "272",
    tied: false,
    url: "https://www.topuniversities.com/universities/taylors-university",
  },
  {
    id: "sunway",
    name: "Sunway University",
    city: "Bandar Sunway",
    rank: "354",
    tied: true,
    url: "https://www.topuniversities.com/universities/sunway-university",
  },
  {
    id: "inti",
    name: "INTI International University",
    city: "Nilai",
    rank: "406",
    tied: true,
    url: "https://www.topuniversities.com/universities/inti-international-university",
  },
  {
    id: "apu",
    name: "Asia Pacific University (APU)",
    city: "Kuala Lumpur",
    rank: "528",
    tied: true,
    url: "https://www.topuniversities.com/universities/asia-pacific-university-technology-innovation-apu-malaysia",
  },
  {
    id: "mmu",
    name: "Multimedia University (MMU)",
    city: "Cyberjaya",
    rank: "771–780",
    tied: false,
    url: "https://www.topuniversities.com/universities/multimedia-university-mmu",
  },
] as const;

export const malaysiaGuideSources = {
  studentPass:
    "https://www.imi.gov.my/index.php/en/main-services/pass/student-pass/",
  documents: "https://visa.educationmalaysia.gov.my/guidelines/",
};
