"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Item = Record<string, any>;

function textOf(item: Item) {
  return String(item?.statement ?? item?.question ?? item?.text ?? item?.title ?? "Untitled item");
}

export default function ExplorerPage() {
  const [data, setData] = useState<Item | null>(null);
  const [tab, setTab] = useState("requirements");
  const [selected, setSelected] = useState(0);
  const [search, setSearch] = useState("");
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [resolved, setResolved] = useState<Record<string, string>>({});
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("briefready-analysis");
      if (raw) setData(JSON.parse(raw));
      const saved = localStorage.getItem("briefready-explorer-review");
      if (saved) setReviewed(JSON.parse(saved));
      const decisions = localStorage.getItem("briefready-explorer-decisions");
      if (decisions) setResolved(JSON.parse(decisions));
    } catch {
      setData(null);
    }
    requestAnimationFrame(() => setEntered(true));
  }, []);

  const requirements: Item[] = data?.requirements ?? [];
  const missing: Item[] = data?.missing_decisions ?? [];
  const questions: Item[] = data?.clarification_questions ?? [];
  const items = tab === "requirements" ? requirements : tab === "missing" ? missing : questions;

  const filtered = useMemo(() => items.filter(item =>
    `${textOf(item)} ${item.category ?? ""} ${item.evidence ?? ""}`.toLowerCase().includes(search.toLowerCase())
  ), [items, search]);

  const active = filtered[selected] ?? filtered[0] ?? null;
  const confirmed = requirements.filter(r => r.status === "confirmed").length;
  const unclear = requirements.filter(r => r.status === "unclear").length;
  const completion = Number(data?.completeness_score ?? 0);
  const currentId = active ? String(active.id ?? textOf(active)) : "";
  const currentReviewed = reviewed.includes(currentId);
  const reviewCount = reviewed.length;

  function selectTab(next: string) {
    setTab(next);
    setSelected(0);
    setSearch("");
  }

  function toggleReviewed(item: Item) {
    const id = String(item.id ?? textOf(item));
    const next = reviewed.includes(id) ? reviewed.filter(x => x !== id) : [...reviewed, id];
    setReviewed(next);
    localStorage.setItem("briefready-explorer-review", JSON.stringify(next));
  }

  function resolveDecision(item: Item) {
    const id = String(item.id ?? textOf(item));
    const next = { ...resolved, [id]: resolved[id] ? "" : "Reviewed — decision recorded" };
    setResolved(next);
    localStorage.setItem("briefready-explorer-decisions", JSON.stringify(next));
  }

  return (
    <main className="ipad-page">
      <style>{`
        .ipad-page{min-height:100vh;background:radial-gradient(ellipse at 50% 48%,#e6f0ff 0%,#dbe6f5 48%,#cbd8eb 100%);padding:25px 18px 45px;color:#17243b;font-family:Arial,sans-serif;overflow:hidden}
        .ipad-nav{max-width:1200px;margin:0 auto 24px;display:flex;align-items:center;justify-content:space-between;gap:14px}
        .ipad-nav a{color:#334b70;text-decoration:none;font-size:12px;font-weight:600}
        .ipad-logo{font-size:13px;font-weight:800;letter-spacing:2px;color:#263b5c}
        .ipad-stage{perspective:1600px;display:flex;justify-content:center;align-items:center;padding:10px 0 25px}
        .ipad-device{position:relative;width:min(1120px,96vw);padding:15px;border-radius:39px;background:linear-gradient(145deg,#303b4d,#080d16 24%,#202b3c 75%,#080d16);box-shadow:0 45px 90px #233b5b55,0 12px 25px #263d5b40,inset 0 1px 2px #ffffff70;transform:rotateX(8deg) translateY(35px) scale(.94);opacity:0;transition:transform 1.1s cubic-bezier(.2,.8,.2,1),opacity .8s ease}
        .ipad-device.entered{transform:rotateX(0) translateY(0) scale(1);opacity:1}
        .ipad-device:before{content:"";position:absolute;inset:5px;border-radius:35px;border:1px solid #ffffff35;pointer-events:none;z-index:3}
        .ipad-camera{position:absolute;top:50%;left:5px;transform:translateY(-50%);width:5px;height:5px;background:#080e18;border:1px solid #697487;border-radius:50%;z-index:4}
        .ipad-screen{position:relative;overflow:hidden;border-radius:27px;background:#f6f8fc;min-height:650px;box-shadow:inset 0 0 0 1px #0c172b}
        .ipad-screen:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,#ffffff12 0%,transparent 24%,transparent 75%,#ffffff12 100%);z-index:2}
        .dash{position:relative;z-index:1;min-height:650px}
        .dash-top{height:64px;padding:0 32px;display:flex;align-items:center;justify-content:space-between;background:#fff;border-bottom:1px solid #e8edf4}
        .dash-brand{font-size:14px;font-weight:800;letter-spacing:1.3px;color:#233957}
        .dash-brand span{color:#4a83dc}
        .dash-top-right{display:flex;align-items:center;gap:18px;font-size:11px;color:#7a879a}
        .live-dot{width:7px;height:7px;border-radius:50%;background:#20b987;display:inline-block;margin-right:6px;box-shadow:0 0 8px #20b987}
        .dash-content{padding:30px 34px 35px;max-width:1150px;margin:auto}
        .dash-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:15px;flex-wrap:wrap;margin-bottom:24px}
        .dash-eyebrow{font-size:10px;font-weight:800;letter-spacing:2px;color:#7d8ca4;margin-bottom:8px}
        .dash-heading h1{font-size:clamp(23px,3vw,32px);letter-spacing:-1px;margin:0;color:#172b49}
        .dash-heading p{font-size:12px;color:#8491a5;margin:8px 0 0}
        .dash-action{padding:10px 15px;background:#356fd0;color:white;border-radius:9px;text-decoration:none;font-size:11px;font-weight:700;box-shadow:0 5px 13px #356fd02a}
        .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:22px}
        .stat{background:#fff;border:1px solid #e8edf4;border-radius:13px;padding:17px;box-shadow:0 4px 12px #253b5b08;transition:transform .2s,box-shadow .2s}
        .stat:hover{transform:translateY(-3px);box-shadow:0 10px 24px #253b5b12}
        .stat-label{font-size:10px;color:#8491a5;font-weight:700;letter-spacing:.7px}
        .stat-number{font-size:27px;font-weight:750;color:#203653;margin-top:9px}
        .stat-note{font-size:10px;color:#94a0b1;margin-top:5px}
        .progress-track{height:5px;background:#edf1f7;border-radius:9px;overflow:hidden;margin-top:12px}
        .progress-fill{height:100%;background:linear-gradient(90deg,#4c80dd,#60b4e9);border-radius:9px;transition:width 1s ease}
        .workspace{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:16px;align-items:start}
        .panel{background:#fff;border:1px solid #e7ecf4;border-radius:14px;box-shadow:0 5px 18px #253b5b09;overflow:hidden;min-width:0}
        .panel-head{padding:17px 19px;border-bottom:1px solid #edf0f5;display:flex;justify-content:space-between;align-items:center;gap:10px}
        .panel-head h2{font-size:13px;margin:0;color:#263b59}
        .panel-head small{font-size:10px;color:#93a0b2}
        .tabs{display:flex;gap:5px;padding:13px 16px 0;flex-wrap:wrap}
        .tab{border:0;background:transparent;padding:9px 11px;color:#8491a5;font-size:10px;font-weight:700;cursor:pointer;border-radius:7px}
        .tab.active{background:#eaf1ff;color:#356fd0}
        .search{margin:12px 16px;width:calc(100% - 32px);box-sizing:border-box;padding:11px 13px;border:1px solid #e4eaf2;border-radius:8px;background:#f9fbfe;outline:none;color:#253a58;font-size:11px}
        .search:focus{border-color:#77a2e7;box-shadow:0 0 0 3px #4b85dc16}
        .item-list{padding:0 12px 14px;display:grid;gap:6px;max-height:350px;overflow:auto}
        .item-row{width:100%;text-align:left;border:1px solid transparent;background:#fff;border-radius:9px;padding:12px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:background .2s,border-color .2s}
        .item-row:hover{background:#f7f9fd}
        .item-row.active{background:#edf4ff;border-color:#c8daf8}
        .item-dot{width:8px;height:8px;border-radius:50%;flex:none;background:#4b8add}
        .item-copy{min-width:0;flex:1}
        .item-copy strong{font-size:11px;color:#2c405e;display:block;line-height:1.5;font-weight:650}
        .item-copy small{font-size:9px;color:#97a2b2;display:block;margin-top:4px}
        .item-arrow{color:#7e9ac2;font-size:15px}
        .detail{padding:22px}
        .detail-tag{display:inline-block;padding:5px 8px;background:#eaf2ff;color:#4779c4;border-radius:5px;font-size:9px;font-weight:800;letter-spacing:.6px}
        .detail h3{font-size:19px;line-height:1.45;color:#263b59;margin:14px 0}
        .detail-label{font-size:9px;font-weight:800;letter-spacing:1px;color:#8190a5;margin:19px 0 7px}
        .detail blockquote{margin:0;padding:13px;border-left:3px solid #6a9be8;background:#f5f8fd;border-radius:0 8px 8px 0;color:#52647f;font-size:11px;line-height:1.7}
        .detail p{font-size:11px;line-height:1.7;color:#697991;margin:0}
        .review-btn{width:100%;margin-top:22px;border:0;background:#356fd0;color:white;padding:12px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;transition:background .2s,transform .2s}
        .review-btn:hover{background:#245bb7;transform:translateY(-1px)}
        .review-btn.done{background:#e8f7f0;color:#16875e}
        .empty{padding:30px 18px;text-align:center;color:#96a2b3;font-size:11px}
        .dash-footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:18px 3px 0;color:#98a4b5;font-size:9px}
        .dash-footer a{color:#5b83c4;text-decoration:none;font-weight:700}
        .ipad-home{position:absolute;right:-5px;top:50%;width:4px;height:45px;border-radius:4px;background:#536073}
        .ipad-volume{position:absolute;left:-4px;top:110px;width:4px;height:34px;border-radius:4px;background:#536073}
        @media(max-width:760px){.ipad-page{padding:12px 5px 25px}.ipad-device{width:100%;padding:9px;border-radius:25px}.ipad-screen{border-radius:18px}.dash-top{padding:0 15px;height:52px}.dash-content{padding:20px 13px}.stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.stat{padding:12px}.stat-number{font-size:22px}.workspace{grid-template-columns:1fr}.dash-top-right{gap:8px}.ipad-nav{padding:0 7px}.dash-heading h1{font-size:24px}}
        @media(prefers-reduced-motion:reduce){.ipad-device,.stat,.progress-fill{transition:none!important}}
        /* COSMIC IPAD LAUNCH */
        .ipad-page{
          background:
            radial-gradient(ellipse at 50% 48%,#183c70 0%,#0b1937 42%,#030714 100%);
          position:relative;
          min-height:100vh;
          padding:12px;
          overflow-x:hidden;
        }
        .ipad-page:before{
          content:"";
          position:fixed;
          inset:0;
          pointer-events:none;
          z-index:0;
          opacity:.8;
          background-image:
            radial-gradient(2px 2px at 8% 18%,#fff 50%,transparent 100%),
            radial-gradient(2px 2px at 22% 75%,#8adfff 50%,transparent 100%),
            radial-gradient(1px 1px at 42% 30%,#fff 50%,transparent 100%),
            radial-gradient(2px 2px at 70% 15%,#fff 50%,transparent 100%),
            radial-gradient(1px 1px at 85% 65%,#b5a4ff 50%,transparent 100%),
            radial-gradient(2px 2px at 92% 35%,#fff 50%,transparent 100%);
          background-size:260px 220px,310px 270px,190px 180px,350px 290px,280px 230px,240px 210px;
          animation:starDrift 35s linear infinite;
        }
        @keyframes starDrift{
          from{transform:translateY(0)}
          to{transform:translateY(-180px)}
        }
        .ipad-nav{
          position:relative;
          z-index:2;
          max-width:1200px;
          margin:0 auto 8px;
        }
        .ipad-nav a{color:#c4dcff}
        .ipad-logo{color:#e3efff}
        .ipad-stage{
          position:relative;
          z-index:1;
          min-height:calc(100vh - 55px);
          padding:0;
          align-items:center;
        }
        .ipad-device{
          width:min(1120px,88vw);
          max-width:none;
          padding:14px;
          border-radius:40px;
          transform:perspective(1500px) rotateX(12deg) scale(.76);
          transform-origin:center center;
          opacity:0;
          animation:ipadLaunch 2.5s cubic-bezier(.16,1,.3,1) .15s forwards;
        }
        @keyframes ipadLaunch{
          0%{
            opacity:0;
            transform:perspective(1500px) rotateX(16deg) scale(.70);
            width:min(1120px,88vw);
            border-radius:40px;
            padding:14px;
          }
          35%{
            opacity:1;
            transform:perspective(1500px) rotateX(0) scale(1);
          }
          70%{
            transform:perspective(1500px) rotateX(0) scale(1.04);
          }
          100%{
            opacity:1;
            transform:perspective(1500px) rotateX(0) scale(1);
            width:100%;
            border-radius:12px;
            padding:5px;
          }
        }
        .ipad-device.entered{
          opacity:1;
        }
        .ipad-screen{
          background:#080f20;
          border-radius:27px;
          min-height:calc(100vh - 90px);
          transition:border-radius .5s ease;
        }
        .ipad-device:after{
          content:"";
          position:absolute;
          inset:0;
          border-radius:inherit;
          pointer-events:none;
          background:linear-gradient(125deg,#ffffff16,transparent 25%,transparent 75%,#6bbdff0b);
        }
        .ipad-camera,.ipad-home,.ipad-volume{
          transition:opacity .4s ease;
        }
        .ipad-device[style] .ipad-camera{opacity:0}
        .dash{
          min-height:calc(100vh - 90px);
          background:
            radial-gradient(ellipse at 85% 5%,#1c3158 0%,transparent 38%),
            linear-gradient(145deg,#0c162b,#101b32 55%,#0b1427);
          color:#e9f1ff;
        }
        .dash-top{
          background:#101c32;
          border-bottom:1px solid #91b9ff20;
        }
        .dash-brand{color:#eaf3ff}
        .dash-top-right{color:#9eb1cf}
        .dash-content{max-width:1450px;padding:clamp(20px,3vw,42px)}
        .dash-heading h1{color:#f0f5ff}
        .dash-heading p{color:#9eafd0}
        .dash-eyebrow{color:#83baff}
        .stat,.panel{
          background:linear-gradient(145deg,#172641,#111d34);
          border:1px solid #8db9ff24;
          box-shadow:0 8px 25px #0002;
        }
        .stat-label,.stat-note{color:#9baecc}
        .stat-number{color:#f0f5ff}
        .panel-head{border-color:#ffffff12}
        .panel-head h2{color:#e9f2ff}
        .panel-head small{color:#8fa6c9}
        .tab{color:#9daecc}
        .tab.active{background:#244b80;color:#d7eaff}
        .search{
          background:#0c1830;
          border-color:#344a70;
          color:#fff;
        }
        .item-row{background:transparent}
        .item-row:hover{background:#ffffff09}
        .item-row.active{background:#203c63;border-color:#477dbb}
        .item-copy strong{color:#e4edff}
        .item-copy small{color:#92a8ca}
        .detail h3{color:#f0f5ff}
        .detail{color:#bdcce4}
        .detail-label{color:#87b9ff}
        .detail blockquote{background:#0d1a31;color:#dceaff;border-left-color:#6b9ff2}
        .detail p{color:#b1c2df}
        .dash-footer{color:#8fa5c9}
        .dash-footer a{color:#8fc0ff}
        .dash-action{background:linear-gradient(110deg,#3979e4,#735ce6)}
        .progress-track{background:#263753}
        .progress-fill{background:linear-gradient(90deg,#478cf4,#9a82ff)}
        .ipad-nav a:hover{color:#fff}
        @media(max-width:760px){
          .ipad-stage{min-height:calc(100vh - 50px)}
          .ipad-device{width:96vw;padding:7px;border-radius:24px}
          .ipad-screen{border-radius:17px}
          .dash{min-height:100vh}
          .dash-content{padding:18px 12px}
        }
        @media(prefers-reduced-motion:reduce){
          .ipad-device{animation:none;opacity:1;transform:none;width:100%;padding:5px}
          .ipad-page:before{animation:none}
        }
      `}</style>

      <header className="ipad-nav">
        <Link href="/workspace">← Workspace</Link>
        <div className="ipad-logo">BRIEFREADY</div>
        <Link href="/workspace/results">Project results →</Link>
      </header>

      <div className="ipad-stage">
        <div className={`ipad-device ${entered ? "entered" : ""}`}>
          <div className="ipad-camera"/>
          <div className="ipad-volume"/>
          <div className="ipad-home"/>
          <div className="ipad-screen">
            <div className="dash">
              <header className="dash-top">
                <div className="dash-brand">BRIEF<span>READY</span></div>
                <div className="dash-top-right">
                  <span><i className="live-dot"/> ANALYSIS CONNECTED</span>
                  <span>REVIEW WORKSPACE</span>
                </div>
              </header>

              <div className="dash-content">
                <div className="dash-heading">
                  <div>
                    <div className="dash-eyebrow">PROJECT INTELLIGENCE / REVIEW CENTRE</div>
                    <h1>Requirement Explorer</h1>
                    <p>Review your project's requirements, decisions and evidence.</p>
                  </div>
                  <Link className="dash-action" href="/workspace/results">View full analysis ↗</Link>
                </div>

                {!data ? (
                  <div className="panel empty">
                    No analysis loaded yet. <Link href="/workspace/new">Start a new analysis →</Link>
                  </div>
                ) : (
                  <>
                    <div className="stats">
                      <div className="stat">
                        <div className="stat-label">TOTAL REQUIREMENTS</div>
                        <div className="stat-number">{requirements.length}</div>
                        <div className="stat-note">Identified by analysis</div>
                      </div>
                      <div className="stat">
                        <div className="stat-label">CONFIRMED</div>
                        <div className="stat-number">{confirmed}</div>
                        <div className="stat-note">Explicit requirements</div>
                      </div>
                      <div className="stat">
                        <div className="stat-label">NEEDS CLARITY</div>
                        <div className="stat-number">{unclear + missing.length}</div>
                        <div className="stat-note">Unresolved items</div>
                      </div>
                      <div className="stat">
                        <div className="stat-label">COMPLETENESS</div>
                        <div className="stat-number">{completion}%</div>
                        <div className="progress-track"><div className="progress-fill" style={{width:`${Math.max(0,Math.min(100,completion))}%`}}/></div>
                      </div>
                    </div>

                    <div className="workspace">
                      <section className="panel">
                        <div className="panel-head">
                          <h2>Project review items</h2>
                          <small>{filtered.length} ITEMS</small>
                        </div>
                        <div className="tabs">
                          <button className={`tab ${tab==="requirements"?"active":""}`} onClick={()=>selectTab("requirements")}>Requirements ({requirements.length})</button>
                          <button className={`tab ${tab==="missing"?"active":""}`} onClick={()=>selectTab("missing")}>Decisions ({missing.length})</button>
                          <button className={`tab ${tab==="questions"?"active":""}`} onClick={()=>selectTab("questions")}>Questions ({questions.length})</button>
                        </div>
                        <input className="search" value={search} onChange={e=>{setSearch(e.target.value);setSelected(0);}} placeholder="Search requirements, evidence..."/>
                        <div className="item-list">
                          {filtered.map((item,i)=>{
                            const id=String(item.id??textOf(item));
                            const isDone=tab==="requirements"?reviewed.includes(id):Boolean(resolved[id]);
                            return (
                              <button key={id} className={`item-row ${active===item?"active":""}`} onClick={()=>setSelected(i)}>
                                <i className="item-dot" style={{background:isDone?"#20ad7b":item.status==="unclear"?"#e9aa48":tab==="questions"?"#9879dc":"#4b8add"}}/>
                                <span className="item-copy">
                                  <strong>{textOf(item)}</strong>
                                  <small>{item.category??item.priority??tab.toUpperCase()} · {isDone?"REVIEWED":item.status??item.verification_status??"OPEN"}</small>
                                </span>
                                <span className="item-arrow">›</span>
                              </button>
                            );
                          })}
                          {!filtered.length&&<div className="empty">No matching items found.</div>}
                        </div>
                      </section>

                      <section className="panel">
                        <div className="panel-head">
                          <h2>Item details</h2>
                          <small>INSPECTOR</small>
                        </div>
                        {!active ? <div className="empty">Select an item to view its details and evidence.</div> : (
                          <div className="detail">
                            <span className="detail-tag">{active.category??tab.toUpperCase()} · {active.status??active.verification_status??"REVIEW"}</span>
                            <h3>{textOf(active)}</h3>
                            <div className="detail-label">ORIGINAL SOURCE EVIDENCE</div>
                            <blockquote>{active.evidence??"No source evidence supplied."}</blockquote>
                            <div className="detail-label">ANALYSIS REASONING</div>
                            <p>{active.reason??"No additional reasoning supplied."}</p>
                            {active.start_offset!=null&&<>
                              <div className="detail-label">SOURCE POSITION</div>
                              <p>{active.start_offset} — {active.end_offset}</p>
                            </>}
                            {active.priority&&<>
                              <div className="detail-label">PRIORITY</div>
                              <p>{active.priority}</p>
                            </>}
                            {tab==="requirements"&&<button className={`review-btn ${currentReviewed?"done":""}`} onClick={()=>toggleReviewed(active)}>{currentReviewed?"✓ Reviewed — click to undo":"Mark requirement as reviewed"}</button>}
                            {tab==="missing"&&<button className={`review-btn ${resolved[currentId]?"done":""}`} onClick={()=>resolveDecision(active)}>{resolved[currentId]?"✓ Reviewed — click to undo":"Mark decision as reviewed"}</button>}
                            {tab==="questions"&&active.related_requirement_id&&<>
                              <div className="detail-label">RELATED REQUIREMENT</div>
                              <p>{active.related_requirement_id}</p>
                            </>}
                          </div>
                        )}
                      </section>
                    </div>

                    <div className="dash-footer">
                      <span>{reviewCount} requirements reviewed in this browser</span>
                      <span><Link href="/workspace/archive">Project archive</Link> · <Link href="/workspace/results">Continue to results →</Link></span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

