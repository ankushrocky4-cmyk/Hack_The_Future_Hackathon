"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Command, FolderOpen, Plus, FileText,
  ShieldCheck, Sparkles, Globe2, Smartphone, BrainCircuit,
  RotateCcw, Loader2, AlertCircle, CheckCircle2, CircleHelp,
  ScanLine, Zap, Clock3
} from "lucide-react";

const Wormhole = dynamic(() => import("@/components/Wormhole"), { ssr: false });

const examples = [
  {
    type: "website",
    name: "Website",
    subtitle: "Digital experiences",
    icon: Globe2,
    text: "We need a modern website for our company. It should have a homepage, about us, services, contact page and a way for customers to submit enquiries. We want it to look professional and work well on mobile. We haven't decided on the exact colours yet. The website should be ready before our next product launch."
  },
  {
    type: "mobile_app",
    name: "Mobile app",
    subtitle: "Mobile experiences",
    icon: Smartphone,
    text: "We want to build a mobile application for students to manage their daily tasks, track assignments and receive reminders. It should be easy to use and available on Android and iOS. We need to discuss the login method, notification preferences and final design."
  },
  {
    type: "data_ai",
    name: "AI project",
    subtitle: "Intelligence systems",
    icon: BrainCircuit,
    text: "We need an AI-powered support assistant for our customers. It should answer questions using our existing documentation and hand over complicated issues to a human support agent. We haven't decided which language model to use or how it will be deployed."
  }
];

const projectTypes = [
  ["auto", "Auto-detect"],
  ["website", "Website"],
  ["mobile_app", "Mobile application"],
  ["software", "Software"],
  ["design", "Design"],
  ["data_ai", "Data & AI"],
  ["general", "General project"]
];

export default function NewAnalysisPage() {
  const [request, setRequest] = useState("");
  const [projectType, setProjectType] = useState("auto");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setRequest("");
    setProjectType("auto");
    setError("");
  }

  async function analyse() {
    if (!request.trim()) {
      setError("Add the original client request before continuing.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
      ).replace(/\/$/, "");

      const response = await fetch(`${baseUrl}/api/v1/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_text: request,
          project_type: projectType
        })
      });

      if (!response.ok) {
        let message = `Server returned HTTP ${response.status}.`;
        try {
          const body = await response.json();
          if (body.detail) {
            message = typeof body.detail === "string"
              ? body.detail
              : JSON.stringify(body.detail);
          }
        } catch {}
        throw new Error(message);
      }

      const result = await response.json();
      sessionStorage.setItem("briefready-analysis", JSON.stringify(result));
      window.location.href = "/workspace/results";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.includes("Failed to fetch")
            ? "Cannot connect to the analysis server. Check that the backend is running."
            : err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="orbit-app">
      <div className="orbit-background" aria-hidden="true">
        <Wormhole workspace={true} selected={null} onSelect={() => {}} backgroundTransparent />
        <div className="orbit-stars"/>
        <div className="orbit-large-ring"/>
        <div className="orbit-ring orbit-ring-a"/>
        <div className="orbit-ring orbit-ring-b"/>
        <div className="orbit-ring orbit-ring-c"/>
        <div className="orbit-core"/>
        <div className="orbit-glow"/>
      </div>

      <aside className="orbit-sidebar">
        <Link href="/" className="orbit-brand">
          <span className="orbit-brand-symbol"><Command size={19}/></span>
          <span>brief<span>ready</span></span>
        </Link>

        <div className="orbit-side-caption">NAVIGATION</div>
        <Link href="/workspace/new" className="orbit-nav orbit-nav-active">
          <Plus size={17}/> New analysis
          <span className="orbit-nav-indicator"/>
        </Link>
        <Link href="/workspace" className="orbit-nav">
          <FolderOpen size={17}/> Project archive
        </Link>

        <div className="orbit-side-caption orbit-side-caption-spaced">WORKBENCH</div>
        <div className="orbit-nav orbit-nav-disabled">
          <ScanLine size={17}/> Requirement explorer
        </div>
        <div className="orbit-nav orbit-nav-disabled">
          <FileText size={17}/> Brief generator
        </div>

        <div className="orbit-sidebar-bottom">
          <div className="orbit-integrity">
            <ShieldCheck size={17}/>
            <div>
              <strong>Evidence protocol</strong>
              <span>Source-grounded analysis</span>
            </div>
          </div>
          <Link href="/" className="orbit-return">
            <ArrowLeft size={14}/> Back to landing
          </Link>
          <div className="orbit-version">BRIEFREADY / 2026</div>
        </div>
      </aside>

      <section className="orbit-main">
        <header className="orbit-topbar">
          <div className="orbit-breadcrumb">
            <span>WORKSPACE</span><i>/</i><strong>NEW ANALYSIS</strong>
          </div>
          <div className="orbit-engine">
            <span className="orbit-pulse"/>
            <span>PROJECT CLARITY ENGINE</span>
            <b>BETA</b>
          </div>
        </header>

        <div className="orbit-content">
          <div className="orbit-heading">
            <div className="orbit-heading-copy">
              <div className="orbit-eyebrow">
                <Sparkles size={13}/> MISSION 01 <span>/</span> REQUEST INTAKE
              </div>
              <h1>Every project starts<br/>with a <em>signal.</em></h1>
              <p>
                Bring the original conversation. We'll separate what the
                client said from what still needs to be decided.
              </p>
            </div>

            <div className="orbit-heading-coordinate">
              <span>SECTOR</span>
              <strong>01 : 001</strong>
              <small>REQUEST ORIGIN</small>
            </div>
          </div>

          <div className="orbit-stage">
            <div className="orbit-stage-item active">
              <span className="orbit-stage-number">01</span>
              <div><strong>Transmit</strong><small>Original request</small></div>
            </div>
            <div className="orbit-stage-line"/>
            <div className="orbit-stage-item">
              <span className="orbit-stage-number">02</span>
              <div><strong>Decode</strong><small>Requirements</small></div>
            </div>
            <div className="orbit-stage-line"/>
            <div className="orbit-stage-item">
              <span className="orbit-stage-number">03</span>
              <div><strong>Clarify</strong><small>Project brief</small></div>
            </div>
            <span className="orbit-stage-label">01 / 03</span>
          </div>

          <div className="orbit-workspace-grid">
            <section className="orbit-transmission">
              <div className="orbit-panel-header">
                <div className="orbit-panel-heading">
                  <span className="orbit-panel-icon"><ScanLine size={18}/></span>
                  <div>
                    <span className="orbit-kicker">INCOMING TRANSMISSION</span>
                    <h2>Client request</h2>
                    <p>The original message is the source of truth.</p>
                  </div>
                </div>
                <div className="orbit-required"><span/> REQUIRED</div>
              </div>

              <div className="orbit-input-shell">
                <div className="orbit-input-top">
                  <span><i/> SOURCE CHANNEL / TEXT</span>
                  <span>MAX 15,000 CHARACTERS</span>
                </div>

                <textarea
                  value={request}
                  onChange={(e) => {
                    setRequest(e.target.value);
                    setError("");
                  }}
                  maxLength={15000}
                  disabled={loading}
                  placeholder={"Paste the client's original message here...\n\nIt can be an informal conversation, an email, meeting notes or a rough project description.\n\nKeep the original wording. We need it to trace every finding back to its source."}
                />

                <div className="orbit-input-bottom">
                  <span><ShieldCheck size={13}/> ORIGINAL WORDING PRESERVED</span>
                  <span>{request.length.toLocaleString()} / 15,000</span>
                </div>
              </div>

              <div className="orbit-selector">
                <div className="orbit-selector-heading">
                  <div>
                    <span className="orbit-kicker">MISSION CLASSIFICATION</span>
                    <h3>What are we working on?</h3>
                  </div>
                  <span>SELECT A SECTOR</span>
                </div>

                <div className="orbit-asteroid-grid">
                  {examples.map((example, index) => {
                    const Icon = example.icon;
                    const selected = projectType === example.type;
                    return (
                      <button
                        type="button"
                        key={example.type}
                        disabled={loading}
                        className={`orbit-asteroid-option ${selected ? "selected" : ""}`}
                        onClick={() => {
                          setProjectType(example.type);
                          setRequest(example.text);
                          setError("");
                        }}
                      >
                        <span className="orbit-asteroid-number">0{index + 1}</span>
                        <span className="orbit-asteroid-visual">
                          <span className={`orbit-asteroid-shape asteroid-${index + 1}`}>
                            <Icon size={20}/>
                          </span>
                          <span className="orbit-asteroid-signal"/>
                        </span>
                        <strong>{example.name}</strong>
                        <small>{example.subtitle}</small>
                        <span className="orbit-asteroid-check">
                          {selected ? <CheckCircle2 size={14}/> : <Plus size={14}/>}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="orbit-type-row">
                  <label htmlFor="orbit-project-type">OR SELECT PROJECT TYPE</label>
                  <select
                    id="orbit-project-type"
                    value={projectType}
                    disabled={loading}
                    onChange={(e) => setProjectType(e.target.value)}
                  >
                    {projectTypes.map(([value, label]) => (
                      <option value={value} key={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="orbit-error">
                  <AlertCircle size={17}/>
                  <div><strong>Transmission failed</strong><p>{error}</p></div>
                </div>
              )}

              <div className="orbit-submit-row">
                <button type="button" className="orbit-reset" onClick={reset} disabled={loading || !request}>
                  <RotateCcw size={14}/> Reset
                </button>
                <div className="orbit-submit-right">
                  <span className="orbit-submit-note">
                    <ShieldCheck size={14}/> No assumptions. Only evidence.
                  </span>
                  <button
                    type="button"
                    className="orbit-transmit-button"
                    disabled={loading || !request.trim()}
                    onClick={analyse}
                  >
                    {loading
                      ? <><Loader2 size={16} className="orbit-spinner"/> Decoding...</>
                      : <>Begin analysis <ArrowRight size={17}/></>
                    }
                  </button>
                </div>
              </div>
            </section>

            <aside className="orbit-side-column">
              <div className="orbit-signal-card">
                <div className="orbit-card-top">
                  <span className="orbit-card-symbol"><Sparkles size={16}/></span>
                  <span className="orbit-kicker">ANALYSIS PROTOCOL</span>
                </div>
                <h2>Clarity before<br/><em>commitment.</em></h2>
                <p>
                  A request is not a specification. We decode the
                  conversation without filling its gaps with guesses.
                </p>

                <div className="orbit-classifications">
                  <div className="orbit-classification">
                    <span className="orbit-class-icon confirmed"><CheckCircle2 size={16}/></span>
                    <div><strong>Confirmed</strong><small>Explicitly stated</small></div>
                    <span className="orbit-class-code">C-01</span>
                  </div>
                  <div className="orbit-classification">
                    <span className="orbit-class-icon unclear"><CircleHelp size={16}/></span>
                    <div><strong>Unclear</strong><small>Needs interpretation</small></div>
                    <span className="orbit-class-code">U-02</span>
                  </div>
                  <div className="orbit-classification">
                    <span className="orbit-class-icon missing"><AlertCircle size={16}/></span>
                    <div><strong>Missing</strong><small>Not specified yet</small></div>
                    <span className="orbit-class-code">M-03</span>
                  </div>
                </div>
              </div>

              <div className="orbit-evidence-card">
                <div className="orbit-evidence-icon"><ShieldCheck size={19}/></div>
                <span className="orbit-kicker">CORE DIRECTIVE</span>
                <h3>Evidence over assumptions.</h3>
                <p>
                  Every confirmed requirement must trace back to the
                  original request. Missing information stays missing
                  until the client confirms it.
                </p>
                <div className="orbit-evidence-bottom">
                  <span className="orbit-pulse"/> SOURCE TRACEABILITY ACTIVE
                </div>
              </div>

              <div className="orbit-status-card">
                <span><Clock3 size={13}/> ENGINE STATUS</span>
                <strong>Awaiting transmission</strong>
                <small>Submit a request to begin.</small>
              </div>
            </aside>
          </div>

          <footer className="orbit-footer">
            <span>BRIEFREADY <i/> FROM REQUEST TO CLARITY</span>
            <span>PRECISION OVER ASSUMPTION</span>
          </footer>
        </div>
      </section>
    </main>
  );
}

