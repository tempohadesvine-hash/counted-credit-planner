export type SourceId = "tesu" | "ncc" | "lionel" | "ace";
export type CategoryId =
  | "aviation"
  | "it"
  | "business"
  | "health"
  | "trades"
  | "exams";
export type CreditLevel = "lower" | "upper" | "grad";

export type IconName =
  | "plane"
  | "navigation"
  | "radar"
  | "shield-check"
  | "network"
  | "router"
  | "bug"
  | "cloud"
  | "clipboard-list"
  | "list-checks"
  | "users"
  | "dumbbell"
  | "ambulance"
  | "heart-pulse"
  | "hard-hat"
  | "stethoscope"
  | "briefcase"
  | "clipboard-check"
  | "badge-check"
  | "graduation-cap";

export interface CategoryMeta {
  label: string;
  shortLabel: string;
  icon: IconName;
  /** Very light tint for section backgrounds */
  soft: string;
  /** Stronger tint for icon tiles */
  tint: string;
  /** Deep accent for icons and labels on light backgrounds */
  accent: string;
  /** Deepest shade for headings */
  deep: string;
  /** Chart colour */
  chart: string;
}

export interface Source {
  id: SourceId;
  name: string;
  shortName: string;
  monogram: string;
  location: string;
  kind: string;
  model: string;
  blurb: string;
  accent: string;
  soft: string;
  siteUrl: string;
  claimSummary: string;
}

export interface CourseEquiv {
  code?: string;
  title: string;
  credits: number;
  level: CreditLevel;
}

export interface Pathway {
  id: string;
  sourceId: SourceId;
  credits: number;
  reviewType: string;
  /** Short validity label used on cards and in plan rows */
  validity: string;
  /** Full validity wording used in the drawer */
  validLong: string;
  /** Optional short tier label, such as "HL score 6+" */
  variantLabel?: string;
  /** Minimum exam score required for this tier (IB Higher Level only) */
  minScore?: number;
  courses: CourseEquiv[];
  pathwayNote: string;
  steps: string[];
  documents: string[];
  sourceLabel: string;
  sourceUrl: string;
  verified: string;
}

export interface Credential {
  id: string;
  name: string;
  issuer: string;
  category: CategoryId;
  icon: IconName;
  description: string;
  skills: string[];
  keywords: string[];
  /** Credential ids fully covered by this credential (prevents double counting) */
  covers?: string[];
  /** Pathway used when adding from a card before the student picks a tier */
  defaultPathwayId?: string;
  featured?: boolean;
  pathways: Pathway[];
  goodToKnow: string[];
}

export const CATEGORY_ORDER: CategoryId[] = [
  "aviation",
  "it",
  "business",
  "health",
  "trades",
  "exams",
];

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  aviation: {
    label: "Aviation",
    shortLabel: "Aviation",
    icon: "plane",
    soft: "#E9F3F8",
    tint: "#C8E3F2",
    accent: "#245E7C",
    deep: "#163D51",
    chart: "#5BA7CB",
  },
  it: {
    label: "IT & Cyber",
    shortLabel: "IT & Cyber",
    icon: "shield-check",
    soft: "#EEF4E0",
    tint: "#D6F277",
    accent: "#486B28",
    deep: "#2C4118",
    chart: "#92BC46",
  },
  business: {
    label: "Business",
    shortLabel: "Business",
    icon: "briefcase",
    soft: "#FBF0DA",
    tint: "#F5D68C",
    accent: "#845D18",
    deep: "#54390C",
    chart: "#DFA73B",
  },
  health: {
    label: "Health & Wellness",
    shortLabel: "Health",
    icon: "heart-pulse",
    soft: "#FBE9E1",
    tint: "#F8C4AE",
    accent: "#97472D",
    deep: "#612B1A",
    chart: "#E88662",
  },
  trades: {
    label: "Trades & Safety",
    shortLabel: "Trades",
    icon: "hard-hat",
    soft: "#ECEAF7",
    tint: "#D2CEF0",
    accent: "#4D4988",
    deep: "#2F2C59",
    chart: "#8C85CE",
  },
  exams: {
    label: "Exams & Diplomas",
    shortLabel: "Exams",
    icon: "graduation-cap",
    soft: "#E3F1EF",
    tint: "#B9E0DB",
    accent: "#1F6B63",
    deep: "#123F3A",
    chart: "#3C9B94",
  },
};

export const SOURCE_ORDER: SourceId[] = ["tesu", "ncc", "lionel", "ace"];

export const SOURCES: Record<SourceId, Source> = {
  tesu: {
    id: "tesu",
    name: "Thomas Edison State University",
    shortName: "Thomas Edison State",
    monogram: "T",
    location: "Trenton, New Jersey",
    kind: "Public university",
    model: "Prior Learning Review",
    blurb:
      "New Jersey's online public university reviews licenses, certifications, and exams through its Office of Professional Learning Review.",
    accent: "#1D4A35",
    soft: "#E4EEE7",
    siteUrl:
      "https://www.tesu.edu/about/leadership-departments/oplr/reviews.php",
    claimSummary:
      "Submit TESU's PLR form with your credential documents (and enroll if you haven't already).",
  },
  ncc: {
    id: "ncc",
    name: "Northampton Community College",
    shortName: "Northampton CC",
    monogram: "N",
    location: "Bethlehem, Pennsylvania",
    kind: "Community college",
    model: "Prior Learning Assessment",
    blurb:
      "Northampton publishes noncredit-to-credit agreements and IB Higher Level equivalencies that map credentials and exams to specific courses.",
    accent: "#275E8B",
    soft: "#E4EEF7",
    siteUrl:
      "https://www.northampton.edu/admissions/adult-students/prior-learning-assessment/noncredit-to-credit-agreements.html",
    claimSummary:
      "Apply to NCC, then meet with Prior Learning staff or your advisor to post the approved equivalencies.",
  },
  lionel: {
    id: "lionel",
    name: "Lionel University",
    shortName: "Lionel University",
    monogram: "L",
    location: "Carpinteria, California",
    kind: "Private university",
    model: "Articulation + competency exam",
    blurb:
      "This DEAC-accredited fitness university partners with ISSA and accepts eligible personal-training certifications for transfer credit.",
    accent: "#9A4A32",
    soft: "#F7E8E1",
    siteUrl: "https://www.lionel.edu/transfer-credit",
    claimSummary:
      "Apply, request a transfer-credit evaluation, and schedule your proctored competency exam.",
  },
  ace: {
    id: "ace",
    name: "ACE National Guide",
    shortName: "ACE Credit Registry",
    monogram: "A",
    location: "Washington, DC",
    kind: "Credit review service",
    model: "ACE credit recommendation",
    blurb:
      "The American Council on Education reviews courses and exams and recommends credit. Your college makes the final call.",
    accent: "#7A5A16",
    soft: "#F8EED8",
    siteUrl: "https://www.acenet.edu/National-Guide/Pages/default.aspx",
    claimSummary:
      "Request an ACE transcript and send it to the school you plan to attend.",
  },
};

const NCC_SOURCE_URL = SOURCES.ncc.siteUrl;

function nccPathway(
  id: string,
  credits: number,
  courses: CourseEquiv[],
  pathwayNote: string,
  documents: string[],
): Pathway {
  return {
    id,
    sourceId: "ncc",
    credits,
    reviewType: "Prior Learning Assessment",
    validity: "Current published policy",
    validLong: "Published PLA agreement; policies can change each term",
    courses,
    pathwayNote,
    steps: [
      "Apply to Northampton Community College and submit proof of your credential.",
      "Contact the Office of Prior Learning or your academic advisor to request the PLA review.",
      "Confirm in writing how the course equivalency applies to your program before enrolling in a replacement course.",
    ],
    documents,
    sourceLabel: "Northampton Community College — Noncredit-to-credit agreements",
    sourceUrl: NCC_SOURCE_URL,
    verified: "Dec 2026",
  };
}

const ACE_DOCUMENTS = [
  "ACE transcript or Credly badge showing the credential",
  "College transfer-credit request",
];

const ACE_STEPS = [
  "Confirm the exam or certificate appears in your ACE credit record (or Credly account).",
  "Request an official ACE transcript and send it to the college you plan to attend.",
  "Ask the registrar whether the credit counts as an elective, major, or general-education requirement.",
];

const FAA_DOCUMENTS = [
  "FAA airman certificate and ratings",
  "TESU PLR form (eforms.tesu.edu/appnet/reg19.html)",
  "Student ID, if already enrolled",
];

function tesuFaaPathway(
  id: string,
  credits: number,
  courses: CourseEquiv[],
  pathwayNote: string,
): Pathway {
  return {
    id,
    sourceId: "tesu",
    credits,
    reviewType: "Prior Learning Review",
    validity: "Through Jul 31, 2028",
    validLong: "Effective Dec 1, 2023 – Jul 31, 2028",
    courses,
    pathwayNote,
    steps: [
      "Apply to Thomas Edison State University, or confirm you are already enrolled.",
      "Submit TESU's PLR form with your FAA airman certificate and ratings.",
      "TESU's Registrar verifies the certificate with the FAA and posts the credit.",
      "Review your academic evaluation with an advisor to apply the courses to your degree.",
    ],
    documents: FAA_DOCUMENTS,
    sourceLabel: "TESU Office of Professional Learning Review — FAA",
    sourceUrl: "https://www2.tesu.edu/oplr/client.php?client=FAA-ATP",
    verified: "Dec 2026",
  };
}

const TESU_CYBER_DOCS = [
  "Official certification or vendor-issued verification",
  "TESU PLR form and student ID (if enrolled)",
];


/* ────────────────────────────────────────────────────────────
   International Baccalaureate (IB) — Northampton CC
   NCC recognizes Higher Level (HL) exams only. Credit values below
   were verified against NCC's IB table and the 2026–2027 catalog.
   ──────────────────────────────────────────────────────────── */

export const IB_POLICY_URL =
  "https://www.northampton.edu/admissions/adult-students/prior-learning-assessment/test-out-pathways.html";

const IB_STEPS = [
  "Apply to Northampton Community College and ask the IB to send your official score report to transcripts@northampton.edu.",
  "Ask NCC Records and Registration or the Office of Prior Learning to review your Higher Level exam scores against the published IB table.",
  "Confirm in writing which course equivalencies apply and how they fit your program before enrolling in a replacement course.",
];

const IB_DOCUMENTS = [
  "Official IB Diploma Programme score report (sent directly by the IB)",
  "NCC application and student ID, if already enrolled",
  "List of your Higher Level subjects and scores, if NCC asks",
];

interface IbAwardSeed {
  /** Minimum HL score for this tier (IB scores run 1–7) */
  score: number;
  courses: CourseEquiv[];
  note?: string;
}

interface IbSubjectSeed {
  slug: string;
  name: string;
  /** Lower-case phrase that completes "IB Higher Level exam in ..." */
  field: string;
  awards: IbAwardSeed[];
  note?: string;
}

function lowerCourse(code: string, title: string, credits: number): CourseEquiv {
  return { code, title, credits, level: "lower" };
}

function ibTierLabel(index: number, awards: IbAwardSeed[]): string {
  const score = awards[index].score;
  const next = awards[index + 1]?.score;
  if (next === undefined) return `HL score ${score}+`;
  if (next === score + 1) return `HL score ${score}`;
  return `HL score ${score}–${next - 1}`;
}

function ibDescription(seed: IbSubjectSeed): string {
  const awards = [...seed.awards].sort((a, b) => a.score - b.score);
  const awardText =
    awards.length === 1
      ? `${awards[0].courses.reduce((sum, c) => sum + c.credits, 0)} credits for an HL score of ${awards[0].score} or higher`
      : awards
          .map(
            (award, index) =>
              `${award.courses.reduce((sum, c) => sum + c.credits, 0)} credits for ${ibTierLabel(index, awards)}`,
          )
          .join(", or ");
  return `IB Higher Level exam in ${seed.field}. NCC publishes ${awardText}.`;
}

function ibCredential(seed: IbSubjectSeed): Credential {
  const awards = [...seed.awards].sort((a, b) => a.score - b.score);
  const pathways: Pathway[] = awards.map((award, index) => {
    const credits = award.courses.reduce((sum, course) => sum + course.credits, 0);
    const threshold = ibTierLabel(index, awards);
    return {
      id: `ncc-ib-${seed.slug}-${award.score}`,
      sourceId: "ncc",
      credits,
      reviewType: "Prior Learning Assessment",
      validity: "Current published policy",
      validLong:
        "Current published IB table; policies, course codes, and course credits can change each term",
      variantLabel: threshold,
      minScore: award.score,
      courses: award.courses,
      pathwayNote:
        award.note ??
        `NCC publishes ${credits} ${credits === 1 ? "credit" : "credits"} for ${threshold} on this Higher Level exam. NCC's PLA office confirms the final course equivalency and how it fits your program.`,
      steps: IB_STEPS,
      documents: IB_DOCUMENTS,
      sourceLabel: "Northampton Community College — IB Higher Level credit equivalencies",
      sourceUrl: IB_POLICY_URL,
      verified: "Dec 2026",
    };
  });

  return {
    id: `ib-${seed.slug}`,
    name: `IB ${seed.name} (HL)`,
    issuer: "International Baccalaureate",
    category: "exams",
    icon: "graduation-cap",
    defaultPathwayId: pathways[0].id,
    description: ibDescription(seed),
    skills: [
      `${seed.name} (HL)`,
      "Subject mastery",
      "Critical thinking",
      "Research & analysis",
      "Academic writing",
    ],
    keywords: [
      "ib",
      "international baccalaureate",
      "diploma programme",
      "dp",
      "higher level",
      "hl",
      "exam",
      "college credit",
      seed.name.toLowerCase(),
      ...seed.slug.split("-"),
    ],
    pathways,
    goodToKnow: [
      "NCC recognizes Higher Level (HL) exams only. Standard Level (SL) exams do not earn credit under its published IB table.",
      "NCC's IB award is campus-specific. Thomas Edison State University does not publish IB credit, so this award applies at Northampton only.",
      "Official IB scores must be sent to NCC Records and Registration for review. The final award and course placement rest with NCC.",
      ...(seed.note ? [seed.note] : []),
    ],
  };
}

const IB_SUBJECT_SEEDS: IbSubjectSeed[] = [
  {
    slug: "biology-hl",
    name: "Biology",
    field: "cells, genetics, ecology, and human physiology",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("BIOS 107", "Introduction to Biology I", 4)],
      },
    ],
  },
  {
    slug: "business-management-hl",
    name: "Business Management",
    field: "business organization, marketing, finance, and operations",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("BUSA 205", "Management Fundamentals", 3)],
      },
    ],
  },
  {
    slug: "chemistry-hl",
    name: "Chemistry",
    field: "atomic structure, bonding, energetics, and organic chemistry",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("CHEM 120", "General Chemistry I", 4)],
      },
    ],
  },
  {
    slug: "computer-science-hl",
    name: "Computer Science",
    field: "computational thinking, algorithms, data structures, and programming",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("CISC 100", "Information Technology Fundamentals", 4)],
      },
    ],
  },
  {
    slug: "dance-hl",
    name: "Dance",
    field: "dance history, performance, composition, and critical analysis",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("DANC 101", "Dance History", 3)],
      },
    ],
  },
  {
    slug: "design-technology-hl",
    name: "Design Technology",
    field: "design thinking, materials, modelling, and human factors",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("ARTA 111", "Principles of 2-D Design and Color", 3)],
      },
    ],
  },
  {
    slug: "economics-hl",
    name: "Economics",
    field: "microeconomics, macroeconomics, international trade, and development",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("ECON 201", "Macroeconomics", 3)],
      },
    ],
  },
  {
    slug: "english-a-literature-hl",
    name: "English A: Literature",
    field: "close reading, literary analysis, and written argument across genres",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("ENGL 151", "English II", 3)],
      },
    ],
  },
  {
    slug: "english-b-hl",
    name: "English B",
    field: "language acquisition, written production, and intercultural communication",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("ENGL 101", "English I", 3)],
      },
    ],
  },
  {
    slug: "film-hl",
    name: "Film",
    field: "film history, cinematic technique, and critical analysis",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("COMM 220", "Introduction to Film", 3)],
        note: "NCC's IB table lists this equivalency as CMTH 220, the course's former code. It is now COMM 220 in NCC's catalog.",
      },
    ],
    note: "NCC's IB table lists CMTH 220 for Film; the current catalog code is COMM 220.",
  },
  {
    slug: "french-b-hl",
    name: "French B",
    field: "French language acquisition, written production, and intercultural communication",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("MDLA 102", "Elementary French I", 3)],
      },
      {
        score: 6,
        courses: [
          lowerCourse("MDLA 102", "Elementary French I", 3),
          lowerCourse("MDLA 112", "Elementary French II", 3),
        ],
      },
    ],
  },
  {
    slug: "further-mathematics-hl",
    name: "Further Mathematics",
    field: "advanced algebra, calculus, and mathematical proof",
    awards: [
      {
        score: 4,
        courses: [
          lowerCourse(
            "MATH",
            "MATH 150, MATH 180, or MATH 202 — 3 to 4 credits depending on program",
            3,
          ),
        ],
        note: "NCC's table lists 3 or 4 credits for an HL score of 4, depending on your program of study. Counted uses 3 credits, the low end of that range, so the estimate is conservative.",
      },
      {
        score: 6,
        courses: [
          lowerCourse(
            "MATH",
            "MATH 150, MATH 180, or MATH 202 sequence — 6 to 8 credits depending on program",
            6,
          ),
        ],
        note: "NCC's table lists 6–8 credits for an HL score of 6 or higher, depending on your program of study. Counted uses 6 credits, the low end of that range; your NCC award could be higher.",
      },
    ],
    note: "NCC lists Further Mathematics HL credit as 3–4 credits for a score of 4 and 6–8 credits for a score of 6 or higher, depending on program. Counted uses the low end (3 or 6 credits); confirm the exact amount with NCC. Further Mathematics HL's last IB exams were in 2020, so confirm with NCC before assuming this award applies to a current IB math course.",
  },
  {
    slug: "geography-hl",
    name: "Geography",
    field: "physical and human geography, fieldwork, and global change",
    awards: [
      {
        score: 3,
        courses: [lowerCourse("GEOG", "Geography General Elective", 3)],
        note: "NCC awards a 3-credit general geography elective rather than a specific course, so the credit counts as an elective and its use depends on your program.",
      },
    ],
  },
  {
    slug: "history-hl",
    name: "History",
    field: "historical inquiry, source analysis, and comparative study",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("HIST", "History General Elective", 3)],
        note: "NCC awards a general history elective rather than a specific course. Counted uses 3 credits, matching NCC's other 3-credit general elective awards; confirm the amount with NCC.",
      },
    ],
    note: "NCC's IB table lists a General HIST Elective without a credit-hour value. Counted uses 3 credits, consistent with NCC's other general elective awards; confirm with NCC.",
  },
  {
    slug: "information-technology-in-a-global-society-hl",
    name: "Information Technology in a Global Society",
    field: "information technology, its social impact, and ethical issues",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("CISC 101", "Introduction to Information Technology", 3)],
      },
    ],
    note: "ITGS was last assessed in 2023 and has been replaced in the IB Diploma Programme by Digital Society. NCC's table still lists ITGS; ask NCC whether a Digital Society HL score can be reviewed under this award.",
  },
  {
    slug: "mathematics-hl",
    name: "Mathematics",
    field: "algebra, functions, calculus, and mathematical reasoning",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("MATH 160", "Pre-Calculus", 4)],
      },
      {
        score: 6,
        courses: [
          lowerCourse("MATH 160", "Pre-Calculus", 4),
          lowerCourse("MATH 180", "Calculus I", 4),
        ],
      },
    ],
    note: "NCC's table lists 'Mathematics (HL)', the pre-2019 IB math course. The IB now offers Mathematics: analysis and approaches HL and Mathematics: applications and interpretation HL; confirm with NCC which current course, if any, maps to these awards.",
  },
  {
    slug: "music-hl",
    name: "Music",
    field: "music theory, listening, performance, and composition",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("MUSC 110", "Fundamentals of Music I", 3)],
      },
    ],
  },
  {
    slug: "philosophy-hl",
    name: "Philosophy",
    field: "metaphysics, epistemology, ethics, and philosophical argument",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("PHIL 201", "Introduction to Philosophy", 3)],
      },
    ],
  },
  {
    slug: "physics-hl",
    name: "Physics",
    field: "mechanics, fields, waves, and modern physics",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("PHYS 101", "Physics I", 4)],
      },
      {
        score: 6,
        courses: [
          lowerCourse("PHYS 101", "Physics I", 4),
          lowerCourse("PHYS 151", "Physics II", 4),
        ],
        note: "NCC's table awards PHYS 101 for an HL score of 5, and PHYS 101 plus PHYS 151 for an HL score of 6 or higher.",
      },
    ],
  },
  {
    slug: "psychology-hl",
    name: "Psychology",
    field: "biological, cognitive, and sociocultural approaches to behavior",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("PSYC 103", "Introduction to Psychology", 3)],
      },
    ],
  },
  {
    slug: "sport-exercise-and-health-science-hl",
    name: "Sport, Exercise, and Health Science",
    field: "exercise physiology, biomechanics, nutrition, and sports psychology",
    awards: [
      {
        score: 5,
        courses: [
          lowerCourse(
            "SMAT 101",
            "Foundations of Sports Medicine and Rehabilitation Sciences",
            3,
          ),
        ],
      },
    ],
  },
  {
    slug: "spanish-a-hl",
    name: "Spanish A",
    field: "Spanish-language literary analysis and written argument",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("ENGL 250G", "Latin American Literature", 3)],
      },
      {
        score: 6,
        courses: [
          lowerCourse("ENGL 250G", "Latin American Literature", 3),
          lowerCourse("HUMA", "Humanities General Elective", 3),
        ],
      },
    ],
    note: "NCC maps Spanish A (HL) to English literature and humanities electives, not Spanish language courses. This is the equivalency NCC publishes.",
  },
  {
    slug: "spanish-b-hl",
    name: "Spanish B",
    field: "Spanish language acquisition, written production, and intercultural communication",
    awards: [
      {
        score: 5,
        courses: [lowerCourse("MDLA 103", "Elementary Spanish I", 3)],
      },
      {
        score: 6,
        courses: [
          lowerCourse("MDLA 103", "Elementary Spanish I", 3),
          lowerCourse("MDLA 133", "Intermediate Spanish II", 3),
        ],
      },
    ],
  },
  {
    slug: "theatre-hl",
    name: "Theatre",
    field: "theatre history, performance, production, and critical analysis",
    awards: [
      {
        score: 4,
        courses: [
          lowerCourse(
            "THEA 110",
            "Introduction to the Theatre Production/Technology (formerly CMTH 110)",
            3,
          ),
        ],
        note: "NCC's IB table lists this equivalency as CMTH 110. NCC's current catalog lists the course as THEA 110, Introduction to the Theatre Production/Technology.",
      },
    ],
    note: "NCC's IB table lists CMTH 110 for Theatre; the current catalog lists it as THEA 110.",
  },
  {
    slug: "visual-arts-hl",
    name: "Visual Arts",
    field: "studio practice, visual analysis, and portfolio development",
    awards: [
      {
        score: 4,
        courses: [lowerCourse("ARTA", "Visual Arts General Elective", 3)],
        note: "NCC awards a 3-credit general art elective rather than a specific studio course, so the credit counts as an elective and its use depends on your program.",
      },
    ],
  },
];

export const IB_CREDENTIALS: Credential[] = IB_SUBJECT_SEEDS.map(ibCredential);

export const CREDENTIALS: Credential[] = [
  // ─────────────────────────────────────────────────────────────
  // AVIATION
  // ─────────────────────────────────────────────────────────────
  {
    id: "faa-atp",
    name: "FAA Airline Transport Pilot (ATP) Certificate",
    issuer: "Federal Aviation Administration",
    category: "aviation",
    icon: "plane",
    featured: true,
    covers: ["faa-private", "faa-instrument"],
    description:
      "The highest pilot certificate issued by the FAA. An ATP (including a restricted ATP) builds on the private, instrument, and commercial training you have already completed.",
    skills: [
      "Flight operations",
      "Instrument procedures",
      "Crew resource management",
      "Aviation safety",
      "Air carrier operations",
    ],
    keywords: [
      "pilot",
      "pilots license",
      "faa",
      "atp",
      "airline",
      "aviation",
      "flight",
      "airplane",
      "helicopter",
      "restricted atp",
    ],
    pathways: [
      tesuFaaPathway(
        "tesu-faa-atp",
        56,
        [
          {
            code: "AVF-4110",
            title: "Airline Transport Pilot Ground",
            credits: 3,
            level: "upper",
          },
          {
            code: "AVF-4111",
            title: "Airline Transport Pilot Ground II",
            credits: 4,
            level: "upper",
          },
          {
            code: "AVF-4210",
            title: "Airline Transport Pilot Flight I",
            credits: 9,
            level: "upper",
          },
          {
            code: "AVF-4220",
            title: "Airline Transport Pilot Flight II",
            credits: 9,
            level: "upper",
          },
          {
            code: "AVF-3130",
            title: "Instrument Pilot Ground",
            credits: 4,
            level: "upper",
          },
          {
            code: "AVF-3250",
            title: "Instrument Pilot Flight",
            credits: 4,
            level: "upper",
          },
          {
            code: "AVF-3232",
            title: "Commercial Pilot Ground",
            credits: 7,
            level: "upper",
          },
          {
            code: "AVF-3230",
            title: "Commercial Pilot Flight",
            credits: 4,
            level: "upper",
          },
          {
            code: "AVF-3233",
            title: "Commercial Pilot Airplane Flight",
            credits: 3,
            level: "upper",
          },
          {
            code: "AVF-1140",
            title: "Private Pilot Ground II",
            credits: 3,
            level: "lower",
          },
          {
            code: "AVF-1110",
            title: "Private Pilot Ground",
            credits: 3,
            level: "lower",
          },
          {
            code: "AVF-1210",
            title: "Private Pilot Airplane Flight",
            credits: 3,
            level: "lower",
          },
        ],
        "Award shown for the Airplane rating; TESU lists the same 56-credit total for the Helicopter rating. Restricted ATP certificates are included.",
      ),
    ],
    goodToKnow: [
      "TESU's review runs through July 31, 2028 for certificates issued since Dec 1, 2023. Older certificates may qualify under a prior review or an effective-date exception.",
      "ACE ended its FAA training credit program in January 2026. This is a separate university PLR award, not an ACE recommendation.",
      "Your highest pilot certificate sets the award. Counted replaces lower pilot credentials with the ATP award so credits are never double-counted.",
    ],
  },
  {
    id: "faa-private",
    name: "FAA Private Pilot Certificate",
    issuer: "Federal Aviation Administration",
    category: "aviation",
    icon: "plane",
    description:
      "The foundational FAA pilot certificate. It proves you can operate an aircraft safely as pilot in command and is the base for every later rating.",
    skills: [
      "Aircraft operations",
      "Airspace & regulations",
      "Flight planning",
      "Aeromedical factors",
      "Radio communication",
    ],
    keywords: [
      "pilot",
      "private pilot",
      "pilot license",
      "faa",
      "ppl",
      "aviation",
      "flight",
      "airplane",
      "helicopter",
    ],
    pathways: [
      tesuFaaPathway(
        "tesu-faa-private",
        9,
        [
          {
            code: "AVF-1110",
            title: "Private Pilot Ground",
            credits: 3,
            level: "lower",
          },
          {
            code: "AVF-1140",
            title: "Private Pilot Ground II",
            credits: 3,
            level: "lower",
          },
          {
            code: "AVF-1210",
            title: "Private Pilot Airplane Flight",
            credits: 3,
            level: "lower",
          },
        ],
        "Award shown for the Private Pilot Airplane rating. TESU lists the same 9-credit total for helicopter and gyroplane ratings.",
      ),
    ],
    goodToKnow: [
      "If you also hold an instrument rating, add it separately: its 8 credits cover different courses and can stack with this award. ATP holders should add the ATP certificate instead.",
      "TESU's current review covers certificates issued Dec 1, 2023 through July 31, 2028.",
    ],
  },
  {
    id: "faa-instrument",
    name: "FAA Instrument Rating — Airplane",
    issuer: "Federal Aviation Administration",
    category: "aviation",
    icon: "navigation",
    description:
      "The instrument rating lets you fly under instrument flight rules (IFR) in clouds and low visibility, using navigation systems and instrument approaches.",
    skills: [
      "Instrument flight rules",
      "IFR navigation",
      "Instrument approaches",
      "Weather decision-making",
      "Systems & instruments",
    ],
    keywords: [
      "pilot",
      "instrument rating",
      "ifr",
      "faa",
      "aviation",
      "flight",
      "airplane",
      "pilot license",
    ],
    pathways: [
      tesuFaaPathway(
        "tesu-faa-instrument",
        8,
        [
          {
            code: "AVF-3130",
            title: "Instrument Pilot Ground",
            credits: 4,
            level: "upper",
          },
          {
            code: "AVF-3250",
            title: "Instrument Pilot Flight",
            credits: 4,
            level: "upper",
          },
        ],
        "Award shown for Airplane and Helicopter instrument ratings. The 8 credits cover Instrument Pilot Ground and Flight, which are separate from the Private Pilot award.",
      ),
    ],
    goodToKnow: [
      "You can add both Private Pilot (9 credits) and Instrument Rating (8 credits) to your plan; their courses do not overlap. An ATP certificate already includes both, so Counted keeps only the higher ATP award.",
      "TESU's current review covers ratings issued Dec 1, 2023 through July 31, 2028.",
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // IT & CYBER
  // ─────────────────────────────────────────────────────────────
  {
    id: "comptia-cysa",
    name: "CompTIA Cybersecurity Analyst (CySA+)",
    issuer: "CompTIA",
    category: "it",
    icon: "radar",
    featured: true,
    description:
      "CompTIA's analyst-level certification proves you can detect, investigate, and respond to cybersecurity threats using behavioral analytics and continuous monitoring.",
    skills: [
      "Threat detection",
      "Vulnerability management",
      "Incident response",
      "Security analytics",
      "SIEM & logging",
    ],
    keywords: [
      "cysa",
      "cysa+",
      "cysa plus",
      "comptia",
      "cybersecurity",
      "security analyst",
      "soc",
      "cyber",
      "it",
    ],
    pathways: [
      nccPathway(
        "ncc-cysa",
        4,
        [
          {
            code: "CISC 205",
            title: "Computer & Information Science course equivalency",
            credits: 4,
            level: "lower",
          },
        ],
        "Northampton lists this as a 4-credit equivalency (CISC 205) under its noncredit-to-credit agreements.",
        [
          "Official CompTIA CySA+ certificate or Credly badge",
          "NCC application / student record",
          "Any supporting documentation requested by the PLA office",
        ],
      ),
    ],
    goodToKnow: [
      "This is Northampton's published PLA award, not a universal ACE recommendation. Other schools may award different credit or none.",
      "PLA credit is posted after you apply and submit proof of the certification. Ask for written confirmation before paying for a course you hope to waive.",
    ],
  },
  {
    id: "comptia-security",
    name: "CompTIA Security+",
    issuer: "CompTIA",
    category: "it",
    icon: "shield-check",
    description:
      "The baseline cybersecurity certification covering threats, attacks, architecture, operations, and governance — often the first security credential employers ask for.",
    skills: [
      "Threats & vulnerabilities",
      "Security architecture",
      "Identity & access",
      "Risk & compliance",
      "Cryptography",
    ],
    keywords: [
      "security+",
      "security plus",
      "comptia",
      "cybersecurity",
      "infosec",
      "security",
      "it",
    ],
    pathways: [
      nccPathway(
        "ncc-security",
        4,
        [
          {
            code: "CISC 180",
            title: "Cybersecurity course equivalency",
            credits: 4,
            level: "lower",
          },
        ],
        "Northampton lists a 4-credit equivalency (CISC 180) under its PLA agreements.",
        [
          "Official CompTIA Security+ certificate or Credly badge",
          "NCC application / student record",
        ],
      ),
      {
        id: "tesu-security",
        sourceId: "tesu",
        credits: 3,
        reviewType: "Prior Learning Review",
        validity: "Through May 31, 2027",
        validLong: "Effective Aug 1, 2022 – May 31, 2027",
        courses: [
          {
            code: "CYB-2200",
            title: "Cybersecurity course equivalency",
            credits: 3,
            level: "lower",
          },
        ],
        pathwayNote:
          "TESU lists a 3-credit course equivalency (CYB-2200) for Security+ through May 31, 2027.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Submit TESU's PLR form with your official Security+ certification or Credly badge.",
          "TESU verifies the credential and posts the CYB-2200 equivalency.",
          "Review your academic evaluation with an advisor to apply it to your degree.",
        ],
        documents: TESU_CYBER_DOCS,
        sourceLabel: "TESU Office of Professional Learning Review — CompTIA",
        sourceUrl: "https://www2.tesu.edu/oplr/company.php?client=CompTIA",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "One credential counts once: choose the pathway you actually plan to claim. The plan uses the selected school's award.",
      "Awards are campus-specific. Northampton and TESU each publish their own credit values, and other schools may award different amounts.",
    ],
  },
  {
    id: "comptia-network",
    name: "CompTIA Network+",
    issuer: "CompTIA",
    category: "it",
    icon: "network",
    description:
      "A vendor-neutral networking certification covering network design, implementation, operations, security, and troubleshooting.",
    skills: [
      "Network architecture",
      "Routing & switching",
      "Network security",
      "Troubleshooting",
      "IP services",
    ],
    keywords: [
      "network+",
      "network plus",
      "comptia",
      "networking",
      "network",
      "it",
    ],
    pathways: [
      nccPathway(
        "ncc-network",
        4,
        [
          {
            code: "CISC 137",
            title: "Networking course equivalency",
            credits: 4,
            level: "lower",
          },
        ],
        "Northampton lists a 4-credit equivalency (CISC 137) under its PLA agreements.",
        [
          "Official CompTIA Network+ certificate or Credly badge",
          "NCC application / student record",
        ],
      ),
      {
        id: "tesu-network",
        sourceId: "tesu",
        credits: 3,
        reviewType: "Prior Learning Review",
        validity: "Through May 31, 2027",
        validLong: "Effective Aug 1, 2022 – May 31, 2027",
        courses: [
          {
            code: "ITS-1400",
            title: "Networking course equivalency",
            credits: 3,
            level: "lower",
          },
        ],
        pathwayNote:
          "TESU lists a 3-credit course equivalency (ITS-1400) for Network+ through May 31, 2027.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Submit TESU's PLR form with your official Network+ certification or Credly badge.",
          "TESU verifies the credential and posts the ITS-1400 equivalency.",
          "Review your academic evaluation with an advisor to apply it to your degree.",
        ],
        documents: TESU_CYBER_DOCS,
        sourceLabel: "TESU Office of Professional Learning Review — CompTIA",
        sourceUrl: "https://www2.tesu.edu/oplr/company.php?client=CompTIA",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "One credential counts once: choose the pathway you actually plan to claim. The plan uses the selected school's award.",
      "Northampton and TESU publish their own awards. Confirm how the course would apply to your specific program.",
    ],
  },
  {
    id: "cisco-ccna",
    name: "Cisco Certified Network Associate (CCNA)",
    issuer: "Cisco",
    category: "it",
    icon: "router",
    description:
      "Cisco's associate-level networking certification covering network fundamentals, IP connectivity, security fundamentals, and automation.",
    skills: [
      "Routing & switching",
      "IP connectivity",
      "Network security",
      "Network automation",
      "Infrastructure services",
    ],
    keywords: [
      "ccna",
      "cisco",
      "networking",
      "network engineer",
      "routing",
      "switching",
      "it",
    ],
    pathways: [
      nccPathway(
        "ncc-ccna",
        12,
        [
          {
            code: "CISC 131, 267 & 271",
            title: "Networking & infrastructure course equivalencies",
            credits: 12,
            level: "lower",
          },
        ],
        "Northampton lists 12 credits across three courses (CISC 131, CISC 267 and CISC 271).",
        [
          "Official Cisco CCNA certification or verification",
          "NCC application / student record",
        ],
      ),
      {
        id: "tesu-ccna",
        sourceId: "tesu",
        credits: 3,
        reviewType: "Prior Learning Review",
        validity: "Through May 31, 2027",
        validLong: "Effective Aug 1, 2022 – May 31, 2027",
        courses: [
          {
            code: "ITS-2400",
            title: "Networking course equivalency",
            credits: 3,
            level: "lower",
          },
        ],
        pathwayNote:
          "TESU lists a 3-credit networking course equivalency (ITS-2400) through May 31, 2027.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Download your CCNA certificate PDF from Cisco's certification tracking system.",
          "Email the PDF to transcripts@tesu.edu so the Registrar can verify its code.",
          "Confirm the posted ITS-2400 equivalency in your academic evaluation.",
        ],
        documents: [
          "Cisco CCNA certificate PDF with verification code",
          "TESU student ID / PLR request",
        ],
        sourceLabel: "TESU Office of Professional Learning Review — Cisco",
        sourceUrl: "https://www2.tesu.edu/oplr/company.php?client=Cisco",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "The same CCNA earns 12 credits at Northampton and 3 at TESU. Pick the pathway that matches the school you plan to attend.",
      "Northampton's award covers three courses under its PLA agreement. Confirm with an advisor that those courses fit your program.",
    ],
  },
  {
    id: "ec-council-ceh",
    name: "Certified Ethical Hacker (CEH)",
    issuer: "EC-Council",
    category: "it",
    icon: "bug",
    description:
      "EC-Council's offensive-security certification covering reconnaissance, scanning, exploitation, and defensive countermeasures in ethical hacking engagements.",
    skills: [
      "Reconnaissance",
      "Vulnerability analysis",
      "System hacking",
      "Web application security",
      "Penetration testing",
    ],
    keywords: [
      "ceh",
      "ethical hacker",
      "ec-council",
      "eccouncil",
      "hacking",
      "penetration testing",
      "cybersecurity",
      "it",
    ],
    pathways: [
      {
        id: "tesu-ceh",
        sourceId: "tesu",
        credits: 3,
        reviewType: "Prior Learning Review",
        validity: "Through May 31, 2027",
        validLong: "Effective Aug 1, 2022 – May 31, 2027",
        courses: [
          {
            code: "CYB-3200",
            title: "Ethical hacking course equivalency",
            credits: 3,
            level: "upper",
          },
        ],
        pathwayNote:
          "TESU lists a 3-credit upper-division course equivalency (CYB-3200) through May 31, 2027.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Send EC-Council's Information Release Form to membersupport@eccouncil.org.",
          "Ask EC-Council to send your score transcript directly to transcripts@tesu.edu.",
          "Confirm the posted CYB-3200 equivalency in your academic evaluation.",
        ],
        documents: [
          "EC-Council score transcript sent to transcripts@tesu.edu",
          "EC-Council Information Release Form",
        ],
        sourceLabel: "TESU Office of Professional Learning Review — EC-Council",
        sourceUrl:
          "https://www2.tesu.edu/oplr/company.php?client=EC-Council",
        verified: "Dec 2026",
      },
      nccPathway(
        "ncc-ceh",
        3,
        [
          {
            code: "CISC 284",
            title: "Ethical hacking course equivalency",
            credits: 3,
            level: "lower",
          },
        ],
        "Northampton lists a 3-credit equivalency (CISC 284) under its PLA agreements.",
        [
          "Official EC-Council CEH certificate or verification",
          "NCC application / student record",
        ],
      ),
    ],
    goodToKnow: [
      "Same 3 credits, different levels: TESU lists upper-division CYB-3200; Northampton lists CISC 284, a community-college course. Pick the pathway that fits your target degree.",
      "One credential counts once in your plan. Other schools may award different credit or none.",
    ],
  },
  {
    id: "microsoft-az900",
    name: "Microsoft Azure Fundamentals (AZ-900)",
    issuer: "Microsoft",
    category: "it",
    icon: "cloud",
    description:
      "Microsoft's foundational cloud certification covering Azure concepts, core services, security, identity, governance, privacy, and cost management.",
    skills: [
      "Cloud concepts",
      "Azure core services",
      "Azure security",
      "Identity & governance",
      "Cost management",
    ],
    keywords: [
      "az-900",
      "az900",
      "azure",
      "microsoft",
      "cloud",
      "azure fundamentals",
      "it",
    ],
    pathways: [
      {
        id: "ace-az900",
        sourceId: "ace",
        credits: 3,
        reviewType: "ACE credit recommendation",
        validity: "Through May 31, 2028",
        validLong: "ACE recommendation period Jun 1, 2025 – May 31, 2028",
        courses: [
          {
            code: "ACE MLS-0054",
            title: "Cloud Computing Fundamentals",
            credits: 3,
            level: "lower",
          },
        ],
        pathwayNote:
          "ACE recommends 3 lower-division credits in Cloud Computing Fundamentals for the current AZ-900 exam (ACE ID MLS-0054).",
        steps: ACE_STEPS,
        documents: ACE_DOCUMENTS,
        sourceLabel: "ACE National Guide — Microsoft AZ-900 (MLS-0054)",
        sourceUrl:
          "https://www.acenet.edu/National-Guide/Pages/Course.aspx?org=Microsoft+Corporation&cid=4e7a0f35-4c66-f011-bec3-6045bd0a9dd8&oid=46099b28-9016-e811-810f-5065f38bf0e1",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "ACE recommends credit; it does not award it. Your college decides whether the 3 credits count as an elective, major, or general-education course.",
      "The current recommendation covers exams passed June 1, 2025 through May 31, 2028. Confirm the exam version you passed matches.",
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // BUSINESS
  // ─────────────────────────────────────────────────────────────
  {
    id: "pmp",
    name: "Project Management Professional (PMP)",
    issuer: "Project Management Institute",
    category: "business",
    icon: "clipboard-list",
    description:
      "PMI's flagship project-management certification for experienced leaders who manage projects, teams, budgets, and risk end to end.",
    skills: [
      "Project planning",
      "Risk management",
      "Agile & predictive methods",
      "Stakeholder management",
      "Budget & procurement",
    ],
    keywords: [
      "pmp",
      "project management",
      "pmi",
      "project manager",
      "business",
      "management",
    ],
    pathways: [
      {
        id: "tesu-pmp",
        sourceId: "tesu",
        credits: 3,
        reviewType: "Prior Learning Review",
        validity: "Through Feb 28, 2031",
        validLong: "Effective Apr 1, 2023 – Feb 28, 2031",
        courses: [
          {
            code: "PJM-5100",
            title: "Project Management (graduate level)",
            credits: 3,
            level: "grad",
          },
        ],
        pathwayNote:
          "TESU lists a 3-credit graduate-level equivalency (PJM-5100). Undergraduates can use it for MAN-4350 where that course is required.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Submit a copy of your active PMP certificate through TESU's Honor Form.",
          "TESU verifies that your certification is active in PMI's registry.",
          "Confirm with an advisor how PJM-5100 applies to your degree or certificate.",
        ],
        documents: [
          "Copy of your active PMP certificate",
          "TESU Honor Form / PLR submission",
        ],
        sourceLabel: "TESU Office of Professional Learning Review — PMI",
        sourceUrl: "https://www2.tesu.edu/oplr/client.php?client=PMI",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "This is graduate-level credit at TESU. It may apply differently to an undergraduate degree than to a master's program, so confirm with an advisor.",
      "TESU verifies that your PMP is active through PMI's registry. The review runs through Feb 28, 2031.",
    ],
  },
  {
    id: "google-pm",
    name: "Google Project Management Professional Certificate",
    issuer: "Google via Coursera",
    category: "business",
    icon: "list-checks",
    description:
      "A career-focused project-management program covering the full project life cycle, Agile and Scrum, stakeholder communication, and capstone projects.",
    skills: [
      "Project life cycle",
      "Agile & Scrum",
      "Stakeholder communication",
      "Budgeting & risk",
      "Project documentation",
    ],
    keywords: [
      "google",
      "project management",
      "coursera",
      "google project management",
      "agile",
      "scrum",
      "business",
    ],
    pathways: [
      {
        id: "ace-google-pm",
        sourceId: "ace",
        credits: 9,
        reviewType: "ACE credit recommendation",
        validity: "Through Sep 30, 2027",
        validLong: "ACE recommendation period Dec 1, 2025 – Sep 30, 2027",
        courses: [
          {
            code: "ACE GOOG-0003",
            title: "Introduction to Project Management",
            credits: 3,
            level: "lower",
          },
          {
            title: "Project Management",
            credits: 3,
            level: "upper",
          },
          {
            title: "Agile Project Management",
            credits: 3,
            level: "upper",
          },
        ],
        pathwayNote:
          "ACE recommends 9 semester hours: 3 lower-division in Introduction to Project Management and 6 upper-division across Project Management and Agile Project Management.",
        steps: ACE_STEPS,
        documents: ACE_DOCUMENTS,
        sourceLabel:
          "ACE National Guide — Google Project Management (GOOG-0003)",
        sourceUrl:
          "https://www.acenet.edu/National-Guide/Pages/Course.aspx?org=Google&cid=bc70b1a8-2bf9-eb11-94ef-000d3a3396c4",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "ACE's recommendation covers the certificate completed Dec 1, 2025 through Sept 30, 2027. Send an ACE transcript, not a Coursera certificate alone.",
      "Many colleges accept ACE credit as free electives rather than major requirements. Ask your registrar how these 9 credits would apply.",
    ],
  },
  {
    id: "shrm-scp",
    name: "SHRM Senior Certified Professional (SHRM-SCP)",
    issuer: "SHRM",
    category: "business",
    icon: "users",
    description:
      "SHRM's senior HR credential for professionals who develop and execute people strategy and align HR with organizational goals.",
    skills: [
      "HR strategy",
      "Talent management",
      "Total rewards",
      "Employee relations",
      "Organizational effectiveness",
    ],
    keywords: [
      "shrm",
      "shrm-scp",
      "shrm scp",
      "human resources",
      "hr",
      "business",
      "management",
    ],
    pathways: [
      nccPathway(
        "ncc-shrm-scp",
        6,
        [
          {
            code: "COMM 101",
            title: "Communication course equivalency",
            credits: 3,
            level: "lower",
          },
          {
            code: "BUSA 226",
            title: "Business course equivalency",
            credits: 3,
            level: "lower",
          },
        ],
        "Northampton lists 6 credits (COMM 101 and BUSA 226) for SHRM-SCP under its PLA agreements.",
        [
          "Official SHRM-SCP certificate or verification",
          "NCC application / student record",
        ],
      ),
    ],
    goodToKnow: [
      "This is Northampton's published PLA award. It is not an ACE recommendation and may not transfer to other schools.",
      "Submit your SHRM-SCP credential and confirm with an advisor how COMM 101 and BUSA 226 fit your degree or certificate.",
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // HEALTH & WELLNESS
  // ─────────────────────────────────────────────────────────────
  {
    id: "issa-cpt",
    name: "ISSA Certified Personal Trainer (CPT)",
    issuer: "International Sports Sciences Association",
    category: "health",
    icon: "dumbbell",
    featured: true,
    description:
      "ISSA's certified personal trainer credential covers exercise science, client assessment, program design, and nutrition fundamentals for coaching real clients.",
    skills: [
      "Exercise science",
      "Client assessment",
      "Program design",
      "Nutrition fundamentals",
      "Coaching & behavior change",
    ],
    keywords: [
      "issa",
      "cpt",
      "personal trainer",
      "personal training",
      "fitness",
      "trainer",
      "wellness",
      "health",
    ],
    pathways: [
      {
        id: "lionel-issa",
        sourceId: "lionel",
        credits: 4,
        reviewType: "Articulation + competency exam",
        validity: "Current transfer-credit policy",
        validLong: "Current published transfer-credit policy (verified Dec 2026)",
        courses: [
          {
            code: "Lionel transfer",
            title: "Personal training certification credit",
            credits: 4,
            level: "lower",
          },
        ],
        pathwayNote:
          "Lionel accepts eligible ISSA personal training certifications for up to 4 credits toward a bachelor's, or up to 2 toward an associate degree, after a proctored competency exam.",
        steps: [
          "Apply to Lionel University and request a transfer-credit evaluation.",
          "Submit your official ISSA certification or transcript for review.",
          "Pass the proctored competency exam with a score of 75% or higher.",
          "Confirm your final credit award with admissions before enrolling in overlapping courses.",
        ],
        documents: [
          "Official ISSA certification or transcript",
          "Lionel transfer-credit application",
          "Photo ID for the proctored competency exam",
        ],
        sourceLabel:
          "Lionel University — Transfer Credit (ISSA articulation)",
        sourceUrl: "https://www.lionel.edu/transfer-credit",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "The award depends on passing Lionel's competency exam with at least 75% and meeting its transfer-credit rules. Contact Lionel admissions for the current fee and process.",
      "Lionel's transfer page lists a bachelor's maximum of 4 credits, an associate maximum of 2, and a Master Trainer certificate maximum of 1. Your official evaluation sets the final amount.",
      "This articulation agreement is specific to Lionel University and does not automatically transfer to other schools.",
    ],
  },
  {
    id: "nremt-emt",
    name: "NREMT Emergency Medical Technician (EMT)",
    issuer: "National Registry of Emergency Medical Technicians",
    category: "health",
    icon: "ambulance",
    description:
      "National certification for EMTs who provide emergency medical care in the field, from patient assessment and CPR to airway management and trauma care.",
    skills: [
      "Patient assessment",
      "Emergency care",
      "Airway management",
      "CPR & first aid",
      "Medical terminology",
    ],
    keywords: [
      "nremt",
      "emt",
      "emergency medical technician",
      "ems",
      "paramedic",
      "health",
      "medical",
    ],
    pathways: [
      {
        id: "tesu-emt",
        sourceId: "tesu",
        credits: 8,
        reviewType: "Prior Learning Review",
        validity: "Through Jul 31, 2028",
        validLong: "Effective Aug 1, 2023 – Jul 31, 2028",
        courses: [
          {
            code: "BIO-1200",
            title: "Anatomy and Physiology",
            credits: 3,
            level: "lower",
          },
          {
            code: "BIO-1020",
            title: "Introduction to Biology",
            credits: 1,
            level: "lower",
          },
          {
            code: "HEA-1900",
            title: "First Aid and CPR",
            credits: 3,
            level: "lower",
          },
          {
            code: "APS-1000",
            title: "Medical Terminology",
            credits: 1,
            level: "lower",
          },
        ],
        pathwayNote:
          "TESU lists four course equivalencies totaling 8 credits: Anatomy & Physiology, Introduction to Biology, First Aid & CPR, and Medical Terminology.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Submit a copy of your NREMT EMT certification or card to the Office of the Registrar.",
          "TESU verifies the credential with the National Registry and posts the four equivalencies.",
          "Review your academic evaluation with an advisor.",
        ],
        documents: [
          "NREMT EMT certification or card",
          "TESU PLR form and student ID (if enrolled)",
        ],
        sourceLabel: "TESU Office of Professional Learning Review — NREMT",
        sourceUrl: "https://www2.tesu.edu/oplr/client.php?client=NREMT",
        verified: "Dec 2026",
      },
      nccPathway(
        "ncc-emt",
        6,
        [
          {
            code: "EMGS 115",
            title: "Emergency services course equivalency",
            credits: 6,
            level: "lower",
          },
        ],
        "Northampton lists 6 credits as EMGS 115 for the NREMT-B credential.",
        [
          "Current NREMT EMT certification",
          "NCC application / student record",
        ],
      ),
    ],
    goodToKnow: [
      "TESU accepts a current NREMT EMT credential or a qualifying EMT card from an Atlantic EMS member state, but not both.",
      "The TESU award shown is effective for credentials completed Aug 1, 2023 through July 31, 2028.",
    ],
  },
  {
    id: "aha-cpr",
    name: "AHA First Aid, CPR & BLS",
    issuer: "American Heart Association",
    category: "health",
    icon: "heart-pulse",
    description:
      "The three core American Heart Association safety credentials: First Aid, CPR, and Basic Life Support (BLS) for healthcare providers.",
    skills: [
      "CPR",
      "Basic life support",
      "First aid",
      "Emergency response",
      "Airway management",
    ],
    keywords: [
      "aha",
      "american heart association",
      "cpr",
      "bls",
      "first aid",
      "basic life support",
      "health",
      "safety",
    ],
    pathways: [
      {
        id: "tesu-aha",
        sourceId: "tesu",
        credits: 1,
        reviewType: "Prior Learning Review",
        validity: "Through Aug 31, 2030",
        validLong: "Effective Sep 5, 2015 – Aug 31, 2030",
        courses: [
          {
            code: "APS-1000",
            title: "First Aid, CPR & BLS",
            credits: 1,
            level: "lower",
          },
        ],
        pathwayNote:
          "TESU requires all three current AHA cards — First Aid, CPR, and BLS — together for this 1-credit award (APS-1000).",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Upload all three current AHA wallet cards in one PLR submission.",
          "TESU verifies the cards and posts the APS-1000 equivalency.",
          "Renew your cards as needed; expired credentials do not qualify.",
        ],
        documents: [
          "Current AHA First Aid wallet card",
          "Current AHA CPR wallet card",
          "Current AHA BLS wallet card",
        ],
        sourceLabel: "TESU Office of Professional Learning Review — AHA",
        sourceUrl: "https://www2.tesu.edu/oplr/client.php?client=AHA",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "One card or two cards alone do not earn the credit. Upload all three wallet cards in one submission.",
      "The review runs through Aug 31, 2030.",
    ],
  },
  {
    id: "aapc-cpc",
    name: "AAPC CPC & CPB Medical Coding Credentials",
    issuer: "AAPC",
    category: "health",
    icon: "stethoscope",
    description:
      "AAPC's Certified Professional Coder (CPC) and Certified Professional Biller (CPB) credentials cover medical coding, billing, reimbursement, and compliance.",
    skills: [
      "Medical coding",
      "Medical billing",
      "Reimbursement",
      "Compliance",
      "Medical terminology",
    ],
    keywords: [
      "aapc",
      "cpc",
      "cpb",
      "medical coding",
      "medical billing",
      "coder",
      "billers",
      "healthcare",
      "health",
    ],
    pathways: [
      nccPathway(
        "ncc-aapc",
        9,
        [
          {
            code: "HCOA 154, 175 & 176",
            title: "Medical coding & billing course equivalencies",
            credits: 9,
            level: "lower",
          },
        ],
        "Northampton lists 9 credits toward HCOA 154, HCOA 175 and HCOA 176 for the AAPC CPC & CPB credentials.",
        [
          "Official AAPC CPC and/or CPB certification",
          "NCC application / student record",
        ],
      ),
    ],
    goodToKnow: [
      "This award is listed for the CPC & CPB credentials together. If you hold only one, confirm with Northampton's PLA office whether the full 9 credits apply.",
      "This is a campus-specific PLA agreement, not an ACE recommendation.",
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // TRADES & SAFETY
  // ─────────────────────────────────────────────────────────────
  {
    id: "osha-30",
    name: "OSHA 30-Hour Construction Safety",
    issuer: "Occupational Safety and Health Administration",
    category: "trades",
    icon: "hard-hat",
    description:
      "The 30-hour construction safety outreach training covers hazard identification, fall protection, PPE, OSHA regulations, and jobsite safety leadership.",
    skills: [
      "Hazard identification",
      "Fall protection",
      "Personal protective equipment",
      "OSHA standards",
      "Jobsite safety",
    ],
    keywords: [
      "osha",
      "osha 30",
      "construction",
      "safety",
      "trades",
      "jobsite",
      "hazard",
    ],
    pathways: [
      {
        id: "tesu-osha",
        sourceId: "tesu",
        credits: 2,
        reviewType: "Prior Learning Review",
        validity: "Through Jan 1, 2029",
        validLong: "Effective Jan 1, 2014 – Jan 1, 2029",
        courses: [
          {
            code: "CET-2150",
            title: "Construction Safety & Health",
            credits: 2,
            level: "lower",
          },
        ],
        pathwayNote:
          "TESU lists the OSHA 30-Hour Construction card for 2 credits (CET-2150). The 10-hour card earns 1 credit.",
        steps: [
          "Apply to Thomas Edison State University, or confirm you are already enrolled.",
          "Submit a copy of your OSHA 30-Hour Construction card with a signed TESU Honor Form.",
          "TESU verifies the card and posts the CET-2150 equivalency.",
          "Confirm with an advisor how the credit applies to your program.",
        ],
        documents: [
          "OSHA 30-Hour Construction Safety card",
          "Signed TESU Honor Form",
        ],
        sourceLabel: "TESU Office of Professional Learning Review — OSHA",
        sourceUrl: "https://www2.tesu.edu/oplr/client.php?client=OSHA",
        verified: "Dec 2026",
      },
    ],
    goodToKnow: [
      "Only the official OSHA card is accepted as documentation. Include a signed TESU Honor Form.",
      "The review runs through Jan 1, 2029. OSHA 10 and 30 together can satisfy the health & safety requirement in some TESU degrees.",
    ],
  },
  // ─────────────────────────────────────────────────────────────
  // EXAMS & DIPLOMAS — International Baccalaureate (NCC only)
  // ─────────────────────────────────────────────────────────────
  ...IB_CREDENTIALS,
];

export const CREDENTIAL_MAP: Record<string, Credential> = Object.fromEntries(
  CREDENTIALS.map((credential) => [credential.id, credential]),
);

export const CATEGORY_COUNTS: Record<CategoryId, number> = CATEGORY_ORDER.reduce(
  (counts, category) => {
    counts[category] = CREDENTIALS.filter(
      (credential) => credential.category === category,
    ).length;
    return counts;
  },
  {} as Record<CategoryId, number>,
);

export function getCredential(id: string): Credential | undefined {
  return CREDENTIAL_MAP[id];
}

export function getBestPathway(credential: Credential): Pathway {
  return credential.pathways.reduce((best, pathway) =>
    pathway.credits > best.credits ? pathway : best,
  );
}

export function getMaxCredits(credential: Credential): number {
  return getBestPathway(credential).credits;
}

/** Safe default pathway: a published default if set, otherwise the best award. */
export function getDefaultPathway(credential: Credential): Pathway {
  return (
    (credential.defaultPathwayId
      ? credential.pathways.find((pathway) => pathway.id === credential.defaultPathwayId)
      : undefined) ?? getBestPathway(credential)
  );
}

export function getPathway(
  credential: Credential,
  pathwayId: string | undefined,
): Pathway {
  return (
    credential.pathways.find((pathway) => pathway.id === pathwayId) ??
    getBestPathway(credential)
  );
}

export function sourceLabelFor(pathway: Pathway): string {
  const source = SOURCES[pathway.sourceId];
  if (source.id === "ace") return "ACE recommends";
  return source.shortName;
}

/** Compact phrase for cards, e.g. "56 credits at Thomas Edison State". */
export function sourceAwardPhrase(pathway: Pathway): string {
  switch (pathway.sourceId) {
    case "tesu":
      return "at Thomas Edison State";
    case "ncc":
      return "at Northampton CC";
    case "lionel":
      return "at Lionel University";
    case "ace":
      return "recommended by ACE";
  }
}

export const LEVEL_LABELS: Record<CreditLevel, string> = {
  lower: "Lower division",
  upper: "Upper division",
  grad: "Graduate",
};

export const LEVEL_SHORT: Record<CreditLevel, string> = {
  lower: "Lower",
  upper: "Upper",
  grad: "Grad",
};
