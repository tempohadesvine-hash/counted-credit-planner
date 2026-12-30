import { CREDENTIAL_MAP } from "../data/credits";

export type PageId = "explore" | "plan" | "how-it-works" | "colleges";

export interface Route {
  page: PageId;
  credentialId: string | null;
}

const PAGES: PageId[] = ["explore", "plan", "how-it-works", "colleges"];

export const PAGE_TITLES: Record<PageId, string> = {
  explore: "Counted — Turn what you know into college credit",
  plan: "My Credit Plan — Counted",
  "how-it-works": "How credit is counted — Counted",
  colleges: "Colleges & sources — Counted",
};

export function parseRoute(hash: string = window.location.hash): Route {
  const raw = hash.replace(/^#\/?/, "");
  const [path, query = ""] = raw.split("?");
  const page = PAGES.includes(path as PageId) ? (path as PageId) : "explore";
  const requested = new URLSearchParams(query).get("credential");
  const credentialId =
    requested && CREDENTIAL_MAP[requested] ? requested : null;
  return { page, credentialId };
}

export function hrefFor(page: PageId, credentialId?: string | null): string {
  return `#/${page}${
    credentialId ? `?credential=${encodeURIComponent(credentialId)}` : ""
  }`;
}
