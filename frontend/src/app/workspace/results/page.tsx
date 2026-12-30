"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, CircleHelp,
  ClipboardList, Command, FileText, FolderOpen, ShieldCheck,
  Copy, Download, Search, Check, AlertTriangle
} from "lucide-react";

type Item = Record<string, any>;

function formatProjectBrief(value: any): string {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";

  if (Array.isArray(value.sections)) {
    const sections = value.sections.map((section: any) => {
      const heading = `## ${section.title ?? "Section"}`;
      const items = Array.isArray(section.items)
        ? section.items.map((item: any) => {
            const itemText = typeof item === "string"
              ? item
              : item.text ?? JSON.stringify(item);
            const status = typeof item === "object" && item.status
              ? ` [${item.status.replaceAll("_", " ")}]`
              : "";
            return `- ${itemText}${status}`;
          }).join("\n")
        : "";
      return `${heading}\n${items}`;
    }).join("\n\n");

    return `# ${value.title ?? "Project brief"}\n\n${sections}`;
  }

  return JSON.stringify(value, null, 2);
}
export default function ResultsPage() {
  const [data, setData] = useState<Item | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("briefready-analysis");
      if (raw) {
        const parsed = JSON.parse(raw);
        setData(parsed);
        const savedBrief = sessionStorage.getItem("briefready-saved-brief");
        const initialBrief = savedBrief || formatProjectBrief(parsed.project_brief);
        setBrief(initialBrief);

        // Persist the real backend analysis in the local project archive.
        const archiveKey = "briefready-project-archive";
        const archiveId = String(sessionStorage.getItem("briefready-archive-active") || parsed.analysis_id || `analysis-${Date.now()}`);
        try {
          const records = JSON.parse(localStorage.getItem(archiveKey) || "[]");
          const previous = Array.isArray(records) ? records : [];
          const existing = previous.find((item: any) => item.id === archiveId);
          const project = {
            id: archiveId,
            title: String(parsed.project_brief?.title || parsed.original_request?.slice(0, 70) || "Untitled analysis"),
            projectType: String(parsed.project_type || "general"),
            savedAt: existing?.savedAt || new Date().toISOString(),
            analysis: parsed,
            brief: initialBrief
          };
          localStorage.setItem(archiveKey, JSON.stringify([project, ...previous.filter((item: any) => item.id !== archiveId)]));
        } catch (error) {
          console.error("Could not save analysis to project archive:", error);
        }
        sessionStorage.removeItem("briefready-archive-active");
        sessionStorage.removeItem("briefready-saved-brief");
      }
    } catch {
      setData(null);
    }
  }, []);

  const requirements: Item[] = Array.isArray(data?.requirements) ? data.requirements : [];
  const missing: Item[] = Array.isArray(data?.missing_decisions) ? data.missing_decisions : [];
  const questions: Item[] = Array.isArray(data?.clarification_questions) ? data.clarification_questions : [];
  const deliverables: any[] = Array.isArray(data?.deliverables) ? data.deliverables : [];

  const confirmed = requirements.filter(r => r.status === "confirmed");
  const unclear = requirements.filter(r => r.status === "unclear");

  const filtered = useMemo(() => {
    return requirements.filter(r => {
      const matchesFilter = filter === "all" || r.status === filter;
      const text = `${r.statement ?? ""} ${r.category ?? ""}`.toLowerCase();
      return matchesFilter && text.includes(query.toLowerCase());
    });
  }, [requirements, filter, query]);

  const active = requirements.find(r => r.id === selected) ?? filtered[0] ?? requirements[0];

  const original = String(data?.original_request ?? "");

  function display(value: any): string {
    if (value == null) return "Not provided";
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    return String(value.statement ?? value.question ?? value.text ?? value.title ?? JSON.stringify(value));
  }

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  function downloadBrief() {
    const blob = new Blob([brief], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "briefready-project-brief.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!data) {
    return (
      <main className="br-app">
        <aside className="br-sidebar">
          <Link href="/" className="br-logo">
            <span className="br-logo-icon"><Command size={19}/></span>
            <span>brief<span className="br-logo-muted">ready</span></span>
          </Link>
          <div className="br-side-label">WORKSPACE</div>
          <Link href="/workspace/new" className="br-nav"><ArrowLeft size={17}/> New analysis</Link>
          <Link href="/workspace" className="br-nav"><FolderOpen size={17}/> Project archive</Link>
        </aside>
        <section className="br-main">
          <header className="br-topbar">
            <div className="br-breadcrumb">WORKSPACE <span>/</span> RESULTS</div>
          </header>
          <div className="br-content">
            <div className="br-empty-state">
              <CircleAlert size={32}/>
              <h1>No analysis found</h1>
              <p>Start a new analysis first. Results will appear here after the backend returns a successful response.</p>
              <Link href="/workspace/new" className="br-primary-link">Start new analysis <ArrowRight size={16}/></Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="br-app">
      <aside className="br-sidebar">
        <Link href="/" className="br-logo">
          <span className="br-logo-icon"><Command size={19}/></span>
          <span>brief<span className="br-logo-muted">ready</span></span>
        </Link>

        <div className="br-side-label">WORKSPACE</div>
        <Link href="/workspace/new" className="br-nav"><ArrowLeft size={17}/> New analysis</Link>
        <Link href="/workspace" className="br-nav"><FolderOpen size={17}/> Project archive</Link>

        <div className="br-side-label br-side-spaced">ANALYSIS</div>
        <button className="br-nav active" onClick={() => setFilter("all")}><ClipboardList size={17}/> Requirements</button>
        <button className="br-nav" onClick={() => document.getElementById("questions")?.scrollIntoView({ behavior: "smooth" })}><CircleHelp size={17}/> Clarifications</button>
        <button className="br-nav" onClick={() => document.getElementById("project-brief")?.scrollIntoView({ behavior: "smooth" })}><FileText size={17}/> Project brief</button>

        <div className="br-sidebar-bottom">
          <div className="br-security">
            <ShieldCheck size={17}/>
            <div><strong>Evidence first</strong><span>Traceable findings</span></div>
          </div>
          <Link href="/" className="br-back"><ArrowLeft size={15}/> Return to landing</Link>
        </div>
      </aside>

      <section className="br-main">
        <header className="br-topbar">
          <div className="br-breadcrumb">WORKSPACE <span>/</span> <strong>ANALYSIS RESULTS</strong></div>
          <div className="br-top-right"><span className="br-live-dot"/> ANALYSIS COMPLETE</div>
        </header>

        <div className="br-content br-results-content">
          <div className="br-page-heading">
            <div>
              <div className="br-eyebrow"><ShieldCheck size={14}/> ANALYSIS OVERVIEW</div>
              <h1>Project <em>clarity.</em></h1>
              <p>Your request, organised into traceable findings and decisions.</p>
            </div>
            <div className="br-completeness">
              <span>COMPLETENESS</span>
              <strong>{typeof data.completeness_score === "number" ? `${Math.round(data.completeness_score)}%` : "—"}</strong>
            </div>
          </div>

          <div className="br-stat-grid">
            <button className={`br-stat-card ${filter === "confirmed" ? "selected" : ""}`} onClick={() => setFilter(filter === "confirmed" ? "all" : "confirmed")}>
              <span className="br-stat-icon confirmed"><CheckCircle2 size={18}/></span>
              <span className="br-stat-label">CONFIRMED</span>
              <strong>{confirmed.length}</strong>
              <small>Explicitly stated</small>
            </button>
            <button className={`br-stat-card ${filter === "unclear" ? "selected" : ""}`} onClick={() => setFilter(filter === "unclear" ? "all" : "unclear")}>
              <span className="br-stat-icon unclear"><CircleHelp size={18}/></span>
              <span className="br-stat-label">UNCLEAR</span>
              <strong>{unclear.length}</strong>
              <small>Needs clarification</small>
            </button>
            <button className="br-stat-card" onClick={() => document.getElementById("missing-decisions")?.scrollIntoView({ behavior: "smooth" })}>
              <span className="br-stat-icon missing"><AlertTriangle size={18}/></span>
              <span className="br-stat-label">MISSING DECISIONS</span>
              <strong>{missing.length}</strong>
              <small>Not specified</small>
            </button>
            <button className="br-stat-card" onClick={() => document.getElementById("questions")?.scrollIntoView({ behavior: "smooth" })}>
              <span className="br-stat-icon questions"><CircleHelp size={18}/></span>
              <span className="br-stat-label">QUESTIONS</span>
              <strong>{questions.length}</strong>
              <small>To ask the client</small>
            </button>
          </div>

          <div className="br-results-grid">
            <section className="br-results-panel">
              <div className="br-results-panel-head">
                <div><span className="br-panel-icon"><ClipboardList size={17}/></span><div><strong>Requirements</strong><small>Explore extracted findings</small></div></div>
                <span className="br-result-count">{filtered.length} ITEMS</span>
              </div>

              <div className="br-filter-row">
                {["all", "confirmed", "unclear"].map(f => (
                  <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
                    {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>

              <div className="br-search">
                <Search size={15}/>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search requirements..."/>
              </div>

              <div className="br-requirement-list">
                {filtered.map((r, i) => (
                  <button key={r.id ?? i} className={`br-requirement-item ${active?.id === r.id ? "active" : ""}`} onClick={() => setSelected(r.id)}>
                    <span className={`br-requirement-dot ${r.status === "confirmed" ? "confirmed" : "unclear"}`}/>
                    <span className="br-requirement-copy">
                      <strong>{display(r.statement)}</strong>
                      <small>{display(r.category)} · {r.status === "confirmed" ? "Confirmed" : "Unclear"}</small>
                    </span>
                    <ArrowRight size={14}/>
                  </button>
                ))}
                {filtered.length === 0 && <div className="br-no-results">No matching requirements.</div>}
              </div>
            </section>

            <section className="br-evidence-panel">
              <div className="br-results-panel-head">
                <div><span className="br-panel-icon"><FileText size={17}/></span><div><strong>Evidence & details</strong><small>Source-backed requirement inspection</small></div></div>
              </div>

              {active ? (
                <div className="br-evidence-body">
                  <div className="br-evidence-tags">
                    <span className={active.status === "confirmed" ? "br-tag-confirmed" : "br-tag-unclear"}>{active.status}</span>
                    <span>{display(active.category)}</span>
                    {active.kind && <span>{display(active.kind)}</span>}
                  </div>
                  <h2>{display(active.statement)}</h2>
                  {active.reason && <p className="br-reason">{display(active.reason)}</p>}

                  <div className="br-source-box">
                    <div className="br-source-heading"><ShieldCheck size={15}/> ORIGINAL SOURCE</div>
                    <p>{display(active.evidence) !== "Not provided" ? display(active.evidence) : "No evidence text was returned for this requirement."}</p>
                  </div>

                  <div className="br-detail-grid">
                    <div><span>PRIORITY</span><strong>{display(active.priority)}</strong></div>
                    <div><span>VERIFICATION</span><strong>{display(active.verification_status)}</strong></div>
                  </div>

                  <div className="br-evidence-note">
                    <ShieldCheck size={15}/>
                    <span>Use the original client wording to validate this finding. Do not treat an unclear item as confirmed.</span>
                  </div>
                </div>
              ) : (
                <div className="br-no-results">No requirements were returned by the analysis engine.</div>
              )}
            </section>
          </div>

          <section className="br-lower-panel" id="missing-decisions">
            <div className="br-section-title">
              <div><span className="br-panel-icon"><AlertTriangle size={17}/></span><div><strong>Missing decisions</strong><small>Important details absent from the request</small></div></div>
              <span>{missing.length} ITEMS</span>
            </div>
            {missing.length ? (
              <div className="br-missing-list">
                {missing.map((item, i) => (
                  <div className="br-missing-item" key={item.id ?? i}>
                    <span><AlertTriangle size={15}/></span>
                    <div><strong>{display(item.statement)}</strong><small>{display(item.reason)}</small></div>
                    <label>{display(item.priority)}</label>
                  </div>
                ))}
              </div>
            ) : <p className="br-muted-empty">No missing decisions were returned.</p>}
          </section>

          <section className="br-lower-panel" id="questions">
            <div className="br-section-title">
              <div><span className="br-panel-icon"><CircleHelp size={17}/></span><div><strong>Clarification questions</strong><small>Questions to resolve before work begins</small></div></div>
              <button className="br-copy-button" onClick={() => copyText(questions.map((q, i) => `${i + 1}. ${display(q)}`).join("\n"))}><Copy size={14}/> Copy questions</button>
            </div>
            {questions.length ? (
              <div className="br-question-list">
                {questions.map((q, i) => (
                  <div className="br-question-item" key={q.id ?? i}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <div><strong>{display(q)}</strong>{q.priority && <small>Priority: {display(q.priority)}</small>}</div>
                  </div>
                ))}
              </div>
            ) : <p className="br-muted-empty">No clarification questions were returned.</p>}
          </section>

          <section className="br-lower-panel" id="project-brief">
            <div className="br-section-title">
              <div><span className="br-panel-icon"><FileText size={17}/></span><div><strong>Project brief</strong><small>Edit the structured brief before sharing</small></div></div>
              <div className="br-brief-actions">
                <button className="br-copy-button" onClick={() => copyText(brief)}><Copy size={14}/>{copied ? "Copied" : "Copy"}</button>
                <button className="br-copy-button" onClick={downloadBrief}><Download size={14}/> Export</button>
              </div>
            </div>
            <textarea className="br-brief-editor" value={brief} onChange={e => setBrief(e.target.value)} placeholder="The analysis engine did not return a project brief."/>
            <div className="br-brief-foot"><span>Edits are local to this session.</span><span>{brief.length.toLocaleString()} characters</span></div>
          </section>

          <section className="br-lower-panel">
            <div className="br-section-title">
              <div><span className="br-panel-icon"><CheckCircle2 size={17}/></span><div><strong>Deliverables</strong><small>Track the outputs identified in the brief</small></div></div>
              <span>{checked.length}/{deliverables.length} COMPLETE</span>
            </div>
            {deliverables.length ? (
              <div className="br-deliverable-list">
                {deliverables.map((d, i) => {
                  const id = String(d.id ?? i);
                  return (
                    <label className="br-deliverable-item" key={id}>
                      <input type="checkbox" checked={checked.includes(id)} onChange={e => setChecked(old => e.target.checked ? [...old, id] : old.filter(x => x !== id))}/>
                      <span>{display(d)}</span>
                    </label>
                  );
                })}
              </div>
            ) : <p className="br-muted-empty">No deliverables were returned.</p>}
          </section>

          {Array.isArray(data.warnings) && data.warnings.length > 0 && (
            <section className="br-warning-panel">
              <AlertTriangle size={17}/>
              <div><strong>Analysis warnings</strong>{data.warnings.map((w: any, i: number) => <p key={i}>{display(w)}</p>)}</div>
            </section>
          )}

          <div className="br-results-footer">
            <span>ANALYSIS ID: {display(data.analysis_id)}</span>
            <Link href="/workspace/new">Start another analysis <ArrowRight size={14}/></Link>
          </div>
        </div>
      </section>
    </main>
  );
}


