"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Check, ShieldCheck, Sparkles,
  Globe2, Smartphone, BrainCircuit, Code2, Palette,
  RotateCcw, Loader2, AlertCircle, FolderOpen, ScanLine,
  FileText, Command, ChevronDown, Activity, CircleHelp,
  CheckCircle2, Clock3, Send, PanelTop
} from "lucide-react";

const Cockpit = dynamic(() => import("@/components/Cockpit"), {
  ssr: false,
  loading: () => <div className="br-cockpit-loading" />
});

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
  const requestInFlight = useRef(false);
  const [error, setError] = useState("");
  const [tabletOpen, setTabletOpen] = useState(false);

  function reset() {
    setRequest("");
    setProjectType("auto");
    setError("");
  }

  async function analyse() {
    if (requestInFlight.current) return;

    if (!request.trim()) {
      setError("Add the original client request before continuing.");
      return;
    }

    requestInFlight.current = true;
    setLoading(true);
    setError("");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 180000);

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
        }),
        signal: controller.signal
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
          ? err.name === "AbortError"
            ? "The analysis request timed out after 180 seconds. The backend may be waking up. Please try again."
            : err.message.includes("Failed to fetch")
              ? "Could not reach the backend. Check your connection and try again."
              : err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      window.clearTimeout(timeout);
      requestInFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="br-cockpit-app br-new-analysis">
      <Cockpit />

      <div className="br-cockpit-vignette" />

      <header className="br-cockpit-topbar">
        <Link href="/" className="br-cockpit-brand">
          <span className="br-cockpit-brand-icon"><Command size={18}/></span>
          <span>brief<span>ready</span></span>
        </Link>

        <div className="br-flight-status">
          <span className="br-flight-dot"/>
          <span>VESSEL ONLINE</span>
          <i/>
          <span>ORBITAL WORKSTATION</span>
        </div>

        <Link href="/workspace" className="br-cockpit-back">
          <ArrowLeft size={15}/> Cockpit
        </Link>
      </header>

      <div className="br-window-caption">
        <span>FLIGHT DECK / 01</span>
        <span>EARTH ORBIT · STATION 07</span>
      </div>

      <div className="br-tablet-stage">
        <motion.div
  className="br-tablet"
  initial={{ opacity: 0, y: 190, rotateX: 78, rotateY: -8, rotateZ: -3, scale: 0.78 }}
  animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1 }}
  transition={{
    opacity: { duration: 0.5, delay: 0.35 },
    y: { duration: 1.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] },
    rotateX: { duration: 1.65, delay: 0.75, ease: [0.16, 1, 0.3, 1] },
    rotateY: { duration: 1.5, delay: 0.75, ease: [0.16, 1, 0.3, 1] },
    rotateZ: { duration: 1.5, delay: 0.75, ease: [0.16, 1, 0.3, 1] },
    scale: { duration: 1.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }
  }}
>
          <div className="br-tablet-hardware">
            <div className="br-tablet-camera"/>
            <div className="br-tablet-screen">
              <div className="br-tablet-appbar">
                <div className="br-tablet-appbrand">
                  <span className="br-tablet-appmark"><Command size={15}/></span>
                  <span>BriefReady</span>
                  <span className="br-app-version">WORKSPACE</span>
                </div>
                <div className="br-tablet-app-actions">
                  <span className="br-app-connected"><i/> Engine ready</span>
                  <span className="br-app-avatar">BR</span>
                </div>
              </div>

              <div className="br-tablet-body">
                <aside className="br-tablet-sidebar">
                  <span className="br-tablet-nav-label">WORKSPACE</span>
                  <div className="br-tablet-nav active"><ScanLine size={16}/> New analysis</div>
                  <Link href="/workspace/archive" className="br-tablet-nav"><FolderOpen size={16}/> Project archive</Link>
                  <span className="br-tablet-nav-label second">TOOLS</span>
                  <div className="br-tablet-nav muted"><Activity size={16}/> Requirement explorer</div>
                  <div className="br-tablet-nav muted"><FileText size={16}/> Brief generator</div>
                  <div className="br-tablet-sidebar-bottom">
                    <ShieldCheck size={17}/>
                    <span><strong>Evidence first</strong><small>Source-grounded analysis</small></span>
                  </div>
                </aside>

                <section className="br-tablet-main">
                  <div className="br-tablet-breadcrumb">
                    <span>WORKSPACE</span><i>/</i><strong>NEW ANALYSIS</strong>
                    <span className="br-tablet-breadcrumb-right">PROJECT CLARITY ENGINE</span>
                  </div>

                  <div className="br-tablet-content">
                    <div className="br-tablet-heading">
                      <div>
                        <div className="br-tablet-eyebrow"><Sparkles size={13}/> REQUEST INTAKE <span>·</span> MISSION 01</div>
                        <h1>Turn a request into<br/><em>real clarity.</em></h1>
                        <p>Bring the original conversation. We'll separate what the client said from what still needs to be decided.</p>
                      </div>
                      <div className="br-tablet-heading-mark">
                        <PanelTop size={28}/>
                        <span>BR / 001</span>
                      </div>
                    </div>

                    <div className="br-tablet-progress">
                      <div className="br-progress-step current"><span>01</span><div><strong>Transmit</strong><small>Original request</small></div></div>
                      <i/>
                      <div className="br-progress-step"><span>02</span><div><strong>Decode</strong><small>Requirements</small></div></div>
                      <i/>
                      <div className="br-progress-step"><span>03</span><div><strong>Clarify</strong><small>Project brief</small></div></div>
                    </div>

                    <div className="br-tablet-columns">
                      <section className="br-request-card">
                        <div className="br-card-heading">
                          <div className="br-card-heading-icon"><Send size={16}/></div>
                          <div><span>INCOMING TRANSMISSION</span><h2>Client request</h2></div>
                          <span className="br-required">REQUIRED</span>
                        </div>

                        <div className="br-request-input">
                          <div className="br-input-meta">
                            <span><i/> SOURCE CHANNEL / TEXT</span>
                            <span>{request.length.toLocaleString()} / 15,000</span>
                          </div>
                          <textarea
                            value={request}
                            onChange={(e) => { setRequest(e.target.value); setError(""); }}
                            maxLength={15000}
                            disabled={loading}
                            placeholder={"Paste the client's original message here...\n\nAn email, meeting notes, informal conversation or rough project description.\n\nKeep the original wording. Every finding must trace back to its source."}
                          />
                          <div className="br-input-foot"><ShieldCheck size={13}/> ORIGINAL WORDING PRESERVED</div>
                        </div>

                        <div className="br-project-type">
                          <div className="br-project-type-head">
                            <div><span>MISSION CLASSIFICATION</span><h3>What are we working on?</h3></div>
                            <span>SELECT A TYPE</span>
                          </div>
                          <div className="br-type-options">
                            {examples.map((example) => {
                              const Icon = example.icon;
                              const selected = projectType === example.type;
                              return (
                                <button
                                  type="button"
                                  key={example.type}
                                  disabled={loading}
                                  className={`br-type-option ${selected ? "selected" : ""}`}
                                  onClick={() => { setProjectType(example.type); setRequest(current => current.trim() ? current : example.text); setError(""); }}
                                >
                                  <span className="br-type-icon"><Icon size={19}/></span>
                                  <strong>{example.name}</strong>
                                  <small>{example.subtitle}</small>
                                  {selected && <Check size={13} className="br-type-check"/>}
                                </button>
                              );
                            })}
                          </div>
                          <div className="br-type-select">
                            <label htmlFor="br-project-type">OR CHOOSE PROJECT TYPE</label>
                            <select id="br-project-type" value={projectType} disabled={loading} onChange={(e) => setProjectType(e.target.value)}>
                              {projectTypes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                            </select>
                            <ChevronDown size={14}/>
                          </div>
                        </div>

                        <AnimatePresence>
                          {error && (
                            <motion.div className="br-analysis-error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                              <AlertCircle size={16}/><span>{error}</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="br-tablet-submit">
                          <button type="button" className="br-reset" onClick={reset} disabled={loading || !request}>
                            <RotateCcw size={14}/> Reset
                          </button>
                          <span className="br-submit-note"><ShieldCheck size={13}/> No assumptions. Only evidence.</span>
                          <button type="button" className="br-analyse" onClick={analyse} disabled={loading || !request.trim()}>
                            {loading ? <><Loader2 size={15} className="br-spin"/> Analysing...</> : <>Begin analysis <ArrowRight size={16}/></>}
                          </button>
                        </div>
                      </section>

                      <aside className="br-tablet-rail">
                        <div className="br-rail-card br-protocol">
                          <span className="br-rail-eyebrow"><Sparkles size={13}/> THE PROTOCOL</span>
                          <h3>Clarity before<br/><em>commitment.</em></h3>
                          <p>A request is not a specification. We decode the conversation without filling its gaps with guesses.</p>
                          <div className="br-rail-classification">
                            <div><span className="confirmed"><CheckCircle2 size={15}/></span><strong>Confirmed</strong><small>Explicitly stated</small></div>
                            <div><span className="unclear"><CircleHelp size={15}/></span><strong>Unclear</strong><small>Needs interpretation</small></div>
                            <div><span className="missing"><AlertCircle size={15}/></span><strong>Missing</strong><small>Not specified yet</small></div>
                          </div>
                        </div>
                        <div className="br-rail-card br-evidence">
                          <div className="br-evidence-icon"><ShieldCheck size={19}/></div>
                          <span className="br-rail-eyebrow">CORE DIRECTIVE</span>
                          <h3>Evidence over assumptions.</h3>
                          <p>Every confirmed requirement must trace back to the original request. Missing information stays missing until the client confirms it.</p>
                          <div className="br-evidence-status"><i/> SOURCE TRACEABILITY ACTIVE</div>
                        </div>
                        <div className="br-rail-status">
                          <span><Clock3 size={13}/> ENGINE STATUS</span>
                          <strong>{loading ? "Processing transmission" : "Awaiting transmission"}</strong>
                          <small>{loading ? "Analysing original request..." : "Ready when you are."}</small>
                        </div>
                      </aside>
                    </div>
                  </div>
                  <footer className="br-tablet-footer"><span>BRIEFREADY <i/> FROM REQUEST TO CLARITY</span><span>PRECISION OVER ASSUMPTION</span></footer>
                </section>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="br-cockpit-bottom">
        <div><span className="br-bottom-led"/> LIFE SUPPORT NORMAL</div>
        <div>ORBITAL WORKSTATION <span>·</span> BRIEFREADY OS</div>
        <div>01 / 03 <span>MISSION CONTROL</span></div>
      </div>
    </main>
  );
}


