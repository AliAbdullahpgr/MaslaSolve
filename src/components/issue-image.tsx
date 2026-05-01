import Image from "next/image";
import { type CSSProperties } from "react";
import { MS_TOKENS } from "~/lib/tokens";

export function issuePhotoSrc(issue: {
  status?: string | null;
  photo?: string | null;
  resolvedPhoto?: string | null;
}) {
  return String(issue.status ?? "").toLowerCase() === "resolved" && issue.resolvedPhoto
    ? issue.resolvedPhoto
    : issue.photo;
}

export function IssueImage({
  src,
  alt,
  sizes,
  priority,
  style,
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  style?: CSSProperties;
}) {
  if (!src) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${MS_TOKENS.ink[100]}, ${MS_TOKENS.ink[200]})`,
          ...style,
        }}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      style={{ objectFit: "cover", ...style }}
    />
  );
}
