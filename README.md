# Counted

**Experience, counted.** Counted turns professional licenses, certifications, and exams you already hold into a clear, sourced plan for college credit.

- **Live site:** [counted-credit-planner.netlify.app](https://counted-credit-planner.netlify.app) (Netlify)
- **Source:** [github.com/tempohadesvine-hash/counted-credit-planner](https://github.com/tempohadesvine-hash/counted-credit-planner)

It is a greenfield React app with two halves:

- **Explore** — a browsable catalog of 42 credentials (FAA pilot certificates, CompTIA and Cisco IT certifications, PMI and SHRM business credentials, NREMT/ISSA/AAPC health credentials, OSHA 30, and 25 International Baccalaureate Higher Level exams) showing how each converts to credit at each school that publishes an award. An IB credit estimator lets a student pick up to four HL subjects and scores to see the credits they can get to at Northampton Community College.
- **My Credit Plan** — a personal, editable estimate built from the credentials you select: total credits, progress toward 120, subject and course-level mix, tuition illustration, award-source groups, and a checklist of next steps.

Everything runs in the browser. There is no backend, account, or analytics.

## Run it

Requires Node 20.19+ (built with Node 26) and npm.

```bash
npm install
npm run dev       # start Vite at http://localhost:5173
npm test          # 49 unit tests (Vitest)
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
npm run lint      # oxlint
```

## Deploy

The site is a static Vite build, configured for Netlify in `netlify.toml`:

- **Build command:** `npm test && npm run build` — the deploy stops if any test fails.
- **Publish directory:** `dist`
- **Node:** 22
- **Caching/headers:** fingerprinted `/assets/*` are cached for a year; basic security headers are set for all routes.

There is no server, database, environment variable, or secret to configure. Hash-based routing means no rewrite rules are needed.

The production site is published at [counted-credit-planner.netlify.app](https://counted-credit-planner.netlify.app). It is deployed from a local checkout with the Netlify CLI rather than Git-based continuous deployment:

```bash
npx netlify-cli@latest deploy --site counted-credit-planner --build --prod
```

### Tests

`npm test` runs the Vitest suite in `src/**/*.test.ts`:

- **Catalog integrity** — unique ids, valid sources/categories, course credits add up to each pathway total, every award has a source link, steps, and documents, and `covers` relationships point to narrower awards.
- **IB rules** — 25 NCC-only Higher Level subjects, score-to-tier mapping (including score 7 and below-minimum scores), conservative Further Mathematics ranges, and planner totals (9–22 credits for three HL exams, up to 28 for four).
- **Plan logic** — overlap replacement/blocking, pathway switching, removal, checklist toggles, source/category/level breakdowns, graduate-credit flags, tuition math, storage normalization, and IB bulk replace without disturbing other credentials or checklist progress.
- **Markdown export** — totals, wording, source groups, checklists, and disclaimers.
- **Routing** — known pages, credential query strings, invalid credential cleanup, and canonical links.

## What's inside

| Route | What it does |
| --- | --- |
| `#/explore` | Search, popular chips, category pills, award-source filter, credential cards with one-click add, and the IB Higher Level credit estimator. |
| `#/?credential=<id>` | Opens the detail drawer on any page. Shows every credit pathway, course equivalents, effective dates, claim steps, documents, and the official source link. |
| `#/plan` | Credit summary, 120-credit ring, subject/level breakdown, editable `$ / credit` illustration, credits grouped by award source, checklist, print/PDF, Markdown export, reset confirmation. |
| `#/how-it-works` | The three review models (Prior Learning Review, PLA/articulation, ACE recommendations), the four-step journey, side-by-side examples, FAQs. |
| `#/colleges` | Award sources, methodology, what was deliberately left out, and independence note. |

Routing is lightweight and hash-based (`src/lib/routes.ts`), so the build works from any static host with no rewrite rules.

### Design

Editorial and warm: paper `#F5F1E8`, forest sidebar `#173F2B`, lime accent `#D7F26A`, Fraunces display type and Manrope UI type. Desktop uses a sticky sidebar; below 1024px it switches to a top bar and bottom tab bar. Styles live in `src/styles/` and are imported through `src/index.css`.

Accessibility details include a skip link, focus-trapped detail drawer with Escape close and focus restore, radio-group pathway selection, labeled controls, an `aria-live` toast region, reduced-motion support, and a print stylesheet that hides navigation and controls.

## How the credit logic works

All catalog data lives in `src/data/credits.ts`. Every credential has one or more **pathways** — a pathway is one school's (or ACE's) published award:

- `credits` — total credit awarded (from published courses, or ACE's recommendation)
- `courses` — explicit course equivalents with level (`lower`, `upper`, `grad`)
- `reviewType` / `validity` / `validLong` — review model and effective dates
- `steps`, `documents`, `goodToKnow`, `sourceUrl`, `sourceLabel` — how to claim it and where it was verified

The catalog was curated against official publications in December 2026:

- **Thomas Edison State University** — Office of Professional Learning Review (PLR) pages
- **Northampton Community College** — Prior Learning Assessment (PLA) credit table and published IB Higher Level equivalencies
- **Lionel University** — transfer-credit policy for ISSA CPT (competency exam, 75%+)
- **ACE** — National Guide recommendations (e.g., Microsoft AZ-900 `MLS-0054`, Google Project Management `GOOG-0003`)

Awards vary by institution, effective dates are real constraints, and ACE recommendations are not credit until a college accepts them. The interface repeats three disclaimers in the footer and detail views:

- Curated from published college policies, December 2026.
- Not affiliated with ACE or any institution listed.
- Final credit decisions rest with the receiving school.

### IB credit rules

International Baccalaureate awards are modeled as one credential per NCC-published Higher Level subject under the **Exams & Diplomas** category:

- **NCC is the only IB-accepting source in the catalog.** TESU does not publish IB credit.
- **Higher Level (HL) exams only.** Standard Level exams are deliberately left out.
- **Score tiers are separate pathways.** Each HL subject has one or two minimum-score tiers (scores 3–6); higher scores can name a second course. Picking a tier in the drawer records the exact award and score band.
- **Conservative defaults.** Catalog cards and the default pathway use the lowest published tier, so scrolling the catalog never overstates credit. Once a student enters a score in the IB planner, the total reflects the highest tier that score reaches.
- **Ranges use the low end.** NCC lists 3–4 credits for Further Mathematics HL at a score of 4 and 6–8 at 6+, depending on program; Counted uses 3 and 6 and says so in the UI.
- **General electives.** Geography and Visual Arts are NCC general electives worth 3 credits; History and the Humanities elective are listed without credit hours in NCC's IB table and are recorded as 3 credits, consistent with NCC's other general elective awards, with a caveat in the drawer.
- **Legacy subject names.** Further Mathematics HL's last exams were in 2020, NCC's "Mathematics (HL)" row predates the current IB math courses (analysis and approaches HL; applications and interpretation HL), and ITGS was last assessed in 2023 and replaced by Digital Society. Those rows are kept because NCC still publishes them, each with a note in the drawer telling students to confirm current-course mapping with NCC.
- **Course-code repairs.** NCC's IB table lists Film as CMTH 220 and Theatre as CMTH 110. Current NCC catalog pages resolve these as COMM 220 (Introduction to Film) and THEA 110 (Introduction to Theatre Production/Technology), both 3 credits.

NCC's table gives the credit and course equivalency; NCC's PLA office still makes the final decision and confirms how an exam fits the student's program. Under the catalog's conservative values, three HL exams can produce 9–22 credits and four HL exams can reach 28. Those figures are conditional on subjects and scores, not a standard award for every IB Diploma.

### Overlap rule

`covers` on a credential lists narrower credentials already included in its award. For example, the FAA ATP award covers the Private Pilot and Instrument Rating awards.

- Adding a covering credential replaces any covered credentials already in the plan (with a toast explaining what changed).
- Adding a covered credential is blocked while its covering credential is in the plan, and the card/button explains why.

This keeps the total from double-counting training that a broader award already includes.

### Aggregate totals

The plan sums the selected pathway for each credential, so the number is an estimate across award sources — not transferable credit at one school. Groups are therefore shown **by award source**, and tuition value is labeled as an illustration only.

### Persistence

- `counted.plan.v1` — `{ items: [{ credentialId, pathwayId }], stepsDone: { [stepKey]: true } }`
- `counted.rate.v1` — cost-per-credit string (default `420`)

Both are normalized on load (`src/lib/plan.ts`), so removed or renamed catalog entries and malformed data are dropped safely.

## Project map

```
src/
  App.tsx                  route state, plan state, toasts, drawer
  main.tsx                 font + CSS entry
  index.css                imports src/styles/*
  data/
    credits.ts             42 credentials (incl. 25 IB HL subjects), 4 sources, categories, helpers
    content.ts             How It Works copy, FAQs, method, source notes
  lib/
    plan.ts                plan state, overlap logic, summaries, Markdown export, storage
    ib.ts                  IB lookup, score tiers, plan replacement, guidance totals
    routes.ts              hash parsing/building and page titles
  components/
    Brand.tsx              tally-mark logo
    Icon.tsx               category icon map
    Shell.tsx              Sidebar / MobileBar / BottomNav
    CredentialDrawer.tsx   pathway chooser, courses, dates, steps, focus trap
    IbPlanner.tsx          up-to-four HL subject/score estimator on Explore
  pages/
    Explore.tsx            hero, search/filter, credential cards
    Plan.tsx               summary, mix charts, source groups, checklist, print/export
    HowItWorks.tsx         review models, journey, comparison, FAQ
    Colleges.tsx           sources, methodology, editorial standards
  styles/                  base, layout, explore, ib, drawer, plan, how, colleges, responsive/print
```

## Adding or editing a credential

1. Add the entry to `CREDENTIALS` in `src/data/credits.ts` (and any `covers` relationship). IB subjects use the `IB_SUBJECT_SEEDS` builder in the same file; add a seed with one award per minimum HL score and it will show up in both the catalog and the IB planner.
2. Use explicit, published numbers only. If a source lists courses, add each course with its level. If an effective date is published, include it.
3. Add the pathway's official URL and a short `sourceLabel`.
4. Run `npm test` and `npm run build`, and check the plan total against the new pathway.

The plan and drawer update automatically; there is no separate index to edit.

## Known limits

- The catalog is a finite, hand-verified sample of published awards, not a complete transfer-credit database.
- IB credit is campus-specific. NCC is the only source in the catalog that publishes IB awards; other schools, including TESU, will make their own decisions and may award nothing.
- Further Mathematics HL has not been examined by the IB since 2020, and "Mathematics (HL)" in NCC's table predates the current analysis-and-approaches / applications-and-interpretation courses. Confirm with NCC before relying on those rows.
- History and Humanities general electives use an assumed 3 credits because NCC's IB table lists the elective without hours.
- Policy pages change. Always confirm with the receiving school's registrar or PLA/PLR office before enrolling or paying for a course.
- The tuition illustration is simple arithmetic (`credits × rate`), not a promise of savings, transfer, or a refund.
- No server-side sync: clearing browser storage clears the plan. Use print/export to keep a copy.

## Disclaimer

Counted is an independent research tool. It is not affiliated with, endorsed by, or sponsored by ACE, any college or university listed, or any certifying body. No school or vendor paid to be included.
