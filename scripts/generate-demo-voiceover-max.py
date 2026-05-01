import asyncio
from pathlib import Path

import edge_tts


VOICE = "en-US-RogerNeural"
RATE = "+18%"
VOLUME = "+8%"
PITCH = "+2Hz"

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "audio" / "demo-voiceover-max"

SEGMENTS = [
    (
        "01-title.mp3",
        "This is MaslaSolve. AI powered civic reporting, built to turn city complaints into action.",
    ),
    (
        "02-map.mp3",
        "The citizen starts on a live city map. Nearby problems, status, priority, and location are visible instantly.",
    ),
    (
        "03-photo.mp3",
        "Now the report gets real evidence. A photo gives the city team context before anyone even opens the ticket.",
    ),
    (
        "04-duplicates.mp3",
        "MaslaSolve checks for duplicate reports, so the system can group demand instead of flooding the queue.",
    ),
    (
        "05-voice.mp3",
        "Here is the AI moment. The citizen speaks naturally, and MaslaSolve turns that voice into a structured report.",
    ),
    (
        "06-submit.mp3",
        "The location, description, category, and priority are ready. One tap sends a clean report into the system.",
    ),
    (
        "07-tracking.mp3",
        "After submission, citizens can track the issue publicly with evidence, upvotes, comments, and timeline updates.",
    ),
    (
        "08-bridge.mp3",
        "Report. Triage. Assign. Resolve.",
    ),
    (
        "09-dashboard.mp3",
        "On the dashboard, city teams see the whole operation: queues, maps, priority, evidence, status, and official updates.",
    ),
    (
        "10-outro.mp3",
        "MaslaSolve makes city response faster, smarter, and more transparent.",
    ),
]


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    for filename, text in SEGMENTS:
        path = OUT / filename
        communicate = edge_tts.Communicate(
            text=text,
            voice=VOICE,
            rate=RATE,
            volume=VOLUME,
            pitch=PITCH,
        )
        await communicate.save(str(path))
        print(f"wrote {path.relative_to(ROOT)}")


if __name__ == "__main__":
    asyncio.run(main())
