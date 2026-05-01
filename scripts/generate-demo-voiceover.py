import asyncio
from pathlib import Path

import edge_tts


VOICE = "en-US-GuyNeural"
RATE = "+2%"
VOLUME = "+0%"

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "audio" / "demo-voiceover"

SEGMENTS = [
    (
        "01-title.mp3",
        "MaslaSolve. AI powered civic issue reporting.",
    ),
    (
        "02-map.mp3",
        "Residents begin on a live city map. They can see nearby issues, public status badges, and a clear button to report a new problem.",
    ),
    (
        "03-photo.mp3",
        "The report starts with photo evidence. A picture gives the city team better context than a vague message or phone call.",
    ),
    (
        "04-duplicates.mp3",
        "Before creating another complaint, MaslaSolve checks for similar issues. Citizens can upvote an existing report instead of duplicating work.",
    ),
    (
        "05-voice.mp3",
        "The strongest AI feature is voice reporting. A citizen can speak naturally, and the system transcribes the report, detects useful details, and prepares it for triage.",
    ),
    (
        "06-submit.mp3",
        "After the location and description are confirmed, the issue becomes a structured public record that city teams can act on.",
    ),
    (
        "07-tracking.mp3",
        "Citizens can follow progress from the detail page. Evidence, map context, votes, comments, and timeline updates stay together.",
    ),
    (
        "08-bridge.mp3",
        "Report, triage, assign, update.",
    ),
    (
        "09-dashboard.mp3",
        "On the operations dashboard, staff can filter the queue, inspect map clusters, review photo evidence, update status, and post official responses.",
    ),
    (
        "10-outro.mp3",
        "MaslaSolve helps cities report faster, prioritize smarter, and keep citizens informed.",
    ),
]


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    for filename, text in SEGMENTS:
        path = OUT / filename
        communicate = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE, volume=VOLUME)
        await communicate.save(str(path))
        print(f"wrote {path.relative_to(ROOT)}")


if __name__ == "__main__":
    asyncio.run(main())
