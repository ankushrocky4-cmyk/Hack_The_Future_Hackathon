"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, ScanLine, Sparkles } from "lucide-react";

const Wormhole = dynamic(() => import("@/components/Wormhole"), { ssr: false });

const missions = [
  { id: "analysis", number: "01", title: "New Analysis", description: "Decode a client request and uncover what really matters." },
  { id: "archive", number: "02", title: "Project Archive", description: "Return to projects and revisit previous work." },
  { id: "explorer", number: "03", title: "Requirement Explorer", description: "Trace confirmed, unclear and missing requirements." },
  { id: "brief", number: "04", title: "Brief Generator", description: "Shape your findings into a structured project brief." },
];

export default function Home({ initialWorkspace = false }: { initialWorkspace?: boolean }) {
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [selected, setSelected] = useState<string | null>(null);

  const chosen = missions.find((mission) => mission.id === selected);

  return (
    <main className={`experience ${workspace ? "experience-workspace" : ""}`}>
      <Wormhole workspace={workspace} selected={selected} onSelect={setSelected} />

      <div className="experience-shade" />

      <header className="experience-header">
        <a href="/" className="experience-brand" onClick={(e) => { e.preventDefault(); setWorkspace(false); setSelected(null); }}>
          <span><ScanLine size={19} /></span>
          brief<span className="brand-muted">ready</span>
          <small>BETA</small>
        </a>

        <div className="experience-status">
          <i /> 
        </div>

        {workspace ? (
          <button className="header-action" onClick={() => { setWorkspace(false); setSelected(null); }}>
            <ArrowLeft size={14} /> Back to landing
          </button>
        ) : (
          <button className="header-action" onClick={() => { setWorkspace(true); setSelected(null); }}>
            Open workspace <ArrowUpRight size={15} />
          </button>
        )}
      </header>

      <AnimatePresence mode="wait">
        {!workspace ? (
          <motion.section
            key="landing"
            className="landing-content"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -35, filter: "blur(8px)" }}
            transition={{ duration: 0.65 }}
          >
            <div className="landing-eyebrow"><span />  <i /> 0/ 026</div>

            <h1>
              Every project<br />
              starts with a <em>request.</em><br />
              Make it a <span>brief.</span>
            </h1>

            <p>
              Turn scattered messages and vague client requests into
              structured, evidence-backed project clarity.
              Know what was asked. See what is missing. Move forward with confidence.
            </p>

            <div className="landing-actions">
              <button className="primary-action" onClick={() => setWorkspace(true)}>
                Enter the universe <ArrowRight size={17} />
              </button>
              <span><Sparkles size={14} /> EVIDENCE FIRST. ASSUMPTIONS NEVER.</span>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="workspace"
            className="mission-content"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.8, delay: 0.25 }}
          >
            <div className="mission-heading">
              <span>✦ </span>
              <h1>Choose your <em>asteroid.</em></h1>
              <p></p>
            </div>

            <div className="mission-bottom">
              <div className="mission-guide">
                <span className="guide-pulse" />
                
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="experience-footer">
        <span></span>
        <span></span>
        <span>{workspace ? "" : "FROM CONVERSATION TO CONFIDENCE"}</span>
      </footer>
    </main>
  );
}








