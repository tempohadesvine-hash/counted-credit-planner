import { describe, expect, it } from "vitest";
import { hrefFor, parseRoute } from "./routes";

describe("hash routing", () => {
  it("parses each known page", () => {
    expect(parseRoute("#/explore")).toEqual({ page: "explore", credentialId: null });
    expect(parseRoute("#/plan")).toEqual({ page: "plan", credentialId: null });
    expect(parseRoute("#/how-it-works")).toEqual({ page: "how-it-works", credentialId: null });
    expect(parseRoute("#/colleges")).toEqual({ page: "colleges", credentialId: null });
  });

  it("defaults an empty or unknown page to explore", () => {
    expect(parseRoute("").page).toBe("explore");
    expect(parseRoute("#/").page).toBe("explore");
    expect(parseRoute("#/not-a-page").page).toBe("explore");
  });

  it("keeps a known credential id from the query string", () => {
    expect(parseRoute("#/plan?credential=comptia-security")).toEqual({
      page: "plan",
      credentialId: "comptia-security",
    });
  });

  it("drops an unknown credential id instead of opening a dead drawer", () => {
    expect(parseRoute("#/explore?credential=does-not-exist")).toEqual({
      page: "explore",
      credentialId: null,
    });
    expect(parseRoute("#/colleges?credential=does-not-exist").credentialId).toBeNull();
  });

  it("builds canonical links", () => {
    expect(hrefFor("explore")).toBe("#/explore");
    expect(hrefFor("plan")).toBe("#/plan");
    expect(hrefFor("how-it-works")).toBe("#/how-it-works");
    expect(hrefFor("colleges")).toBe("#/colleges");
    expect(hrefFor("explore", "comptia-security")).toBe("#/explore?credential=comptia-security");
    expect(hrefFor("plan", "faa-atp")).toBe("#/plan?credential=faa-atp");
  });

  it("round-trips a credential link", () => {
    const href = hrefFor("explore", "nremt-emt");
    expect(parseRoute(href)).toEqual({ page: "explore", credentialId: "nremt-emt" });
  });
});
