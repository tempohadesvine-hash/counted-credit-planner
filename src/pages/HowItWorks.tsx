import { ArrowRight, Check, ChevronDown, Info, X } from "lucide-react";
import type { CSSProperties } from "react";
import { CREDENTIALS, SOURCES, type Credential } from "../data/credits";
import {
  CREDIT_MODELS,
  FAQS,
  IS_LIST,
  ISNT_LIST,
  JOURNEY_STEPS,
} from "../data/content";
import { TallyMark } from "../components/Brand";
import { Icon } from "../components/Icon";

interface HowItWorksProps {
  onExplore: () => void;
  onColleges: () => void;
}

const MODEL_THEME: Record<string, { soft: string; accent: string; deep: string }> = {
  plr: { soft: "#E4EEE7", accent: "#1D4A35", deep: "#12301F" },
  pla: { soft: "#E4EEF7", accent: "#275E8B", deep: "#173D5C" },
  ace: { soft: "#F8EED8", accent: "#7A5A16", deep: "#4F3A0D" },
};

const COMPARE_NOTES: Record<string, string> = {
  "cisco-ccna":
    "Northampton maps CCNA to three networking courses; TESU posts one 3-credit course.",
  "comptia-security": "Northampton's course carries 4 credits; TESU's carries 3.",
  "nremt-emt":
    "TESU splits the award across four courses; Northampton posts one 6-credit course.",
  "ec-council-ceh":
    "Both award 3 credits, but TESU lists upper-division CYB-3200 and Northampton lists CISC 284.",
};

const COMPARE_ORDER = [
  "cisco-ccna",
  "comptia-security",
  "nremt-emt",
  "ec-council-ceh",
];

const COMPARE_CREDENTIALS: Credential[] = COMPARE_ORDER.map(
  (id) => CREDENTIALS.find((credential) => credential.id === id),
).filter((credential): credential is Credential => Boolean(credential));

export function HowItWorks({ onExplore, onColleges }: HowItWorksProps) {
  return (
    <div className="page how-page">
      <header className="page-head">
        <p className="eyebrow">How it works</p>
        <h1 className="page-title">
          Not all credit is counted <em>the same way.</em>
        </h1>
        <p className="lede lede-wide">
          A pilot certificate, a cybersecurity certification, and a fitness
          credential can all become college credit — but through different
          review models, with different rules. Here is how to read what you see
          in Counted.
        </p>
      </header>

      <section aria-labelledby="models-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Three routes</p>
            <h2 id="models-title" className="section-title">
              Who decides the credit?
            </h2>
          </div>
        </div>

        <div className="model-grid">
          {CREDIT_MODELS.map((model, index) => {
            const theme = MODEL_THEME[model.id] ?? MODEL_THEME.plr;
            return (
              <article
                key={model.id}
                className="card model-card"
                style={
                  {
                    "--model-soft": theme.soft,
                    "--model-accent": theme.accent,
                    "--model-deep": theme.deep,
                  } as CSSProperties
                }
              >
                <div className="model-top">
                  <span className="model-icon" aria-hidden="true">
                    <Icon name={model.icon} size={24} strokeWidth={1.8} />
                  </span>
                  <span className="model-kicker">
                    0{index + 1} · {model.kicker}
                  </span>
                </div>
                <h3 className="model-title">{model.title}</h3>
                <p className="model-summary">{model.summary}</p>
                <ul className="model-points">
                  {model.points.map((point) => (
                    <li key={point}>
                      <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="model-example">
                  <span>In Counted</span>
                  <p>{model.example}</p>
                </div>
                <p className="model-watch">
                  <Info size={16} aria-hidden="true" />
                  <span>
                    <strong>Watch for:</strong> {model.watch}
                  </span>
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="journey" aria-labelledby="journey-title">
        <div className="journey-intro">
          <p className="eyebrow">From certificate to credit</p>
          <h2 id="journey-title" className="section-title">
            Four steps, <em>in order.</em>
          </h2>
          <p>
            Most people lose time — or pay for a course they didn&rsquo;t need —
            by skipping step one or step four. The order matters more than the
            paperwork.
          </p>
        </div>
        <ol className="journey-list">
          {JOURNEY_STEPS.map((step, index) => (
            <li key={step.title} className="journey-item">
              <span className="journey-num" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="compare-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Same credential, different math</p>
            <h2 id="compare-title" className="section-title">
              Why one award isn&rsquo;t the whole story
            </h2>
          </div>
          <p className="section-note">
            <Info size={15} aria-hidden="true" />
            Real examples from the catalog: one credential, two schools, two
            published values.
          </p>
        </div>

        <div className="compare-table">
          {COMPARE_CREDENTIALS.map((credential) => (
            <article key={credential.id} className="compare-row">
              <div className="compare-cred">
                <h3>{credential.name}</h3>
                <p>{credential.issuer}</p>
              </div>
              <div className="compare-paths">
                {credential.pathways.map((pathway) => {
                  const source = SOURCES[pathway.sourceId];
                  return (
                    <div key={pathway.id} className="compare-path">
                      <span
                        className="compare-mark"
                        style={{ background: source.soft, color: source.accent }}
                        aria-hidden="true"
                      >
                        {source.monogram}
                      </span>
                      <span className="compare-school">
                        <b>{source.shortName}</b>
                        <small>{pathway.reviewType}</small>
                      </span>
                      <span className="compare-credit">
                        {pathway.credits}
                        <small>cr</small>
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="compare-note">{COMPARE_NOTES[credential.id]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="isnt-grid" aria-label="What Counted is and isn't">
        <article className="card isnt-card is-card">
          <h2>
            <span className="isnt-mark" aria-hidden="true">
              <Check size={16} strokeWidth={2.8} />
            </span>
            What Counted is
          </h2>
          <ul>
            {IS_LIST.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="card isnt-card isnt-isnt">
          <h2>
            <span className="isnt-mark" aria-hidden="true">
              <X size={16} strokeWidth={2.8} />
            </span>
            What it isn&rsquo;t
          </h2>
          <ul>
            {ISNT_LIST.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>

      <section aria-labelledby="faq-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Questions, answered</p>
            <h2 id="faq-title" className="section-title">
              Before you count on it
            </h2>
          </div>
        </div>
        <div className="faq-list">
          {FAQS.map((faq, index) => (
            <details key={faq.question} className="faq-item" open={index === 0}>
              <summary>
                <span>{faq.question}</span>
                <ChevronDown size={19} aria-hidden="true" className="faq-chevron" />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band" aria-labelledby="how-cta-title">
        <TallyMark size={150} className="cta-watermark" />
        <div className="cta-copy">
          <p className="eyebrow eyebrow-light">Start counting</p>
          <h2 id="how-cta-title">
            Ready to see what you <em>already have?</em>
          </h2>
          <p>
            Browse the catalog, add the credentials you hold, and compare what
            each school publishes — before you spend a dollar on another course.
          </p>
        </div>
        <div className="cta-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={onExplore}>
            Explore credentials <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost-light" onClick={onColleges}>
            See colleges &amp; sources
          </button>
        </div>
      </section>
    </div>
  );
}
