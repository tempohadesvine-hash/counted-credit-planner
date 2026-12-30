import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCheck,
  FileText,
  Info,
  Lightbulb,
  Lock,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  LEVEL_LABELS,
  LEVEL_SHORT,
  SOURCES,
  getDefaultPathway,
  getPathway,
  sourceAwardPhrase,
  type Credential,
  type CreditLevel,
  type Pathway,
} from "../data/credits";
import {
  coveredCredentials,
  coveringCredential,
  findItem,
  type PlanState,
} from "../lib/plan";
import { Icon } from "./Icon";

interface CredentialDrawerProps {
  credential: Credential;
  plan: PlanState;
  /** True when opened from My Credit Plan (changes the secondary action). */
  fromPlan: boolean;
  onClose: () => void;
  onAdd: (credentialId: string, pathwayId: string) => void;
  onRemove: (credentialId: string) => void;
  onSetPathway: (credentialId: string, pathwayId: string) => void;
  onOpenCredential: (credentialId: string) => void;
  onViewPlan: () => void;
}

export function CredentialDrawer({
  credential,
  plan,
  fromPlan,
  onClose,
  onAdd,
  onRemove,
  onSetPathway,
  onOpenCredential,
  onViewPlan,
}: CredentialDrawerProps) {
  const category = CATEGORIES[credential.category];
  const planItem = findItem(plan, credential.id);
  const inPlan = Boolean(planItem);
  const defaultPathwayId =
    planItem?.pathwayId ?? getDefaultPathway(credential).id;

  const [previewId, setPreviewId] = useState<string>(defaultPathwayId);
  const [activeId, setActiveId] = useState<string>(credential.id);

  // Reset local choices when another credential replaces this one in the drawer.
  if (activeId !== credential.id) {
    setActiveId(credential.id);
    setPreviewId(defaultPathwayId);
  }

  const pathway = getPathway(credential, previewId);
  const source = SOURCES[pathway.sourceId];
  const covering = !inPlan ? coveringCredential(plan, credential.id) : undefined;
  const replaced = coveredCredentials(credential).filter((c) =>
    plan.items.some((item) => item.credentialId === c.id),
  );

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Lock scroll, move focus into the dialog, and restore it on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previous && document.contains(previous)) previous.focus();
    };
  }, []);

  // Bring the top of the new credential into view when switching inside the drawer.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [credential.id]);

  const choosePathway = (nextId: string) => {
    if (nextId === previewId) return;
    setPreviewId(nextId);
    if (inPlan) onSetPathway(credential.id, nextId);
  };

  const levelTotals = pathway.courses.reduce<Record<CreditLevel, number>>(
    (totals, course) => {
      totals[course.level] += course.credits;
      return totals;
    },
    { lower: 0, upper: 0, grad: 0 },
  );

  const styleVars = {
    "--cat-soft": category.soft,
    "--cat-tint": category.tint,
    "--cat-accent": category.accent,
    "--cat-deep": category.deep,
  } as CSSProperties;

  const optionCount = credential.pathways.length;

  return (
    <div className="drawer-layer">
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        ref={panelRef}
        style={styleVars}
        tabIndex={-1}
      >
        <header className="drawer-head">
          <div className="drawer-top">
            <span className="drawer-cat">
              <span className="cat-icon" aria-hidden="true">
                <Icon name={credential.icon} size={17} />
              </span>
              {category.label}
            </span>
            {credential.featured && <span className="pill-pop">Popular</span>}
            <button
              type="button"
              className="drawer-close"
              onClick={onClose}
              aria-label="Close details"
              ref={closeRef}
            >
              <X size={20} />
            </button>
          </div>
          <p className="drawer-issuer">{credential.issuer}</p>
          <h2 id="drawer-title" className="drawer-title">
            {credential.name}
          </h2>
          <p className="drawer-desc">{credential.description}</p>
          <div className="skill-row">
            <span className="skill-label">Skills it proves</span>
            <ul className="skill-chips">
              {credential.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        </header>

        <div className="drawer-body">
          {covering && (
            <div className="notice notice-warn">
              <Lock size={18} aria-hidden="true" />
              <div>
                <strong>Already covered by your plan.</strong> Your{" "}
                {covering.name} award includes this credential, so adding it
                wouldn&rsquo;t add credits.
                <button
                  type="button"
                  className="notice-link"
                  onClick={() => onOpenCredential(covering.id)}
                >
                  Open {covering.name} <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {replaced.length > 0 && (
            <div className="notice notice-info">
              <Info size={18} aria-hidden="true" />
              <div>
                <strong>Includes overlapping awards.</strong> Adding this will
                replace {replaced.map((c) => c.name).join(" and ")} in your plan,
                since this award already covers that training.
              </div>
            </div>
          )}

          <section className="drawer-section" aria-labelledby="drawer-ways">
            <h3 id="drawer-ways" className="dsec-title">
              Ways to earn credit
            </h3>
            {optionCount > 1 ? (
              <>
                <p className="dsec-help">
                  {credential.category === "exams"
                    ? "Pick the award that matches your Higher Level exam score. NCC sets the minimum score for each tier."
                    : "This credential is valued differently by different schools. Pick the one you plan to claim it at."}
                </p>
                <div
                  className="pathway-list"
                  role="radiogroup"
                  aria-label="Choose a credit pathway"
                >
                  {credential.pathways.map((option) => (
                    <PathwayOption
                      key={option.id}
                      option={option}
                      selected={option.id === pathway.id}
                      name={`pathway-${credential.id}`}
                      onSelect={() => choosePathway(option.id)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <PathwayOption option={pathway} selected name={undefined} />
            )}
          </section>

          <section className="drawer-section" aria-labelledby="drawer-counts">
            <h3 id="drawer-counts" className="dsec-title">
              What your {pathway.credits}{" "}
              {pathway.credits === 1 ? "credit counts" : "credits count"} as
            </h3>
            <ul className="course-list">
              {pathway.courses.map((course, index) => (
                <li key={`${course.code ?? course.title}-${index}`} className="course-row">
                  <div className="course-main">
                    {course.code && <span className="course-code">{course.code}</span>}
                    <span className="course-title">{course.title}</span>
                  </div>
                  <span className={`level-chip level-${course.level}`}>
                    {LEVEL_SHORT[course.level]}
                  </span>
                  <span className="course-credits">{course.credits} cr</span>
                </li>
              ))}
              <li className="course-total">
                <span>Total at {source.shortName}</span>
                <span>{pathway.credits} credits</span>
              </li>
            </ul>

            <div className="level-summary" aria-label="Credits by course level">
              {(Object.keys(levelTotals) as CreditLevel[])
                .filter((level) => levelTotals[level] > 0)
                .map((level) => (
                  <span key={level} className={`level-pill level-${level}`}>
                    {LEVEL_LABELS[level]}: <strong>{levelTotals[level]}</strong>
                  </span>
                ))}
            </div>

            <p className="pathway-note">{pathway.pathwayNote}</p>

            <div className="validity-box">
              <span className="validity-icon" aria-hidden="true">
                <CalendarDays size={18} />
              </span>
              <div className="validity-copy">
                <span className="validity-label">Effective dates</span>
                <span className="validity-value">{pathway.validLong}</span>
              </div>
              <span className="status-pill">
                <CheckCheck size={14} aria-hidden="true" /> Current
              </span>
            </div>

            <div className="source-box">
              <div className="source-copy">
                <span className="source-label">Official source</span>
                <span className="source-name">{pathway.sourceLabel}</span>
              </div>
              <a
                className="source-link"
                href={pathway.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                View official policy <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <p className="verified-line">
              Verified {pathway.verified} · {pathway.reviewType}
            </p>
          </section>

          <section className="drawer-section" aria-labelledby="drawer-steps">
            <h3 id="drawer-steps" className="dsec-title">
              How to claim it
            </h3>
            <ol className="steps">
              {pathway.steps.map((step, index) => (
                <li key={step} className="step">
                  <span className="step-num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            <div className="docs-box">
              <span className="docs-icon" aria-hidden="true">
                <FileText size={17} />
              </span>
              <div>
                <strong>Have these ready</strong>
                <ul>
                  {pathway.documents.map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="drawer-section" aria-labelledby="drawer-gtk">
            <h3 id="drawer-gtk" className="dsec-title">
              Good to know
            </h3>
            <div className="gtk-box">
              <Lightbulb size={18} aria-hidden="true" />
              <ul>
                {credential.goodToKnow.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <p className="drawer-disclaimer">
            Counted summarizes published policies for research. Awards are
            decided by the receiving school after you submit official documents,
            and policies, fees, and dates can change. Confirm with the school
            before you enroll or pay for a course.
          </p>
        </div>

        <footer className="drawer-foot">
          <div className="foot-credit">
            <span className="foot-num">{pathway.credits}</span>
            <span className="foot-unit">
              credits
              <span>
                {pathway.variantLabel
                  ? `${pathway.variantLabel} · `
                  : ""}
                {sourceAwardPhrase(pathway)}
              </span>
            </span>
          </div>
          <div className="foot-actions">
            {inPlan ? (
              <>
                <button
                  type="button"
                  className="btn btn-quiet btn-remove"
                  onClick={() => onRemove(credential.id)}
                >
                  <Trash2 size={16} aria-hidden="true" /> Remove
                </button>
                {fromPlan ? (
                  <button type="button" className="btn btn-dark" onClick={onClose}>
                    <Check size={17} aria-hidden="true" /> Done
                  </button>
                ) : (
                  <button type="button" className="btn btn-dark" onClick={onViewPlan}>
                    View my plan <ArrowRight size={16} aria-hidden="true" />
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-add"
                disabled={Boolean(covering)}
                onClick={() => onAdd(credential.id, pathway.id)}
              >
                <Plus size={18} aria-hidden="true" />
                {covering ? "Covered by a broader award" : "Add to my plan"}
              </button>
            )}
          </div>
        </footer>
      </aside>
    </div>
  );
}

interface PathwayOptionProps {
  option: Pathway;
  selected: boolean;
  /** Radio group name when the credential has more than one option. */
  name: string | undefined;
  onSelect?: () => void;
}

function PathwayOption({ option, selected, name, onSelect }: PathwayOptionProps) {
  const source = SOURCES[option.sourceId];
  const inner = (
    <>
      <span
        className="pw-mark"
        style={{ background: source.soft, color: source.accent }}
        aria-hidden="true"
      >
        {source.monogram}
      </span>
      <span className="pw-text">
        <span className="pw-source">{source.name}</span>
        <span className="pw-type">
          {option.variantLabel ? `${option.variantLabel} · ` : ""}
          {option.reviewType} · {option.validity}
        </span>
      </span>
      <span className="pw-credit">
        <span className="pw-num">{option.credits}</span>
        <span className="pw-unit">credits</span>
      </span>
      {name && (
        <span className="pw-radio" aria-hidden="true">
          {selected && <Check size={13} strokeWidth={3} />}
        </span>
      )}
    </>
  );

  if (!name) {
    return (
      <div className="pathway-card is-selected is-static" style={{ "--src-accent": source.accent } as CSSProperties}>
        {inner}
      </div>
    );
  }

  return (
    <label
      className={`pathway-card${selected ? " is-selected" : ""}`}
      style={{ "--src-accent": source.accent } as CSSProperties}
    >
      <input
        type="radio"
        className="sr-only"
        name={name}
        checked={selected}
        onChange={() => onSelect?.()}
      />
      {inner}
    </label>
  );
}
