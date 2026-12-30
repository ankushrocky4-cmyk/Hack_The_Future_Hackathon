"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowDownToLine, Copy, Check, FileText,
  Sparkles, Layers3, ShieldCheck, RotateCcw
} from "lucide-react";

type Deliverable = { id?: string; title?: string; name?: string; description?: string };

export default function BriefGeneratorPage() {
  const [brief, setBrief] = useState("");
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [phase, setPhase] = useState<"fabricating" | "ready">("fabricating");
  const [hasData, setHasData] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("briefready-analysis");
      if (raw) {
        const data = JSON.parse(raw);
        if (data.project_brief != null) {
          const value = data.project_brief;
          setBrief(typeof value === "string" ? value : JSON.stringify(value, null, 2));
          setHasData(true);
        }
        if (Array.isArray(data.deliverables)) setDeliverables(data.deliverables);
      }
    } catch {
      setHasData(false);
    }

    const timer = window.setTimeout(() => setPhase("ready"), 2600);
    return () => window.clearTimeout(timer);
  }, []);

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  function exportBrief() {
    const blob = new Blob([brief], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "briefready-project-brief.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function toggleDeliverable(id: string) {
    setChecked(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  }

  return (
    <main className="fabrication-page">
      <header className="fabrication-header">
        <Link href="/workspace" className="fabrication-brand">
          <span className="fabrication-brand-mark">B.</span>
          <span>briefready<small>DOCUMENT SYSTEMS</small></span>
        </Link>
        <div className="fabrication-status"><i /> DOCUMENT FABRICATION UNIT</div>
        <Link href="/workspace" className="fabrication-back"><ArrowLeft size={15}/> Return to universe</Link>
      </header>

      <AnimatePresence mode="wait">
        {phase === "fabricating" ? (
          <motion.section
            key="fabrication"
            className="fabrication-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.025, filter: "blur(8px)" }}
            transition={{ duration: .65 }}
          >
            <div className="fabrication-orbit" />
            <div className="fabrication-kicker"><span /> DOCUMENT ASSEMBLY / SEQUENCE 04</div>
            <h1>Giving structure<br/>to <em>what matters.</em></h1>
            <p className="fabrication-subtitle">Your project brief is taking shape.</p>

            <div className="fabrication-machine">
              <motion.div className="blueprint-sheet blueprint-back"
                initial={{ opacity: 0, y: 70, rotate: -13, scale: .8 }}
                animate={{ opacity: .55, y: 0, rotate: -11, scale: 1 }}
                transition={{ duration: 1.1, delay: .15 }}
              >
                <span>PROJECT SPECIFICATION</span><i/><i/><i/><i/>
              </motion.div>
              <motion.div className="blueprint-sheet blueprint-front"
                initial={{ opacity: 0, y: 90, rotate: 10, scale: .75 }}
                animate={{ opacity: .8, y: 0, rotate: 7, scale: 1 }}
                transition={{ duration: 1.2, delay: .35 }}
              >
                <span>STRUCTURE / 04</span><i/><i/><i/><i/><i/>
              </motion.div>
              <motion.div className="fabrication-document"
                initial={{ opacity: 0, y: 120, rotateX: 22, scale: .82 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                transition={{ duration: 1.25, delay: .7, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="document-topline"><span>BRIEFREADY</span><span>PROJECT / BR-04</span></div>
                <div className="document-emblem"><FileText size={23}/></div>
                <div className="document-skeleton-title"/>
                <div className="document-skeleton-line"/>
                <div className="document-skeleton-line short"/>
                <div className="document-skeleton-section"/>
                <div className="document-skeleton-line"/>
                <div className="document-skeleton-line"/>
                <div className="document-skeleton-line short"/>
                <div className="document-skeleton-section"/>
                <div className="document-skeleton-line"/>
                <div className="document-skeleton-line short"/>
                <motion.div className="document-scan"
                  initial={{ top: "-5%" }}
                  animate={{ top: "105%" }}
                  transition={{ duration: 1.7, delay: .9, ease: "linear" }}
                />
              </motion.div>
            </div>

            <div className="fabrication-progress">
              <div className="fabrication-progress-track"><motion.span initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.25, ease: "easeInOut" }}/></div>
              <div><span>ASSEMBLING DOCUMENT LAYERS</span><span>PLEASE WAIT</span></div>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="editor"
            className="brief-studio"
            initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: .8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="studio-heading">
              <div>
                <div className="studio-eyebrow"><Sparkles size={13}/> FABRICATION COMPLETE</div>
                <h1>Your brief, <em>in focus.</em></h1>
                <p>A structured project document, ready for your review.</p>
              </div>
              <div className="studio-actions">
                <button onClick={copyBrief}><Copy size={15}/>{copied ? "Copied" : "Copy text"}</button>
                <button className="studio-export" onClick={exportBrief}><ArrowDownToLine size={15}/> Export .md</button>
              </div>
            </div>

            {!hasData && (
              <div className="studio-notice">
                <ShieldCheck size={18}/>
                <div><strong>No analysed project brief found.</strong><span>Run a real analysis first. This editor will not generate or invent project requirements.</span></div>
                <Link href="/workspace/new">Start analysis <ArrowLeft size={13}/></Link>
              </div>
            )}

            <div className="studio-layout">
              <section className="studio-paper-wrap">
                <div className="paper-toolbar">
                  <span><FileText size={15}/> PROJECT DOCUMENT</span>
                  <span>EDITABLE · MARKDOWN</span>
                </div>
                <div className="studio-paper">
                  <div className="paper-meta"><span>BRIEFREADY / PROJECT OPERATIONS</span><span>CONFIDENTIAL</span></div>
                  <div className="paper-title">
                    <span>PROJECT BRIEF</span>
                    <h2>Project specification</h2>
                    <p>Structured from the analysed client request.</p>
                  </div>
                  <div className="paper-rule"/>
                  <label className="paper-editor-label" htmlFor="brief-editor">DOCUMENT CONTENT</label>
                  <textarea
                    id="brief-editor"
                    className="paper-editor"
                    value={brief}
                    onChange={e => setBrief(e.target.value)}
                    placeholder="Your analysed project brief will appear here."
                    spellCheck
                  />
                  <div className="paper-footer"><span>BRIEFREADY · DOCUMENT SYSTEMS</span><span>{brief.length.toLocaleString()} CHARACTERS</span></div>
                </div>
              </section>

              <aside className="studio-side">
                <section className="studio-side-card">
                  <div className="studio-card-heading"><Layers3 size={16}/><span>DELIVERABLES</span></div>
                  <p>Track the outputs identified by the analysis.</p>
                  <div className="deliverable-progress">
                    <span>{checked.length} of {deliverables.length} complete</span>
                    <span>{deliverables.length ? Math.round(checked.length / deliverables.length * 100) : 0}%</span>
                  </div>
                  <div className="deliverable-track"><span style={{ width: `${deliverables.length ? checked.length / deliverables.length * 100 : 0}%` }}/></div>
                  {deliverables.length ? deliverables.map((item, index) => {
                    const id = String(item.id ?? index);
                    const label = item.title ?? item.name ?? item.description ?? "Untitled deliverable";
                    return <label className={`studio-deliverable ${checked.includes(id) ? "is-checked" : ""}`} key={id}>
                      <input type="checkbox" checked={checked.includes(id)} onChange={() => toggleDeliverable(id)}/>
                      <span>{label}</span>
                    </label>;
                  }) : <div className="studio-empty">Deliverables will appear here when provided by the analysis.</div>}
                </section>

                <section className="studio-side-card studio-integrity">
                  <ShieldCheck size={18}/>
                  <div><strong>Evidence-first workflow</strong><p>The editor preserves the returned brief. Changes you make here are local to this session.</p></div>
                </section>

                <Link href="/workspace/results" className="studio-results-link">Return to full analysis <ArrowLeft size={14}/></Link>
                <button className="studio-reset" onClick={() => { setBrief(""); setChecked([]); }}><RotateCcw size={13}/> Clear editor</button>
              </aside>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
