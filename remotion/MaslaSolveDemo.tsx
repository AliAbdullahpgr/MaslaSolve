import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CategoryChip, PriorityBadge, StatusBadge } from "../src/components/ui";
import { MS_TOKENS } from "../src/lib/tokens";
import { TitleIntro } from "./TitleIntro";

const FPS = 30;
export const MASLASOLVE_DEMO_FRAMES = 4740;

const APP_VIDEO = "demo/01-app-demo.mp4.mp4";
const DASHBOARD_VIDEO = "demo/02-dashboard-demo.mp4.mp4";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

type Feature = {
  label: string;
  tone?: "blue" | "green" | "amber" | "red";
};

type Scene = {
  from: number;
  duration: number;
  source: string;
  trimStart: number;
  playbackRate?: number;
  layout: "phone" | "desktop";
  eyebrow: string;
  title: string;
  body: string;
  features: Feature[];
  footer?: string;
};

const sec = (seconds: number) => Math.round(seconds * FPS);

const scenes: Scene[] = [
  {
    from: sec(5),
    duration: sec(13),
    source: APP_VIDEO,
    trimStart: 8,
    layout: "phone",
    eyebrow: "01 Citizen view",
    title: "Live city map and issue feed",
    body: "Residents immediately see nearby problems, status badges, and the quickest path to report a new issue.",
    features: [
      { label: "Map + list", tone: "blue" },
      { label: "Nearby issues" },
      { label: "Public status", tone: "green" },
    ],
    footer: "Start with context before asking for a report.",
  },
  {
    from: sec(18),
    duration: sec(14),
    source: APP_VIDEO,
    trimStart: 38,
    layout: "phone",
    eyebrow: "02 Evidence capture",
    title: "Photo-first reporting",
    body: "The report starts with visual evidence, giving the city team a better signal than a vague complaint.",
    features: [
      { label: "Photo upload", tone: "blue" },
      { label: "AI scan", tone: "amber" },
      { label: "Location ready" },
    ],
    footer: "The recording is framed as a mobile citizen journey.",
  },
  {
    from: sec(32),
    duration: sec(16),
    source: APP_VIDEO,
    trimStart: 54,
    layout: "phone",
    eyebrow: "03 AI duplicate check",
    title: "Stops repeated complaints",
    body: "MaslaSolve surfaces similar reports before submission so citizens can upvote an existing issue instead of creating noise.",
    features: [
      { label: "Similar reports", tone: "amber" },
      { label: "Upvote instead" },
      { label: "Cleaner queue", tone: "green" },
    ],
    footer: "Duplicate detection keeps the operations dashboard usable.",
  },
  {
    from: sec(48),
    duration: sec(24),
    source: APP_VIDEO,
    trimStart: 88,
    layout: "phone",
    eyebrow: "04 AI voice report",
    title: "Speak naturally, submit clearly",
    body: "The voice flow captures natural speech, transcribes it, and extracts useful report details for structured triage.",
    features: [
      { label: "Voice input", tone: "blue" },
      { label: "Gemini extraction", tone: "amber" },
      { label: "Auto-filled form", tone: "green" },
    ],
    footer: "This is the strongest AI moment in the demo.",
  },
  {
    from: sec(72),
    duration: sec(12),
    source: APP_VIDEO,
    trimStart: 124,
    layout: "phone",
    eyebrow: "05 Submit",
    title: "Structured issue goes live",
    body: "The citizen confirms the location and description, then submits a report that is ready for public tracking.",
    features: [
      { label: "Pinned location", tone: "blue" },
      { label: "Clean description" },
      { label: "Ready to track", tone: "green" },
    ],
    footer: "The report is now more than a message; it is civic work.",
  },
  {
    from: sec(84),
    duration: sec(22),
    source: APP_VIDEO,
    trimStart: 140,
    playbackRate: 1.18,
    layout: "phone",
    eyebrow: "06 Public tracking",
    title: "Citizens can follow progress",
    body: "The detail page keeps evidence, map context, votes, comments, and timeline updates together in one public record.",
    features: [
      { label: "Issue detail", tone: "blue" },
      { label: "Timeline" },
      { label: "Comments + upvotes", tone: "green" },
    ],
    footer: "This closes the loop for the resident.",
  },
  {
    from: sec(111),
    duration: sec(38),
    source: DASHBOARD_VIDEO,
    trimStart: 0,
    playbackRate: 1.18,
    layout: "desktop",
    eyebrow: "07 Operations dashboard",
    title: "City teams get the work view",
    body: "Staff can filter the queue, inspect map clusters, review photo evidence, change status, and post official updates.",
    features: [
      { label: "Priority queue", tone: "red" },
      { label: "Map triage", tone: "blue" },
      { label: "Official updates", tone: "green" },
    ],
    footer: "One dashboard turns reports into assigned response work.",
  },
];

const narrationCues = [
  { from: sec(0), file: "audio/demo-voiceover/01-title.mp3" },
  { from: sec(6), file: "audio/demo-voiceover/02-map.mp3" },
  { from: sec(19), file: "audio/demo-voiceover/03-photo.mp3" },
  { from: sec(33), file: "audio/demo-voiceover/04-duplicates.mp3" },
  { from: sec(49), file: "audio/demo-voiceover/05-voice.mp3" },
  { from: sec(73), file: "audio/demo-voiceover/06-submit.mp3" },
  { from: sec(85), file: "audio/demo-voiceover/07-tracking.mp3" },
  { from: sec(107), file: "audio/demo-voiceover/08-bridge.mp3" },
  { from: sec(112), file: "audio/demo-voiceover/09-dashboard.mp3" },
  { from: sec(150), file: "audio/demo-voiceover/10-outro.mp3" },
];

function fade(frame: number, duration: number) {
  const intro = interpolate(frame, [0, 14], [0, 1], clamp);
  const outro = interpolate(frame, [duration - 14, duration], [1, 0], clamp);
  return Math.min(intro, outro);
}

function DotGrid({ opacity = 0.32 }: { opacity?: number }) {
  const T = MS_TOKENS;
  return (
    <svg
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity }}
    >
      <defs>
        <pattern id="demoDotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill={T.ink[200]} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#demoDotGrid)" />
    </svg>
  );
}

function FeaturePill({ feature }: { feature: Feature }) {
  const T = MS_TOKENS;
  const palette = {
    blue: { bg: T.blue[50], fg: T.blue[700], border: T.blue[100] },
    green: { bg: T.resolvedSoft, fg: T.resolved, border: "#B8D9C4" },
    amber: { bg: T.progressSoft, fg: "#8C5E08", border: "#EBD28B" },
    red: { bg: T.urgentSoft, fg: T.urgent, border: "#F2B6AA" },
  }[feature.tone ?? "blue"];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "9px 12px",
        borderRadius: 999,
        border: `1px solid ${palette.border}`,
        background: palette.bg,
        color: palette.fg,
        fontFamily: T.fontUI,
        fontSize: 18,
        fontWeight: 700,
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: 999, background: palette.fg }} />
      {feature.label}
    </span>
  );
}

function TextPanel({ scene, progress }: { scene: Scene; progress: number }) {
  const T = MS_TOKENS;

  return (
    <div
      style={{
        width: scene.layout === "desktop" ? 840 : 610,
        opacity: progress,
        transform: `translateY(${22 * (1 - progress)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: T.fontMono,
          color: T.blue[700],
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          marginBottom: 20,
        }}
      >
        {scene.eyebrow}
      </div>
      <div
        style={{
          fontFamily: T.fontDisplay,
          fontSize: scene.layout === "desktop" ? 48 : 76,
          lineHeight: 0.98,
          fontWeight: 850,
          letterSpacing: 0,
          color: T.ink[900],
          maxWidth: 690,
        }}
      >
        {scene.title}
      </div>
      <div
        style={{
          marginTop: scene.layout === "desktop" ? 16 : 26,
          fontFamily: T.fontUI,
          color: T.ink[600],
          fontSize: scene.layout === "desktop" ? 21 : 25,
          lineHeight: 1.35,
          maxWidth: scene.layout === "desktop" ? 790 : 570,
        }}
      >
        {scene.body}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: scene.layout === "desktop" ? 18 : 34 }}>
        {scene.features.map((feature) => (
          <FeaturePill key={feature.label} feature={feature} />
        ))}
      </div>
    </div>
  );
}

function TopCover({ label }: { label: string }) {
  const T = MS_TOKENS;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 34,
        background: "rgba(244, 241, 234, 0.96)",
        borderBottom: `1px solid ${T.ink[200]}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: T.fontMono,
        fontSize: 11,
        color: T.ink[500],
        letterSpacing: "0.16em",
        zIndex: 5,
      }}
    >
      {label}
    </div>
  );
}

function PhoneCapture({ scene, progress }: { scene: Scene; progress: number }) {
  const T = MS_TOKENS;
  const frame = useCurrentFrame();
  const pulse = interpolate(frame % 90, [0, 45, 90], [0.18, 0.34, 0.18], clamp);
  const playbackRate = scene.playbackRate ?? 1;
  const trimBefore = sec(scene.trimStart);
  const trimAfter = trimBefore + Math.ceil(scene.duration * playbackRate);

  return (
    <div
      style={{
        position: "relative",
        width: 476,
        height: 846,
        borderRadius: 44,
        padding: 18,
        background: T.ink[900],
        boxShadow: "0 38px 80px -38px rgba(11, 26, 36, 0.55)",
        opacity: progress,
        transform: `translateX(${44 * (1 - progress)}px) scale(${0.985 + progress * 0.015})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -28,
          borderRadius: 60,
          border: `2px solid rgba(31, 111, 235, ${pulse})`,
        }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 30,
          overflow: "hidden",
          background: T.paper,
        }}
      >
        <OffthreadVideo
          src={staticFile(scene.source)}
          trimBefore={trimBefore}
          trimAfter={trimAfter}
          playbackRate={playbackRate}
          muted
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <TopCover label="MASLASOLVE MOBILE DEMO" />
      </div>
    </div>
  );
}

function DesktopCapture({ scene, progress }: { scene: Scene; progress: number }) {
  const T = MS_TOKENS;
  const playbackRate = scene.playbackRate ?? 1;
  const trimBefore = sec(scene.trimStart);
  const trimAfter = trimBefore + Math.ceil(scene.duration * playbackRate);

  return (
    <div
      style={{
        width: 1580,
        height: 680,
        borderRadius: 18,
        overflow: "hidden",
        border: `1px solid ${T.ink[200]}`,
        background: T.surface,
        boxShadow: T.shadow.lg,
        opacity: progress,
        transform: `translateY(${26 * (1 - progress)}px) scale(${0.985 + progress * 0.015})`,
      }}
    >
      <div
        style={{
          height: 42,
          background: T.ink[900],
          color: T.ink[100],
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          gap: 10,
          fontFamily: T.fontMono,
          fontSize: 12,
          letterSpacing: "0.1em",
        }}
      >
        <span style={{ width: 11, height: 11, borderRadius: 99, background: T.urgent }} />
        <span style={{ width: 11, height: 11, borderRadius: 99, background: T.progress }} />
        <span style={{ width: 11, height: 11, borderRadius: 99, background: T.resolved }} />
        <span style={{ marginLeft: 14, opacity: 0.78 }}>MASLASOLVE OPERATIONS DASHBOARD</span>
      </div>
      <div style={{ position: "relative", height: 638, overflow: "hidden", background: T.paperAlt }}>
        <OffthreadVideo
          src={staticFile(scene.source)}
          trimBefore={trimBefore}
          trimAfter={trimAfter}
          playbackRate={playbackRate}
          muted
          style={{
            position: "absolute",
            left: 0,
            top: -28,
            width: "100%",
            height: "calc(100% + 28px)",
            objectFit: "cover",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 18,
            display: "flex",
            gap: 10,
          }}
        >
          <StatusBadge status="reported" />
          <StatusBadge status="progress" />
          <StatusBadge status="resolved" />
        </div>
      </div>
    </div>
  );
}

function FooterNote({ text, progress }: { text?: string; progress: number }) {
  if (!text) return null;
  const T = MS_TOKENS;

  return (
    <div
      style={{
        position: "absolute",
        left: 92,
        right: 92,
        bottom: 42,
        opacity: progress,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: T.fontMono,
        color: T.ink[500],
        fontSize: 14,
        letterSpacing: "0.08em",
      }}
    >
      <span>{text.toUpperCase()}</span>
      <span>REPORT / TRIAGE / UPDATE / RESOLVE</span>
    </div>
  );
}

function PhoneScene({ scene }: { scene: Scene }) {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, scene.duration);

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `radial-gradient(ellipse at 70% 30%, #fff8ea 0%, ${T.paper} 54%, ${T.paperAlt} 100%)`,
        fontFamily: T.fontUI,
      }}
    >
      <DotGrid />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 118,
          padding: "76px 110px",
        }}
      >
        <TextPanel scene={scene} progress={progress} />
        <PhoneCapture scene={scene} progress={progress} />
      </div>
      <FooterNote text={scene.footer} progress={progress} />
    </AbsoluteFill>
  );
}

function DesktopScene({ scene }: { scene: Scene }) {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, scene.duration);
  const captionProgress = interpolate(frame, [22, 42], [0, 1], clamp) * progress;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `linear-gradient(180deg, ${T.paper} 0%, ${T.ink[50]} 100%)`,
        fontFamily: T.fontUI,
      }}
    >
      <DotGrid opacity={0.22} />
      <div style={{ position: "absolute", top: 54, left: 92, right: 92 }}>
        <div
          style={{
            opacity: captionProgress,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 40,
          }}
        >
          <TextPanel scene={scene} progress={1} />
          <div style={{ display: "flex", gap: 12, marginBottom: 8 }}>
            <CategoryChip catId="pothole" />
            <PriorityBadge priority="urgent" />
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 130,
          right: 130,
          bottom: 66,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <DesktopCapture scene={scene} progress={progress} />
      </div>
      <FooterNote text={scene.footer} progress={progress} />
    </AbsoluteFill>
  );
}

function BridgeScene() {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, sec(5));

  const steps = [
    ["1", "Citizen report"],
    ["2", "AI triage"],
    ["3", "Crew dashboard"],
    ["4", "Public update"],
  ];

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `radial-gradient(ellipse at 50% 35%, #ffffff 0%, ${T.paper} 58%, ${T.paperAlt} 100%)`,
        fontFamily: T.fontUI,
        alignItems: "center",
        justifyContent: "center",
        opacity: progress,
      }}
    >
      <DotGrid opacity={0.3} />
      <div
        style={{
          fontFamily: T.fontDisplay,
          color: T.ink[900],
          fontSize: 80,
          fontWeight: 850,
          letterSpacing: 0,
          marginBottom: 44,
        }}
      >
        One report becomes coordinated action
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        {steps.map(([number, label], index) => {
          const itemIn = interpolate(frame, [10 + index * 9, 24 + index * 9], [0, 1], clamp);
          return (
            <div
              key={label}
              style={{
                width: 300,
                padding: "24px 26px",
                borderRadius: 16,
                background: T.surface,
                border: `1px solid ${T.ink[200]}`,
                boxShadow: T.shadow.md,
                opacity: itemIn,
                transform: `translateY(${24 * (1 - itemIn)}px)`,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: T.blue[600],
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: T.fontMono,
                  fontWeight: 800,
                  marginBottom: 18,
                }}
              >
                {number}
              </div>
              <div style={{ color: T.ink[900], fontSize: 24, fontWeight: 800 }}>{label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function OutroScene() {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, sec(9));
  const line = interpolate(frame, [40, 120], [0, 1], clamp);

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `radial-gradient(ellipse at 50% 30%, #FFF7E6 0%, ${T.paper} 60%)`,
        fontFamily: T.fontUI,
        color: T.ink[900],
        alignItems: "center",
        justifyContent: "center",
        opacity: progress,
      }}
    >
      <DotGrid />
      <div
        style={{
          fontFamily: T.fontMono,
          color: T.ink[500],
          fontSize: 16,
          letterSpacing: "0.2em",
          marginBottom: 24,
        }}
      >
        MASLASOLVE DEMO
      </div>
      <div
        style={{
          fontFamily: T.fontDisplay,
          fontSize: 92,
          fontWeight: 850,
          letterSpacing: 0,
          lineHeight: 1,
          textAlign: "center",
        }}
      >
        Report faster.
        <br />
        Prioritize smarter.
        <br />
        Keep citizens informed.
      </div>
      <div
        style={{
          width: 680,
          height: 8,
          borderRadius: 99,
          background: T.ink[100],
          marginTop: 52,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${line * 100}%`,
            height: "100%",
            background: T.blue[600],
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

function NarrationTrack() {
  return (
    <>
      {narrationCues.map((cue) => (
        <Sequence key={cue.file} from={cue.from}>
          <Audio src={staticFile(cue.file)} volume={0.98} />
        </Sequence>
      ))}
    </>
  );
}

export const MaslaSolveDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: MS_TOKENS.paper }}>
      <Sequence from={0} durationInFrames={sec(5)}>
        <TitleIntro />
      </Sequence>
      {scenes.slice(0, 6).map((scene) => (
        <Sequence key={scene.eyebrow} from={scene.from} durationInFrames={scene.duration}>
          <PhoneScene scene={scene} />
        </Sequence>
      ))}
      <Sequence from={sec(106)} durationInFrames={sec(5)}>
        <BridgeScene />
      </Sequence>
      {scenes.slice(6).map((scene) => (
        <Sequence key={scene.eyebrow} from={scene.from} durationInFrames={scene.duration}>
          <DesktopScene scene={scene} />
        </Sequence>
      ))}
      <Sequence from={sec(149)} durationInFrames={sec(9)}>
        <OutroScene />
      </Sequence>
      <NarrationTrack />
    </AbsoluteFill>
  );
};
