"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { MS_TOKENS } from "~/lib/tokens";
import { MSGetCat, getIcon } from "~/lib/data";
import { StatusBadge, PriorityBadge, Upvote } from "~/components/ui";
import dynamic from "next/dynamic";
import { useIssues } from "~/lib/api";
import Loader from "~/components/loader";
import { IssueImage, issuePhotoSrc } from "~/components/issue-image";

type MappedIssue = {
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
  reporterId: string | null;
  distance: string;
  [key: string]: unknown;
};

const LeafletMap = dynamic(() => import("~/components/leaflet-map"), { ssr: false, loading: () => <div style={{ width: "100%", height: "100%", background: "#e8e0d0" }} /> });

export default function HomePage() {
  const [view, setView] = useState<"map" | "list">("map");
  const [filter, setFilter] = useState<"all" | "urgent" | "mine">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchActive, setSearchActive] = useState(false);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const { data: session } = useSession();

  const { issues, loading } = useIssues(
    filter === "urgent" ? { priority: "URGENT", limit: 150 } : { limit: 150 }
  );

  const showLoader = loading && issues.length === 0;

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserCoords([pos.coords.latitude, pos.coords.longitude]),
      () => undefined,
      { timeout: 5000, maximumAge: 120_000 },
    );
  }, []);

  const allMapped = useMemo(() => (issues as MappedIssue[]).map((issue) => ({
    ...issue,
    status: issue.status.toLowerCase(),
    priority: issue.priority.toLowerCase(),
    category: issue.category.toLowerCase(),
    distance: formatDistance(issue, userCoords),
  })), [issues, userCoords]);

  const displayedIssues = useMemo(() => {
    let list = allMapped;
    if (filter === "mine" && session?.user?.id) {
      list = list.filter((i) => i.reporterId === session.user.id);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((i) =>
        i.title.toLowerCase().includes(q) ||
        (i.location ?? "").toLowerCase().includes(q) ||
        (i.area ?? "").toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allMapped, filter, search, session]);

  const selectedIssue =
    displayedIssues.find((i) => i.id === selectedId) ?? displayedIssues[0];

  if (showLoader) {
    return (
      <div
        className="mx-auto flex h-[100dvh] max-w-md flex-col overflow-hidden"
        style={{ background: MS_TOKENS.paper }}
      >
        <Loader />
      </div>
    );
  }

  return (
    <div
      className="mx-auto flex h-[100dvh] max-w-md flex-col overflow-hidden"
      style={{
        background: MS_TOKENS.paper,
        fontFamily: MS_TOKENS.fontUI,
        color: MS_TOKENS.ink[900],
      }}
    >
      {/* Top header */}
      <div
        style={{
          padding: "14px 18px 10px",
          background: MS_TOKENS.paper,
          borderBottom: `1px solid ${MS_TOKENS.ink[100]}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: MS_TOKENS.fontMono, fontSize: 10, color: MS_TOKENS.ink[500], letterSpacing: "0.14em" }}>
              {userCoords ? "LAHORE · NEAR YOU" : "LAHORE · CITYWIDE"}
            </div>
            <div style={{ fontFamily: MS_TOKENS.fontDisplay, fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 1 }}>
              Assalam-o-alaikum,{" "}
              <span style={{ color: MS_TOKENS.blue[600] }}>
                {session?.user?.name?.split(" ")[0] ?? "Guest"}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {(session?.user as { role?: string })?.role === "ADMIN" && (
              <Link
                href="/dashboard"
                style={{
                  textDecoration: "none",
                  padding: "7px 12px",
                  borderRadius: 99,
                  background: MS_TOKENS.blue[600],
                  color: "#fff",
                  fontFamily: MS_TOKENS.fontDisplay,
                  fontWeight: 600,
                  fontSize: 12,
                  letterSpacing: "-0.01em",
                }}
              >
                Dashboard
              </Link>
            )}
            <button
              type="button"
              aria-label={session ? "Sign out" : "Sign in"}
              title={session ? "Sign out" : "Sign in"}
              style={{
                all: "unset",
                width: 38, height: 38, borderRadius: 99,
                background: MS_TOKENS.ink[900], color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: MS_TOKENS.fontDisplay, fontWeight: 600, fontSize: 14,
                cursor: "pointer",
              }}
              onClick={() => {
                if (session) window.location.href = "/api/auth/signout";
                else window.location.href = "/auth/signin";
              }}
            >
              {session?.user?.name?.split(" ").map((n: string) => n[0]).join("") ?? "?"}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div
          style={{
            marginTop: 12, height: 42, borderRadius: 12,
            background: "#fff", border: `1px solid ${searchActive ? MS_TOKENS.blue[600] : MS_TOKENS.ink[200]}`,
            display: "flex", alignItems: "center", padding: "0 12px", gap: 10,
            transition: "border-color 0.15s",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={MS_TOKENS.ink[500]} strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setSearchActive(true)}
            onBlur={() => setSearchActive(false)}
            placeholder="Search issues, areas, MS-IDs…"
            style={{
              all: "unset", flex: 1, fontSize: 14,
              color: MS_TOKENS.ink[900],
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
              style={{ all: "unset", cursor: "pointer", color: MS_TOKENS.ink[400], fontSize: 16, lineHeight: 1 }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Map / List toggle */}
      <div style={{ padding: "12px 18px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "inline-flex", background: MS_TOKENS.ink[100], borderRadius: 10, padding: 3, gap: 2 }}>
          {([{ k: "map" as const, l: "Map" }, { k: "list" as const, l: "List" }]).map((o) => (
            <button
              key={o.k}
              onClick={() => setView(o.k)}
              style={{
                all: "unset", cursor: "pointer", padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                background: view === o.k ? "#fff" : "transparent",
                color: view === o.k ? MS_TOKENS.ink[900] : MS_TOKENS.ink[500],
                boxShadow: view === o.k ? MS_TOKENS.shadow.sm : "none",
              }}
            >
              {o.l}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {(["all", "urgent", "mine"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                all: "unset", cursor: "pointer", padding: "6px 11px", borderRadius: 99, fontSize: 12, fontWeight: 500,
                background: filter === f ? MS_TOKENS.ink[900] : "transparent",
                color: filter === f ? "#fff" : MS_TOKENS.ink[600],
                border: `1px solid ${filter === f ? MS_TOKENS.ink[900] : MS_TOKENS.ink[200]}`,
              }}
            >
              {f === "all" ? "All" : f === "urgent" ? "Urgent" : "Mine"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: "1 1 0", display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" }}>
          {/* Map view */}
          {view === "map" && (
            <div style={{ flex: "1 1 0", position: "relative", overflow: "hidden" }}>
              <LeafletMap
                center={[31.5204, 74.3587]}
                zoom={13}
                markers={displayedIssues
                  .filter((i) => i.lat != null && i.lng != null)
                  .map((i) => {
                    const cat = MSGetCat(i.category);
                    const isUrgent = i.priority === "urgent";
                    const color =
                      i.status === "resolved" ? MS_TOKENS.resolved
                      : i.status === "in_progress" ? MS_TOKENS.progress
                      : isUrgent ? MS_TOKENS.urgent
                      : cat.hue;
                    return {
                      id: i.id,
                      lat: i.lat!,
                      lng: i.lng!,
                      color,
                      title: i.title,
                      status: i.status,
                      priority: i.priority,
                      selected: selectedIssue?.id === i.id,
                      onClick: () => setSelectedId(i.id),
                    };
                  })}
                style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
              />

              {/* Overlays on top of map */}
              <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1000 }}>
                <AIBanner urgentCount={displayedIssues.filter((i) => i.priority === "urgent" && i.status !== "resolved").length} totalCount={displayedIssues.length} />
                {selectedIssue && (
                  <div style={{ pointerEvents: "auto" }}>
                    <BottomSheetCard issue={selectedIssue} />
                  </div>
                )}
                <Link href="/report" style={{ pointerEvents: "auto" }}>
                  <button
                    aria-label="Report a new issue"
                    style={{
                      all: "unset", cursor: "pointer",
                      position: "absolute", right: 14, bottom: 14,
                      height: 44, padding: "0 16px 0 13px", borderRadius: 99,
                      background: MS_TOKENS.blue[600], color: "#fff",
                      display: "flex", alignItems: "center", gap: 6,
                      boxShadow: "0 10px 22px -8px rgba(31,111,235,0.45), 0 3px 6px rgba(11,26,36,0.12)",
                      fontFamily: MS_TOKENS.fontDisplay, fontWeight: 600, fontSize: 13, letterSpacing: "-0.01em",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Report Issue
                  </button>
                </Link>
              </div>
            </div>
          )}

          {/* List view */}
          {view === "list" && (
            <div style={{ flex: 1, overflow: "auto", padding: "4px 14px 100px" }}>
              <div style={{ margin: "4px 4px 10px", fontFamily: MS_TOKENS.fontMono, fontSize: 10, color: MS_TOKENS.ink[500], letterSpacing: "0.12em" }}>
                {search ? `RESULTS FOR "${search.toUpperCase()}" · ` : "NEARBY · RANKED BY PRIORITY · "}
                {displayedIssues.length} ISSUES
              </div>
              {displayedIssues.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 20px", color: MS_TOKENS.ink[400] }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
                  <div style={{ fontSize: 14 }}>No issues found</div>
                </div>
              ) : (
                displayedIssues.map((i, idx) => (
                  <IssueCard key={i.id} issue={i} rank={idx + 1} />
                ))
              )}
            </div>
          )}
        </div>

      {/* FAB for list view */}
      {view === "list" && (
        <Link href="/report">
          <button
            aria-label="Report a new issue"
            style={{
              all: "unset", cursor: "pointer", position: "absolute", right: 14, bottom: 14,
              height: 44, padding: "0 16px 0 13px", borderRadius: 99,
              background: MS_TOKENS.blue[600], color: "#fff",
              display: "flex", alignItems: "center", gap: 6,
              boxShadow: "0 10px 22px -8px rgba(31,111,235,0.45), 0 3px 6px rgba(11,26,36,0.12)",
              fontFamily: MS_TOKENS.fontDisplay, fontWeight: 600, fontSize: 13, letterSpacing: "-0.01em", zIndex: 10,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Report Issue
          </button>
        </Link>
      )}
    </div>
  );
}

function AIBanner({ urgentCount = 0, totalCount = 0 }: { urgentCount?: number; totalCount?: number }) {
  const T = MS_TOKENS;
  return (
    <div style={{ position: "absolute", left: 14, right: 14, top: 14, padding: "10px 12px", borderRadius: 12, background: "rgba(255,255,255,0.92)", backdropFilter: "blur(10px)", border: `1px solid ${T.ink[200]}`, display: "flex", alignItems: "center", gap: 10, boxShadow: T.shadow.sm, pointerEvents: "none" }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg, ${T.blue[600]}, #6E48F0)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: T.fontMono, fontWeight: 700, fontSize: 11 }}>
        ✱
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: T.ink[900] }}>{urgentCount} urgent open {urgentCount === 1 ? "issue" : "issues"}</div>
        <div style={{ fontSize: 11, color: T.ink[500] }}>Tracking {totalCount} reports across the city</div>
      </div>
      <span style={{ fontFamily: T.fontMono, fontSize: 9, padding: "3px 6px", background: T.ink[100], color: T.ink[600], borderRadius: 4, letterSpacing: "0.08em" }}>LIVE</span>
    </div>
  );
}

function BottomSheetCard({ issue }: { issue: MappedIssue }) {
  const T = MS_TOKENS;
  return (
    <Link href={`/issue/${issue.id}`}>
      <div style={{ position: "absolute", left: 12, right: 12, bottom: 70, background: "#fff", borderRadius: 14, padding: 9, display: "flex", gap: 10, alignItems: "center", boxShadow: T.shadow.lg, cursor: "pointer", border: `1px solid ${T.ink[100]}` }}>
        <div style={{ width: 3, alignSelf: "stretch", borderRadius: 4, background: T.urgent }} />
        <div style={{ width: 44, height: 44, borderRadius: 10, overflow: "hidden", flexShrink: 0, position: "relative", background: T.ink[100] }}>
          <IssueImage src={issuePhotoSrc(issue)} alt="" sizes="44px" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 5, marginBottom: 2 }}>
            <PriorityBadge priority={issue.priority} size="sm" />
            <StatusBadge status={issue.status} size="sm" />
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: T.ink[900], overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.3 }}>
            {issue.title}
          </div>
          <div style={{ fontSize: 10, color: T.ink[500], marginTop: 1 }}>{issue.distance} · {issue.upvotes} upvotes</div>
        </div>
        <div style={{ width: 3, height: 26, borderRadius: 99, background: T.ink[200] }} />
      </div>
    </Link>
  );
}

function IssueCard({ issue, rank }: { issue: MappedIssue; rank: number }) {
  const T = MS_TOKENS;
  const cat = MSGetCat(issue.category);
  const Icon = getIcon(cat.icon);
  return (
    <Link href={`/issue/${issue.id}`}>
      <div style={{ background: "#fff", borderRadius: 18, marginBottom: 12, border: `1px solid ${T.ink[100]}`, overflow: "hidden", boxShadow: T.shadow.sm, cursor: "pointer" }}>
        <div style={{ display: "flex", gap: 12, padding: 12 }}>
          <div style={{ position: "relative", width: 84, height: 84, flexShrink: 0 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 12, overflow: "hidden", position: "relative", background: T.ink[100] }}>
              <IssueImage src={issuePhotoSrc(issue)} alt="" sizes="84px" />
            </div>
            <div style={{ position: "absolute", top: 6, left: 6, width: 22, height: 22, borderRadius: 6, background: "rgba(11,26,36,0.78)", color: "#fff", fontFamily: T.fontMono, fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
              #{rank}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
              <PriorityBadge priority={issue.priority} size="sm" />
              <StatusBadge status={issue.status} size="sm" />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: T.ink[900], lineHeight: 1.3, marginBottom: 3 }}>{issue.title}</div>
            <div style={{ fontSize: 11, color: T.ink[500], display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: cat.hue, display: "inline-flex" }}><Icon s={12} /></span>
              <span>{cat.label}</span>
              <span style={{ color: T.ink[300] }}>·</span>
              <span>{issue.distance}</span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderTop: `1px solid ${T.ink[100]}`, background: T.ink[50] }}>
          <div style={{ fontSize: 11, color: T.ink[500] }}>
            <span style={{ fontFamily: T.fontMono, color: T.ink[700] }}>MS-{issue.id.slice(-4)}</span>
            <span style={{ margin: "0 6px", color: T.ink[300] }}>·</span>
            {issue.location}
          </div>
          <Upvote count={issue.upvotes} voted={false} size="sm" />
        </div>
      </div>
    </Link>
  );
}

function formatDistance(
  issue: { lat: number | null; lng: number | null; area?: string | null },
  userCoords: [number, number] | null,
) {
  if (!userCoords || issue.lat == null || issue.lng == null) return issue.area ?? "Lahore";
  const [lat1, lng1] = userCoords;
  const km = haversineKm(lat1, lng1, issue.lat, issue.lng);
  if (km < 1) return `${Math.max(20, Math.round((km * 1000) / 10) * 10)} m`;
  return `${km.toFixed(km < 10 ? 1 : 0)} km`;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const radius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
