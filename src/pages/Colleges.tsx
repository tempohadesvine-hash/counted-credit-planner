import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Info,
  ShieldCheck,
} from "lucide-react";
import { CREDENTIALS, SOURCE_ORDER, SOURCES, type SourceId } from "../data/credits";
import { LEFT_OUT, METHOD_POINTS } from "../data/content";
import { Brand } from "../components/Brand";

interface CollegesProps {
  onBrowseSource: (sourceId: SourceId) => void;
}

interface SourceStat {
  source: (typeof SOURCES)[SourceId];
  count: number;
  min: number;
  max: number;
  names: string[];
}

const SOURCE_STATS: SourceStat[] = SOURCE_ORDER.map((sourceId) => {
  const source = SOURCES[sourceId];
  const pairs = CREDENTIALS.flatMap((credential) =>
    credential.pathways
      .filter((pathway) => pathway.sourceId === sourceId)
      .map((pathway) => ({ credential, pathway })),
  );
  const credits = pairs.map((pair) => pair.pathway.credits);
  const examCount = new Set(
    pairs
      .filter((pair) => pair.credential.category === "exams")
      .map((pair) => pair.credential.id),
  ).size;
  const names = pairs
    .filter((pair) => pair.credential.category !== "exams")
    .map((pair) => pair.credential.name);
  if (examCount > 0) {
    names.push(`International Baccalaureate (IB) — ${examCount} HL exams`);
  }
  return {
    source,
    count: new Set(pairs.map((pair) => pair.credential.id)).size,
    min: Math.min(...credits),
    max: Math.max(...credits),
    names,
  };
});

export function Colleges({ onBrowseSource }: CollegesProps) {
  return (
    <div className="page colleges-page">
      <header className="page-head">
        <p className="eyebrow">Colleges &amp; sources</p>
        <h1 className="page-title">
          Where your credit <em>comes from.</em>
        </h1>
        <p className="lede lede-wide">
          Two universities, a community college, and a national credit reviewer.
          Northampton also publishes IB Higher Level equivalencies. Each source
          has its own rules — and every award in Counted links back to the
          official page it came from.
        </p>
      </header>

      <section aria-labelledby="sources-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">The four sources</p>
            <h2 id="sources-title" className="section-title">
              Who publishes the awards
            </h2>
          </div>
          <p className="section-note">
            <Info size={15} aria-hidden="true" />
            Credit values are specific to each source. One credential can appear
            under more than one.
          </p>
        </div>

        <div className="college-grid">
          {SOURCE_STATS.map((stat) => {
            const { source } = stat;
            return (
              <article
                key={source.id}
                className="card college-card"
                style={
                  {
                    "--src-accent": source.accent,
                    "--src-soft": source.soft,
                  } as CSSProperties
                }
              >
                <div className="college-top">
                  <span className="college-mark" aria-hidden="true">
                    {source.monogram}
                  </span>
                  <span className="college-kind">{source.kind}</span>
                </div>
                <h3 className="college-name">{source.name}</h3>
                <p className="college-model">
                  {source.model} · {source.location}
                </p>
                <p className="college-blurb">{source.blurb}</p>

                <dl className="college-stats">
                  <div>
                    <dt>Credentials with an award</dt>
                    <dd>{stat.count}</dd>
                  </div>
                  <div>
                    <dt>Credits per award</dt>
                    <dd>
                      {stat.min === stat.max
                        ? `${stat.min}`
                        : `${stat.min}–${stat.max}`}
                    </dd>
                  </div>
                </dl>

                <div className="college-list">
                  <p className="college-list-label">In the catalog</p>
                  <ul>
                    {stat.names.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                </div>

                <div className="college-foot">
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => onBrowseSource(source.id)}
                  >
                    Browse these credentials{" "}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                  <a
                    className="college-site"
                    href={source.siteUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Official site <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="verify-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">How we verify</p>
            <h2 id="verify-title" className="section-title">
              Counted, not guessed
            </h2>
          </div>
          <p className="section-note">
            <ShieldCheck size={15} aria-hidden="true" />
            Every number in the catalog has a paper trail.
          </p>
        </div>

        <ol className="method-grid">
          {METHOD_POINTS.map((point, index) => (
            <li key={point.title} className="card method-card">
              <span className="method-num" aria-hidden="true">
                0{index + 1}
              </span>
              <h3>{point.title}</h3>
              <p>{point.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="card left-out" aria-labelledby="left-out-title">
        <div className="left-out-intro">
          <p className="eyebrow">Editorial standards</p>
          <h2 id="left-out-title" className="section-title">
            What we left out — and why
          </h2>
          <p>
            A longer list would look better. But a credit number you can&rsquo;t
            verify isn&rsquo;t worth much, so the catalog only includes awards we
            could confirm in an official publication.
          </p>
        </div>
        <ul className="left-out-list">
          {LEFT_OUT.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="independence card" aria-label="Independence and disclaimer">
        <div className="independence-brand">
          <Brand />
          <p>Experience, counted.</p>
        </div>
        <div className="independence-copy">
          <h2>A note on independence</h2>
          <p>
            Counted is an independent research tool. It is not affiliated with,
            endorsed by, or sponsored by ACE, any college or university listed,
            or any certifying body. No school or vendor paid to be included.
          </p>
          <p>
            Everything here is an estimate drawn from published policies as of
            December 2026. Final credit decisions — and how credit applies to a
            degree — rest with the receiving school. Always confirm with its
            registrar or academic advisor before enrolling or paying for a
            course.
          </p>
        </div>
      </section>
    </div>
  );
}
