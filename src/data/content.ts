import type { IconName } from "./credits";

/* ────────────────────────────────────────────────────────────
   How It Works — the three credit models
   ──────────────────────────────────────────────────────────── */

export interface CreditModel {
  id: string;
  kicker: string;
  title: string;
  icon: IconName;
  summary: string;
  points: string[];
  example: string;
  watch: string;
}

export const CREDIT_MODELS: CreditModel[] = [
  {
    id: "plr",
    kicker: "School-reviewed",
    title: "Prior Learning Review",
    icon: "shield-check",
    summary:
      "The university's own reviewers assess a license or certification and publish the exact courses it replaces.",
    points: [
      "The award is the school's own — no outside recommendation is required.",
      "Published as specific course equivalents, usually with effective dates.",
      "You submit a form plus copies of your credential once you apply or enroll.",
    ],
    example:
      "FAA ATP certificate → 56 credits at Thomas Edison State University",
    watch:
      "Applies only at the school that published it, and usually only for credentials issued inside the listed effective dates.",
  },
  {
    id: "pla",
    kicker: "Campus-specific",
    title: "PLA & articulation agreements",
    icon: "clipboard-check",
    summary:
      "A college maps a credential to one of its own courses, sometimes after a competency exam or portfolio review.",
    points: [
      "Common at community colleges and workforce-focused programs.",
      "May require a proctored exam, a portfolio, or a minimum score.",
      "Often tied to specific majors, degrees, or course requirements.",
    ],
    example:
      "ISSA CPT → up to 4 credits at Lionel University after a proctored exam (75%+)",
    watch:
      "The same credential can be worth different amounts on different campuses — or nothing at all.",
  },
  {
    id: "ace",
    kicker: "Third-party review",
    title: "ACE credit recommendations",
    icon: "badge-check",
    summary:
      "The American Council on Education reviews exams and courses and recommends credit. Colleges decide whether to take it.",
    points: [
      "Your credit record lives on an ACE transcript, often through Credly.",
      "Each recommendation has a subject, a level, and a validity period.",
      "Acceptance — and how the credit applies to your degree — is up to each college.",
    ],
    example:
      "Microsoft AZ-900 → 3 lower-division credits recommended by ACE",
    watch:
      "A recommendation is not credit. Many colleges take ACE credit as a free elective rather than a major requirement.",
  },
];

/* ────────────────────────────────────────────────────────────
   The path from certificate to credit
   ──────────────────────────────────────────────────────────── */

export interface JourneyStep {
  title: string;
  body: string;
}

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    title: "Check your credential",
    body: "Make sure it is current and that the version or issue date falls inside the review's effective window.",
  },
  {
    title: "Choose the school and pathway",
    body: "Pick the school you actually plan to attend. Compare its award with others, then ask whether the credits fit your degree.",
  },
  {
    title: "Apply and submit documents",
    body: "Send the form, certificate copies, or official transcript each school asks for. Some pathways require enrollment or a proctored exam first.",
  },
  {
    title: "Get it in writing, then apply it",
    body: "Confirm the posted credits and how they count — major, elective, or general education — before paying for another course.",
  },
];

/* ────────────────────────────────────────────────────────────
   Counted is / isn't
   ──────────────────────────────────────────────────────────── */

export const IS_LIST = [
  "A clear, sourced map of published credit awards",
  "A way to compare how one credential is valued at different schools",
  "A personal checklist for claiming credit you may already have earned",
];

export const ISNT_LIST = [
  "A transcript, an award letter, or a guarantee of credit",
  "A substitute for your school's registrar or academic advisor",
  "A universal exchange rate for certifications",
];

/* ────────────────────────────────────────────────────────────
   FAQ
   ──────────────────────────────────────────────────────────── */

export interface Faq {
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    question: "Is Counted affiliated with ACE or the schools listed?",
    answer:
      "No. Counted is an independent research tool. We summarize publicly available policies from universities and ACE, and every award links to the official page it came from.",
  },
  {
    question: "Will the school in my plan definitely award these credits?",
    answer:
      "No. A published policy is a strong starting point, not a guarantee. The receiving school makes the final decision after reviewing your official documents, and it decides whether the credits satisfy a degree requirement.",
  },
  {
    question: "Can I add up awards from different schools into one degree?",
    answer:
      "The total is a planning estimate, not transferable credit at a single school. Each award applies at the school that published it. Some schools accept ACE transcripts or have their own transfer policies, but no one school is committed to the full total.",
  },
  {
    question:
      "Why does the FAA ATP certificate replace Private Pilot and Instrument Rating?",
    answer:
      "TESU's ATP award already includes the private and instrument coursework inside its 56 credits. Adding the lower awards separately would count the same training twice, so Counted keeps the higher award and explains the swap when it happens.",
  },
  {
    question: "Why do effective dates matter?",
    answer:
      "Schools review specific versions of a credential for specific periods. TESU's FAA reviews, for example, currently cover certificates issued December 1, 2023 through July 31, 2028. A credential issued outside those dates may fall under an older review or not qualify at all.",
  },
  {
    question: "Does ACE recommend credit or actually award it?",
    answer:
      "ACE recommends credit. Your college decides whether to accept the recommendation and how it applies — as an elective, a major course, or general education.",
  },
  {
    question: "How much credit can an IB Diploma earn?",
    answer:
      "At Northampton Community College — the only source in Counted that publishes IB credit — Higher Level exams earn 3–8 credits each, depending on subject and score. Three HL exams can produce 9–22 credits; a fourth can bring the conservative total to 28. Standard Level exams do not count, NCC uses low-end values for Further Mathematics ranges, and final credit and course placement rest with NCC. Thomas Edison State does not accept IB.",
  },
  {
    question: "PMP is graduate-level. Will it count toward a bachelor's?",
    answer:
      "At TESU, PJM-5100 is graduate-level, though undergraduates can apply it to MAN-4350 where that course is required. Counted flags graduate credit separately and leaves the final call to your advisor.",
  },
  {
    question: "How current is this information?",
    answer:
      "The catalog was curated from official publications in December 2026. Policies, fees, and effective dates change. Every detail view links to its source so you can confirm before you act.",
  },
];

/* ────────────────────────────────────────────────────────────
   Transparency: what we left out
   ──────────────────────────────────────────────────────────── */

export interface LeftOutItem {
  title: string;
  body: string;
}

export const LEFT_OUT: LeftOutItem[] = [
  {
    title: "Expired reviews",
    body: "TESU's older HRCI, CPA, and FAA dispatcher awards are no longer current, so they were left out.",
  },
  {
    title: "Inconsistent totals",
    body: "TESU's Commercial Pilot page headline (17 credits) doesn't match the 23 credits of courses it itemizes. We didn't guess which figure is right, so that award isn't listed.",
  },
  {
    title: "Programs that ended",
    body: "ACE discontinued its FAA training credit program in January 2026. The FAA awards here come from TESU's own Prior Learning Review, which remains in effect.",
  },
  {
    title: "IB Standard Level exams",
    body: "NCC publishes credit only for Higher Level (HL) IB exams. Standard Level exams are left out because they do not appear in NCC's IB table.",
  },
  {
    title: "Unconfirmed awards",
    body: "If a credit value couldn't be confirmed in an official publication, it isn't in the catalog. Every listed award is sourced.",
  },
];

export const METHOD_POINTS = [
  {
    title: "Official sources only",
    body: "Every award traces to a college's own policy page or ACE's National Guide, linked in each detail view.",
  },
  {
    title: "Dates checked",
    body: "We record effective dates and confirm each award is current as of December 2026.",
  },
  {
    title: "No paid placements",
    body: "No school or certifying body paid to be included, and the order of results isn't for sale.",
  },
  {
    title: "Re-check before you act",
    body: "Policies change. Each source link lets you confirm the details that matter for your credential.",
  },
];

/* ────────────────────────────────────────────────────────────
   Source notes used in the plan
   ──────────────────────────────────────────────────────────── */

export const SOURCE_NOTES: Record<string, string> = {
  tesu:
    "These Prior Learning Review awards apply at Thomas Edison State University. Submit the PLR form with your documents after you apply or enroll.",
  ncc: "Northampton's PLA and IB awards apply to its own programs. Ask the PLA office to confirm each course fits your degree or certificate.",
  lionel:
    "Lionel transfer credit requires passing its proctored competency exam with 75% or higher. Your official evaluation sets the final amount.",
  ace: "ACE recommends credit; it does not award it. Your college decides whether to accept the recommendation and how it applies.",
};
