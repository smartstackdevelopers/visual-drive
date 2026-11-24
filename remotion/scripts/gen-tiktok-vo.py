#!/usr/bin/env python3
"""Generate ElevenLabs voiceovers for each TikTok audience.
Produces 6 mp3s (one per beat × 3 audiences) under remotion/public/audio/tiktok/."""
import os, sys, json, time, pathlib, requests

OUT = pathlib.Path("remotion/public/audio/tiktok")
OUT.mkdir(parents=True, exist_ok=True)

VOICE = "JBFqnCBsd6RMkjVDRZzb"  # George — warm UK male
KEY = os.environ["ELEVENLABS_API_KEY"]

# beat scripts mirror copy.ts vo[]
SCRIPTS = {
    "learners": [
        "Learning to drive in the UK? Stop Googling instructors.",
        "Random numbers, no reviews, half of them never even text you back. There's a better way.",
        "Visual Drive. Driving lessons, properly sorted.",
        "Find a verified instructor near you, read real reviews, and book a lesson in minutes.",
        "Then prep for your theory test with the full DVSA question bank, hazard perception, and mock tests.",
        "It's completely free for learners. Join the waitlist now at visualdrive.co.uk.",
    ],
    "instructors": [
        "Driving instructors. Sick of paying commission on every lesson?",
        "The big booking apps take a cut, and your weekends disappear into spreadsheets and admin.",
        "Visual Drive. Built specifically for UK driving instructors.",
        "Zero commission, ever. You keep one hundred percent of what you earn, for just eight ninety-nine a month.",
        "Manage bookings, earnings, mileage, and lesson notes — all in one place, on your phone.",
        "Seven day free trial, no card needed. Join the waitlist at visualdrive.co.uk.",
    ],
    "schools": [
        "Driving school owners. Still running the whole business on WhatsApp groups?",
        "Spreadsheets, missed enquiries, and you've got no real idea who earned what this month.",
        "Visual Drive for Schools. One platform for your whole team.",
        "Manage every instructor, every booking, and school-wide revenue from a single dashboard.",
        "Sell intensive courses, refresher lessons, and Pass Plus packages — fully branded as your school.",
        "Seventy-nine ninety-nine a month, seven day free trial. Join the waitlist at visualdrive.co.uk.",
    ],
}

# tighter speed so each beat fits its window
SETTINGS = {
    "stability": 0.45,
    "similarity_boost": 0.78,
    "style": 0.35,
    "use_speaker_boost": True,
    "speed": 1.1,
}

def synth(text, dest):
    r = requests.post(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        headers={"xi-api-key": KEY, "Content-Type": "application/json"},
        json={"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": SETTINGS},
        timeout=120,
    )
    if not r.ok:
        raise RuntimeError(f"TTS failed: {r.status_code} {r.text[:300]}")
    dest.write_bytes(r.content)
    print(f"  ✓ {dest.name} ({len(r.content)//1024} KB)")

for audience, lines in SCRIPTS.items():
    print(f"\n→ {audience}")
    for i, line in enumerate(lines, 1):
        dest = OUT / f"{audience}-beat{i}.mp3"
        if dest.exists() and dest.stat().st_size > 5000:
            print(f"  · {dest.name} (cached)")
            continue
        synth(line, dest)
        time.sleep(0.35)

print("\nAll voiceovers ready.")
