import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CategoryChip, PriorityBadge, StatusBadge } from "../src/components/ui";
import { MS_TOKENS } from "../src/lib/tokens";

const FPS = 30;
export const MASLASOLVE_MAX_FRAMES = 4050;

const APP_VIDEO = "demo/01-app-demo.mp4.mp4";
const DASHBOARD_VIDEO = "demo/02-dashboard-demo.mp4.mp4";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const sec = (seconds: number) => Math.round(seconds * FPS);

type MaxScene = {
  from: number;
  duration: number;
  source: string;
  trimStart: number;
  playbackRate?: number;
  layout: "phone" | "desktop";
  eyebrow: string;
  title: string;
  kicker: string;
  tags: string[];
  accent: string;
  intensity: string;
};

const scenes: MaxScene[] = [
  {
    from: sec(7),
    duration: sec(11),
    source: APP_VIDEO,
    trimStart: 8,
    layout: "phone",
    eyebrow: "LIVE CITY SIGNAL",
    title: "Map, feed, status, action.",
    kicker: "Citizens land straight inside the city operating picture.",
    tags: ["Nearby issues", "Public status", "Fast report"],
    accent: MS_TOKENS.blue[600],
    intensity: "01",
  },
  {
    from: sec(18),
    duration: sec(11),
    source: APP_VIDEO,
    trimStart: 38,
    layout: "phone",
    eyebrow: "PHOTO EVIDENCE",
    title: "The report starts with proof.",
    kicker: "A picture turns a vague complaint into a ticket city teams can inspect.",
    tags: ["Upload", "AI scan", "Location"],
    accent: MS_TOKENS.urgent,
    intensity: "02",
  },
  {
    from: sec(29),
    duration: sec(11),
    source: APP_VIDEO,
    trimStart: 54,
    layout: "phone",
    eyebrow: "AI DUPLICATE CHECK",
    title: "Less noise. More signal.",
    kicker: "Similar reports get grouped before the queue becomes chaos.",
    tags: ["Cluster demand", "Upvote", "Cleaner queue"],
    accent: MS_TOKENS.progress,
    intensity: "03",
  },
  {
    from: sec(40),
    duration: sec(17),
    source: APP_VIDEO,
    trimStart: 88,
    layout: "phone",
    eyebrow: "AI VOICE REPORT",
    title: "Speak it. Structure it. Send it.",
    kicker: "Natural speech becomes category, priority, location, and description.",
    tags: ["Voice", "Gemini", "Auto-fill"],
    accent: MS_TOKENS.blue[500],
    intensity: "AI",
  },
  {
    from: sec(57),
    duration: sec(11),
    source: APP_VIDEO,
    trimStart: 124,
    layout: "phone",
    eyebrow: "ONE TAP SUBMIT",
    title: "A clean ticket goes live.",
    kicker: "The report is structured enough for public tracking and crew action.",
    tags: ["Pinned", "Prioritized", "Submitted"],
    accent: MS_TOKENS.resolved,
    intensity: "05",
  },
  {
    from: sec(68),
    duration: sec(18),
    source: APP_VIDEO,
    trimStart: 140,
    playbackRate: 1.25,
    layout: "phone",
    eyebrow: "PUBLIC TRACKING",
    title: "Citizens stay in the loop.",
    kicker: "Votes, comments, photos, maps, and timeline updates stay together.",
    tags: ["Timeline", "Upvotes", "Comments"],
    accent: "#0E7C7B",
    intensity: "06",
  },
  {
    from: sec(91),
    duration: sec(35),
    source: DASHBOARD_VIDEO,
    trimStart: 0,
    playbackRate: 1.18,
    layout: "desktop",
    eyebrow: "OPERATIONS MODE",
    title: "The city team gets command center visibility.",
    kicker: "Queues, map clusters, evidence, status changes, and official updates in one view.",
    tags: ["Priority queue", "Map triage", "Crew updates"],
    accent: MS_TOKENS.blue[600],
    intensity: "OPS",
  },
];

const narrationCues = [
  { from: sec(0), file: "audio/demo-voiceover-max/01-title.mp3" },
  { from: sec(7.4), file: "audio/demo-voiceover-max/02-map.mp3" },
  { from: sec(18.4), file: "audio/demo-voiceover-max/03-photo.mp3" },
  { from: sec(29.4), file: "audio/demo-voiceover-max/04-duplicates.mp3" },
  { from: sec(40.5), file: "audio/demo-voiceover-max/05-voice.mp3" },
  { from: sec(57.4), file: "audio/demo-voiceover-max/06-submit.mp3" },
  { from: sec(68.4), file: "audio/demo-voiceover-max/07-tracking.mp3" },
  { from: sec(87), file: "audio/demo-voiceover-max/08-bridge.mp3" },
  { from: sec(92), file: "audio/demo-voiceover-max/09-dashboard.mp3" },
  { from: sec(127.5), file: "audio/demo-voiceover-max/10-outro.mp3" },
];

function fade(frame: number, duration: number) {
  const inValue = interpolate(frame, [0, 11], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const outValue = interpolate(frame, [duration - 12, duration], [1, 0], clamp);
  return Math.min(inValue, outValue);
}

function EnergyBackground({ accent = MS_TOKENS.blue[600] }: { accent?: string }) {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const sweep = interpolate(frame % 150, [0, 150], [-35, 135], clamp);
  const pulse = interpolate(frame % 60, [0, 30, 60], [0.12, 0.28, 0.12], clamp);

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `linear-gradient(135deg, ${T.paper} 0%, #fffaf0 48%, ${T.paperAlt} 100%)`,
      }}
    >
      <svg
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.34 }}
      >
        <defs>
          <pattern id="maxGrid" width="38" height="38" patternUnits="userSpaceOnUse">
            <path d="M 38 0 L 0 0 0 38" fill="none" stroke={T.ink[200]} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#maxGrid)" />
      </svg>
      <div
        style={{
          position: "absolute",
          top: -260,
          left: -420,
          width: 860,
          height: 860,
          borderRadius: 999,
          border: `92px solid ${accent}`,
          opacity: pulse,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -290,
          bottom: -360,
          width: 840,
          height: 840,
          borderRadius: 999,
          border: `72px solid ${T.resolved}`,
          opacity: 0.13,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "-20% -10%",
          background: `linear-gradient(${sweep}deg, transparent 0%, transparent 40%, rgba(31,111,235,0.16) 50%, transparent 62%, transparent 100%)`,
        }}
      />
    </AbsoluteFill>
  );
}

function SpeedLines({ accent }: { accent: string }) {
  const frame = useCurrentFrame();

  return (
    <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      {Array.from({ length: 12 }).map((_, index) => {
        const local = (frame * 18 + index * 170) % 2300;
        const y = 110 + index * 72;
        const opacity = interpolate(local, [0, 260, 1600, 2300], [0, 0.24, 0.05, 0], clamp);
        return (
          <line
            key={index}
            x1={local - 560}
            y1={y}
            x2={local}
            y2={y - 42}
            stroke={accent}
            strokeWidth={index % 3 === 0 ? 4 : 2}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
}

function StampedTitle({ value, accent }: { value: string; accent: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: frame - 5,
    fps,
    config: { damping: 13, mass: 0.7, stiffness: 135 },
  });

  return (
    <div
      style={{
        position: "absolute",
        right: 88,
        top: 58,
        width: 156,
        height: 156,
        borderRadius: 28,
        border: `4px solid ${accent}`,
        color: accent,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: MS_TOKENS.fontDisplay,
        fontSize: value.length > 2 ? 42 : 70,
        fontWeight: 900,
        letterSpacing: 0,
        transform: `rotate(-7deg) scale(${0.72 + pop * 0.28})`,
        background: "rgba(255,255,255,0.72)",
        boxShadow: `0 24px 70px -36px ${accent}`,
      }}
    >
      {value}
    </div>
  );
}

function MaxTitle() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = MS_TOKENS;
  const logo = spring({ frame: frame - 8, fps, config: { damping: 12, stiffness: 130 } });
  const title = interpolate(frame, [18, 38], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const slash = interpolate(frame, [48, 82], [0, 1], clamp);
  const fadeOut = interpolate(frame, [sec(6.3), sec(7)], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ opacity: fadeOut, overflow: "hidden", fontFamily: T.fontUI }}>
      <EnergyBackground accent={T.blue[600]} />
      <SpeedLines accent={T.blue[600]} />
      <div
        style={{
          position: "absolute",
          left: 126,
          top: 88,
          fontFamily: T.fontMono,
          color: T.blue[700],
          fontSize: 20,
          fontWeight: 900,
          letterSpacing: "0.16em",
        }}
      >
        AI CIVIC RESPONSE / MAX CUT
      </div>
      <div
        style={{
          position: "absolute",
          left: 126,
          top: 210,
          width: 170,
          height: 170,
          borderRadius: 44,
          background: T.blue[600],
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: T.fontDisplay,
          fontSize: 88,
          fontWeight: 900,
          transform: `scale(${0.7 + logo * 0.3}) rotate(${interpolate(frame, [0, 40], [-8, 0], clamp)}deg)`,
          boxShadow: "0 34px 90px -34px rgba(31,111,235,0.9)",
        }}
      >
        M
      </div>
      <div
        style={{
          position: "absolute",
          left: 126,
          right: 90,
          top: 410,
          fontFamily: T.fontDisplay,
          fontSize: 148,
          fontWeight: 950,
          lineHeight: 0.86,
          letterSpacing: 0,
          color: T.ink[900],
          opacity: title,
          transform: `translateX(${42 * (1 - title)}px)`,
        }}
      >
        MaslaSolve
        <br />
        in motion.
      </div>
      <div
        style={{
          position: "absolute",
          left: 126,
          bottom: 108,
          fontFamily: T.fontUI,
          color: T.ink[600],
          fontSize: 33,
          fontWeight: 700,
          opacity: interpolate(frame, [52, 72], [0, 1], clamp),
        }}
      >
        Report faster. Prioritize smarter. Respond visibly.
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 18,
          width: `${slash * 100}%`,
          background: T.blue[600],
        }}
      />
    </AbsoluteFill>
  );
}

function Tag({ label, accent }: { label: string; accent: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        padding: "11px 15px",
        borderRadius: 999,
        background: "rgba(255,255,255,0.86)",
        border: `2px solid ${accent}`,
        color: MS_TOKENS.ink[900],
        fontFamily: MS_TOKENS.fontUI,
        fontSize: 18,
        fontWeight: 850,
        boxShadow: "0 12px 34px -26px rgba(11,26,36,0.6)",
      }}
    >
      {label}
    </span>
  );
}

function MaxCopy({ scene, progress }: { scene: MaxScene; progress: number }) {
  const T = MS_TOKENS;
  const frame = useCurrentFrame();
  const jitter = scene.eyebrow.includes("AI")
    ? interpolate(frame % 18, [0, 9, 18], [-1, 1, -1], clamp)
    : 0;

  return (
    <div
      style={{
        width: scene.layout === "desktop" ? 1180 : 640,
        transform: `translateY(${34 * (1 - progress)}px) translateX(${jitter}px)`,
        opacity: progress,
      }}
    >
      <div
        style={{
          fontFamily: T.fontMono,
          color: scene.accent,
          fontSize: 20,
          fontWeight: 950,
          letterSpacing: "0.18em",
          marginBottom: 22,
        }}
      >
        {scene.eyebrow}
      </div>
      <div
        style={{
          fontFamily: T.fontDisplay,
          fontSize: scene.layout === "desktop" ? 64 : 86,
          fontWeight: 950,
          lineHeight: 0.92,
          letterSpacing: 0,
          color: T.ink[900],
        }}
      >
        {scene.title}
      </div>
      <div
        style={{
          marginTop: 26,
          maxWidth: scene.layout === "desktop" ? 1000 : 600,
          color: T.ink[600],
          fontSize: scene.layout === "desktop" ? 25 : 27,
          fontWeight: 650,
          lineHeight: 1.28,
        }}
      >
        {scene.kicker}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 34 }}>
        {scene.tags.map((tag) => (
          <Tag key={tag} label={tag} accent={scene.accent} />
        ))}
      </div>
    </div>
  );
}

function PhoneFrame({ scene, progress }: { scene: MaxScene; progress: number }) {
  const T = MS_TOKENS;
  const frame = useCurrentFrame();
  const trimBefore = sec(scene.trimStart);
  const playbackRate = scene.playbackRate ?? 1;
  const trimAfter = trimBefore + Math.ceil(scene.duration * playbackRate);
  const scan = interpolate(frame % 95, [0, 95], [-160, 1040], clamp);
  const zoom = interpolate(frame, [0, scene.duration], [1.018, 1.05], clamp);

  return (
    <div
      style={{
        position: "relative",
        width: 580,
        height: 1030,
        borderRadius: 48,
        padding: 16,
        background: T.ink[900],
        boxShadow: `0 46px 100px -38px ${scene.accent}`,
        opacity: progress,
        transform: `translateX(${54 * (1 - progress)}px) rotate(${interpolate(progress, [0, 1], [2.5, 0], clamp)}deg) scale(${0.97 + progress * 0.03})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -18,
          borderRadius: 66,
          border: `4px solid ${scene.accent}`,
          opacity: 0.2 + 0.16 * Math.sin(frame / 10),
        }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 34,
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
            transform: `scale(${zoom})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: scan,
            left: 0,
            right: 0,
            height: 110,
            background: `linear-gradient(180deg, transparent, ${scene.accent}33, transparent)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            top: 0,
            height: 58,
            borderRadius: "34px 34px 16px 16px",
            background: T.paper,
            border: `1px solid ${T.ink[200]}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            fontFamily: T.fontMono,
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: "0.12em",
            color: T.ink[700],
          }}
        >
          <span>MASLASOLVE</span>
          <span style={{ color: scene.accent }}>LIVE</span>
        </div>
      </div>
    </div>
  );
}

function PhoneScene({ scene }: { scene: MaxScene }) {
  const frame = useCurrentFrame();
  const progress = fade(frame, scene.duration);

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: MS_TOKENS.fontUI }}>
      <EnergyBackground accent={scene.accent} />
      <SpeedLines accent={scene.accent} />
      <StampedTitle value={scene.intensity} accent={scene.accent} />
      <div
        style={{
          position: "absolute",
          left: 98,
          top: 138,
        }}
      >
        <MaxCopy scene={scene} progress={progress} />
      </div>
      <div style={{ position: "absolute", right: 118, top: 26 }}>
        <PhoneFrame scene={scene} progress={progress} />
      </div>
      <ProgressRail from={scene.from} duration={scene.duration} accent={scene.accent} />
    </AbsoluteFill>
  );
}

function DesktopScene({ scene }: { scene: MaxScene }) {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, scene.duration);
  const trimBefore = sec(scene.trimStart);
  const playbackRate = scene.playbackRate ?? 1;
  const trimAfter = trimBefore + Math.ceil(scene.duration * playbackRate);
  const scan = interpolate(frame % 130, [0, 130], [-240, 900], clamp);

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: T.fontUI }}>
      <EnergyBackground accent={scene.accent} />
      <SpeedLines accent={scene.accent} />
      <div style={{ position: "absolute", top: 48, left: 70, right: 70, zIndex: 4 }}>
        <MaxCopy scene={scene} progress={progress} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 44,
          right: 44,
          bottom: 38,
          height: 790,
          borderRadius: 24,
          overflow: "hidden",
          background: T.ink[900],
          border: `4px solid ${T.ink[900]}`,
          boxShadow: "0 42px 100px -42px rgba(11,26,36,0.74)",
          opacity: progress,
          transform: `scale(${0.96 + progress * 0.04}) translateY(${28 * (1 - progress)}px)`,
        }}
      >
        <div
          style={{
            height: 42,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 18px",
            color: "#fff",
            fontFamily: T.fontMono,
            fontSize: 12,
            letterSpacing: "0.1em",
          }}
        >
          <span style={{ width: 11, height: 11, borderRadius: 99, background: T.urgent }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, background: T.progress }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, background: T.resolved }} />
          <span style={{ marginLeft: 12 }}>OPERATIONS COMMAND CENTER</span>
        </div>
        <div style={{ position: "relative", height: 748, overflow: "hidden", background: T.paper }}>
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
              transform: `scale(${interpolate(frame, [0, scene.duration], [1.03, 1.08], clamp)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: scan,
              left: 0,
              right: 0,
              height: 150,
              background: `linear-gradient(180deg, transparent, ${scene.accent}22, transparent)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 24,
              bottom: 22,
              display: "flex",
              gap: 10,
            }}
          >
            <StatusBadge status="reported" />
            <StatusBadge status="progress" />
            <StatusBadge status="resolved" />
          </div>
          <div style={{ position: "absolute", left: 24, bottom: 22, display: "flex", gap: 10 }}>
            <CategoryChip catId="pothole" />
            <PriorityBadge priority="urgent" />
          </div>
        </div>
      </div>
      <ProgressRail from={scene.from} duration={scene.duration} accent={scene.accent} />
    </AbsoluteFill>
  );
}

function ProgressRail({ from, duration, accent }: { from: number; duration: number; accent: string }) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, duration], [0, 1], clamp);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 14,
        background: "rgba(11,26,36,0.1)",
      }}
    >
      <div
        style={{
          width: `${progress * 100}%`,
          height: "100%",
          background: accent,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 42,
          bottom: 26,
          color: MS_TOKENS.ink[500],
          fontFamily: MS_TOKENS.fontMono,
          fontSize: 13,
          letterSpacing: "0.12em",
        }}
      >
        T+{Math.round(from / FPS)}S / AI CIVIC DEMO
      </div>
    </div>
  );
}

function BridgeScene() {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, sec(5));
  const words = ["REPORT", "TRIAGE", "ASSIGN", "RESOLVE"];

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: T.fontUI, opacity: progress }}>
      <EnergyBackground accent={T.urgent} />
      <SpeedLines accent={T.urgent} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
        }}
      >
        {words.map((word, index) => {
          const item = interpolate(frame, [index * 8, index * 8 + 16], [0, 1], {
            ...clamp,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div
              key={word}
              style={{
                padding: "34px 40px",
                borderRadius: 20,
                background: index % 2 === 0 ? T.ink[900] : T.blue[600],
                color: "#fff",
                fontFamily: T.fontDisplay,
                fontSize: 58,
                fontWeight: 950,
                letterSpacing: 0,
                opacity: item,
                transform: `translateY(${50 * (1 - item)}px) rotate(${interpolate(item, [0, 1], [-5, 0], clamp)}deg)`,
                boxShadow: "0 34px 90px -42px rgba(11,26,36,0.72)",
              }}
            >
              {word}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function MaxOutro() {
  const frame = useCurrentFrame();
  const T = MS_TOKENS;
  const progress = fade(frame, sec(9));
  const reveal = interpolate(frame, [12, 44], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: T.fontUI, opacity: progress }}>
      <EnergyBackground accent={T.blue[600]} />
      <SpeedLines accent={T.blue[600]} />
      <div
        style={{
          position: "absolute",
          left: 108,
          top: 96,
          fontFamily: T.fontMono,
          color: T.blue[700],
          fontSize: 20,
          fontWeight: 950,
          letterSpacing: "0.18em",
        }}
      >
        MASLASOLVE / FINAL FRAME
      </div>
      <div
        style={{
          position: "absolute",
          left: 108,
          top: 220,
          right: 120,
          fontFamily: T.fontDisplay,
          color: T.ink[900],
          fontSize: 118,
          fontWeight: 950,
          lineHeight: 0.9,
          letterSpacing: 0,
          opacity: reveal,
          transform: `translateY(${44 * (1 - reveal)}px)`,
        }}
      >
        Faster reports.
        <br />
        Smarter response.
        <br />
        Public trust.
      </div>
      <div
        style={{
          position: "absolute",
          left: 108,
          bottom: 98,
          display: "flex",
          gap: 12,
          opacity: interpolate(frame, [58, 86], [0, 1], clamp),
        }}
      >
        <Tag label="AI voice" accent={T.blue[600]} />
        <Tag label="Duplicate detection" accent={T.progress} />
        <Tag label="Operations dashboard" accent={T.resolved} />
      </div>
    </AbsoluteFill>
  );
}

function NarrationTrack() {
  return (
    <>
      {narrationCues.map((cue) => (
        <Sequence key={cue.file} from={cue.from}>
          <Audio src={staticFile(cue.file)} volume={1} />
        </Sequence>
      ))}
    </>
  );
}

export const MaslaSolveMaxDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: MS_TOKENS.paper }}>
      <Sequence from={0} durationInFrames={sec(7)}>
        <MaxTitle />
      </Sequence>
      {scenes.slice(0, 6).map((scene) => (
        <Sequence key={scene.eyebrow} from={scene.from} durationInFrames={scene.duration}>
          <PhoneScene scene={scene} />
        </Sequence>
      ))}
      <Sequence from={sec(86)} durationInFrames={sec(5)}>
        <BridgeScene />
      </Sequence>
      {scenes.slice(6).map((scene) => (
        <Sequence key={scene.eyebrow} from={scene.from} durationInFrames={scene.duration}>
          <DesktopScene scene={scene} />
        </Sequence>
      ))}
      <Sequence from={sec(126)} durationInFrames={sec(9)}>
        <MaxOutro />
      </Sequence>
      <NarrationTrack />
    </AbsoluteFill>
  );
};
