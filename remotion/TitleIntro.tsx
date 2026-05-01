import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CategoryChip, PriorityBadge, StatusBadge, Upvote } from "../src/components/ui";
import { MS_TOKENS } from "../src/lib/tokens";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

function DotGrid() {
  const T = MS_TOKENS;

  return (
    <svg
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.45 }}
    >
      <defs>
        <pattern id="titleIntroDotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill={T.ink[200]} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#titleIntroDotGrid)" />
    </svg>
  );
}

function BrandPin({ scale }: { scale: number }) {
  const T = MS_TOKENS;

  return (
    <div
      style={{
        position: "relative",
        width: 188,
        height: 188,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 18,
          width: 86,
          height: 16,
          transform: "translateX(-50%)",
          background: "radial-gradient(ellipse, rgba(11,26,36,0.23) 0%, transparent 70%)",
        }}
      />
      <svg viewBox="0 0 200 200" width="188" height="188" style={{ position: "absolute", inset: 0 }}>
        <circle cx="100" cy="156" r="34" fill="none" stroke={T.blue[600]} strokeWidth="2" opacity="0.18" />
        <path
          d="M 100 30 C 140 30 155 65 155 95 C 155 125 130 145 100 156 C 70 145 45 125 45 95 C 45 65 60 30 100 30 Z"
          fill={T.blue[600]}
          stroke={T.ink[900]}
          strokeWidth="3"
        />
        <circle cx="100" cy="88" r="22" fill={T.paper} stroke={T.ink[900]} strokeWidth="2.5" />
        <text
          x="100"
          y="96"
          textAnchor="middle"
          fontFamily={T.fontDisplay}
          fontSize="26"
          fontWeight="700"
          fill={T.ink[900]}
        >
          M
        </text>
        <ellipse cx="84" cy="60" rx="10" ry="6" fill="rgba(255,255,255,0.35)" />
      </svg>
    </div>
  );
}

function IssuePreview({ progress }: { progress: number }) {
  const T = MS_TOKENS;

  return (
    <div
      style={{
        width: 560,
        padding: 18,
        borderRadius: T.radius.md,
        background: T.surface,
        border: `1px solid ${T.ink[200]}`,
        boxShadow: T.shadow.lg,
        opacity: progress,
        transform: `translateY(${24 * (1 - progress)}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center" }}>
            <CategoryChip catId="streetlight" size="sm" />
            <PriorityBadge priority="urgent" size="sm" />
          </div>
          <div
            style={{
              color: T.ink[900],
              fontFamily: T.fontDisplay,
              fontSize: 25,
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: 0,
            }}
          >
            Streetlights out for 3 nights
          </div>
          <div
            style={{
              marginTop: 8,
              color: T.ink[500],
              fontFamily: T.fontUI,
              fontSize: 15,
              lineHeight: 1.35,
            }}
          >
            Y Block, DHA Phase 3
          </div>
        </div>
        <Upvote count={184} voted={false} size="md" />
      </div>

      <div
        style={{
          marginTop: 18,
          paddingTop: 14,
          borderTop: `1px solid ${T.ink[100]}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <StatusBadge status="reported" size="sm" />
        <span
          style={{
            color: T.ink[500],
            fontFamily: T.fontMono,
            fontSize: 11,
            letterSpacing: "0.12em",
          }}
        >
          READY FOR TRIAGE
        </span>
      </div>
    </div>
  );
}

export const TitleIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = MS_TOKENS;

  const pinIn = spring({
    frame: frame - 8,
    fps,
    config: { damping: 16, mass: 0.7, stiffness: 120 },
  });
  const titleIn = interpolate(frame, [22, 42], [0, 1], clamp);
  const subtitleIn = interpolate(frame, [38, 58], [0, 1], clamp);
  const issueIn = interpolate(frame, [60, 86], [0, 1], clamp);
  const handoff = interpolate(frame, [132, 149], [0, 1], clamp);
  const contentOpacity = 1 - handoff;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `radial-gradient(ellipse at 50% 30%, #FFF7E6 0%, ${T.paper} 60%)`,
        color: T.ink[900],
        fontFamily: T.fontUI,
      }}
    >
      <DotGrid />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          opacity: contentOpacity,
          transform: `translateY(${-26 * handoff}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 74,
            fontFamily: T.fontMono,
            fontSize: 14,
            color: T.ink[500],
            letterSpacing: "0.2em",
          }}
        >
          CIVIC RESPONSE SYSTEM
        </div>

        <BrandPin scale={0.72 + pinIn * 0.28} />

        <div
          style={{
            marginTop: 20,
            fontFamily: T.fontDisplay,
            fontSize: 108,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: 0,
            color: T.ink[900],
            opacity: titleIn,
            transform: `translateY(${16 * (1 - titleIn)}px)`,
          }}
        >
          MaslaSolve
        </div>

        <div
          style={{
            marginTop: 16,
            fontFamily: T.fontUI,
            fontSize: 31,
            color: T.ink[600],
            lineHeight: 1.25,
            opacity: subtitleIn,
            transform: `translateY(${12 * (1 - subtitleIn)}px)`,
          }}
        >
          AI-powered civic issue reporting
        </div>

        <div style={{ marginTop: 42 }}>
          <IssuePreview progress={issueIn} />
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 7,
          background: T.blue[600],
          transform: `scaleX(${interpolate(frame, [96, 128], [0, 1], clamp)})`,
          transformOrigin: "left center",
        }}
      />

      <AbsoluteFill
        style={{
          background: T.paper,
          opacity: handoff,
        }}
      />
    </AbsoluteFill>
  );
};
