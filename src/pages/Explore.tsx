import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCheck,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  CREDENTIALS,
  SOURCES,
  getDefaultPathway,
  sourceAwardPhrase,
  type CategoryId,
  type Credential,
  type SourceId,
} from "../data/credits";
import {
  coveringCredential,
  summarize,
  type PlanState,
} from "../lib/plan";
import { hrefFor } from "../lib/routes";
import { Icon } from "../components/Icon";
import { TallyMark } from "../components/Brand";
import { IbPlanner } from "../components/IbPlanner";
import type { IbSelection } from "../lib/ib";

interface ExploreProps {
  plan: PlanState;
  sourceFilter: SourceId | null;
  onClearSource: () => void;
  onAdd: (credentialId: string, pathwayId?: string) => void;
  onAddIb: (selections: IbSelection[]) => void;
  onRemove: (credentialId: string) => void;
  onOpen: (credentialId: string) => void;
}

const POPULAR = ["ATP", "IB", "ISSA", "CySA+", "PMP", "Security+"];

function buildHaystack(credential: Credential): string {
  const parts: string[] = [
    credential.name,
    credential.issuer,
    credential.description,
    CATEGORIES[credential.category].label,
    ...credential.keywords,
    ...credential.skills,
  ];
  for (const pathway of credential.pathways) {
    parts.push(SOURCES[pathway.sourceId].name, pathway.reviewType);
    for (const course of pathway.courses) {
      if (course.code) parts.push(course.code);
      parts.push(course.title);
    }
  }
  return parts.join(" ").toLowerCase();
}

const HAYSTACK: Record<string, string> = Object.fromEntries(
  CREDENTIALS.map((credential) => [credential.id, buildHaystack(credential)]),
);

function categoryVars(category: CategoryId, index = 0): CSSProperties {
  const meta = CATEGORIES[category];
  return {
    "--cat-soft": meta.soft,
    "--cat-tint": meta.tint,
    "--cat-accent": meta.accent,
    "--cat-deep": meta.deep,
    "--cat-chart": meta.chart,
    "--i": index,
  } as CSSProperties;
}

export function Explore({
  plan,
  sourceFilter,
  onClearSource,
  onAdd,
  onAddIb,
  onRemove,
  onOpen,
}: ExploreProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CategoryId>("all");

  const planSummary = useMemo(() => summarize(plan), [plan]);

  const baseList = useMemo(
    () =>
      sourceFilter
        ? CREDENTIALS.filter((credential) =>
            credential.pathways.some((p) => p.sourceId === sourceFilter),
          )
        : CREDENTIALS,
    [sourceFilter],
  );

  const counts = useMemo(() => {
    const map: Record<CategoryId, number> = {
      aviation: 0,
      it: 0,
      business: 0,
      health: 0,
      trades: 0,
      exams: 0,
    };
    for (const credential of baseList) map[credential.category] += 1;
    return map;
  }, [baseList]);

  const trimmed = query.trim();

  const results = useMemo(() => {
    const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
    return baseList.filter((credential) => {
      if (category !== "all" && credential.category !== category) return false;
      if (tokens.length === 0) return true;
      const haystack = HAYSTACK[credential.id] ?? "";
      return tokens.every((token) => haystack.includes(token));
    });
  }, [baseList, category, trimmed]);

  const hasTextOrCategory = category !== "all" || trimmed.length > 0;

  const clearEverything = () => {
    setQuery("");
    setCategory("all");
    if (sourceFilter) onClearSource();
  };

  const pickPopular = (term: string) => {
    setQuery(term);
    setCategory("all");
    if (sourceFilter) {
      const matchesHere = baseList.some((c) =>
        term
          .toLowerCase()
          .split(/\s+/)
          .every((token) => (HAYSTACK[c.id] ?? "").includes(token)),
      );
      if (!matchesHere) onClearSource();
    }
  };

  const countLabel = `Showing ${results.length} ${
    results.length === 1 ? "credential" : "credentials"
  }${category !== "all" ? ` in ${CATEGORIES[category].label}` : ""}${
    trimmed ? ` for “${trimmed}”` : ""
  }`;

  return (
    <div className="page explore-page">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow-pill">
            <span className="eyebrow-dot" aria-hidden="true" />
            Credit for what you already know
          </p>
          <h1 id="hero-title" className="hero-title">
            Your experience already counts.{" "}
            <em>Now make it count toward a degree.</em>
          </h1>
          <p className="hero-lede">
            Counted turns the licenses, certifications, and exams you already
            hold into a clear plan for college credit — with the exact courses,
            schools, and sources behind every number.
          </p>

          <div className="hero-search" role="search">
            <Search size={20} aria-hidden="true" className="hero-search-icon" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “pilot license”, “IB”, or “CySA+”"
              aria-label="Search credentials"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="hero-popular">
            <span className="popular-label">Popular</span>
            {POPULAR.map((term) => (
              <button
                key={term}
                type="button"
                className={`popular-chip${trimmed === term ? " is-active" : ""}`}
                onClick={() => pickPopular(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        <HeroArt />

        <ul className="trust-row" aria-label="How Counted works">
          <li>
            <BadgeCheck size={17} aria-hidden="true" />
            Sourced from official college policies
          </li>
          <li>
            <CalendarDays size={17} aria-hidden="true" />
            Verified December 2026
          </li>
          <li>
            <ShieldCheck size={17} aria-hidden="true" />
            Every award links to its source
          </li>
        </ul>
      </section>

      <IbPlanner plan={plan} onApply={onAddIb} />

      <section className="browse" aria-labelledby="browse-title">
        <div className="browse-head">
          <div>
            <p className="eyebrow">The catalog</p>
            <h2 id="browse-title" className="section-title">
              Browse credentials
            </h2>
          </div>
          {planSummary.count > 0 ? (
            <a className="plan-pill-link" href={hrefFor("plan")}>
              <span className="plan-pill-dot" aria-hidden="true" />
              {planSummary.count}{" "}
              {planSummary.count === 1 ? "credential" : "credentials"} in your plan
              · {planSummary.total} credits
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          ) : (
            <p className="browse-hint">
              Tap <strong>Add</strong> on any credential to start your plan.
            </p>
          )}
        </div>

        {sourceFilter && (
          <div className="active-filter">
            <span>
              Showing awards from{" "}
              <strong>{SOURCES[sourceFilter].name}</strong>
            </span>
            <button type="button" onClick={onClearSource} className="active-filter-clear">
              <X size={14} aria-hidden="true" /> Clear source filter
            </button>
          </div>
        )}

        <div className="cat-pills" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`cat-pill${category === "all" ? " is-active" : ""}`}
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            All credentials <span className="cat-count">{baseList.length}</span>
          </button>
          {CATEGORY_ORDER.filter((id) => counts[id] > 0).map((id) => {
            const meta = CATEGORIES[id];
            const active = category === id;
            return (
              <button
                key={id}
                type="button"
                className={`cat-pill${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => setCategory(active ? "all" : id)}
              >
                <span
                  className="cat-dot"
                  style={{ background: meta.chart }}
                  aria-hidden="true"
                />
                {meta.label} <span className="cat-count">{counts[id]}</span>
              </button>
            );
          })}
        </div>

        <div className="results-bar">
          <p aria-live="polite">{countLabel}</p>
          {hasTextOrCategory && (
            <button type="button" className="text-btn" onClick={clearEverything}>
              Clear search & filters
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <div className="cred-grid">
            {results.map((credential, index) => (
              <CredentialCard
                key={credential.id}
                credential={credential}
                index={index}
                plan={plan}
                onAdd={onAdd}
                onRemove={onRemove}
                onOpen={onOpen}
              />
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <span className="empty-icon" aria-hidden="true">
              <Search size={26} />
            </span>
            <h3>No credentials match that search</h3>
            <p>
              Try a shorter term or a certification acronym. The catalog covers
              aviation, IT &amp; cyber, business, health, trades, and IB exams.
            </p>
            <div className="empty-suggest">
              <span>Try one of these:</span>
              {["pilot", "ISSA", "CySA+", "OSHA"].map((term) => (
                <button
                  key={term}
                  type="button"
                  className="popular-chip"
                  onClick={() => pickPopular(term)}
                >
                  {term}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-dark" onClick={clearEverything}>
              Clear search &amp; filters
            </button>
          </div>
        )}
      </section>

      <aside className="explore-note">
        <div className="explore-note-mark" aria-hidden="true">
          <TallyMark size={22} />
        </div>
        <div>
          <h3>Why can one credential be worth different amounts?</h3>
          <p>
            Because each school publishes its own award. A Cisco CCNA earns 12
            credits at Northampton Community College and 3 at Thomas Edison
            State. Pick the school you plan to attend, and check the dates your
            credential has to fall within.
          </p>
        </div>
        <a className="btn btn-quiet" href={hrefFor("how-it-works")}>
          How credit is counted <ArrowRight size={15} aria-hidden="true" />
        </a>
      </aside>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Hero illustration — a stylized credit summary card
   ──────────────────────────────────────────────────────────── */

function HeroArt() {
  const rows: Array<[string, string, string]> = [
    ["AVF-4210", "ATP Flight I", "9"],
    ["AVF-4110", "ATP Ground", "3"],
    ["AVF-1210", "Private Pilot Flight", "3"],
  ];

  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-glow" />
      <div className="art-card">
        <div className="art-card-top">
          <span className="art-kicker">Prior learning · posted</span>
          <span className="art-badge">
            <CheckCheck size={13} /> Credit
          </span>
        </div>
        <p className="art-cred">FAA Airline Transport Pilot (ATP)</p>
        <div className="art-credit">
          <span className="art-num">56</span>
          <span className="art-unit">
            credits
            <span>at Thomas Edison State</span>
          </span>
        </div>
        <div className="art-rows">
          {rows.map(([code, title, credits]) => (
            <div className="art-row" key={code}>
              <span className="art-code">{code}</span>
              <span className="art-title">{title}</span>
              <span className="art-cr">{credits} cr</span>
            </div>
          ))}
        </div>
        <div className="art-foot">
          <span>Effective Dec 1, 2023 – Jul 31, 2028</span>
          <TallyMark size={16} />
        </div>
      </div>

      <div className="art-chip art-chip-a">
        <span className="chip-dot" style={{ background: "#E88662" }} />
        ISSA CPT <span className="chip-arrow">→</span> up to 4 credits
      </div>
      <div className="art-chip art-chip-b">
        <span className="chip-dot" style={{ background: "#92BC46" }} />
        CySA+ <span className="chip-arrow">→</span> CISC 205 · 4 credits
      </div>
      <div className="art-stamp">
        <TallyMark size={17} />
        <span>counted</span>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Credential card
   ──────────────────────────────────────────────────────────── */

interface CredentialCardProps {
  credential: Credential;
  index: number;
  plan: PlanState;
  onAdd: (credentialId: string, pathwayId?: string) => void;
  onRemove: (credentialId: string) => void;
  onOpen: (credentialId: string) => void;
}

function CredentialCard({
  credential,
  index,
  plan,
  onAdd,
  onRemove,
  onOpen,
}: CredentialCardProps) {
  const meta = CATEGORIES[credential.category];
  const best = getDefaultPathway(credential);
  const others = credential.pathways.filter((p) => p.id !== best.id);
  const added = plan.items.some((item) => item.credentialId === credential.id);
  const covered = added ? undefined : coveringCredential(plan, credential.id);

  return (
    <article
      className={`cred-card${added ? " is-added" : ""}`}
      style={categoryVars(credential.category, index)}
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest("button")) onOpen(credential.id);
      }}
    >
      <div className="cred-top">
        <span className="cred-icon" aria-hidden="true">
          <Icon name={credential.icon} size={25} strokeWidth={1.75} />
        </span>
        <div className="cred-top-meta">
          <span className="cred-cat">{meta.label}</span>
          <span className="cred-issuer">{credential.issuer}</span>
        </div>
        {credential.featured && <span className="pill-pop">Popular</span>}
      </div>

      <h3 className="cred-name">
        <button
          type="button"
          className="cred-name-btn"
          onClick={() => onOpen(credential.id)}
        >
          {credential.name}
        </button>
      </h3>
      <p className="cred-desc">{credential.description}</p>

      <div className="cred-award">
        <div className="award-main">
          <span className="award-num">{best.credits}</span>
          <span className="award-unit">
            {best.credits === 1 ? "credit" : "credits"}
            <span>{sourceAwardPhrase(best)}</span>
          </span>
        </div>
        {others.length > 0 && (
          <p className="award-alt">
            {credential.defaultPathwayId ? (
              others.map((option, optionIndex) => (
                <span key={option.id}>
                  {optionIndex > 0 && " · "}
                  {option.variantLabel ? `${option.variantLabel}: ` : ""}
                  {option.credits} credits {sourceAwardPhrase(option)}
                </span>
              ))
            ) : (
              <>
                Also{" "}
                {others.map((option, optionIndex) => (
                  <span key={option.id}>
                    {optionIndex > 0 && " · "}
                    {option.credits} credits {sourceAwardPhrase(option)}
                  </span>
                ))}
              </>
            )}
          </p>
        )}
      </div>

      <div className="cred-foot">
        <button
          type="button"
          className="cred-more"
          onClick={() => onOpen(credential.id)}
          aria-label={`View pathways for ${credential.name}`}
        >
          View pathways <ArrowRight size={15} aria-hidden="true" />
        </button>

        {added ? (
          <button
            type="button"
            className="quick-btn is-added"
            onClick={() => onRemove(credential.id)}
            aria-label={`Remove ${credential.name} from your plan`}
            title="In your plan — click to remove"
          >
            <Check size={15} strokeWidth={2.6} aria-hidden="true" /> In plan
          </button>
        ) : covered ? (
          <button
            type="button"
            className="quick-btn is-covered"
            disabled
            title={`Covered by your ${covered.name}`}
          >
            <Lock size={13} aria-hidden="true" /> Covered
            <span className="sr-only"> by your {covered.name}</span>
          </button>
        ) : (
          <button
            type="button"
            className="quick-btn"
            onClick={() => onAdd(credential.id)}
            aria-label={`Add ${credential.name} to your plan — ${best.credits} credits ${sourceAwardPhrase(best)}`}
          >
            <Plus size={15} strokeWidth={2.4} aria-hidden="true" /> Add
          </button>
        )}
      </div>
    </article>
  );
}
