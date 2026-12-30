import {
  CATEGORIES,
  CATEGORY_ORDER,
  CREDENTIAL_MAP,
  LEVEL_LABELS,
  SOURCE_ORDER,
  SOURCES,
  getDefaultPathway,
  getPathway,
  type CategoryId,
  type Credential,
  type CreditLevel,
  type Pathway,
  type Source,
} from "../data/credits";

export interface PlanItem {
  credentialId: string;
  pathwayId: string;
}

export interface PlanState {
  items: PlanItem[];
  /** Checklist progress, keyed by stepKey() */
  stepsDone: Record<string, boolean>;
}

export const EMPTY_PLAN: PlanState = { items: [], stepsDone: {} };

export const STORAGE_KEY = "counted.plan.v1";
export const RATE_KEY = "counted.rate.v1";
export const DEFAULT_RATE = 420;
export const DEGREE_CREDITS = 120;

/* ────────────────────────────────────────────────────────────
   Persistence
   ──────────────────────────────────────────────────────────── */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Drops anything that no longer matches the catalog (renamed ids, bad data). */
export function normalizePlan(raw: unknown): PlanState {
  if (!isRecord(raw)) return EMPTY_PLAN;
  const items: PlanItem[] = [];
  const seen = new Set<string>();

  if (Array.isArray(raw.items)) {
    for (const entry of raw.items) {
      if (!isRecord(entry)) continue;
      const { credentialId, pathwayId } = entry;
      if (typeof credentialId !== "string" || seen.has(credentialId)) continue;
      const credential = CREDENTIAL_MAP[credentialId];
      if (!credential) continue;
      seen.add(credentialId);
      const validPathway =
        typeof pathwayId === "string" &&
        credential.pathways.some((p) => p.id === pathwayId)
          ? pathwayId
          : getDefaultPathway(credential).id;
      items.push({ credentialId, pathwayId: validPathway });
    }
  }

  const stepsDone: Record<string, boolean> = {};
  if (isRecord(raw.stepsDone)) {
    for (const [key, value] of Object.entries(raw.stepsDone)) {
      if (value === true) stepsDone[key] = true;
    }
  }

  return { items, stepsDone };
}

export function loadPlan(): PlanState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return EMPTY_PLAN;
    return normalizePlan(JSON.parse(stored));
  } catch {
    return EMPTY_PLAN;
  }
}

export function savePlan(plan: PlanState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch {
    // Storage can be unavailable (private mode, full quota). The plan still works for this visit.
  }
}

export function loadRate(): string {
  try {
    const stored = window.localStorage.getItem(RATE_KEY);
    if (stored && /^\d{1,5}$/.test(stored)) return stored;
  } catch {
    // ignore
  }
  return String(DEFAULT_RATE);
}

export function saveRate(rate: string): void {
  try {
    window.localStorage.setItem(RATE_KEY, rate);
  } catch {
    // ignore
  }
}

/* ────────────────────────────────────────────────────────────
   Lookups
   ──────────────────────────────────────────────────────────── */

export function findItem(plan: PlanState, credentialId: string): PlanItem | undefined {
  return plan.items.find((item) => item.credentialId === credentialId);
}

export function isInPlan(plan: PlanState, credentialId: string): boolean {
  return plan.items.some((item) => item.credentialId === credentialId);
}

/** If a broader credential already in the plan includes this one, return it. */
export function coveringCredential(
  plan: PlanState,
  credentialId: string,
): Credential | undefined {
  for (const item of plan.items) {
    if (item.credentialId === credentialId) continue;
    const holder = CREDENTIAL_MAP[item.credentialId];
    if (holder?.covers?.includes(credentialId)) return holder;
  }
  return undefined;
}

/** Credentials that this credential fully covers (and would replace in the plan). */
export function coveredCredentials(credential: Credential): Credential[] {
  return (credential.covers ?? [])
    .map((id) => CREDENTIAL_MAP[id])
    .filter((c): c is Credential => Boolean(c));
}

/* ────────────────────────────────────────────────────────────
   Mutations (pure)
   ──────────────────────────────────────────────────────────── */

export interface AddResult {
  plan: PlanState;
  added: boolean;
  /** A broader credential already in the plan blocked this one. */
  blockedBy?: Credential;
  /** Lower credentials that were removed because the new one includes them. */
  replaced: Credential[];
  /** True when the credential was already present and only its pathway changed. */
  switched: boolean;
}

export function addToPlan(
  plan: PlanState,
  credentialId: string,
  pathwayId?: string,
): AddResult {
  const credential = CREDENTIAL_MAP[credentialId];
  if (!credential) return { plan, added: false, replaced: [], switched: false };

  const blocker = coveringCredential(plan, credentialId);
  if (blocker) {
    return { plan, added: false, blockedBy: blocker, replaced: [], switched: false };
  }

  const existing = findItem(plan, credentialId);
  const nextPathwayId =
    pathwayId && credential.pathways.some((p) => p.id === pathwayId)
      ? pathwayId
      : existing?.pathwayId ?? getDefaultPathway(credential).id;

  const coverIds = new Set(credential.covers ?? []);
  const replaced = plan.items
    .filter((item) => coverIds.has(item.credentialId))
    .map((item) => CREDENTIAL_MAP[item.credentialId])
    .filter((c): c is Credential => Boolean(c));

  const items = plan.items.filter(
    (item) => item.credentialId !== credentialId && !coverIds.has(item.credentialId),
  );
  items.push({ credentialId, pathwayId: nextPathwayId });

  return {
    plan: { ...plan, items },
    added: true,
    replaced,
    switched: Boolean(existing),
  };
}

export function removeFromPlan(plan: PlanState, credentialId: string): PlanState {
  return { ...plan, items: plan.items.filter((item) => item.credentialId !== credentialId) };
}

export function setPathway(
  plan: PlanState,
  credentialId: string,
  pathwayId: string,
): PlanState {
  const credential = CREDENTIAL_MAP[credentialId];
  if (!credential?.pathways.some((p) => p.id === pathwayId)) return plan;
  return {
    ...plan,
    items: plan.items.map((item) =>
      item.credentialId === credentialId ? { ...item, pathwayId } : item,
    ),
  };
}

export function stepKey(credentialId: string, pathwayId: string, stepIndex: number): string {
  return `${credentialId}::${pathwayId}::${stepIndex}`;
}

export function toggleStep(plan: PlanState, key: string): PlanState {
  const stepsDone = { ...plan.stepsDone };
  if (stepsDone[key]) delete stepsDone[key];
  else stepsDone[key] = true;
  return { ...plan, stepsDone };
}

export function clearPlan(): PlanState {
  return EMPTY_PLAN;
}

/* ────────────────────────────────────────────────────────────
   Summaries
   ──────────────────────────────────────────────────────────── */

export interface PlanEntry {
  credential: Credential;
  pathway: Pathway;
  credits: number;
  category: CategoryId;
}

export interface SourceGroup {
  source: Source;
  entries: PlanEntry[];
  credits: number;
}

export interface CategorySlice {
  category: CategoryId;
  credits: number;
  count: number;
  share: number;
}

export interface PlanSummary {
  entries: PlanEntry[];
  count: number;
  total: number;
  sourceCount: number;
  groups: SourceGroup[];
  categories: CategorySlice[];
  levels: Record<CreditLevel, number>;
  graduateCredits: number;
  graduateCredentials: string[];
}

export function getPlanEntries(plan: PlanState): PlanEntry[] {
  const entries: PlanEntry[] = [];
  for (const item of plan.items) {
    const credential = CREDENTIAL_MAP[item.credentialId];
    if (!credential) continue;
    const pathway = getPathway(credential, item.pathwayId);
    entries.push({
      credential,
      pathway,
      credits: pathway.credits,
      category: credential.category,
    });
  }
  return entries.sort((a, b) => {
    const categoryDiff =
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
    return categoryDiff !== 0
      ? categoryDiff
      : a.credential.name.localeCompare(b.credential.name);
  });
}

export function summarize(plan: PlanState): PlanSummary {
  const entries = getPlanEntries(plan);
  const total = entries.reduce((sum, entry) => sum + entry.credits, 0);

  const groups: SourceGroup[] = [];
  for (const sourceId of SOURCE_ORDER) {
    const groupEntries = entries.filter((entry) => entry.pathway.sourceId === sourceId);
    if (groupEntries.length === 0) continue;
    groups.push({
      source: SOURCES[sourceId],
      entries: groupEntries,
      credits: groupEntries.reduce((sum, entry) => sum + entry.credits, 0),
    });
  }

  const categories: CategorySlice[] = CATEGORY_ORDER.map((category) => {
    const sliceEntries = entries.filter((entry) => entry.category === category);
    const credits = sliceEntries.reduce((sum, entry) => sum + entry.credits, 0);
    return {
      category,
      credits,
      count: sliceEntries.length,
      share: total > 0 ? credits / total : 0,
    };
  }).filter((slice) => slice.credits > 0);

  const levels: Record<CreditLevel, number> = { lower: 0, upper: 0, grad: 0 };
  const graduateCredentials: string[] = [];
  for (const entry of entries) {
    for (const course of entry.pathway.courses) levels[course.level] += course.credits;
    if (entry.pathway.courses.some((course) => course.level === "grad")) {
      graduateCredentials.push(entry.credential.name);
    }
  }

  return {
    entries,
    count: entries.length,
    total,
    sourceCount: groups.length,
    groups,
    categories,
    levels,
    graduateCredits: levels.grad,
    graduateCredentials,
  };
}

export function tuitionValue(totalCredits: number, rate: string): number {
  const numeric = Number(rate);
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  return Math.round(totalCredits * numeric);
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatUsd(value: number): string {
  return usd.format(value);
}

export function courseSummary(pathway: Pathway): string {
  return pathway.courses
    .map((course) => (course.code ? course.code : course.title))
    .join(" · ");
}

/* ────────────────────────────────────────────────────────────
   Exports
   ──────────────────────────────────────────────────────────── */

export function buildPlanMarkdown(
  plan: PlanState,
  rate: string,
  generatedOn = new Date(),
): string {
  const summary = summarize(plan);
  const lines: string[] = [];
  const push = (...text: string[]) => lines.push(...text);
  const dateLabel = generatedOn.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  push(`# My Credit Plan — Counted`, "", `Prepared ${dateLabel}`, "");
  push(
    `**Total estimate: ${summary.total} credits** across ${summary.count} ${
      summary.count === 1 ? "credential" : "credentials"
    } and ${summary.sourceCount} award ${summary.sourceCount === 1 ? "source" : "sources"}.`,
    "",
  );
  push(
    `Toward a 120-credit bachelor's degree: ${Math.min(100, Math.round((summary.total / DEGREE_CREDITS) * 100))}% (${summary.total} of ${DEGREE_CREDITS} credits).`,
    "",
  );
  push(
    `Illustrative tuition value: ${formatUsd(tuitionValue(summary.total, rate))} at ${formatUsd(Number(rate) || 0)} per credit. This is a rough illustration, not a promise of savings or a cash refund.`,
    "",
  );
  push(
    "> These are estimates from published policies, not an award letter. Every award below is published by the school named and applies at that school. Final credit decisions rest with the receiving institution.",
    "",
  );

  push(`## Credits by school`, "");
  for (const group of summary.groups) {
    push(`### ${group.source.name} — ${group.credits} credits`, "");
    push(`*${group.source.model} · ${group.source.location}*`, "");
    for (const entry of group.entries) {
      push(
        `- **${entry.credential.name}** — ${entry.pathway.credits} credits (${entry.pathway.variantLabel ? `${entry.pathway.variantLabel}; ` : ""}${entry.pathway.reviewType}; ${entry.pathway.validLong})`,
      );
      for (const course of entry.pathway.courses) {
        push(
          `  - ${course.code ? `${course.code} — ` : ""}${course.title} (${LEVEL_LABELS[course.level]}, ${course.credits} cr)`,
        );
      }
      push(`  - Source: ${entry.pathway.sourceLabel} — ${entry.pathway.sourceUrl}`);
    }
    push("");
  }

  push(`## Credit mix`, "");
  for (const slice of summary.categories) {
    push(`- ${CATEGORIES[slice.category].label}: ${slice.credits} credits`);
  }
  push(
    `- Course level: ${summary.levels.lower} lower-division, ${summary.levels.upper} upper-division, ${summary.levels.grad} graduate`,
    "",
  );
  if (summary.graduateCredits > 0) {
    push(
      `Note: Includes ${summary.graduateCredits} graduate credits (${summary.graduateCredentials.join(", ")}). Graduate credit usually does not count toward a bachelor's degree — confirm with your school.`,
      "",
    );
  }

  push(`## Next steps`, "");
  for (const entry of summary.entries) {
    push(`### ${entry.credential.name} — ${SOURCES[entry.pathway.sourceId].name}`, "");
    entry.pathway.steps.forEach((step, index) => {
      const done = Boolean(plan.stepsDone[stepKey(entry.credential.id, entry.pathway.id, index)]);
      push(`- [${done ? "x" : " "}] ${step}`);
    });
    push(`- Have ready: ${entry.pathway.documents.join("; ")}`);
    push(`- Official source: ${entry.pathway.sourceLabel} — ${entry.pathway.sourceUrl}`, "");
  }

  push(
    "---",
    "Counted is an independent research tool and is not affiliated with ACE or any institution listed. Curated from published college policies, December 2026. Policies, fees, and effective dates change; verify with the receiving school before enrolling or paying for a course.",
    "",
  );

  return lines.join("\n");
}

export function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
