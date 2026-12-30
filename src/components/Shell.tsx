import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Landmark,
  type LucideIcon,
} from "lucide-react";
import { DEGREE_CREDITS } from "../lib/plan";
import { hrefFor, type PageId } from "../lib/routes";
import { Brand } from "./Brand";

interface NavItem {
  page: PageId;
  label: string;
  short: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { page: "explore", label: "Explore credentials", short: "Explore", icon: Compass },
  { page: "plan", label: "My Credit Plan", short: "My plan", icon: GraduationCap },
  { page: "how-it-works", label: "How it works", short: "How it works", icon: BookOpen },
  { page: "colleges", label: "Colleges & sources", short: "Colleges", icon: Landmark },
];

export interface ShellProps {
  page: PageId;
  /** Credits currently in the plan. */
  total: number;
  count: number;
  sourceCount: number;
  /** Clear any source filter and go to Explore. */
  onExplore: () => void;
}

export function Sidebar({ page, total, count, sourceCount, onExplore }: ShellProps) {
  const progress = Math.min(100, Math.round((total / DEGREE_CREDITS) * 100));

  return (
    <aside className="sidebar">
      <div className="side-top">
        <a
          className="side-brand"
          href={hrefFor("explore")}
          onClick={onExplore}
          aria-label="Counted — home"
        >
          <Brand />
        </a>
        <p className="side-tag">Experience, counted.</p>
      </div>

      <nav className="side-nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const active = page === item.page;
          const Glyph = item.icon;
          return (
            <a
              key={item.page}
              href={hrefFor(item.page)}
              className={`side-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={item.page === "explore" ? onExplore : undefined}
            >
              <Glyph size={19} strokeWidth={active ? 2.1 : 1.8} aria-hidden="true" />
              <span className="side-link-label">{item.label}</span>
              {item.page === "plan" && count > 0 && (
                <span className="nav-badge">{count}</span>
              )}
            </a>
          );
        })}
      </nav>

      <div className="side-spacer" />

      <a className="side-plan" href={hrefFor("plan")}>
        <span className="side-plan-label">Your plan so far</span>
        {count > 0 ? (
          <>
            <span className="side-plan-total">
              <strong>{total}</strong>
              <span>credits</span>
            </span>
            <span className="side-plan-bar" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </span>
            <span className="side-plan-sub">
              {count} {count === 1 ? "credential" : "credentials"} · {sourceCount}{" "}
              {sourceCount === 1 ? "source" : "sources"} · {progress}% of 120
            </span>
          </>
        ) : (
          <>
            <span className="side-plan-total is-empty">Nothing added yet</span>
            <span className="side-plan-sub">
              Browse credentials to start counting what you already know.
            </span>
          </>
        )}
        <span className="side-plan-cta">
          Open my plan <ArrowRight size={15} aria-hidden="true" />
        </span>
      </a>

      <p className="side-foot">
        Independent research tool. Not affiliated with ACE or any school listed.
        <span>Policies verified December 2026.</span>
      </p>
    </aside>
  );
}

export function MobileBar({ total, count, onExplore }: Pick<ShellProps, "total" | "count" | "onExplore">) {
  return (
    <header className="mobile-bar">
      <a
        className="mobile-brand"
        href={hrefFor("explore")}
        onClick={onExplore}
        aria-label="Counted — home"
      >
        <Brand />
      </a>
      <a className="mobile-plan-btn" href={hrefFor("plan")}>
        <GraduationCap size={17} aria-hidden="true" />
        <span>{count > 0 ? `${total} credits` : "My plan"}</span>
        {count > 0 && <span className="mobile-plan-count">{count}</span>}
      </a>
    </header>
  );
}

export function BottomNav({ page, count, onExplore }: Pick<ShellProps, "page" | "count" | "onExplore">) {
  return (
    <nav className="bottom-nav" aria-label="Primary mobile">
      {NAV_ITEMS.map((item) => {
        const active = page === item.page;
        const Glyph = item.icon;
        return (
          <a
            key={item.page}
            href={hrefFor(item.page)}
            className={`bottom-link${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={item.page === "explore" ? onExplore : undefined}
          >
            <span className="bottom-icon">
              <Glyph size={21} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
              {item.page === "plan" && count > 0 && (
                <span className="bottom-dot" aria-hidden="true">
                  {count}
                </span>
              )}
            </span>
            <span className="bottom-label">{item.short}</span>
          </a>
        );
      })}
    </nav>
  );
}
