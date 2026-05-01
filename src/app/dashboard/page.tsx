"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { MS_TOKENS } from "~/lib/tokens";
import { MSGetCat, getIcon } from "~/lib/data";
import { StatusBadge, PriorityBadge } from "~/components/ui";
import dynamic from "next/dynamic";
import { IssueImage, issuePhotoSrc } from "~/components/issue-image";

const LeafletMap = dynamic(() => import("~/components/leaflet-map"), { ssr: false, loading: () => <div style={{ width: "100%", height: "100%", background: "#e8e0d0" }} /> });
const TriageTrace = dynamic(() => import("~/components/triage-trace"), { ssr: false });
import { addComment, useIssues } from "~/lib/api";

type DashIssue = {
  id: string;
  title: string;
  status: string;
  priority: string;
  category: string;
  area: string;
  location: string;
  lat: number | null;
  lng: number | null;
  upvotes: number;
  photo: string | null;
  resolvedPhoto: string | null;
  description: string | null;
  reporter: { id: string; name: string | null; image: string | null } | null;
  _count: { comments: number; votes: number };
  createdAt: string;
  statusLower?: string;
  priorityLower?: string;
  categoryLower?: string;
  [key: string]: unknown;
};

const AREAS = ["All Lahore", "Gulberg", "DHA", "Cantt", "Old Lahore", "Iqbal Town", "Johar Town"];
const CATEGORIES = ["All types", "POTHOLE", "GARBAGE", "TRAFFIC", "STREETLIGHT", "SEWAGE", "WATER", "OTHER"];
const STATUSES = ["All", "REPORTED", "IN_PROGRESS", "RESOLVED"];
const PRIORITIES = ["All", "URGENT", "HIGH", "MEDIUM", "LOW"];

async function patchIssue(id: string, data: Record<string, string>) {
  const res = await fetch(`/api/issues/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update issue");
  return res.json() as Promise<Record<string, unknown>>;
}

export default function DashboardPage() {
  const T = MS_TOKENS;
  const { data: session, status: sessionStatus } = useSession();
  const { issues, loading } = useIssues({ limit: 250 });

  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("All Lahore");
  const [categoryFilter, setCategoryFilter] = useState("All types");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"inbox" | "map" | "analytics" | "crews">("inbox");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 900);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const [localIssues, setLocalIssues] = useState<DashIssue[]>([]);
  React.useEffect(() => { setLocalIssues(issues as DashIssue[]); }, [issues]);

  const displayedIssues = useMemo(() => {
    return localIssues
      .map((issue) => ({
        ...issue,
        statusLower: issue.status.toLowerCase(),
        priorityLower: issue.priority.toLowerCase(),
        categoryLower: issue.category.toLowerCase(),
      }))
      .filter((i) => {
        if (areaFilter !== "All Lahore" && i.area !== areaFilter) return false;
        if (categoryFilter !== "All types" && i.category !== categoryFilter) return false;
        if (statusFilter !== "All" && i.status !== statusFilter) return false;
        if (priorityFilter !== "All" && i.priority !== priorityFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          if (!i.title?.toLowerCase().includes(q) && !i.area?.toLowerCase().includes(q) && !i.id?.toLowerCase().includes(q) && !i.location?.toLowerCase().includes(q)) return false;
        }
        return true;
      });
  }, [localIssues, areaFilter, categoryFilter, statusFilter, priorityFilter, search]);

  const selectedIssue = selectedId ? displayedIssues.find((i) => i.id === selectedId) ?? null : null;

  const openCount = localIssues.filter((i) => i.status === "REPORTED").length;
  const inProgressCount = localIssues.filter((i) => i.status === "IN_PROGRESS").length;
  const resolvedCount = localIssues.filter((i) => i.status === "RESOLVED").length;

  const doAction = async (id: string, data: Record<string, string>) => {
    setActionLoading(true);
    try {
      const updated = await patchIssue(id, data);
      setLocalIssues(prev => prev.map((i) => i.id === id ? { ...i, ...updated } : i));
    } catch { /* silent */ } finally {
      setActionLoading(false);
    }
  };

  const doOfficialNote = async (id: string, body: string) => {
    setActionLoading(true);
    try {
      await addComment(id, body, true);
    } finally {
      setActionLoading(false);
    }
  };

  if (sessionStatus === "loading") {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: T.ink[50], fontFamily: T.fontUI, color: T.ink[500] }}>
        Loading dashboard...
      </div>
    );
  }

  if (!session?.user || !["ADMIN", "CREW"].includes(session.user.role)) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: T.paper, fontFamily: T.fontUI, color: T.ink[900], padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 380, background: "#fff", border: `1px solid ${T.ink[100]}`, borderRadius: 16, padding: 24, boxShadow: T.shadow.md }}>
          <div style={{ fontFamily: T.fontDisplay, fontSize: 22, fontWeight: 700 }}>Admin access required</div>
          <p style={{ margin: "8px 0 18px", color: T.ink[500], fontSize: 14, lineHeight: 1.5 }}>
            This workspace is for city operations staff. Sign in with an admin or crew account to continue.
          </p>
          <Link href="/auth/signin" style={{ display: "inline-flex", textDecoration: "none", background: T.ink[900], color: "#fff", borderRadius: 10, padding: "10px 14px", fontSize: 13, fontWeight: 700 }}>
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "100vh", overflow: "hidden", background: T.ink[50], fontFamily: T.fontUI, color: T.ink[900], display: isMobile ? "flex" : "grid", flexDirection: isMobile ? "column" : undefined, gridTemplateColumns: isMobile ? undefined : "220px 1fr", position: "relative" }}>
      {/* Mobile top bar */}
      {isMobile && (
        <div style={{ background: T.ink[900], color: "#fff", padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <button onClick={() => setSidebarOpen(true)} style={{ all: "unset", cursor: "pointer", width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: `linear-gradient(135deg, ${T.blue[500]}, #6E48F0)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.fontDisplay, fontWeight: 700, fontSize: 13 }}>M</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: T.fontDisplay, fontSize: 14, fontWeight: 600 }}>MaslaSolve</div>
            <div style={{ fontFamily: T.fontMono, fontSize: 8, opacity: 0.55, letterSpacing: "0.1em" }}>LDA Â· ADMIN</div>
          </div>
        </div>
      )}

      {/* Mobile backdrop */}
      {isMobile && sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1500 }} />
      )}

      {/* Sidebar */}
      <aside style={{
        background: T.ink[900], color: "#fff", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 4, overflow: "auto",
        ...(isMobile ? {
          position: "fixed", top: 0, left: 0, bottom: 0, width: 260, zIndex: 1600,
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.25s ease",
          boxShadow: sidebarOpen ? "0 0 30px rgba(0,0,0,0.4)" : "none",
        } : {}),
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${T.blue[500]}, #6E48F0)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.fontDisplay, fontWeight: 700 }}>M</div>
          <div>
            <div style={{ fontFamily: T.fontDisplay, fontSize: 15, fontWeight: 600 }}>MaslaSolve</div>
            <div style={{ fontFamily: T.fontMono, fontSize: 9, opacity: 0.55, letterSpacing: "0.1em" }}>LDA Â· ADMIN</div>
          </div>
        </div>
        <div style={{ fontFamily: T.fontMono, fontSize: 9, opacity: 0.45, letterSpacing: "0.14em", padding: "8px 8px 4px" }}>OPERATIONS</div>
        {([
          { l: "Inbox", n: openCount, k: "inbox", i: "â—†" },
          { l: "Map view", k: "map", i: "âŒ˜" },
          { l: "Analytics", k: "analytics", i: "â–¤" },
          { l: "Crews", k: "crews", i: "âŠž" },
        ] as const).map((item) => {
          const active = activeTab === item.k;
          return (
            <div
              key={item.l}
              onClick={() => { setActiveTab(item.k); setSidebarOpen(false); }}
              style={{ padding: "9px 10px", borderRadius: 8, fontSize: 13, fontWeight: 500, background: active ? "rgba(255,255,255,0.1)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.65)", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
            >
              <span style={{ width: 14, opacity: 0.7 }}>{item.i}</span>
              <span style={{ flex: 1 }}>{item.l}</span>
              {"n" in item && item.n != null && item.n > 0 && <span style={{ fontSize: 10, fontFamily: T.fontMono, padding: "1px 5px", background: T.urgent, borderRadius: 4 }}>{item.n}</span>}
            </div>
          );
        })}
        <div style={{ fontFamily: T.fontMono, fontSize: 9, opacity: 0.45, letterSpacing: "0.14em", padding: "20px 8px 4px" }}>AREAS</div>
        {AREAS.slice(1).map((a) => (
          <div
            key={a}
            onClick={() => setAreaFilter(a === areaFilter ? "All Lahore" : a)}
            style={{ padding: "7px 10px", fontSize: 12, color: areaFilter === a ? "#fff" : "rgba(255,255,255,0.6)", display: "flex", justifyContent: "space-between", cursor: "pointer", borderRadius: 6, background: areaFilter === a ? "rgba(255,255,255,0.12)" : "transparent" }}
          >
            <span>{a}</span>
            <span style={{ fontFamily: T.fontMono, fontSize: 10, opacity: 0.6 }}>{localIssues.filter((i) => i.area === a).length}</span>
          </div>
        ))}
        <div style={{ marginTop: "auto", padding: 10, background: "rgba(255,255,255,0.05)", borderRadius: 10, fontSize: 11 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>SLA this week</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontFamily: T.fontDisplay, fontSize: 22, fontWeight: 700 }}>
              {localIssues.length > 0 ? Math.round((resolvedCount / localIssues.length) * 100) : 0}%
            </span>
            <span style={{ color: T.resolved, fontSize: 11 }}>â†‘ resolved</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      {activeTab !== "inbox" ? (
        activeTab === "map" ? (
          <OperationsMap issues={displayedIssues} selectedId={selectedId} onSelect={setSelectedId} isMobile={isMobile} />
        ) : activeTab === "analytics" ? (
          <AnalyticsView issues={localIssues} isMobile={isMobile} />
        ) : (
          <CrewsView issues={localIssues} isMobile={isMobile} />
        )
      ) : (
      <main style={{ overflow: "auto", padding: isMobile ? "16px 14px 24px" : `20px ${selectedIssue ? 356 : 28}px 32px 28px`, transition: "padding 0.2s" }}>
        {/* Top bar */}
        <header style={{ display: "flex", alignItems: isMobile ? "stretch" : "center", justifyContent: "space-between", marginBottom: 18, flexDirection: isMobile ? "column" : "row", gap: isMobile ? 12 : 0 }}>
          <div>
            <div style={{ fontFamily: T.fontMono, fontSize: 10, color: T.ink[500], letterSpacing: "0.14em" }}>OPERATIONS / INBOX</div>
            <h1 style={{ margin: "2px 0 0", fontFamily: T.fontDisplay, fontSize: isMobile ? 22 : 28, fontWeight: 600, letterSpacing: "-0.02em" }}>
              Issues across Lahore <span style={{ color: T.ink[400], fontWeight: 400 }}>Â· today</span>
            </h1>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", width: isMobile ? "100%" : "auto" }}>
            <div style={{ padding: "8px 14px", height: 38, borderRadius: 10, background: "#fff", border: `1px solid ${T.ink[200]}`, display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: T.ink[500], width: isMobile ? "100%" : 220, boxSizing: "border-box" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search MS-ID, areaâ€¦"
                style={{ all: "unset", flex: 1, fontSize: 13 }}
              />
              {search && <span onClick={() => setSearch("")} style={{ cursor: "pointer", color: T.ink[400] }}>Ã—</span>}
            </div>
            <Link href="/report">
              <button style={{ all: "unset", cursor: "pointer", padding: "8px 14px", borderRadius: 10, background: T.ink[900], color: "#fff", fontSize: 13, fontWeight: 600 }}>
                + New Issue
              </button>
            </Link>
          </div>
        </header>

        {/* KPI strip */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 10, marginBottom: 16 }}>
          <KPI label="Open issues" value={String(openCount)} delta={`${openCount} pending`} accent={T.urgent} />
          <KPI label="In progress" value={String(inProgressCount)} delta="active crews" accent={T.progress} />
          <KPI label="Resolved" value={String(resolvedCount)} delta={`${localIssues.length > 0 ? Math.round((resolvedCount / localIssues.length) * 100) : 0}% rate`} deltaPos accent={T.resolved} />
          <KPI label="Total issues" value={String(localIssues.length)} delta="all time" accent={T.blue[600]} />
        </div>

        {/* Filters */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, padding: 10, background: "#fff", borderRadius: 12, border: `1px solid ${T.ink[200]}`, flexWrap: "wrap" }}>
          {[
            { l: "Area", v: areaFilter, opts: AREAS, set: setAreaFilter },
            { l: "Category", v: categoryFilter, opts: CATEGORIES, set: setCategoryFilter },
            { l: "Status", v: statusFilter, opts: STATUSES, set: setStatusFilter },
            { l: "Priority", v: priorityFilter, opts: PRIORITIES, set: setPriorityFilter },
          ].map((f) => (
            <select
              key={f.l}
              value={f.v}
              onChange={(e) => f.set(e.target.value)}
              style={{
                border: `1px solid ${T.ink[200]}`, borderRadius: 8, padding: "6px 10px", fontSize: 12,
                fontFamily: T.fontUI, background: T.ink[50], color: T.ink[900], cursor: "pointer", outline: "none",
              }}
            >
              {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
          <div style={{ marginLeft: "auto", fontSize: 11, color: T.ink[500] }}>
            Showing <b style={{ color: T.ink[800] }}>{displayedIssues.length}</b> of <b style={{ color: T.ink[800] }}>{localIssues.length}</b>
          </div>
        </div>

        {/* Main grid: list + map */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.4fr 1fr", gap: 16, marginBottom: 20 }}>
          {/* Issue list */}
          <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${T.ink[200]}`, overflow: "hidden" }}>
            {!isMobile && (
              <div style={{ display: "grid", gridTemplateColumns: "50px 1fr 100px 100px 80px 60px", gap: 10, padding: "10px 14px", borderBottom: `1px solid ${T.ink[100]}`, fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.1em" }}>
                <span>ID</span><span>ISSUE</span><span>AREA</span><span>STATUS</span><span>PRIORITY</span><span>VOTES</span>
              </div>
            )}
            <div style={{ maxHeight: 420, overflow: "auto" }}>
              {loading ? (
                <div style={{ padding: 24, textAlign: "center", color: T.ink[400], fontSize: 13 }}>Loadingâ€¦</div>
              ) : displayedIssues.length === 0 ? (
                <div style={{ padding: 24, textAlign: "center", color: T.ink[400], fontSize: 13 }}>No issues match filters</div>
              ) : (
                displayedIssues.map((i) => (
                  <DashRow key={i.id} issue={i} selected={selectedId === i.id} onClick={() => setSelectedId(i.id)} isMobile={isMobile} />
                ))
              )}
            </div>
          </div>

          {/* Heatmap */}
          <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${T.ink[200]}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "12px 14px", borderBottom: `1px solid ${T.ink[100]}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.12em" }}>HEATMAP</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Problem density</div>
              </div>
            </div>
            <div style={{ flex: 1, position: "relative", minHeight: 280 }}>
              <LeafletMap
                center={[31.5204, 74.3587]}
                zoom={12}
                markers={displayedIssues
                  .filter((i) => i.lat != null && i.lng != null)
                  .map((i) => ({
                    id: i.id,
                    lat: i.lat!,
                    lng: i.lng!,
                    color: i.priorityLower === "urgent" ? T.urgent : i.statusLower === "resolved" ? T.resolved : T.progress,
                    title: i.title,
                    status: i.statusLower ?? i.status,
                    priority: i.priorityLower ?? i.priority,
                    selected: selectedId === i.id,
                    onClick: () => setSelectedId(i.id),
                  }))}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
          </div>
        </div>

        {/* Analytics row */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: 16 }}>
          <Card eyebrow="Analytics" title="Most affected areas">
            {AREAS.slice(1).map((area) => {
              const count = localIssues.filter((i) => i.area === area).length;
              const max = Math.max(1, ...AREAS.slice(1).map(a => localIssues.filter((i) => i.area === a).length));
              return (
                <div key={area} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                    <span style={{ color: T.ink[800] }}>{area}</span>
                    <span style={{ fontFamily: T.fontMono, color: T.ink[500] }}>{count} issues</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: T.ink[100], overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / max) * 100}%`, background: T.blue[600], transition: "width 0.3s" }} />
                  </div>
                </div>
              );
            })}
          </Card>

          <Card eyebrow="Analytics" title="Most common issues">
            {(() => {
              const cats = ["POTHOLE","GARBAGE","TRAFFIC","STREETLIGHT","SEWAGE","WATER","OTHER"];
              const counts = cats.map(c => ({ l: c.charAt(0) + c.slice(1).toLowerCase(), v: localIssues.filter((i) => i.category === c).length, c: MSGetCat(c.toLowerCase()).hue }));
              const total = Math.max(1, counts.reduce((s, c) => s + c.v, 0));
              return counts.filter(c => c.v > 0).map(r => (
                <div key={r.l} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginBottom: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: r.c }} />
                  <span style={{ flex: 1, color: T.ink[800] }}>{r.l}</span>
                  <span style={{ fontFamily: T.fontMono, color: T.ink[500] }}>{r.v} ({Math.round(r.v / total * 100)}%)</span>
                </div>
              ));
            })()}
          </Card>

          <Card eyebrow="Status" title="Issue breakdown">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { l: "Reported", v: openCount, c: T.urgent, bg: T.urgentSoft },
                { l: "In Progress", v: inProgressCount, c: T.progress, bg: T.progressSoft },
                { l: "Resolved", v: resolvedCount, c: T.resolved, bg: T.resolvedSoft },
              ].map(s => (
                <div key={s.l} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: s.bg, borderRadius: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 99, background: s.c }} />
                  <span style={{ flex: 1, fontSize: 13, color: T.ink[800], fontWeight: 500 }}>{s.l}</span>
                  <span style={{ fontFamily: T.fontMono, fontSize: 16, fontWeight: 700, color: s.c }}>{s.v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
      )}

      {/* Detail drawer */}
      {activeTab === "inbox" && selectedIssue && (
        <DetailDrawer
          issue={selectedIssue}
          loading={actionLoading}
          onClose={() => setSelectedId(null)}
          onAction={(status) => doAction(selectedIssue.id, { status })}
          onNote={(body) => doOfficialNote(selectedIssue.id, body)}
          isMobile={isMobile}
        />
      )}
    </div>
  );
}

function OperationsMap({ issues, selectedId, onSelect, isMobile }: { issues: DashIssue[]; selectedId: string | null; onSelect: (id: string) => void; isMobile: boolean }) {
  const T = MS_TOKENS;
  const openIssues = issues.filter((i) => i.status !== "RESOLVED");
  const urgentIssues = openIssues.filter((i) => i.priority === "URGENT");

  return (
    <main style={{ overflow: "hidden", background: "#fff", display: "grid", gridTemplateRows: "auto 1fr", minHeight: 0 }}>
      <div style={{ padding: isMobile ? "14px" : "18px 22px", borderBottom: `1px solid ${T.ink[100]}`, display: "flex", alignItems: "center", gap: 16, justifyContent: "space-between", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontFamily: T.fontMono, fontSize: 10, color: T.ink[500], letterSpacing: "0.14em" }}>OPERATIONS / LIVE MAP</div>
          <h1 style={{ margin: "2px 0 0", fontFamily: T.fontDisplay, fontSize: isMobile ? 22 : 28, fontWeight: 650, letterSpacing: "-0.02em" }}>Open issue coverage</h1>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <MapStat label="Open" value={openIssues.length} tone={T.ink[900]} />
          <MapStat label="Urgent" value={urgentIssues.length} tone={T.urgent} />
        </div>
      </div>
      <div style={{ position: "relative", minHeight: 0 }}>
        <LeafletMap
          center={[31.5204, 74.3587]}
          zoom={12}
          markers={issues
            .filter((i) => i.lat != null && i.lng != null)
            .map((i) => ({
              id: i.id,
              lat: i.lat!,
              lng: i.lng!,
              color: i.status === "RESOLVED" ? T.resolved : i.priority === "URGENT" ? T.urgent : i.status === "IN_PROGRESS" ? T.progress : MSGetCat(i.categoryLower ?? i.category.toLowerCase()).hue,
              title: i.title,
              status: i.status.toLowerCase(),
              priority: i.priority.toLowerCase(),
              selected: selectedId === i.id,
              onClick: () => onSelect(i.id),
            }))}
          style={{ position: "absolute", inset: 0 }}
        />
        <div style={{ position: "absolute", right: 16, top: 16, width: isMobile ? "calc(100% - 32px)" : 340, maxHeight: "calc(100% - 32px)", overflow: "auto", background: "rgba(255,255,255,0.94)", backdropFilter: "blur(10px)", border: `1px solid ${T.ink[100]}`, borderRadius: 14, boxShadow: T.shadow.md, padding: 12, zIndex: 500 }}>
          <div style={{ fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.12em", marginBottom: 8 }}>NEXT DISPATCH QUEUE</div>
          {openIssues.slice(0, 8).map((issue) => (
            <button
              key={issue.id}
              onClick={() => onSelect(issue.id)}
              style={{ all: "unset", cursor: "pointer", display: "grid", gridTemplateColumns: "1fr auto", gap: 8, width: "100%", boxSizing: "border-box", padding: "9px 8px", borderRadius: 10, background: selectedId === issue.id ? T.blue[50] : "transparent", border: `1px solid ${selectedId === issue.id ? T.blue[100] : "transparent"}`, marginBottom: 4 }}
            >
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: T.ink[900], overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{issue.title}</span>
                <span style={{ display: "block", fontSize: 11, color: T.ink[500], marginTop: 2 }}>{issue.area} Â· {departmentFor(issue.category).lead}</span>
              </span>
              <PriorityBadge priority={issue.priority.toLowerCase()} size="sm" />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

function AnalyticsView({ issues, isMobile }: { issues: DashIssue[]; isMobile: boolean }) {
  const T = MS_TOKENS;
  const open = issues.filter((i) => i.status === "REPORTED").length;
  const inProgress = issues.filter((i) => i.status === "IN_PROGRESS").length;
  const resolved = issues.filter((i) => i.status === "RESOLVED").length;
  const resolutionRate = issues.length ? Math.round((resolved / issues.length) * 100) : 0;
  const areas = [...new Set(issues.map((i) => i.area).filter(Boolean))];
  const categories = ["POTHOLE", "GARBAGE", "TRAFFIC", "STREETLIGHT", "SEWAGE", "WATER", "OTHER"];

  return (
    <main style={{ overflow: "auto", padding: isMobile ? "16px 14px 24px" : "22px 28px 32px", background: T.ink[50] }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontFamily: T.fontMono, fontSize: 10, color: T.ink[500], letterSpacing: "0.14em" }}>OPERATIONS / ANALYTICS</div>
        <h1 style={{ margin: "2px 0 0", fontFamily: T.fontDisplay, fontSize: isMobile ? 22 : 28, fontWeight: 650, letterSpacing: "-0.02em" }}>City performance snapshot</h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 10, marginBottom: 16 }}>
        <KPI label="Open" value={String(open)} delta="reported" accent={T.urgent} />
        <KPI label="In progress" value={String(inProgress)} delta="active" accent={T.progress} />
        <KPI label="Resolved" value={String(resolved)} delta={`${resolutionRate}% rate`} deltaPos accent={T.resolved} />
        <KPI label="Total" value={String(issues.length)} delta="loaded" accent={T.blue[600]} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16 }}>
        <Card eyebrow="Areas" title="Workload by area">
          {areas.map((area) => {
            const count = issues.filter((i) => i.area === area).length;
            const max = Math.max(1, ...areas.map((a) => issues.filter((i) => i.area === a).length));
            return <BarRow key={area} label={area} value={count} max={max} color={T.blue[600]} />;
          })}
        </Card>
        <Card eyebrow="Categories" title="Incident mix">
          {categories.map((category) => {
            const count = issues.filter((i) => i.category === category).length;
            if (!count) return null;
            return <BarRow key={category} label={departmentFor(category).label} value={count} max={Math.max(1, issues.length)} color={MSGetCat(category.toLowerCase()).hue} />;
          })}
        </Card>
      </div>
    </main>
  );
}

function CrewsView({ issues, isMobile }: { issues: DashIssue[]; isMobile: boolean }) {
  const T = MS_TOKENS;
  const categories = ["POTHOLE", "GARBAGE", "TRAFFIC", "STREETLIGHT", "SEWAGE", "WATER", "OTHER"];

  return (
    <main style={{ overflow: "auto", padding: isMobile ? "16px 14px 24px" : "22px 28px 32px", background: T.ink[50] }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontFamily: T.fontMono, fontSize: 10, color: T.ink[500], letterSpacing: "0.14em" }}>OPERATIONS / CREWS</div>
        <h1 style={{ margin: "2px 0 0", fontFamily: T.fontDisplay, fontSize: isMobile ? 22 : 28, fontWeight: 650, letterSpacing: "-0.02em" }}>Crew workload lanes</h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: 14 }}>
        {categories.map((category) => {
          const dept = departmentFor(category);
          const queue = issues
            .filter((i) => i.category === category && i.status !== "RESOLVED")
            .sort((a, b) => priorityScore(b.priority) - priorityScore(a.priority));
          return (
            <div key={category} style={{ background: "#fff", border: `1px solid ${T.ink[200]}`, borderRadius: 14, padding: 14, minHeight: 160 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: MSGetCat(category.toLowerCase()).hue }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{dept.lead}</div>
                  <div style={{ fontSize: 11, color: T.ink[500] }}>{dept.name}</div>
                </div>
                <span style={{ marginLeft: "auto", fontFamily: T.fontMono, fontSize: 12, fontWeight: 800, color: queue.length ? T.urgent : T.resolved }}>{queue.length}</span>
              </div>
              {queue.length ? queue.slice(0, 3).map((issue) => (
                <Link key={issue.id} href={`/issue/${issue.id}`} style={{ display: "block", textDecoration: "none", color: "inherit", padding: "8px 0", borderTop: `1px solid ${T.ink[100]}` }}>
                  <div style={{ fontSize: 12, fontWeight: 650, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{issue.title}</div>
                  <div style={{ fontSize: 11, color: T.ink[500], marginTop: 2 }}>{issue.area} Â· {issue.priority.toLowerCase()}</div>
                </Link>
              )) : (
                <div style={{ borderTop: `1px solid ${T.ink[100]}`, paddingTop: 12, color: T.ink[500], fontSize: 12 }}>No open work in this lane.</div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}

function MapStat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div style={{ minWidth: 82, background: "#fff", border: `1px solid ${MS_TOKENS.ink[200]}`, borderRadius: 10, padding: "7px 10px" }}>
      <div style={{ fontFamily: MS_TOKENS.fontMono, fontSize: 9, color: MS_TOKENS.ink[500], letterSpacing: "0.1em" }}>{label.toUpperCase()}</div>
      <div style={{ fontFamily: MS_TOKENS.fontDisplay, fontSize: 20, fontWeight: 800, color: tone }}>{value}</div>
    </div>
  );
}

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div style={{ marginBottom: 9 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: MS_TOKENS.ink[800] }}>{label}</span>
        <span style={{ fontFamily: MS_TOKENS.fontMono, color: MS_TOKENS.ink[500] }}>{value}</span>
      </div>
      <div style={{ height: 7, borderRadius: 99, background: MS_TOKENS.ink[100], overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(value / Math.max(max, 1)) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

function departmentFor(category: string) {
  const map: Record<string, { label: string; name: string; lead: string }> = {
    POTHOLE: { label: "Potholes", name: "Lahore Roads & PHA", lead: "Roads Maintenance" },
    GARBAGE: { label: "Garbage", name: "Lahore Waste Management Co.", lead: "Sanitation Crew" },
    TRAFFIC: { label: "Traffic", name: "Lahore Traffic Police", lead: "Signal Engineering" },
    STREETLIGHT: { label: "Streetlights", name: "WAPDA / LDA", lead: "Electrical Maintenance" },
    SEWAGE: { label: "Sewage", name: "WASA Lahore", lead: "Drainage Crew" },
    WATER: { label: "Water", name: "WASA Lahore", lead: "Water Supply" },
    OTHER: { label: "Other", name: "City Operations Center", lead: "Triage Desk" },
  };
  return map[category] ?? map.OTHER!;
}

function priorityScore(priority: string) {
  return { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }[priority] ?? 0;
}

function KPI({ label, value, delta, deltaPos, accent }: { label: string; value: string; delta: string; deltaPos?: boolean; accent: string }) {
  const T = MS_TOKENS;
  return (
    <div style={{ background: "#fff", borderRadius: 12, padding: "14px 16px", border: `1px solid ${T.ink[200]}`, borderLeft: `3px solid ${accent}` }}>
      <div style={{ fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.12em" }}>{label.toUpperCase()}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 2 }}>
        <div style={{ fontFamily: T.fontDisplay, fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>{value}</div>
        <div style={{ fontSize: 11, color: deltaPos ? T.resolved : T.ink[500] }}>{delta}</div>
      </div>
    </div>
  );
}

function DashRow({ issue, selected, onClick, isMobile }: { issue: DashIssue; selected: boolean; onClick: () => void; isMobile?: boolean }) {
  const T = MS_TOKENS;
  const cat = MSGetCat(issue.categoryLower ?? issue.category);
  const Icon = getIcon(cat.icon);

  if (isMobile) {
    return (
      <div
        onClick={onClick}
        style={{
          padding: "12px 14px", borderBottom: `1px solid ${T.ink[100]}`,
          cursor: "pointer", background: selected ? T.blue[50] : "transparent",
          display: "flex", flexDirection: "column", gap: 6,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: cat.hue + "18", color: cat.hue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon s={14} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: T.ink[900], overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{issue.title}</div>
            <div style={{ fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], marginTop: 1 }}>â€¦{issue.id.slice(-4)} Â· {issue.area}</div>
          </div>
          <span style={{ fontFamily: T.fontMono, fontSize: 11, color: T.ink[700], flexShrink: 0 }}>â–² {issue.upvotes}</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <StatusBadge status={issue.statusLower ?? issue.status} size="sm" />
          <PriorityBadge priority={issue.priorityLower ?? issue.priority} size="sm" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      style={{
        display: "grid", gridTemplateColumns: "50px 1fr 100px 100px 80px 60px", gap: 10,
        padding: "10px 14px", borderBottom: `1px solid ${T.ink[100]}`, alignItems: "center", fontSize: 12,
        cursor: "pointer", background: selected ? T.blue[50] : "transparent",
        transition: "background 0.1s",
      }}
    >
      <span style={{ fontFamily: T.fontMono, fontSize: 10, color: T.ink[500] }}>â€¦{issue.id.slice(-4)}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
        <div style={{ width: 24, height: 24, borderRadius: 6, background: cat.hue + "18", color: cat.hue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon s={14} />
        </div>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: T.ink[900], fontWeight: 500 }}>{issue.title}</span>
      </div>
      <span style={{ color: T.ink[600], overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{issue.area}</span>
      <StatusBadge status={issue.statusLower ?? issue.status} size="sm" />
      <PriorityBadge priority={issue.priorityLower ?? issue.priority} size="sm" />
      <span style={{ fontFamily: T.fontMono, color: T.ink[700], textAlign: "right" }}>â–² {issue.upvotes}</span>
    </div>
  );
}

function Card({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  const T = MS_TOKENS;
  return (
    <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${T.ink[200]}`, padding: 16 }}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.12em" }}>{eyebrow.toUpperCase()}</div>
        <div style={{ fontFamily: T.fontDisplay, fontSize: 16, fontWeight: 600 }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

function DetailDrawer({ issue, loading, onClose, onAction, onNote, isMobile }: { issue: DashIssue; loading: boolean; onClose: () => void; onAction: (status: string) => void; onNote: (body: string) => void | Promise<void>; isMobile?: boolean }) {
  const T = MS_TOKENS;
  const [note, setNote] = React.useState("");
  return (
    <>
    {isMobile && <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999 }} />}
    <div style={{
      position: "fixed",
      background: "#fff", border: `1px solid ${T.ink[200]}`, boxShadow: T.shadow.lg,
      overflow: "hidden", display: "flex", flexDirection: "column", zIndex: 1000,
      ...(isMobile ? {
        left: 0, right: 0, bottom: 0, top: 80,
        borderRadius: "18px 18px 0 0",
      } : {
        top: 12, right: 12, bottom: 12, width: 320,
        borderRadius: 14,
      }),
    }}>
      <div style={{ padding: 12, borderBottom: `1px solid ${T.ink[100]}`, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontFamily: T.fontMono, fontSize: 10, color: T.ink[600], background: T.ink[100], padding: "3px 6px", borderRadius: 4 }}>
          â€¦{issue.id.slice(-4)}
        </span>
        <PriorityBadge priority={issue.priorityLower ?? issue.priority} size="sm" />
        <span style={{ marginLeft: "auto", cursor: "pointer", color: T.ink[500], fontSize: 18, lineHeight: 1 }} onClick={onClose}>âœ•</span>
      </div>
      <div style={{ height: 130, background: T.ink[100], position: "relative", flexShrink: 0 }}>
        <IssueImage src={issuePhotoSrc({ ...issue, status: issue.statusLower ?? issue.status })} alt={issue.title} sizes="320px" />
        <div style={{ position: "absolute", left: 10, bottom: 10 }}>
          <StatusBadge status={issue.statusLower ?? issue.status} size="sm" />
        </div>
      </div>
      <div style={{ padding: 14, overflow: "auto", flex: 1 }}>
        <div style={{ fontFamily: T.fontDisplay, fontSize: 16, fontWeight: 600, lineHeight: 1.3 }}>{issue.title}</div>
        <div style={{ fontSize: 11, color: T.ink[500], marginTop: 4 }}>{issue.location}</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 12, fontSize: 11 }}>
          {[
            { l: "UPVOTES", v: issue.upvotes },
            { l: "AREA", v: issue.area ?? "â€”" },
            { l: "STATUS", v: issue.statusLower?.replace("_", " ") ?? "â€”" },
          ].map(s => (
            <div key={s.l} style={{ padding: 8, background: T.ink[50], borderRadius: 8 }}>
              <div style={{ fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.08em" }}>{s.l}</div>
              <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>{s.v}</div>
            </div>
          ))}
        </div>

        {issue.description && (
          <div style={{ marginTop: 12, fontSize: 12, color: T.ink[700], lineHeight: 1.4, padding: "8px 10px", background: T.ink[50], borderRadius: 8 }}>
            {issue.description}
          </div>
        )}

        <div style={{ marginTop: 14, fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.12em" }}>ACTIONS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
          {issue.status !== "IN_PROGRESS" && issue.status !== "RESOLVED" && (
            <button
              onClick={() => onAction("IN_PROGRESS")}
              disabled={loading}
              style={{ all: "unset", cursor: loading ? "wait" : "pointer", padding: "10px 12px", borderRadius: 10, background: T.progress, color: "#fff", fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", gap: 8, opacity: loading ? 0.7 : 1 }}
            >
              <span>â–¶</span> Mark as in progress
            </button>
          )}
          {issue.status !== "RESOLVED" && (
            <button
              onClick={() => onAction("RESOLVED")}
              disabled={loading}
              style={{ all: "unset", cursor: loading ? "wait" : "pointer", padding: "10px 12px", borderRadius: 10, background: T.resolved, color: "#fff", fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", gap: 8, opacity: loading ? 0.7 : 1 }}
            >
              <span>âœ“</span> Mark as resolved
            </button>
          )}
          {issue.status !== "REPORTED" && (
            <button
              onClick={() => onAction("REPORTED")}
              disabled={loading}
              style={{ all: "unset", cursor: loading ? "wait" : "pointer", padding: "10px 12px", borderRadius: 10, background: "#fff", border: `1px dashed ${T.ink[300]}`, color: T.ink[700], fontWeight: 500, fontSize: 13, display: "flex", alignItems: "center", gap: 8, opacity: loading ? 0.7 : 1 }}
            >
              <span>â†©</span> Reopen
            </button>
          )}
          <Link href={`/issue/${issue.id}`}>
            <button style={{ all: "unset", cursor: "pointer", width: "100%", padding: "8px", borderRadius: 8, background: T.ink[50], textAlign: "center", fontSize: 12, boxSizing: "border-box" }}>
              View full details â†’
            </button>
          </Link>
        </div>

        <div style={{ marginTop: 14, fontFamily: T.fontMono, fontSize: 9, color: T.ink[500], letterSpacing: "0.12em" }}>OFFICIAL UPDATE</div>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add a short public update..."
          rows={3}
          style={{ width: "100%", boxSizing: "border-box", marginTop: 6, border: `1px solid ${T.ink[200]}`, borderRadius: 10, padding: 10, fontFamily: T.fontUI, fontSize: 12, resize: "vertical", color: T.ink[900], background: "#fff" }}
        />
        <button
          onClick={() => {
            const trimmed = note.trim();
            if (!trimmed) return;
            void Promise.resolve(onNote(trimmed)).then(() => setNote(""));
          }}
          disabled={loading || !note.trim()}
          style={{ all: "unset", cursor: loading || !note.trim() ? "not-allowed" : "pointer", marginTop: 6, width: "100%", padding: "9px 10px", borderRadius: 9, background: note.trim() ? T.blue[600] : T.ink[200], color: "#fff", textAlign: "center", boxSizing: "border-box", fontSize: 12, fontWeight: 700 }}
        >
          Post official update
        </button>

        <TriageTrace issueId={issue.id} />
      </div>
    </div>
    </>
  );
}
