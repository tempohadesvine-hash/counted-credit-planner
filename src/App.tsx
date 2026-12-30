import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Info } from "lucide-react";
import {
  SOURCES,
  getCredential,
  getPathway,
  type SourceId,
} from "./data/credits";
import {
  addToPlan,
  clearPlan,
  loadPlan,
  loadRate,
  removeFromPlan,
  savePlan,
  saveRate,
  setPathway as setPlanPathway,
  summarize,
  toggleStep as togglePlanStep,
  type PlanState,
} from "./lib/plan";
import {
  PAGE_TITLES,
  hrefFor,
  parseRoute,
  type PageId,
  type Route,
} from "./lib/routes";
import { replaceIbPlan, type IbSelection } from "./lib/ib";
import { BottomNav, MobileBar, Sidebar } from "./components/Shell";
import { CredentialDrawer } from "./components/CredentialDrawer";
import { Explore } from "./pages/Explore";
import { Plan } from "./pages/Plan";
import { HowItWorks } from "./pages/HowItWorks";
import { Colleges } from "./pages/Colleges";

interface Toast {
  id: number;
  message: string;
  tone: "info" | "warn";
}

function creditWord(count: number): string {
  return count === 1 ? "credit" : "credits";
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute());
  const [plan, setPlan] = useState<PlanState>(() => loadPlan());
  const [rate, setRate] = useState<string>(() => loadRate());
  const [sourceFilter, setSourceFilter] = useState<SourceId | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const toastTimer = useRef<number | undefined>(undefined);
  const previousPage = useRef<PageId>(route.page);

  const summary = useMemo(() => summarize(plan), [plan]);
  const selectedCredential = route.credentialId
    ? (getCredential(route.credentialId) ?? null)
    : null;

  /* ── Persistence ─────────────────────────────────────────── */
  useEffect(() => {
    savePlan(plan);
  }, [plan]);

  useEffect(() => {
    saveRate(rate);
  }, [rate]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  /* ── Hash routing ────────────────────────────────────────── */
  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Keep the address bar canonical: fill in an empty hash, and drop unknown
  // pages or credential ids that parseRoute() already filtered out.
  useEffect(() => {
    const canonical = hrefFor(route.page, route.credentialId);
    if (window.location.hash !== canonical) {
      window.history.replaceState(null, "", canonical);
    }
  }, [route]);

  useEffect(() => {
    document.title = PAGE_TITLES[route.page];
  }, [route.page]);

  // Scroll to the top only when the page changes — opening a detail drawer
  // should leave the list exactly where it was.
  useEffect(() => {
    if (previousPage.current !== route.page) {
      previousPage.current = route.page;
      window.scrollTo(0, 0);
    }
  }, [route.page]);

  const showToast = useCallback(
    (message: string, tone: "info" | "warn" = "info") => {
      window.clearTimeout(toastTimer.current);
      setToast({ id: Date.now(), message, tone });
      toastTimer.current = window.setTimeout(() => setToast(null), 4600);
    },
    [],
  );

  const navigate = useCallback((page: PageId) => {
    const target = hrefFor(page);
    if (window.location.hash === target) {
      setRoute(parseRoute());
      return;
    }
    window.location.hash = target;
  }, []);

  const openCredential = useCallback((credentialId: string) => {
    const target = hrefFor(parseRoute().page, credentialId);
    if (window.location.hash === target) {
      setRoute(parseRoute());
      return;
    }
    window.location.hash = target;
  }, []);

  const closeDrawer = useCallback(() => {
    navigate(parseRoute().page);
  }, [navigate]);

  const clearExploreFilters = useCallback(() => {
    setSourceFilter(null);
  }, []);

  const browseSource = useCallback(
    (sourceId: SourceId) => {
      setSourceFilter(sourceId);
      navigate("explore");
    },
    [navigate],
  );

  /* ── Plan actions ────────────────────────────────────────── */
  const handleAdd = useCallback(
    (credentialId: string, pathwayId?: string) => {
      const credential = getCredential(credentialId);
      if (!credential) return;

      const result = addToPlan(plan, credentialId, pathwayId);
      if (result.blockedBy) {
        showToast(
          `${credential.name} is already covered by ${result.blockedBy.name}, which is in your plan.`,
          "warn",
        );
        return;
      }
      if (!result.added) return;

      setPlan(result.plan);

      const stored = result.plan.items.find(
        (item) => item.credentialId === credentialId,
      );
      const chosen = getPathway(credential, stored?.pathwayId);
      const source = SOURCES[chosen.sourceId];
      const tier = chosen.variantLabel ? ` (${chosen.variantLabel})` : "";
      const plainAward =
        source.id === "ace"
          ? `ACE recommends ${chosen.credits} ${creditWord(chosen.credits)}`
          : `${chosen.credits} ${creditWord(chosen.credits)} at ${source.name}${tier}`;

      if (result.switched) {
        showToast(
          `${credential.name} now uses ${source.name} — ${chosen.credits} ${creditWord(chosen.credits)}.`,
        );
      } else if (result.replaced.length > 0) {
        showToast(
          `${credential.name} added — it replaces ${result.replaced
            .map((replaced) => replaced.name)
            .join(" and ")} in your plan, since this award already includes them.`,
        );
      } else {
        showToast(`${credential.name} added — ${plainAward}.`);
      }
    },
    [plan, showToast],
  );

  const handleRemove = useCallback(
    (credentialId: string) => {
      const credential = getCredential(credentialId);
      setPlan((current) => removeFromPlan(current, credentialId));
      if (credential) {
        showToast(`Removed ${credential.name} from your plan.`);
      }
    },
    [showToast],
  );

  const handleSetPathway = useCallback(
    (credentialId: string, pathwayId: string) => {
      const credential = getCredential(credentialId);
      const pathway = credential?.pathways.find((p) => p.id === pathwayId);
      if (!credential || !pathway) return;
      setPlan((current) => setPlanPathway(current, credentialId, pathwayId));
      const tier = pathway.variantLabel ? ` (${pathway.variantLabel})` : "";
      showToast(
        `${credential.name} now counts at ${SOURCES[pathway.sourceId].name} — ${pathway.credits} ${creditWord(pathway.credits)}${tier}.`,
      );
    },
    [showToast],
  );

  const handleAddIb = useCallback(
    (selections: IbSelection[]) => {
      if (selections.length === 0) return;
      let total = 0;
      for (const selection of selections) {
        const credential = getCredential(selection.credentialId);
        const pathway = credential?.pathways.find(
          (option) => option.id === selection.pathwayId,
        );
        total += pathway?.credits ?? 0;
      }
      setPlan((current) => replaceIbPlan(current, selections));
      showToast(
        `IB plan updated — ${selections.length} HL ${
          selections.length === 1 ? "exam" : "exams"
        }, ${total} ${creditWord(total)} at Northampton CC.`,
      );
    },
    [showToast],
  );

  const handleToggleStep = useCallback((key: string) => {
    setPlan((current) => togglePlanStep(current, key));
  }, []);

  const handleClear = useCallback(() => {
    setPlan(clearPlan());
    showToast("Plan cleared. Your checklist was reset too.");
  }, [showToast]);

  const goExplore = useCallback(() => {
    setSourceFilter(null);
    navigate("explore");
  }, [navigate]);

  /* ── Page ────────────────────────────────────────────────── */
  let pageContent;
  switch (route.page) {
    case "plan":
      pageContent = (
        <Plan
          plan={plan}
          summary={summary}
          rate={rate}
          onRateChange={setRate}
          onRemove={handleRemove}
          onSetPathway={handleSetPathway}
          onToggleStep={handleToggleStep}
          onOpen={openCredential}
          onAdd={handleAdd}
          onExplore={goExplore}
          onClear={handleClear}
          onNotify={showToast}
        />
      );
      break;
    case "how-it-works":
      pageContent = (
        <HowItWorks
          onExplore={goExplore}
          onColleges={() => navigate("colleges")}
        />
      );
      break;
    case "colleges":
      pageContent = <Colleges onBrowseSource={browseSource} />;
      break;
    default:
      pageContent = (
        <Explore
          plan={plan}
          sourceFilter={sourceFilter}
          onClearSource={clearExploreFilters}
          onAdd={handleAdd}
          onAddIb={handleAddIb}
          onRemove={handleRemove}
          onOpen={openCredential}
        />
      );
  }

  return (
    <div className="app">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>

      <Sidebar
        page={route.page}
        total={summary.total}
        count={summary.count}
        sourceCount={summary.sourceCount}
        onExplore={clearExploreFilters}
      />

      <div className="main-col">
        <MobileBar
          total={summary.total}
          count={summary.count}
          onExplore={clearExploreFilters}
        />

        <main id="main-content" className="main" tabIndex={-1}>
          <div className="page-stage" key={route.page}>
            {pageContent}
          </div>

          <footer className="site-footer">
            <p className="site-footer-brand">
              <strong>Counted</strong> · Experience, counted.
            </p>
            <p>
              Curated from published college policies, December 2026. Not
              affiliated with ACE or any institution listed. Final credit
              decisions rest with the receiving school.
            </p>
          </footer>
        </main>

        <BottomNav
          page={route.page}
          count={summary.count}
          onExplore={clearExploreFilters}
        />
      </div>

      {selectedCredential && (
        <CredentialDrawer
          credential={selectedCredential}
          plan={plan}
          fromPlan={route.page === "plan"}
          onClose={closeDrawer}
          onAdd={handleAdd}
          onRemove={handleRemove}
          onSetPathway={handleSetPathway}
          onOpenCredential={openCredential}
          onViewPlan={() => navigate("plan")}
        />
      )}

      <div className="toast-wrap" role="status" aria-live="polite">
        {toast && (
          <div
            key={toast.id}
            className={`toast${toast.tone === "warn" ? " is-warn" : ""}`}
          >
            {toast.tone === "warn" ? (
              <Info size={18} aria-hidden="true" />
            ) : (
              <Check size={18} strokeWidth={2.6} aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
