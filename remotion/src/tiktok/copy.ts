// Audience-specific copy + per-scene VO scripts for the 30s TikTok template.
// Structure: 6 beats over 900 frames @ 30fps.
// Beat 1 Hook        0   - 90    (3.0s)  — pattern interrupt, big question
// Beat 2 Pain        90  - 240   (5.0s)  — agitate the pain
// Beat 3 Reveal      240 - 390   (5.0s)  — Visual Drive logo + promise
// Beat 4 Feature 1   390 - 540   (5.0s)
// Beat 5 Feature 2   540 - 690   (5.0s)
// Beat 6 Proof+CTA   690 - 900   (7.0s)

export type Audience = "learners" | "instructors" | "schools";

export type TikTokCopy = {
  id: Audience;
  accent: string; // hex accent
  hookEyebrow: string;
  hookLine1: string;
  hookLine2: string;
  painLine1: string;
  painLine2: string;
  revealTagline: string;
  feature1Title: string;
  feature1Sub: string;
  feature2Title: string;
  feature2Sub: string;
  proofStat: string;
  proofLabel: string;
  ctaLine: string;
  ctaSub: string;
  // Voiceover script — one paragraph per beat, lengths tuned to fit each beat at ~165 wpm
  vo: [string, string, string, string, string, string];
};

export const COPY: Record<Audience, TikTokCopy> = {
  learners: {
    id: "learners",
    accent: "#3b82f6",
    hookEyebrow: "Learning to drive?",
    hookLine1: "Stop Googling",
    hookLine2: "instructors.",
    painLine1: "Random numbers.",
    painLine2: "No reviews. No reply.",
    revealTagline: "Driving lessons, sorted.",
    feature1Title: "Find an instructor",
    feature1Sub: "Real reviews. Real prices. Book in minutes.",
    feature2Title: "Pass the theory",
    feature2Sub: "Full DVSA bank. Hazard perception. Mock tests.",
    proofStat: "100%",
    proofLabel: "Free for learners",
    ctaLine: "Join the waitlist",
    ctaSub: "visualdrive.co.uk",
    vo: [
      "Learning to drive in the UK? Stop Googling instructors.",
      "Random numbers, no reviews, half of them never even text you back. There's a better way.",
      "Visual Drive. Driving lessons, properly sorted.",
      "Find a verified instructor near you, read real reviews, and book a lesson in minutes.",
      "Then prep for your theory test with the full DVSA question bank, hazard perception, and mock tests.",
      "It's completely free for learners. Join the waitlist now at visualdrive.co.uk.",
    ],
  },
  instructors: {
    id: "instructors",
    accent: "#3b82f6",
    hookEyebrow: "Driving instructors",
    hookLine1: "Sick of paying",
    hookLine2: "commission?",
    painLine1: "Booking apps take a cut.",
    painLine2: "Spreadsheets eat your weekends.",
    revealTagline: "Built for ADIs and PDIs.",
    feature1Title: "Zero commission",
    feature1Sub: "Keep 100% of every lesson. £8.99/month.",
    feature2Title: "All in one app",
    feature2Sub: "Bookings, earnings, mileage, lesson notes.",
    proofStat: "£8.99",
    proofLabel: "/month · 7-day free trial",
    ctaLine: "Join the waitlist",
    ctaSub: "visualdrive.co.uk",
    vo: [
      "Driving instructors. Sick of paying commission on every lesson?",
      "The big booking apps take a cut, and your weekends disappear into spreadsheets and admin.",
      "Visual Drive. Built specifically for UK driving instructors.",
      "Zero commission, ever. You keep one hundred percent of what you earn, for just eight ninety-nine a month.",
      "Manage bookings, earnings, mileage, and lesson notes — all in one place, on your phone.",
      "Seven day free trial, no card needed. Join the waitlist at visualdrive.co.uk.",
    ],
  },
  schools: {
    id: "schools",
    accent: "#3b82f6",
    hookEyebrow: "Driving school owners",
    hookLine1: "Still running",
    hookLine2: "on WhatsApp?",
    painLine1: "Spreadsheets. Group chats.",
    painLine2: "No idea who earned what.",
    revealTagline: "One platform. Whole school.",
    feature1Title: "Manage your team",
    feature1Sub: "All instructors, bookings, revenue in one dashboard.",
    feature2Title: "Sell course packages",
    feature2Sub: "Intensive, refresher, Pass Plus — branded as you.",
    proofStat: "£79.99",
    proofLabel: "/month · 7-day free trial",
    ctaLine: "Join the waitlist",
    ctaSub: "visualdrive.co.uk",
    vo: [
      "Driving school owners. Still running the whole business on WhatsApp groups?",
      "Spreadsheets, missed enquiries, and you've got no real idea who earned what this month.",
      "Visual Drive for Schools. One platform for your whole team.",
      "Manage every instructor, every booking, and school-wide revenue from a single dashboard.",
      "Sell intensive courses, refresher lessons, and Pass Plus packages — fully branded as your school.",
      "Seventy-nine ninety-nine a month, seven day free trial. Join the waitlist at visualdrive.co.uk.",
    ],
  },
};

// Beat schedule (start frame, duration in frames) — total 900f = 30s @ 30fps
export const BEATS = [
  { start: 0, dur: 90 },     // 1 hook
  { start: 90, dur: 150 },   // 2 pain
  { start: 240, dur: 150 },  // 3 reveal
  { start: 390, dur: 150 },  // 4 feature 1
  { start: 540, dur: 150 },  // 5 feature 2
  { start: 690, dur: 210 },  // 6 cta
] as const;
