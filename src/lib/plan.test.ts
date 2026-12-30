import { describe, expect, it } from "vitest";
import {
  CREDENTIALS,
  CREDENTIAL_MAP,
  SOURCES,
  getBestPathway,
} from "../data/credits";
import {
  DEGREE_CREDITS,
  EMPTY_PLAN,
  addToPlan,
  buildPlanMarkdown,
  clearPlan,
  coveringCredential,
  findItem,
  formatUsd,
  getPlanEntries,
  normalizePlan,
  removeFromPlan,
  setPathway,
  stepKey,
  summarize,
  toggleStep,
  tuitionValue,
  type PlanState,
} from "./plan";

function planOf(...ids: string[]): PlanState {
  let plan: PlanState = { items: [], stepsDone: {} };
  for (const id of ids) {
    const credential = CREDENTIAL_MAP[id];
    plan = addToPlan(plan, id, getBestPathway(credential).id).plan;
  }
  return plan;
}

const EIGHT_CREDENTIAL_PLAN = planOf(
  "faa-atp",
  "comptia-security",
  "cisco-ccna",
  "comptia-cysa",
  "nremt-emt",
  "issa-cpt",
  "google-pm",
  "microsoft-az900",
);

describe("plan overlap rules", () => {
  it("starts empty", () => {
    expect(summarize(EMPTY_PLAN)).toMatchObject({ count: 0, total: 0, sourceCount: 0 });
    expect(clearPlan()).toEqual(EMPTY_PLAN);
  });

  it("lets Private Pilot and Instrument Rating stack to 17 credits", () => {
    const plan = planOf("faa-private", "faa-instrument");
    const summary = summarize(plan);
    expect(summary.count).toBe(2);
    expect(summary.total).toBe(17);
  });

  it("replaces Private Pilot and Instrument Rating when ATP is added", () => {
    const before = planOf("faa-private", "faa-instrument");
    const result = addToPlan(before, "faa-atp", "tesu-faa-atp");
    expect(result.added).toBe(true);
    expect(result.replaced.map((c) => c.id).sort()).toEqual(["faa-instrument", "faa-private"]);
    expect(result.plan.items).toHaveLength(1);
    expect(result.plan.items[0].credentialId).toBe("faa-atp");
    expect(summarize(result.plan).total).toBe(56);
  });

  it("blocks narrower credentials while a covering award is in the plan", () => {
    const plan = planOf("faa-atp");
    for (const id of ["faa-private", "faa-instrument"]) {
      const result = addToPlan(plan, id);
      expect(result.added).toBe(false);
      expect(result.blockedBy?.id).toBe("faa-atp");
      expect(result.plan).toBe(plan);
      expect(coveringCredential(plan, id)?.id).toBe("faa-atp");
    }
  });

  it("reports a pathway switch when an existing credential is re-added", () => {
    const plan = planOf("cisco-ccna");
    const result = addToPlan(plan, "cisco-ccna", "tesu-ccna");
    expect(result.added).toBe(true);
    expect(result.switched).toBe(true);
    expect(result.replaced).toEqual([]);
    expect(findItem(result.plan, "cisco-ccna")?.pathwayId).toBe("tesu-ccna");
    expect(summarize(result.plan).total).toBe(3);
  });

  it("ignores unknown credentials and invalid pathway ids on add", () => {
    const plan = planOf("cisco-ccna");
    expect(addToPlan(plan, "does-not-exist").plan).toBe(plan);
    const result = addToPlan(plan, "comptia-security", "bogus-pathway");
    expect(findItem(result.plan, "comptia-security")?.pathwayId).toBe("ncc-security");
  });

  it("removes a credential without touching checklist progress for others", () => {
    let plan = planOf("cisco-ccna", "comptia-security");
    const key = stepKey("cisco-ccna", "ncc-ccna", 0);
    plan = toggleStep(plan, key);
    plan = removeFromPlan(plan, "cisco-ccna");
    expect(plan.items.map((i) => i.credentialId)).toEqual(["comptia-security"]);
    expect(plan.stepsDone[key]).toBe(true);
    expect(summarize(plan).total).toBe(4);
  });

  it("changes the summary when the pathway changes", () => {
    let plan = planOf("comptia-security");
    expect(summarize(plan).total).toBe(4);
    plan = setPathway(plan, "comptia-security", "tesu-security");
    expect(summarize(plan).total).toBe(3);
    expect(setPathway(plan, "comptia-security", "missing")).toBe(plan);
  });
});

describe("plan summaries", () => {
  it("totals a mixed-source plan and breaks it down by award source", () => {
    const summary = summarize(EIGHT_CREDENTIAL_PLAN);
    expect(summary.count).toBe(8);
    expect(summary.total).toBe(100);
    expect(summary.sourceCount).toBe(4);
    expect(summary.groups.map((g) => [g.source.id, g.credits])).toEqual([
      ["tesu", 64],
      ["ncc", 20],
      ["lionel", 4],
      ["ace", 12],
    ]);
    expect(summary.groups.map((g) => g.source.name)).toEqual([
      SOURCES.tesu.name,
      SOURCES.ncc.name,
      SOURCES.lionel.name,
      SOURCES.ace.name,
    ]);
  });

  it("builds category slices that add up to the total", () => {
    const summary = summarize(EIGHT_CREDENTIAL_PLAN);
    expect(summary.categories.reduce((sum, slice) => sum + slice.credits, 0)).toBe(100);
    expect(summary.categories.map((slice) => slice.category)).toEqual([
      "aviation",
      "it",
      "business",
      "health",
    ]);
    const it = summary.categories.find((slice) => slice.category === "it")!;
    expect(it).toMatchObject({ credits: 23, count: 4 });
    expect(it.share).toBeCloseTo(0.23);
  });

  it("splits credits by course level and flags graduate credit", () => {
    const general = summarize(EIGHT_CREDENTIAL_PLAN);
    expect(general.levels.grad).toBe(0);
    expect(general.graduateCredentials).toEqual([]);

    const withPmp = planOf("pmp");
    const summary = summarize(withPmp);
    expect(summary.levels).toEqual({ lower: 0, upper: 0, grad: 3 });
    expect(summary.graduateCredits).toBe(3);
    expect(summary.graduateCredentials).toEqual(["Project Management Professional (PMP)"]);
  });

  it("counts every credential in the catalog without errors", () => {
    for (const credential of CREDENTIALS) {
      const plan = planOf(credential.id);
      const summary = summarize(plan);
      expect(summary.count, credential.id).toBe(1);
      expect(summary.total, credential.id).toBe(getBestPathway(credential).credits);
    }
  });

  it("orders plan entries by category, then name", () => {
    const entries = getPlanEntries(EIGHT_CREDENTIAL_PLAN);
    expect(entries.map((e) => e.credential.id)).toEqual([
      "faa-atp",
      "cisco-ccna",
      "comptia-cysa",
      "comptia-security",
      "microsoft-az900",
      "google-pm",
      "issa-cpt",
      "nremt-emt",
    ]);
  });

  it("computes the degree progress denominator and tuition illustration", () => {
    expect(DEGREE_CREDITS).toBe(120);
    expect(tuitionValue(100, "420")).toBe(42000);
    expect(tuitionValue(100, "500")).toBe(50000);
    expect(tuitionValue(100, "0")).toBe(0);
    expect(tuitionValue(100, "-5")).toBe(0);
    expect(tuitionValue(100, "abc")).toBe(0);
    expect(tuitionValue(100, "")).toBe(0);
    expect(tuitionValue(7, "333.4")).toBe(2334);
    expect(formatUsd(42000)).toBe("$42,000");
  });
});

describe("normalization and persistence shape", () => {
  it("returns an empty plan for malformed input", () => {
    expect(normalizePlan(null)).toEqual(EMPTY_PLAN);
    expect(normalizePlan("nope")).toEqual(EMPTY_PLAN);
    expect(normalizePlan({ items: "nope" })).toEqual(EMPTY_PLAN);
  });

  it("drops unknown credentials, duplicate items and malformed entries", () => {
    const raw = {
      items: [
        null,
        { credentialId: "cisco-ccna", pathwayId: "tesu-ccna" },
        { credentialId: "cisco-ccna", pathwayId: "ncc-ccna" },
        { credentialId: "gone-credential", pathwayId: "x" },
        { credentialId: "comptia-security", pathwayId: "nope" },
        "bad",
      ],
      stepsDone: { keep: true, drop: false, nope: 1 },
    };
    const plan = normalizePlan(raw);
    expect(plan.items).toEqual([
      { credentialId: "cisco-ccna", pathwayId: "tesu-ccna" },
      { credentialId: "comptia-security", pathwayId: "ncc-security" },
    ]);
    expect(plan.stepsDone).toEqual({ keep: true });
  });

  it("round-trips a valid plan unchanged", () => {
    let plan = EIGHT_CREDENTIAL_PLAN;
    plan = toggleStep(plan, stepKey("faa-atp", "tesu-faa-atp", 0));
    expect(normalizePlan(JSON.parse(JSON.stringify(plan)))).toEqual(plan);
  });

  it("toggles checklist steps on and off", () => {
    const key = stepKey("cisco-ccna", "ncc-ccna", 1);
    const on = toggleStep(EMPTY_PLAN, key);
    expect(on.stepsDone[key]).toBe(true);
    const off = toggleStep(on, key);
    expect(off.stepsDone[key]).toBeUndefined();
    expect(on.stepsDone[key]).toBe(true);
  });
});

describe("markdown export", () => {
  const generatedOn = new Date("2026-12-30T12:00:00Z");

  it("exports totals, source groups, checklists and disclaimers", () => {
    let plan = EIGHT_CREDENTIAL_PLAN;
    plan = toggleStep(plan, stepKey("faa-atp", "tesu-faa-atp", 0));
    const markdown = buildPlanMarkdown(plan, "420", generatedOn);

    expect(markdown).toContain("# My Credit Plan — Counted");
    expect(markdown).toContain("Prepared December 30, 2026");
    expect(markdown).toContain(
      "**Total estimate: 100 credits** across 8 credentials and 4 award sources.",
    );
    expect(markdown).toContain("Toward a 120-credit bachelor's degree: 83% (100 of 120 credits).");
    expect(markdown).toContain("Illustrative tuition value: $42,000 at $420 per credit.");
    expect(markdown).toContain("### Thomas Edison State University — 64 credits");
    expect(markdown).toContain("### Northampton Community College — 20 credits");
    expect(markdown).toContain("### Lionel University — 4 credits");
    expect(markdown).toContain("### ACE National Guide — 12 credits");
    expect(markdown).toContain("- [x] ");
    expect(markdown).toContain("- [ ] ");
    expect(markdown).toContain("## Credits by school");
    expect(markdown).toContain("## Credit mix");
    expect(markdown).toContain("## Next steps");
    expect(markdown).toContain("Final credit decisions rest with the receiving institution.");
    expect(markdown).toContain("not affiliated with ACE or any institution listed");
  });

  it("caps progress at 100% and flags graduate credit", () => {
    const markdown = buildPlanMarkdown(planOf("faa-atp", "pmp"), "420", generatedOn);
    expect(markdown).toContain("Toward a 120-credit bachelor's degree: 49% (59 of 120 credits).");
    expect(markdown).toContain("Includes 3 graduate credits");
    expect(markdown).toContain("Project Management Professional (PMP)");
  });

  it("handles a single credential and singular wording", () => {
    const markdown = buildPlanMarkdown(planOf("issa-cpt"), "420", generatedOn);
    expect(markdown).toContain(
      "**Total estimate: 4 credits** across 1 credential and 1 award source.",
    );
  });

  it("exports an empty plan without crashing", () => {
    const markdown = buildPlanMarkdown(EMPTY_PLAN, "420", generatedOn);
    expect(markdown).toContain("**Total estimate: 0 credits** across 0 credentials and 0 award sources.");
    expect(markdown).toContain("Toward a 120-credit bachelor's degree: 0% (0 of 120 credits).");
  });
});
