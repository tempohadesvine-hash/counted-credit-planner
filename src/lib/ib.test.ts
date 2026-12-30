import { describe, expect, it } from "vitest";
import { getCredential, getDefaultPathway } from "../data/credits";
import {
  IB_CREDENTIALS,
  IB_DEFAULT_ROWS,
  IB_GUIDANCE,
  IB_MAX_ROWS,
  getIbPlanEntries,
  ibCreditsFor,
  ibPathwayForScore,
  replaceIbPlan,
  sameIbSelection,
  type IbSelection,
} from "./ib";
import {
  EMPTY_PLAN,
  addToPlan,
  getPlanEntries,
  summarize,
  toggleStep,
  stepKey,
} from "./plan";

function selection(credentialId: string, score: number): IbSelection {
  const credential = getCredential(credentialId)!;
  const pathway = ibPathwayForScore(credential, score);
  if (!pathway) throw new Error(`${credentialId} has no award at ${score}`);
  return { credentialId, pathwayId: pathway.id };
}

describe("IB catalog and score tiers", () => {
  it("has one credential for each of NCC's 25 published HL subjects", () => {
    expect(IB_CREDENTIALS).toHaveLength(25);
    expect(IB_DEFAULT_ROWS).toBe(3);
    expect(IB_MAX_ROWS).toBe(4);
  });

  it("maps scores to the right NCC tier, including score 7", () => {
    const french = getCredential("ib-french-b-hl")!;
    expect(ibPathwayForScore(french, 2)).toBeUndefined();
    expect(ibPathwayForScore(french, 4)).toBeUndefined();
    expect(ibPathwayForScore(french, 5)?.credits).toBe(3);
    expect(ibPathwayForScore(french, 6)?.credits).toBe(6);
    expect(ibPathwayForScore(french, 7)?.credits).toBe(6);

    const math = getCredential("ib-mathematics-hl")!;
    expect(ibCreditsFor(math, 3)).toBe(0);
    expect(ibCreditsFor(math, 4)).toBe(4);
    expect(ibCreditsFor(math, 5)).toBe(4);
    expect(ibCreditsFor(math, 6)).toBe(8);
    expect(ibCreditsFor(math, 7)).toBe(8);

    const physics = getCredential("ib-physics-hl")!;
    expect(ibCreditsFor(physics, 4)).toBe(0);
    expect(ibCreditsFor(physics, 5)).toBe(4);
    expect(ibCreditsFor(physics, 6)).toBe(8);

    expect(ibCreditsFor(getCredential("ib-biology-hl")!, 5)).toBe(4);
    expect(ibCreditsFor(getCredential("ib-biology-hl")!, 4)).toBe(0);
    expect(ibCreditsFor(getCredential("ib-geography-hl")!, 3)).toBe(3);
    expect(ibCreditsFor(getCredential("ib-geography-hl")!, 2)).toBe(0);
  });

  it("holds Further Mathematics at the low end of NCC's range", () => {
    const further = getCredential("ib-further-mathematics-hl")!;
    expect(ibCreditsFor(further, 4)).toBe(3);
    expect(ibCreditsFor(further, 6)).toBe(6);
    expect(further.goodToKnow.join(" ")).toContain("low end");
  });

  it("uses additional language, science and math tiers", () => {
    for (const [id, low, high] of [
      ["ib-spanish-b-hl", 3, 6],
      ["ib-spanish-a-hl", 3, 6],
      ["ib-french-b-hl", 3, 6],
      ["ib-mathematics-hl", 4, 8],
      ["ib-physics-hl", 4, 8],
      ["ib-further-mathematics-hl", 3, 6],
    ] as const) {
      const credential = getCredential(id)!;
      expect(ibCreditsFor(credential, 4), `${id} at 4`).toBeGreaterThanOrEqual(0);
      expect(credential.pathways.length, `${id} tiers`).toBe(2);
      expect(credential.pathways.map((p) => p.credits).sort()).toEqual([low, high].sort());
    }
  });
});

describe("IB guidance totals", () => {
  function bestFor(credentialIndex: number): number {
    return Math.max(...IB_CREDENTIALS[credentialIndex].pathways.map((p) => p.credits));
  }

  it("matches the catalog's real minimum and maximum for 3 and 4 HL exams", () => {
    const maxCredits = IB_CREDENTIALS.map((_, index) => bestFor(index)).sort((a, b) => b - a);
    const maxThree = maxCredits.slice(0, 3).reduce((sum, value) => sum + value, 0);
    const maxFour = maxCredits.slice(0, 4).reduce((sum, value) => sum + value, 0);
    const minThree = [...IB_CREDENTIALS]
      .map((credential) => getDefaultPathway(credential).credits)
      .sort((a, b) => a - b)
      .slice(0, 3)
      .reduce((sum, value) => sum + value, 0);

    expect(IB_GUIDANCE.threeMin).toBe(minThree);
    expect(IB_GUIDANCE.threeMin).toBe(9);
    expect(IB_GUIDANCE.threeMax).toBe(maxThree);
    expect(IB_GUIDANCE.threeMax).toBe(22);
    expect(IB_GUIDANCE.fourMax).toBe(maxFour);
    expect(IB_GUIDANCE.fourMax).toBe(28);
    expect(IB_GUIDANCE.fourMax).toBeGreaterThan(IB_GUIDANCE.threeMax);
  });

  it("gives a 3-exam student 9 credits at the minimum scores and 22 at the top", () => {
    const threeMinimum = replaceIbPlan(EMPTY_PLAN, [
      selection("ib-geography-hl", 3),
      selection("ib-visual-arts-hl", 4),
      selection("ib-film-hl", 4),
    ]);
    expect(summarize(threeMinimum).total).toBe(9);

    const threeTop = replaceIbPlan(EMPTY_PLAN, [
      selection("ib-mathematics-hl", 6),
      selection("ib-physics-hl", 6),
      selection("ib-spanish-b-hl", 6),
    ]);
    expect(summarize(threeTop).total).toBe(22);

    const fourTop = replaceIbPlan(EMPTY_PLAN, [
      selection("ib-mathematics-hl", 6),
      selection("ib-physics-hl", 6),
      selection("ib-spanish-a-hl", 6),
      selection("ib-spanish-b-hl", 6),
    ]);
    expect(summarize(fourTop).total).toBe(28);
  });
});

describe("IB plan integration", () => {
  it("replaces only the IB portion of a plan and keeps other credentials and progress", () => {
    let plan = addToPlan(EMPTY_PLAN, "cisco-ccna", "ncc-ccna").plan;
    plan = toggleStep(plan, stepKey("cisco-ccna", "ncc-ccna", 0));
    plan = addToPlan(plan, "ib-french-b-hl", getDefaultPathway(getCredential("ib-french-b-hl")!).id).plan;

    const before = getPlanEntries(plan);
    expect(before.map((entry) => entry.credential.id).sort()).toEqual([
      "cisco-ccna",
      "ib-french-b-hl",
    ]);

    const next = replaceIbPlan(plan, [
      selection("ib-french-b-hl", 6),
      selection("ib-mathematics-hl", 6),
      selection("ib-biology-hl", 5),
    ]);

    const ibEntries = getIbPlanEntries(next);
    expect(ibEntries.map((entry) => [entry.credential.id, entry.credits])).toEqual([
      ["ib-biology-hl", 4],
      ["ib-french-b-hl", 6],
      ["ib-mathematics-hl", 8],
    ]);
    expect(ibEntries.map((entry) => entry.score)).toEqual([5, 6, 6]);

    const all = getPlanEntries(next);
    expect(all.map((entry) => entry.credential.id).sort()).toEqual([
      "cisco-ccna",
      "ib-biology-hl",
      "ib-french-b-hl",
      "ib-mathematics-hl",
    ]);
    expect(next.stepsDone).toEqual(plan.stepsDone);
    expect(next.stepsDone[stepKey("cisco-ccna", "ncc-ccna", 0)]).toBe(true);
  });

  it("removes IB exams that were dropped from a later selection", () => {
    const first = replaceIbPlan(EMPTY_PLAN, [
      selection("ib-french-b-hl", 5),
      selection("ib-biology-hl", 5),
      selection("ib-chemistry-hl", 5),
    ]);
    expect(summarize(first).total).toBe(11);

    const second = replaceIbPlan(first, [selection("ib-french-b-hl", 6)]);
    expect(getIbPlanEntries(second).map((entry) => entry.credential.id)).toEqual([
      "ib-french-b-hl",
    ]);
    expect(summarize(second).total).toBe(6);

    const cleared = replaceIbPlan(second, []);
    expect(cleared.items).toEqual([]);
  });

  it("ignores selections without a published NCC pathway", () => {
    const below = replaceIbPlan(EMPTY_PLAN, [
      { credentialId: "ib-mathematics-hl", pathwayId: "not-a-real-pathway" },
      { credentialId: "not-a-credential", pathwayId: "ncc-ccna" },
    ]);
    expect(below.items).toEqual([]);
  });

  it("compares selections regardless of order", () => {
    const three = [
      selection("ib-french-b-hl", 6),
      selection("ib-mathematics-hl", 6),
      selection("ib-biology-hl", 5),
    ];
    expect(sameIbSelection(three, [...three].reverse())).toBe(true);
    expect(sameIbSelection(three, three.slice(0, 2))).toBe(false);
    expect(
      sameIbSelection(three, [selection("ib-french-b-hl", 5), ...three.slice(1)]),
    ).toBe(false);
  });
});
