import { useState, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  FileText,
  Info,
  Plus,
  Printer,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  SOURCES,
  type CategoryId,
  type CreditLevel,
  type Pathway,
} from "../data/credits";
import { SOURCE_NOTES } from "../data/content";
import {
  DEGREE_CREDITS,
  buildPlanMarkdown,
  downloadText,
  formatUsd,
  stepKey,
  tuitionValue,
  type PlanEntry,
  type PlanState,
  type PlanSummary,
  type SourceGroup,
} from "../lib/plan";
import { Brand, TallyMark } from "../components/Brand";
import { Icon } from "../components/Icon";

const PREPARED_LABEL = new Date().toLocaleDateString("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

interface PlanProps {
  plan: PlanState;
  summary: PlanSummary;
  rate: string;
  onRateChange: (rate: string) => void;
  onRemove: (credentialId: string) => void;
  onSetPathway: (credentialId: string, pathwayId: string) => void;
  onToggleStep: (key: string) => void;
  onOpen: (credentialId: string) => void;
  onAdd: (credentialId: string) => void;
  onExplore: () => void;
  onClear: () => void;
  onNotify: (message: string) => void;
}

const QUICK_STARTS: Array<{ id: string; label: string }> = [
  { id: "faa-atp", label: "FAA ATP certificate" },
  { id: "issa-cpt", label: "ISSA CPT" },
  { id: "comptia-cysa", label: "CompTIA CySA+" },
  { id: "pmp", label: "PMP" },
];

const LEVEL_ROWS: Array<{
  key: CreditLevel;
  label: string;
  note: string;
  color: string;
}> = [
  { key: "lower", label: "Lower division", note: "Introductory & general education", color: "#92BC46" },
  { key: "upper", label: "Upper division", note: "Major & advanced coursework", color: "#1D4A35" },
  { key: "grad", label: "Graduate", note: "Post-baccalaureate level", color: "#DFA73B" },
];

function categoryVars(category: CategoryId): CSSProperties {
  const meta = CATEGORIES[category];
  return {
    "--cat-soft": meta.soft,
    "--cat-tint": meta.tint,
    "--cat-accent": meta.accent,
    "--cat-deep": meta.deep,
  } as CSSProperties;
}

function briefCourses(pathway: Pathway): string {
  const count = pathway.courses.length;
  const first = pathway.courses[0];
  if (!first) return "";
  if (count === 1) return first.code ?? first.title;
  if (count === 2) {
    return pathway.courses.map((course) => course.code ?? course.title).join(" · ");
  }
  return `${count} courses · ${first.code ?? first.title} + ${count - 1} more`;
}

function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return count === 1 ? singular : pluralForm;
}

export function Plan({
  plan,
  summary,
  rate,
  onRateChange,
  onRemove,
  onSetPathway,
  onToggleStep,
  onOpen,
  onAdd,
  onExplore,
  onClear,
  onNotify,
}: PlanProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const hasItems = summary.count > 0;
  // If the plan becomes empty some other way (removing the last row, for
  // example), don't leave the reset confirmation armed for the next item.
  if (!hasItems && confirmingReset) setConfirmingReset(false);
  const rateNum = Number(rate) || 0;
  const value = tuitionValue(summary.total, rate);
  const rawPct = (summary.total / DEGREE_CREDITS) * 100;
  const pct = Math.min(100, Math.round(rawPct));
  const circleRadius = 54;
  const circumference = 2 * Math.PI * circleRadius;
  const dashOffset = circumference * (1 - Math.min(100, rawPct) / 100);
  const handleExport = () => {
    downloadText(
      "counted-credit-plan.md",
      buildPlanMarkdown(plan, rate),
    );
    onNotify("Plan summary downloaded as counted-credit-plan.md.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page plan-page">
      <div className="print-only print-head">
        <div className="print-brand">
          <Brand />
        </div>
        <p>Credit plan summary · Prepared {PREPARED_LABEL}</p>
      </div>

      <header className="page-head plan-head">
        <div>
          <p className="eyebrow">My credit plan</p>
          <h1 className="page-title">
            Credits worth <em>claiming.</em>
          </h1>
          <p className="lede">
            A working estimate built from your credentials and the sources that
            publish an award for them.
          </p>
        </div>
        {hasItems && (
          <div className="plan-actions no-print">
            <button type="button" className="btn btn-outline" onClick={handlePrint}>
              <Printer size={16} aria-hidden="true" /> Print / save PDF
            </button>
            <button type="button" className="btn btn-dark" onClick={handleExport}>
              <Download size={16} aria-hidden="true" /> Export summary
            </button>
          </div>
        )}
      </header>

      {!hasItems ? (
        <section className="card empty-plan" aria-labelledby="empty-plan-title">
          <div className="empty-ring" aria-hidden="true">
            <svg viewBox="0 0 132 132">
              <circle
                cx="66"
                cy="66"
                r="54"
                fill="none"
                stroke="#D8CEBB"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="1 11"
              />
            </svg>
            <div className="empty-ring-center">
              <span className="empty-ring-num">0</span>
              <span className="empty-ring-cap">of 120 credits</span>
            </div>
          </div>
          <p className="eyebrow">Nothing counted yet</p>
          <h2 id="empty-plan-title">Your plan starts with what you already know.</h2>
          <p className="empty-lede">
            Add a license, certification, or exam you already hold, and see
            exactly how much credit each school publishes for it — then pick the
            pathway that fits the degree you want.
          </p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onExplore}>
            Explore credentials <ArrowRight size={17} aria-hidden="true" />
          </button>

          <div className="quick-starts">
            <span className="quick-starts-label">
              Or start with a credential you hold:
            </span>
            <div className="quick-start-chips">
              {QUICK_STARTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="quick-start"
                  onClick={() => onAdd(item.id)}
                >
                  <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="plan-top" aria-label="Plan summary">
            <article className="card total-card">
              <div className="total-copy">
                <p className="card-label">Total credit estimate</p>
                <p className="total-number">
                  {summary.total}
                  <span>credits</span>
                </p>
                <p className="total-sub">
                  across <strong>{summary.count}</strong>{" "}
                  {plural(summary.count, "credential")} from{" "}
                  <strong>{summary.sourceCount}</strong> award{" "}
                  {plural(summary.sourceCount, "source")}
                </p>
                <p className="degree-note">
                  {summary.total >= DEGREE_CREDITS
                    ? "Past the 120-credit mark — extra credits can cover electives, a minor, or a second major."
                    : `About ${DEGREE_CREDITS - summary.total} credits from the 120-credit mark most bachelor's degrees need.`}
                </p>
              </div>

              <div
                className="total-ring"
                role="img"
                aria-label={`${pct}% of a 120-credit bachelor's degree`}
              >
                <svg viewBox="0 0 132 132" aria-hidden="true">
                  <circle
                    className="ring-track"
                    cx="66"
                    cy="66"
                    r={circleRadius}
                    fill="none"
                    strokeWidth="10"
                  />
                  <circle
                    className="ring-fill"
                    cx="66"
                    cy="66"
                    r={circleRadius}
                    fill="none"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 66 66)"
                  />
                </svg>
                <div className="ring-center">
                  <span className="ring-pct">{pct}%</span>
                  <span className="ring-cap">of 120 credits</span>
                </div>
              </div>

              <TallyMark size={150} className="total-watermark" />

              {summary.graduateCredits > 0 && (
                <p className="grad-callout">
                  <Info size={15} aria-hidden="true" />
                  Includes {summary.graduateCredits} graduate{" "}
                  {plural(summary.graduateCredits, "credit")}. Graduate credit
                  usually doesn&rsquo;t count toward a bachelor&rsquo;s — confirm
                  with your school.
                </p>
              )}
            </article>

            <article className="card value-card">
              <div className="value-head">
                <span className="value-icon" aria-hidden="true">
                  <Wallet size={18} />
                </span>
                <p className="card-label">Illustrative tuition value</p>
              </div>
              <p className="value-number">{formatUsd(value)}</p>
              <p className="value-formula">
                {rateNum > 0
                  ? `${summary.total} credits × ${formatUsd(rateNum)} per credit`
                  : "Enter a cost per credit to see an estimate"}
              </p>
              <label className="rate-field" htmlFor="rate-input">
                <span>Estimated cost per credit</span>
                <span className="rate-input-wrap">
                  <span aria-hidden="true">$</span>
                  <input
                    id="rate-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={rate}
                    placeholder="420"
                    aria-describedby="rate-help"
                    onChange={(event) =>
                      onRateChange(
                        event.target.value.replace(/[^\d]/g, "").slice(0, 5),
                      )
                    }
                  />
                </span>
              </label>
              <p id="rate-help" className="value-note">
                An illustration only — not a promise of tuition savings,
                transfer, or a cash refund. Use your target school&rsquo;s
                per-credit rate.
              </p>
            </article>
          </section>

          <section className="mix-grid" aria-label="Credit mix">
            <article className="card mix-card">
              <div className="mix-head">
                <h2>Credits by subject</h2>
                <p>How your estimate breaks down across fields.</p>
              </div>
              <div className="stack-bar" aria-hidden="true">
                {summary.categories.map((slice) => (
                  <span
                    key={slice.category}
                    style={{
                      width: `${slice.share * 100}%`,
                      background: CATEGORIES[slice.category].chart,
                    }}
                  />
                ))}
              </div>
              <ul className="mix-legend">
                {summary.categories.map((slice) => (
                  <li key={slice.category}>
                    <span
                      className="legend-dot"
                      style={{ background: CATEGORIES[slice.category].chart }}
                      aria-hidden="true"
                    />
                    <span className="legend-label">
                      {CATEGORIES[slice.category].label}
                    </span>
                    <span className="legend-sub">
                      {slice.count} {plural(slice.count, "credential")} ·{" "}
                      {Math.round(slice.share * 100)}%
                    </span>
                    <span className="legend-val">{slice.credits} cr</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="card mix-card">
              <div className="mix-head">
                <h2>By course level</h2>
                <p>Where the credits sit in a degree.</p>
              </div>
              <div className="stack-bar" aria-hidden="true">
                {LEVEL_ROWS.filter((row) => summary.levels[row.key] > 0).map(
                  (row) => (
                    <span
                      key={row.key}
                      style={{
                        width: `${(summary.levels[row.key] / summary.total) * 100}%`,
                        background: row.color,
                      }}
                    />
                  ),
                )}
              </div>
              <ul className="mix-legend">
                {LEVEL_ROWS.map((row) => {
                  const credits = summary.levels[row.key];
                  return (
                    <li key={row.key}>
                      <span
                        className="legend-dot"
                        style={{ background: row.color }}
                        aria-hidden="true"
                      />
                      <span className="legend-label">
                        {row.label}
                        <small>{row.note}</small>
                      </span>
                      <span className="legend-sub">
                        {Math.round((credits / summary.total) * 100)}%
                      </span>
                      <span className="legend-val">{credits} cr</span>
                    </li>
                  );
                })}
              </ul>
              <p className="level-hint">
                <Info size={15} aria-hidden="true" />
                Most bachelor&rsquo;s degrees pair lower-division
                general-education credits with upper-division major coursework.
              </p>
            </article>
          </section>

          <section className="plan-section" aria-labelledby="sources-title">
            <div className="section-head">
              <div>
                <p className="eyebrow">By award source</p>
                <h2 id="sources-title" className="section-title">
                  Where your credits are awarded
                </h2>
              </div>
              {summary.sourceCount > 1 && (
                <p className="section-note">
                  <Info size={15} aria-hidden="true" />
                  Your awards come from {summary.sourceCount} different sources.
                  Each applies where it was published; no single school is
                  committed to the combined total.
                </p>
              )}
            </div>

            <div className="source-groups">
              {summary.groups.map((group) => (
                <SourceGroupCard
                  key={group.source.id}
                  group={group}
                  onOpen={onOpen}
                  onRemove={onRemove}
                  onSetPathway={onSetPathway}
                />
              ))}
            </div>
          </section>

          <section className="plan-section" aria-labelledby="steps-title">
            <div className="section-head">
              <div>
                <p className="eyebrow">Checklist</p>
                <h2 id="steps-title" className="section-title">
                  Your next steps
                </h2>
              </div>
              <p className="section-note">
                <Check size={15} aria-hidden="true" />
                Check things off as you go. Progress is saved on this device.
              </p>
            </div>

            <div className="step-cards">
              {summary.entries.map((entry) => (
                <StepCard
                  key={entry.credential.id}
                  entry={entry}
                  plan={plan}
                  onToggleStep={onToggleStep}
                />
              ))}
            </div>
          </section>

          <section className="plan-foot">
            <div className="plan-caveat">
              <Info size={19} aria-hidden="true" />
              <div>
                <h3>An estimate, not an award letter.</h3>
                <p>
                  Counted summarizes published policies as of December 2026.
                  Awards are decided by the receiving school after it reviews
                  your official documents, and policies, fees, and effective
                  dates change. Confirm with the school before you enroll or pay
                  for a course.
                </p>
              </div>
            </div>

            <div className="reset-zone no-print">
              {confirmingReset ? (
                <div className="reset-confirm" role="group" aria-label="Confirm clearing your plan">
                  <span>
                    Remove all {summary.count}{" "}
                    {plural(summary.count, "credential")} and reset your
                    checklist?
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger-solid"
                    onClick={() => {
                      onClear();
                      setConfirmingReset(false);
                    }}
                  >
                    Yes, start over
                  </button>
                  <button
                    type="button"
                    className="btn btn-quiet"
                    onClick={() => setConfirmingReset(false)}
                  >
                    Keep my plan
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="text-danger-btn"
                  onClick={() => setConfirmingReset(true)}
                >
                  <Trash2 size={15} aria-hidden="true" /> Start over with an
                  empty plan
                </button>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   One school / reviewer group
   ──────────────────────────────────────────────────────────── */

interface SourceGroupCardProps {
  group: SourceGroup;
  onOpen: (credentialId: string) => void;
  onRemove: (credentialId: string) => void;
  onSetPathway: (credentialId: string, pathwayId: string) => void;
}

function SourceGroupCard({
  group,
  onOpen,
  onRemove,
  onSetPathway,
}: SourceGroupCardProps) {
  const { source, entries, credits } = group;
  const note = SOURCE_NOTES[source.id];

  return (
    <article
      className="source-group"
      style={
        {
          "--src-accent": source.accent,
          "--src-soft": source.soft,
        } as CSSProperties
      }
    >
      <header className="group-head">
        <span className="group-mark" aria-hidden="true">
          {source.monogram}
        </span>
        <div className="group-title">
          <h3>{source.name}</h3>
          <p>
            <span className="group-model">{source.model}</span> · {source.location}
          </p>
        </div>
        <div className="group-total">
          <span className="group-num">{credits}</span>
          <span className="group-unit">
            credits
            <small>at this source</small>
          </span>
        </div>
      </header>

      <ul className="plan-rows">
        {entries.map((entry) => {
          const meta = CATEGORIES[entry.category];
          const pathwayOptions = entry.credential.pathways;
          return (
            <li key={entry.credential.id} className="plan-row">
              <div className="row-lead">
                <span
                  className="row-icon"
                  style={
                    {
                      "--cat-soft": meta.soft,
                      "--cat-tint": meta.tint,
                      "--cat-accent": meta.accent,
                    } as CSSProperties
                  }
                  aria-hidden="true"
                >
                  <Icon name={entry.credential.icon} size={19} strokeWidth={1.8} />
                </span>
                <div className="row-main">
                  <button
                    type="button"
                    className="row-name"
                    onClick={() => onOpen(entry.credential.id)}
                  >
                    {entry.credential.name}
                  </button>
                  <p className="row-meta">
                    {entry.pathway.variantLabel && (
                      <>
                        {entry.pathway.variantLabel}
                        <span className="meta-sep">·</span>
                      </>
                    )}
                    {briefCourses(entry.pathway)}
                    <span className="meta-sep">·</span>
                    {entry.pathway.validity}
                  </p>
                </div>
              </div>

              <div className="row-side">
                {pathwayOptions.length > 1 && (
                  <select
                    className="row-select"
                    value={entry.pathway.id}
                    aria-label={`Credit pathway for ${entry.credential.name}`}
                    onChange={(event) =>
                      onSetPathway(entry.credential.id, event.target.value)
                    }
                  >
                    {pathwayOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {entry.credential.category === "exams"
                          ? "NCC"
                          : SOURCES[option.sourceId].shortName}
                        {option.variantLabel ? ` · ${option.variantLabel}` : ""} ·{" "}
                        {option.credits} cr
                      </option>
                    ))}
                  </select>
                )}
                <span className="row-credits">
                  <b>{entry.credits}</b> cr
                </span>
                <button
                  type="button"
                  className="row-remove"
                  onClick={() => onRemove(entry.credential.id)}
                  aria-label={`Remove ${entry.credential.name} from your plan`}
                  title="Remove from plan"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="group-foot">
        <p>
          <Info size={15} aria-hidden="true" /> {note}
        </p>
        <a
          className="group-link"
          href={source.siteUrl}
          target="_blank"
          rel="noreferrer"
        >
          Official page <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </footer>
    </article>
  );
}

/* ────────────────────────────────────────────────────────────
   Checklist card for one credential
   ──────────────────────────────────────────────────────────── */

interface StepCardProps {
  entry: PlanEntry;
  plan: PlanState;
  onToggleStep: (key: string) => void;
}

function StepCard({ entry, plan, onToggleStep }: StepCardProps) {
  const { credential, pathway, category } = entry;
  const meta = CATEGORIES[category];
  const source = SOURCES[pathway.sourceId];
  const doneCount = pathway.steps.filter(
    (_, index) => plan.stepsDone[stepKey(credential.id, pathway.id, index)],
  ).length;

  return (
    <article className="card step-card">
      <header className="step-head">
        <span
          className="row-icon"
          style={categoryVars(category)}
          aria-hidden="true"
        >
          <Icon name={credential.icon} size={19} strokeWidth={1.8} />
        </span>
        <div className="step-title">
          <h3>{credential.name}</h3>
          <p>
            {source.shortName} · {pathway.credits}{" "}
            {plural(pathway.credits, "credit")} · {pathway.validity}
          </p>
        </div>
        <span
          className="step-count"
          aria-label={`${doneCount} of ${pathway.steps.length} steps done`}
        >
          {doneCount}/{pathway.steps.length} done
        </span>
      </header>

      <ul className="check-list">
        {pathway.steps.map((step, index) => {
          const key = stepKey(credential.id, pathway.id, index);
          const checked = Boolean(plan.stepsDone[key]);
          return (
            <li key={key}>
              <label className="check-item">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleStep(key)}
                />
                <span className="check-box" aria-hidden="true">
                  <Check size={13} strokeWidth={3} />
                </span>
                <span className="check-text">{step}</span>
              </label>
            </li>
          );
        })}
      </ul>

      <p className="step-docs">
        <FileText size={15} aria-hidden="true" />
        <span>
          <strong>Have ready:</strong> {pathway.documents.join(" · ")}
        </span>
      </p>
      <p className="step-meta">
        {meta.label} · {pathway.validLong} ·{" "}
        <a href={pathway.sourceUrl} target="_blank" rel="noreferrer">
          {pathway.sourceLabel} <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </p>
    </article>
  );
}
