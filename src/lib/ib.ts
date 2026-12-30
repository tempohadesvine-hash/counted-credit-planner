import {
  CREDENTIALS,
  getPathway,
  type Credential,
  type Pathway,
} from "../data/credits";
import {
  addToPlan,
  removeFromPlan,
  type PlanState,
} from "./plan";

/** IB Higher Level subjects accepted by NCC, one catalog credential per exam. */
export const IB_CREDENTIALS: Credential[] = CREDENTIALS.filter(
  (credential) => credential.category === "exams",
);

export const IB_SCORE_OPTIONS = [7, 6, 5, 4, 3, 2] as const;
export const IB_DEFAULT_ROWS = 3;
export const IB_MAX_ROWS = 4;

/**
 * Conservative totals from the credit values in the catalog (Further
 * Mathematics credit is held at the low end of NCC's published range).
 * Three HL exams can produce 9–22 credits; a fourth can reach 28.
 */
export const IB_GUIDANCE = {
  threeMin: 9,
  threeMax: 22,
  fourMax: 28,
} as const;

export function ibPathways(credential: Credential): Pathway[] {
  return [...credential.pathways].sort(
    (a, b) => (a.minScore ?? 0) - (b.minScore ?? 0),
  );
}

/** The highest score tier the student has reached, or undefined if below every minimum. */
export function ibPathwayForScore(
  credential: Credential,
  score: number,
): Pathway | undefined {
  if (!Number.isFinite(score)) return undefined;
  let best: Pathway | undefined;
  for (const pathway of ibPathways(credential)) {
    if (pathway.minScore === undefined || score < pathway.minScore) continue;
    if (!best || pathway.minScore > (best.minScore ?? -1)) best = pathway;
  }
  return best;
}

export function ibCreditsFor(credential: Credential, score: number): number {
  return ibPathwayForScore(credential, score)?.credits ?? 0;
}

export interface IbPlanEntry {
  credential: Credential;
  pathway: Pathway;
  score: number;
  credits: number;
}

/** IB exams currently in the plan, in stable name order. */
export function getIbPlanEntries(plan: PlanState): IbPlanEntry[] {
  const entries: IbPlanEntry[] = [];
  for (const credential of IB_CREDENTIALS) {
    const item = plan.items.find((candidate) => candidate.credentialId === credential.id);
    if (!item) continue;
    const pathway = getPathway(credential, item.pathwayId);
    entries.push({
      credential,
      pathway,
      score: pathway.minScore ?? 0,
      credits: pathway.credits,
    });
  }
  return entries.sort((a, b) => a.credential.name.localeCompare(b.credential.name));
}

export interface IbSelection {
  credentialId: string;
  pathwayId: string;
}

export function selectionKey(selection: IbSelection): string {
  return `${selection.credentialId}::${selection.pathwayId}`;
}

export function sameIbSelection(a: IbSelection[], b: IbSelection[]): boolean {
  const left = a.map(selectionKey).sort();
  const right = b.map(selectionKey).sort();
  return left.length === right.length && left.every((key, index) => key === right[index]);
}

/**
 * Replaces the IB exams in a plan with the planner's selection, leaving every
 * other credential and all checklist progress untouched.
 */
export function replaceIbPlan(
  plan: PlanState,
  selections: IbSelection[],
): PlanState {
  let next = plan;
  for (const credential of IB_CREDENTIALS) {
    if (next.items.some((item) => item.credentialId === credential.id)) {
      next = removeFromPlan(next, credential.id);
    }
  }
  for (const selection of selections) {
    const credential = CREDENTIALS.find(
      (candidate) => candidate.id === selection.credentialId,
    );
    if (!credential || credential.category !== "exams") continue;
    if (!credential.pathways.some((p) => p.id === selection.pathwayId)) continue;
    const result = addToPlan(next, selection.credentialId, selection.pathwayId);
    if (result.added) next = result.plan;
  }
  return next;
}
