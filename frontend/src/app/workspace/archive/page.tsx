"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Project = { id: string; title: string; projectType: string; savedAt: string; analysis: any };

const KEY = "briefready-project-archive";
const panel: React.CSSProperties = { background: "rgba(12,25,39,.78)", border: "1px solid rgba(117,220,255,.14)", borderRadius: 18, padding: 22 };
const muted: React.CSSProperties = { color: "#8298ad", fontSize: 12, letterSpacing: 1.5 };

export default function ArchivePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setProjects(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { setProjects([]); }
    setReady(true);
  }, []);

  const visible = useMemo(() => projects.filter(p => `${p.title} ${p.projectType}`.toLowerCase().includes(query.toLowerCase())), [projects, query]);

  function remove(id: string) {
    if (!window.confirm("Delete this archived analysis?")) return;
    const next = projects.filter(p => p.id !== id);
    setProjects(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function open(p: Project) {
    sessionStorage.setItem("briefready-analysis", JSON.stringify(p.analysis));
    sessionStorage.setItem("briefready-archive-active", p.id);
    window.location.href = "/workspace/results";
  }

  return <main style={{ minHeight: "100vh", color: "#e8f4ff", background: "radial-gradient(ellipse at 75% 0%,#12334a 0%,#071321 42%,#030812 100%)", padding: "34px clamp(20px,5vw,76px)", fontFamily: "Arial,sans-serif" }}>
    <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap", marginBottom: 54 }}>
      <Link href="/workspace" style={{ color: "#9db6ca", textDecoration: "none" }}>← COMMAND CENTRE</Link>
      <span style={muted}>BRIEFREADY / MISSION LOG</span>
    </header>
    <div style={{ maxWidth: 1050, margin: "auto" }}>
      <p style={{ ...muted, color: "#75e8d0" }}>◉ FLIGHT RECORDS · LOCAL ARCHIVE</p>
      <h1 style={{ fontSize: "clamp(38px,6vw,68px)", lineHeight: 1.05, margin: "12px 0" }}>Project <span style={{ color: "#75e8d0" }}>Archive.</span></h1>
      <p style={{ color: "#9aafc2", maxWidth: 620, lineHeight: 1.7 }}>Your completed analysis missions, preserved for review. Reopen a record to inspect its requirements and project brief.</p>
      <div style={{ display: "flex", gap: 12, margin: "30px 0", flexWrap: "wrap" }}>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search archived missions..." style={{ flex: "1 1 260px", minWidth: 0, padding: 15, borderRadius: 12, color: "white", background: "#0b1b2a", border: "1px solid #24465c", outline: "none" }} />
        <Link href="/workspace/new" style={{ padding: "15px 22px", borderRadius: 12, background: "#75e8d0", color: "#06131b", textDecoration: "none", fontWeight: 700 }}>＋ New analysis</Link>
      </div>
      <div style={{ ...muted, marginBottom: 15 }}>{ready ? `${visible.length} ARCHIVED RECORD${visible.length === 1 ? "" : "S"}` : "LOADING RECORDS..."}</div>
      {!visible.length && <section style={{ ...panel, textAlign: "center", padding: "60px 24px" }}>
        <div style={{ fontSize: 42, marginBottom: 15 }}>✧</div>
        <h2 style={{ fontSize: 23 }}>No mission records found</h2>
        <p style={{ color: "#8298ad", lineHeight: 1.7 }}>{projects.length ? "Try another search term." : "Complete an analysis first. Its result will appear here automatically."}</p>
        <Link href="/workspace/new" style={{ color: "#75e8d0" }}>Launch your first analysis →</Link>
      </section>}
      <div style={{ display: "grid", gap: 14 }}>
        {visible.map(p => <article key={p.id} style={{ ...panel, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}>
          <div style={{ minWidth: 220, flex: 1 }}>
            <div style={{ ...muted, color: "#75e8d0" }}>{String(p.projectType || "GENERAL").toUpperCase()} · {new Date(p.savedAt).toLocaleString()}</div>
            <h2 style={{ fontSize: 21, margin: "10px 0" }}>{p.title || "Untitled analysis"}</h2>
            <p style={{ color: "#8298ad", fontSize: 12 }}>ID: {p.id}</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => open(p)} style={{ padding: "12px 18px", border: 0, borderRadius: 10, background: "#75e8d0", color: "#06131b", fontWeight: 700, cursor: "pointer" }}>Reopen ↗</button>
            <button onClick={() => remove(p.id)} style={{ padding: "12px 15px", border: "1px solid #67414b", borderRadius: 10, background: "transparent", color: "#ff9eaa", cursor: "pointer" }}>Delete</button>
          </div>
        </article>)}
      </div>
      <p style={{ ...muted, marginTop: 35, lineHeight: 1.7 }}>STORAGE: THIS BROWSER · RECORDS ARE NOT YET SYNCED TO A BACKEND DATABASE.</p>
    </div>
  </main>;
}
