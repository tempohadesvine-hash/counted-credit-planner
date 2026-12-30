import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  CREDENTIALS,
  CREDENTIAL_MAP,
  SOURCE_ORDER,
  SOURCES,
  getBestPathway,
  getCredential,
  getDefaultPathway,
  getMaxCredits,
  getPathway,
  sourceAwardPhrase,
} from "./credits";

describe("credit catalog", () => {
  it("contains the 42 curated credentials with unique ids", () => {
    expect(CREDENTIALS).toHaveLength(42);
    expect(new Set(CREDENTIALS.map((c) => c.id)).size).toBe(CREDENTIALS.length);
    expect(
      CREDENTIALS.filter((credential) => credential.category === "exams"),
    ).toHaveLength(25);
  });

  it("has a known source and category for every credential", () => {
    for (const credential of CREDENTIALS) {
      expect(CATEGORY_ORDER).toContain(credential.category);
      expect(CATEGORIES[credential.category]).toBeDefined();
      expect(credential.pathways.length).toBeGreaterThan(0);
      expect(credential.skills.length).toBeGreaterThan(0);
      expect(credential.keywords.length).toBeGreaterThan(0);
      expect(credential.goodToKnow.length).toBeGreaterThan(0);

      for (const pathway of credential.pathways) {
        expect(SOURCE_ORDER).toContain(pathway.sourceId);
        expect(SOURCES[pathway.sourceId]).toBeDefined();
      }
    }
  });

  it("gives every pathway a globally unique id", () => {
    const ids = CREDENTIALS.flatMap((c) => c.pathways.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps pathway credits equal to the sum of their courses", () => {
    for (const credential of CREDENTIALS) {
      for (const pathway of credential.pathways) {
        const courseTotal = pathway.courses.reduce((sum, course) => sum + course.credits, 0);
        expect(courseTotal, `${pathway.id} course total`).toBe(pathway.credits);
        expect(pathway.credits, `${pathway.id} credits`).toBeGreaterThan(0);
        for (const course of pathway.courses) {
          expect(["lower", "upper", "grad"]).toContain(course.level);
          expect(course.credits).toBeGreaterThan(0);
        }
      }
    }
  });

  it("backs every pathway with a source link, review steps and documents", () => {
    for (const credential of CREDENTIALS) {
      for (const pathway of credential.pathways) {
        expect(pathway.sourceUrl, `${pathway.id} sourceUrl`).toMatch(/^https:\/\//);
        expect(pathway.sourceLabel, `${pathway.id} sourceLabel`).not.toBe("");
        expect(pathway.steps.length, `${pathway.id} steps`).toBeGreaterThan(0);
        expect(pathway.documents.length, `${pathway.id} documents`).toBeGreaterThan(0);
        expect(pathway.validity, `${pathway.id} validity`).not.toBe("");
        expect(pathway.verified, `${pathway.id} verified`).not.toBe("");
      }
    }
  });

  it("only lists covers ids that exist and are narrower awards", () => {
    for (const credential of CREDENTIALS) {
      for (const coveredId of credential.covers ?? []) {
        const covered = CREDENTIAL_MAP[coveredId];
        expect(covered, `${credential.id} covers ${coveredId}`).toBeDefined();
        expect(getMaxCredits(credential)).toBeGreaterThan(getMaxCredits(covered));
      }
    }
  });

  it("selects the highest-credit pathway by default", () => {
    const ccna = getCredential("cisco-ccna")!;
    expect(getBestPathway(ccna).id).toBe("ncc-ccna");
    expect(getBestPathway(ccna).credits).toBe(12);

    const security = getCredential("comptia-security")!;
    expect(getBestPathway(security).credits).toBe(4);
    expect(getPathway(security, "tesu-security").credits).toBe(3);
  });

  it("falls back to the best pathway for an unknown pathway id", () => {
    const ccna = getCredential("cisco-ccna")!;
    expect(getPathway(ccna, "not-a-pathway").id).toBe("ncc-ccna");
    expect(getPathway(ccna, undefined).id).toBe("ncc-ccna");
  });

  it("defaults IB subjects to their lowest published score tier unless set", () => {
    const french = getCredential("ib-french-b-hl")!;
    expect(getDefaultPathway(french).credits).toBe(3);
    expect(getDefaultPathway(french).variantLabel).toBe("HL score 5");
    expect(getBestPathway(french).credits).toBe(6);

    const ccna = getCredential("cisco-ccna")!;
    expect(getDefaultPathway(ccna).id).toBe(getBestPathway(ccna).id);
  });

  it("keeps every IB award at Northampton Community College only", () => {
    const ib = CREDENTIALS.filter((credential) => credential.category === "exams");
    for (const credential of ib) {
      expect(credential.issuer).toBe("International Baccalaureate");
      expect(credential.defaultPathwayId).toBeDefined();
      for (const pathway of credential.pathways) {
        expect(pathway.sourceId, `${pathway.id} source`).toBe("ncc");
        expect(pathway.minScore, `${pathway.id} minimum score`).toBeGreaterThanOrEqual(3);
        expect(pathway.minScore, `${pathway.id} minimum score`).toBeLessThanOrEqual(6);
        expect(pathway.variantLabel, `${pathway.id} variant label`).toMatch(/^HL score \d/);
      }
      const scores = credential.pathways.map((pathway) => pathway.minScore ?? 0);
      expect(new Set(scores).size, `${credential.id} unique tiers`).toBe(scores.length);
      expect(getDefaultPathway(credential).minScore).toBe(Math.min(...scores));
    }
  });

  it("describes award sources consistently", () => {
    for (const credential of CREDENTIALS) {
      for (const pathway of credential.pathways) {
        expect(sourceAwardPhrase(pathway)).not.toBe("");
      }
    }
  });
});
