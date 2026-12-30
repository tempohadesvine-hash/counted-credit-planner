import { useRef, useState } from "react";
import { ArrowUpRight, Check, Info, Plus, X } from "lucide-react";
import { IB_POLICY_URL, getCredential } from "../data/credits";
import {
  IB_CREDENTIALS,
  IB_DEFAULT_ROWS,
  IB_GUIDANCE,
  IB_MAX_ROWS,
  IB_SCORE_OPTIONS,
  getIbPlanEntries,
  ibPathwayForScore,
  ibPathways,
  sameIbSelection,
  type IbSelection,
} from "../lib/ib";
import type { PlanState } from "../lib/plan";

interface IbPlannerProps {
  plan: PlanState;
  onApply: (selections: IbSelection[]) => void;
}

interface PlannerRow {
  key: number;
  credentialId: string;
  /** Empty until the student chooses a score; otherwise "2"–"7". */
  score: string;
}

function initialRows(plan: PlanState): PlannerRow[] {
  const rows: PlannerRow[] = getIbPlanEntries(plan)
    .slice(0, IB_MAX_ROWS)
    .map((entry, index) => ({
      key: index,
      credentialId: entry.credential.id,
      score: String(entry.score),
    }));
  while (rows.length < IB_DEFAULT_ROWS) {
    rows.push({ key: rows.length, credentialId: "", score: "" });
  }
  return rows;
}

function scoreOptionLabel(score: number): string {
  return score === 2 ? "2 or below" : String(score);
}

function courseCodes(credentialId: string, score: string): string {
  const credential = getCredential(credentialId);
  if (!credential || !score) return "";
  const pathway = ibPathwayForScore(credential, Number(score));
  if (!pathway) return "";
  return pathway.courses
    .map((course) => course.code ?? course.title)
    .join(" + ");
}

export function IbPlanner({ plan, onApply }: IbPlannerProps) {
  const [rows, setRows] = useState<PlannerRow[]>(() => initialRows(plan));
  const nextKey = useRef(rows.length);

  const planEntries = getIbPlanEntries(plan);
  const planSelection: IbSelection[] = planEntries.map((entry) => ({
    credentialId: entry.credential.id,
    pathwayId: entry.pathway.id,
  }));
  const planSignature = planSelection
    .map((selection) => `${selection.credentialId}::${selection.pathwayId}`)
    .join("|");

  // Keep the builder in step with the plan when IB exams are added, removed or
  // re-scored somewhere else (catalog cards, the Plan page, another tab). Only
  // the IB portion matters, so edits to unrelated credentials leave unsaved
  // planner rows alone. Adjusting during render is React's recommended pattern
  // here and avoids an extra effect pass.
  const [syncedSignature, setSyncedSignature] = useState(planSignature);
  if (syncedSignature !== planSignature) {
    setSyncedSignature(planSignature);
    setRows(initialRows(plan));
  }

  const analyzed = rows.map((row) => {
    const credential = row.credentialId ? getCredential(row.credentialId) : undefined;
    const score = row.score ? Number(row.score) : null;
    const pathway =
      credential && score !== null ? ibPathwayForScore(credential, score) : undefined;
    const minScore = credential
      ? Math.min(...ibPathways(credential).map((option) => option.minScore ?? 0))
      : null;
    return { row, credential, score, pathway, minScore };
  });

  const selections: IbSelection[] = analyzed
    .filter((item) => item.credential && item.pathway)
    .map((item) => ({
      credentialId: item.credential!.id,
      pathwayId: item.pathway!.id,
    }));
  const total = analyzed.reduce((sum, item) => sum + (item.pathway?.credits ?? 0), 0);
  const inPlan =
    selections.length > 0 && sameIbSelection(selections, planSelection);
  const hasIncompleteRow = analyzed.some(
    ({ row }) => Boolean(row.credentialId) !== Boolean(row.score),
  );
  const hasBelowMinimum = analyzed.some(
    (item) => item.credential && item.score !== null && !item.pathway,
  );

  let applyLabel: string;
  if (inPlan) {
    applyLabel = "In my plan";
  } else if (selections.length === 0) {
    applyLabel = "Choose a subject and score";
  } else if (hasIncompleteRow) {
    applyLabel = "Add a score for each subject";
  } else if (hasBelowMinimum) {
    applyLabel = "One exam is below NCC's minimum";
  } else {
    applyLabel = `Add ${selections.length} HL ${selections.length === 1 ? "exam" : "exams"} to my plan`;
  }

  const updateRow = (key: number, patch: Partial<PlannerRow>) => {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  };

  const addRow = () => {
    setRows((current) => {
      if (current.length >= IB_MAX_ROWS) return current;
      return [
        ...current,
        { key: nextKey.current++, credentialId: "", score: "" },
      ];
    });
  };

  const removeRow = (key: number) => {
    setRows((current) =>
      current.length <= 1 ? current : current.filter((row) => row.key !== key),
    );
  };

  const examWord = selections.length === 1 ? "exam" : "exams";
  const canApply =
    selections.length > 0 && !hasIncompleteRow && !hasBelowMinimum && !inPlan;

  return (
    <section className="ib-planner" aria-labelledby="ib-planner-title">
      <div className="ib-intro">
        <p className="eyebrow eyebrow-light">International Baccalaureate</p>
        <h2 id="ib-planner-title" className="ib-title">
          How many IB credits can you <em>get to?</em>
        </h2>
        <p className="ib-lede">
          Northampton Community College awards credit for{" "}
          <strong>Higher Level (HL) exams only</strong>, with minimum scores
          from 3 to 6. It is the only source in Counted that accepts IB —
          Thomas Edison State does not publish IB credit.
        </p>
        <dl className="ib-facts">
          <div>
            <dt>3 HL exams</dt>
            <dd>
              {IB_GUIDANCE.threeMin}–{IB_GUIDANCE.threeMax} credits
            </dd>
          </div>
          <div>
            <dt>4 HL exams</dt>
            <dd>up to {IB_GUIDANCE.fourMax} credits</dd>
          </div>
          <div>
            <dt>Awarded by</dt>
            <dd>NCC only</dd>
          </div>
        </dl>
        <p className="ib-caveat">
          <Info size={15} aria-hidden="true" />
          Credit depends on the subjects you took and the scores you earned.
          NCC&rsquo;s table uses the low end for Further Mathematics ranges and
          is not a guarantee of credit.
        </p>
        <a
          className="ib-source-link"
          href={IB_POLICY_URL}
          target="_blank"
          rel="noreferrer"
        >
          Read NCC&rsquo;s IB table <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>

      <div className="ib-builder">
        <div className="ib-builder-head">
          <div>
            <p className="ib-builder-kicker">IB credit estimator</p>
            <h3>Pick your HL subjects and scores</h3>
          </div>
          <span className="ib-count">
            {selections.length} of {IB_MAX_ROWS} HL
          </span>
        </div>

        <div className="ib-rows">
          {analyzed.map((item, index) => {
            const { row, credential, score, pathway, minScore } = item;
            const takenElsewhere = new Set(
              rows
                .filter((other) => other.key !== row.key && other.credentialId)
                .map((other) => other.credentialId),
            );
            const codes = courseCodes(row.credentialId, row.score);
            const result =
              !credential ? (
                <span className="ib-row-empty">Choose a subject</span>
              ) : score === null ? (
                <span className="ib-row-empty">Add your score</span>
              ) : pathway ? (
                <span className="ib-row-award">
                  <span className="ib-row-credits">
                    <b>{pathway.credits}</b>{" "}
                    {pathway.credits === 1 ? "credit" : "credits"}
                  </span>
                  <small>{codes}</small>
                </span>
              ) : (
                <span className="ib-row-none">
                  Below NCC&rsquo;s {minScore}+ minimum
                </span>
              );

            return (
              <div className="ib-row" key={row.key}>
                <label className="ib-field">
                  <span className="ib-field-label">HL subject {index + 1}</span>
                  <select
                    className="ib-select"
                    value={row.credentialId}
                    onChange={(event) =>
                      updateRow(row.key, {
                        credentialId: event.target.value,
                        score: "",
                      })
                    }
                  >
                    <option value="">Select subject</option>
                    {IB_CREDENTIALS.map((option) => (
                      <option
                        key={option.id}
                        value={option.id}
                        disabled={takenElsewhere.has(option.id)}
                      >
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="ib-field ib-field-score">
                  <span className="ib-field-label">HL score</span>
                  <select
                    className="ib-select"
                    value={row.score}
                    disabled={!row.credentialId}
                    aria-label={`HL score for subject ${index + 1}`}
                    onChange={(event) =>
                      updateRow(row.key, { score: event.target.value })
                    }
                  >
                    <option value="">Score</option>
                    {IB_SCORE_OPTIONS.map((option) => (
                      <option key={option} value={String(option)}>
                        {scoreOptionLabel(option)}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="ib-result" aria-live="polite">
                  <span className="ib-field-label">NCC award</span>
                  {result}
                </div>

                <button
                  type="button"
                  className="ib-remove"
                  onClick={() => removeRow(row.key)}
                  disabled={rows.length <= 1}
                  aria-label={`Remove HL subject ${index + 1}`}
                  title="Remove this row"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="ib-builder-foot">
          {rows.length < IB_MAX_ROWS ? (
            <button type="button" className="ib-add-row" onClick={addRow}>
              <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
              {rows.length === 3 ? "Add a fourth HL subject" : "Add another HL subject"}
            </button>
          ) : (
            <span className="ib-limit-note">
              IB Diploma students take three or four HL subjects.
            </span>
          )}

          <div className="ib-total">
            <span>
              Estimated NCC credit
              {selections.length > 0 && (
                <small>
                  {selections.length} HL {examWord}
                </small>
              )}
            </span>
            <strong>
              {total}
              <small>credits</small>
            </strong>
          </div>
        </div>

        <button
          type="button"
          className={`btn btn-primary ib-apply${inPlan ? " is-current" : ""}`}
          disabled={!canApply}
          onClick={() => onApply(selections)}
        >
          {inPlan ? (
            <Check size={17} strokeWidth={2.6} aria-hidden="true" />
          ) : (
            <Plus size={17} strokeWidth={2.4} aria-hidden="true" />
          )}
          {applyLabel}
        </button>
        <p className="ib-footnote">
          IB credit applies at Northampton Community College only, and only
          for the courses shown. Standard Level exams do not count. Confirm
          your official scores and program requirements with NCC.
        </p>
      </div>
    </section>
  );
}
