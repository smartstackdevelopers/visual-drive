import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Tag, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface BlogPost {
  id: string; title: string; slug: string; excerpt: string | null;
  content: string; category: string; cover_image: string | null;
  author_name: string; created_at: string;
}

const STATIC_POSTS: BlogPost[] = [
  {
    id: "s0", title: "Visual Drive Is Live — The UK's New Driving Instructor Platform", slug: "visual-drive-launch",
    excerpt: "We're thrilled to announce the official launch of Visual Drive — a free platform connecting learner drivers with verified instructors across the UK.",
    content: `## 🚀 We're Live!\nToday marks a huge milestone — **Visual Drive** is officially open to learner drivers and driving instructors across the United Kingdom.\n\nWhether you're a first-time learner searching for the perfect instructor, or an ADI looking to grow your business, Visual Drive is built for you.\n\n## What Is Visual Drive?\nVisual Drive is a free platform that connects learner drivers with DVSA-verified driving instructors. We make it easy to:\n\n- **Compare instructors** by price, reviews, availability, and transmission type\n- **Book lessons online** in seconds — no phone calls needed\n- **Track your progress** with a personal student dashboard\n- **Practise for your theory test** with 800+ DVSA-standard questions, mock tests, daily challenges, and a full Highway Code library\n\n## Free for Learners — Always\nVisual Drive is **completely free** for learner drivers. There are no sign-up fees, no booking commissions, and no hidden charges. Everything you need to find an instructor and prepare for your tests is included at no cost.\n\n## Built for Instructors Too\nFor driving instructors, Visual Drive offers a professional profile, booking management, earnings tracking, student progress tools, and lesson plan templates — all for just **£8.99/month** after a free trial.\n\nInstructors can:\n- Get discovered by local learners searching by postcode\n- Manage their availability and bookings in one place\n- Track earnings and download invoices\n- Share a professional profile link on social media\n- Receive booking notifications and messages from students\n\n## Why We Built This\nFinding a good driving instructor in the UK has always been harder than it should be. Learners rely on word-of-mouth, outdated directories, or cold-calling instructors who may not have availability.\n\nWe wanted to change that. Visual Drive gives learners the information they need to make an informed choice — real reviews, transparent pricing, live availability — and gives instructors a modern platform to manage and grow their business.\n\n## What's Next?\nThis is just the beginning. We have exciting features planned:\n\n- **Mobile app** for iOS and Android\n- **Instant booking** with real-time calendar sync\n- **Video lesson recaps** and dashcam integration\n- **Advanced analytics** for instructors\n- **Community features** including forums and study groups\n\n## Get Started Today\nIf you're a learner, [find an instructor near you](/find-instructors) and book your first lesson.\n\nIf you're an instructor, [create your free profile](/register) and start getting discovered by local learners.\n\nWelcome to Visual Drive. Let's get you on the road. 🚗`,
    category: "news", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-04-10",
  },
  {
    id: "s1", title: "10 Tips to Pass Your Driving Test First Time", slug: "pass-first-time",
    excerpt: "Expert advice from top-rated instructors on how to ace your practical driving test on your first attempt.",
    content: `## 1. Know Your Test Routes\nFamiliarise yourself with common test routes around your local test centre. Your instructor can help you practise these regularly so nothing feels unfamiliar on the day.\n\n## 2. Master the Manoeuvres\nPractise parallel parking, bay parking, and pulling up on the right until they become second nature. The examiner will ask you to do at least one.\n\n## 3. Use the MSPSL Routine\nMirror, Signal, Position, Speed, Look — this routine should be automatic at every junction, roundabout, and hazard.\n\n## 4. Check Your Mirrors Regularly\nExaminers watch your eyes. Make sure you're checking your interior and side mirrors frequently, not just before manoeuvres.\n\n## 5. Stay Calm at Junctions\nDon't rush. It's better to wait for a safe gap than to pull out too early. You won't fail for being cautious.\n\n## 6. Follow the Speed Limit\nKnow the speed limits for different road types. Driving too slowly can be marked as a fault, just as speeding can.\n\n## 7. Listen Carefully to Instructions\nThe examiner will give clear directions. If you're unsure, it's OK to ask them to repeat. A wrong turn isn't a fail.\n\n## 8. Practice the Independent Driving Section\nYou'll need to follow a sat-nav or road signs for about 20 minutes. Practise navigating independently during lessons.\n\n## 9. Take a Mock Test\nAsk your instructor for a full mock test under exam conditions. This helps you understand the pressure and timing.\n\n## 10. Get a Good Night's Sleep\nArrive well-rested and fed. Fatigue affects concentration and reaction times — both critical for safe driving.`,
    category: "test-prep", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-03-01",
  },
  {
    id: "s2", title: "Understanding Roundabouts: A Complete Guide", slug: "roundabouts-guide",
    excerpt: "Roundabouts are one of the trickiest parts of learning to drive. Here's everything you need to know.",
    content: `## Why Roundabouts Feel Tricky\nRoundabouts combine multiple driving skills at once: observation, signalling, lane discipline, and timing. It's normal to find them challenging at first.\n\n## The Basic Rule\nTraffic on the roundabout has priority. Always give way to vehicles coming from your right (in the UK).\n\n## Approaching a Roundabout\n1. **Check mirrors** — interior then right-side mirror\n2. **Signal** — indicate left for first exit, no signal for straight, right for third+ exit\n3. **Position** — left lane for left/straight, right lane for right exits\n4. **Adjust speed** — slow down and be prepared to stop\n\n## On the Roundabout\n- Stay in your lane\n- Check mirrors before changing lanes\n- Signal left before your exit\n- Watch for pedestrians at exits\n\n## Mini Roundabouts\nTreat them the same as large roundabouts but remember you can drive over the painted circle if needed for larger vehicles.\n\n## Common Mistakes\n- Not checking mirrors before exiting\n- Signalling too late\n- Choosing the wrong lane\n- Stopping unnecessarily when the roundabout is clear\n\n## Practice Tips\nAsk your instructor to find roundabouts of varying sizes. Start with quiet ones and build up to multi-lane roundabouts during busy times.`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-20",
  },
  {
    id: "s3", title: "Highway Code 2026: Key Changes You Need to Know", slug: "highway-code-2026",
    excerpt: "Stay up to date with the latest Highway Code changes that could affect your theory and practical tests.",
    content: `## The Hierarchy of Road Users\nThe updated Highway Code establishes a clear hierarchy: those who can cause the most harm bear the greatest responsibility. This means drivers must give way to pedestrians, cyclists, and horse riders in more situations.\n\n## Key Changes for 2026\n\n### Pedestrian Priority at Junctions\nDrivers must now give way to pedestrians waiting to cross at junctions you are turning into. This is a significant change from previous guidance.\n\n### Cyclist Positioning\nCyclists are advised to ride in the centre of the lane in certain situations, particularly on quieter roads, at junctions, and in slow-moving traffic.\n\n### Passing Distances\nWhen overtaking cyclists, drivers should leave at least 1.5 metres at speeds up to 30mph, and more at higher speeds.\n\n### The Dutch Reach\nDrivers and passengers should open car doors using the hand furthest from the door handle, forcing you to look over your shoulder for cyclists.\n\n### Electric Vehicle Charging\nNew rules cover how to safely charge electric vehicles and avoid creating trip hazards with cables on pavements.\n\n## How This Affects Your Theory Test\nExpect questions on the hierarchy of road users and pedestrian priority rules. Review the updated Highway Code thoroughly before your test.\n\n## Study Resources\nUse the Highway Code Library in your Visual Drive dashboard to search for any rule, sign, or road marking.`,
    category: "highway-code", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-15",
  },
  {
    id: "s4", title: "Manual vs Automatic: Which Should You Learn?", slug: "manual-vs-automatic",
    excerpt: "Pros and cons of learning in a manual or automatic car, and how it affects your licence.",
    content: `## The Licence Difference\nThis is the most important factor: a **manual licence** lets you drive both manual and automatic cars. An **automatic licence** only covers automatics.\n\n## Pros of Learning Manual\n- Full licence flexibility — drive any car\n- Often cheaper second-hand cars available\n- Better understanding of how a car works\n- More control in certain driving situations\n\n## Pros of Learning Automatic\n- Easier to learn — no clutch control or stalling\n- Can focus more on road awareness\n- Typically fewer lessons needed\n- Growing market — most EVs are automatic\n\n## Cost Comparison\nAutomatic lessons can be slightly more expensive (£2–5 per hour more), but you may need fewer total lessons, potentially saving money overall.\n\n## The Electric Car Factor\nWith the UK's push toward electric vehicles, almost all new EVs are automatic. If you plan to drive electric, an automatic licence is perfectly practical.\n\n## Our Recommendation\nIf you're unsure, try a manual lesson first. If clutch control is causing you significant stress after 5–10 lessons, switching to automatic could save you time, money, and frustration.\n\n## Finding the Right Instructor\nUse Visual Drive's search filters to find instructors who teach your preferred transmission type. You can compare prices, read reviews, and book instantly.`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-10",
  },
  {
    id: "s5", title: "Parallel Parking: Step-by-Step Masterclass", slug: "parallel-parking",
    excerpt: "Break down the parallel parking manoeuvre into simple, repeatable steps you can practice every lesson.",
    content: `## Why Parallel Parking Matters\nIt's one of the manoeuvres the examiner may ask you to perform during your test. Even if it's not chosen, it's a skill you'll use regularly as a qualified driver.\n\n## The Step-by-Step Method\n\n### Step 1: Position Your Car\nPull up alongside the car you want to park behind, about half a metre away. Your mirrors should be roughly level.\n\n### Step 2: Check All Around\nCheck all mirrors and blind spots. Make sure it's safe to begin the manoeuvre.\n\n### Step 3: Reverse and Turn\nBegin reversing slowly. When your rear bumper is level with the other car's bumper, turn the steering wheel fully towards the kerb.\n\n### Step 4: Straighten Up\nWhen your car is at about a 45-degree angle to the kerb, straighten the wheel.\n\n### Step 5: Final Turn\nWhen your nearside front is level with the rear of the parked car, turn the wheel fully away from the kerb to bring the front in.\n\n### Step 6: Straighten and Adjust\nStraighten the wheel when parallel. Adjust forward or back to centre yourself in the space.\n\n## Common Mistakes\n- Starting too far from the parked car\n- Turning the wheel too early or late\n- Not checking mirrors throughout\n- Rushing the manoeuvre\n\n## Practice Tips\nUse empty car parks to practice with cones before attempting on real streets. Slow is smooth, smooth is fast.`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-05",
  },
  {
    id: "s6", title: "How to Manage Test Day Nerves", slug: "test-day-nerves",
    excerpt: "Practical strategies for staying calm and focused during your practical driving test.",
    content: `## It's Normal to Be Nervous\nAlmost every learner feels anxious before their test. A little nervousness can actually sharpen your focus — the key is not letting it overwhelm you.\n\n## Before Test Day\n\n### Prepare Thoroughly\nThe best antidote to nerves is preparation. Make sure you've had enough lessons, practised all manoeuvres, and completed at least one mock test.\n\n### Visualise Success\nSpend a few minutes each day visualising yourself driving calmly and confidently during the test. Mental rehearsal genuinely helps.\n\n### Get Your Documents Ready\nHave your provisional licence, theory test certificate, and any other required documents ready the night before.\n\n## On the Day\n\n### Eat and Hydrate\nHave a proper meal and drink water. Low blood sugar makes anxiety worse.\n\n### Arrive Early\nGive yourself plenty of time to get to the test centre. Rushing will spike your adrenaline.\n\n### Breathing Technique\nTry the 4-7-8 method: breathe in for 4 seconds, hold for 7, exhale for 8. Repeat three times. This activates your parasympathetic nervous system.\n\n### Talk to Your Examiner\nRemember, they want you to pass. A brief, friendly exchange can help you relax.\n\n## During the Test\n\n### Take Your Time\nThere's no rush. Pause at junctions, take a moment before manoeuvres.\n\n### Forget Mistakes\nIf you think you've made an error, move on. Minor faults don't fail you, and dwelling on mistakes causes more mistakes.\n\n### Focus on the Next Instruction\nDon't think about the whole test — just focus on the next thing the examiner asks.\n\n## After the Test\nRegardless of the result, you've been brave enough to try. If you don't pass, your examiner will tell you exactly what to work on. Most people pass within 2–3 attempts.`,
    category: "test-prep", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-28",
  },
  {
    id: "s7", title: "Motorway Driving: What Learners Need to Know", slug: "motorway-driving",
    excerpt: "Since 2018, learners can take motorway lessons. Here's what to expect and how to stay safe at speed.",
    content: `## Can Learners Drive on Motorways?\nYes! Since June 2018, learner drivers in England, Scotland, and Wales can take lessons on motorways — but only with an approved driving instructor (ADI) in a dual-controlled car.\n\n## Why Motorway Lessons Matter\nMotorways account for some of the fastest roads in the UK. Getting experience before you pass means you'll be safer and more confident as a new driver.\n\n## Key Skills You'll Learn\n\n### Joining the Motorway\n- Use the slip road to build speed and match the flow of traffic\n- Check mirrors and blind spots before merging\n- Signal right to show your intention\n- Find a safe gap in lane one\n\n### Lane Discipline\n- Stay in the left lane unless overtaking\n- Only use the middle and right lanes to pass slower traffic\n- Return to the left when safe to do so\n\n### Maintaining Safe Distances\nAt 70mph, you need at least a **two-second gap** from the car ahead. In wet conditions, double this to four seconds.\n\n### Leaving the Motorway\n- Watch for countdown markers (300, 200, 100 yards)\n- Signal left in good time\n- Don't slow down until you're on the slip road\n- Check your speedometer — you'll feel slower than you are after motorway speeds\n\n## Motorway Rules to Remember\n- The speed limit is 70mph unless signs say otherwise\n- Hard shoulders are for emergencies only (unless it's a smart motorway)\n- No stopping, reversing, or U-turns on motorways\n- Use hazard lights if you have to slow down suddenly\n\n## Smart Motorways\nSmart motorways use technology to manage traffic flow. Look out for:\n- Variable speed limits on overhead gantries\n- Red X signs meaning a lane is closed\n- Emergency refuge areas instead of hard shoulders\n\n## Tips for Your First Motorway Lesson\n- Stay calm — your instructor has dual controls\n- Focus on mirrors and observation\n- Don't grip the wheel too tight\n- Trust the process — it gets easier quickly`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-20",
  },
  {
    id: "s8", title: "Night Driving Tips for New Drivers", slug: "night-driving",
    excerpt: "Driving after dark brings unique challenges. Learn how to handle reduced visibility and glare safely.",
    content: `## Why Night Driving Is Different\nReduced visibility, glare from headlights, and tiredness all make driving at night more challenging. Around 40% of collisions happen in the dark, despite less traffic.\n\n## Before You Drive\n\n### Check Your Lights\nMake sure all headlights, tail lights, brake lights, and indicators are working. Clean them regularly — dirt reduces brightness significantly.\n\n### Clean Your Windscreen\nA dirty windscreen scatters light and increases glare. Clean both inside and outside before driving at night.\n\n### Adjust Your Mirrors\nMost interior mirrors have a night setting (a small tab underneath) that reduces glare from cars behind you.\n\n## On the Road\n\n### Use the Right Lights\n- **Dipped headlights** in built-up areas and when following traffic\n- **Full beam** on unlit roads with no traffic ahead\n- Switch back to dipped when you see oncoming cars or are following another vehicle\n\n### Dealing with Glare\n- Don't look directly at oncoming headlights\n- Focus on the left-hand edge of the road\n- Slow down if visibility is reduced\n- If a car behind has bright lights, adjust your mirror\n\n### Speed and Distance\n- Reduce your speed — you can't see as far\n- Only drive as fast as you can stop within the distance your headlights illuminate\n- Increase following distances\n\n### Watch for Hazards\n- Pedestrians in dark clothing are hard to spot\n- Cyclists may have poor lights\n- Animals are more active at night\n- Look for reflective eyes at the roadside\n\n## Fatigue\n- The most dangerous hours are 2am–6am and 2pm–4pm\n- If you feel drowsy, stop somewhere safe\n- Open a window and have a caffeinated drink, then nap for 15 minutes\n- Never rely on loud music or cold air — they don't work\n\n## Practice Tips\nAsk your instructor for some evening lessons, especially in winter when it gets dark early. Build up gradually from well-lit roads to country lanes.`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-15",
  },
  {
    id: "s9", title: "How Many Lessons Do You Actually Need?", slug: "how-many-lessons",
    excerpt: "The DVSA recommends 47 hours of professional tuition. But how many lessons will YOU need? We break it down.",
    content: `## The DVSA Recommendation\nThe Driver and Vehicle Standards Agency (DVSA) says the average learner needs **47 hours of professional lessons** plus **20 hours of private practice** to reach test standard.\n\n## But Everyone Is Different\nSome people pass in 20 hours. Others need 60+. Several factors affect how quickly you learn:\n\n### Age\nYounger learners (17–19) typically learn faster due to neuroplasticity. Older learners may take longer but often have better road awareness.\n\n### Prior Experience\nIf you've driven abroad, had lessons before, or practised in car parks, you'll likely need fewer lessons.\n\n### Lesson Frequency\n- **1 lesson per week**: Skills fade between sessions, so you spend time re-learning\n- **2 lessons per week**: The sweet spot for most learners — consistent progress\n- **Intensive courses** (4–6 hours/day): Fast but can be mentally exhausting\n\n### Private Practice\nRegular practice with a friend or family member (on a provisional licence with a qualified supervisor) dramatically reduces the number of professional lessons needed.\n\n## Cost Planning\nAt an average of **£35–45 per hour**, here's what to budget:\n\n- **Fast learner** (25 hours): £875 – £1,125\n- **Average learner** (40 hours): £1,400 – £1,800\n- **Slower learner** (55 hours): £1,925 – £2,475\n\nMany instructors offer block booking discounts — check their Visual Drive profile for deals.\n\n## How to Speed Up Your Learning\n1. **Practice between lessons** — even 30 minutes helps\n2. **Book 2-hour lessons** — you achieve more per session\n3. **Study theory alongside** — understanding rules helps practical skills\n4. **Don't take long breaks** — consistency is key\n5. **Be honest with your instructor** — tell them what you find difficult\n\n## When Are You Ready for Your Test?\nYour instructor will guide you, but good signs include:\n- Consistently driving safely without instructor intervention\n- Comfortable with all manoeuvres\n- Passing mock tests\n- Able to drive independently following a sat-nav`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-10",
  },
  {
    id: "s10", title: "Theory Test 2026: Everything You Need to Know", slug: "theory-test-guide",
    excerpt: "A complete guide to the UK theory test — format, pass mark, booking, and the best way to revise.",
    content: `## What Is the Theory Test?\nThe UK driving theory test has two parts: **multiple choice questions** and **hazard perception**. You must pass both parts in the same sitting to get your theory test certificate.\n\n## Test Format\n\n### Part 1: Multiple Choice\n- **50 questions** from a bank of over 700\n- **57 minutes** to complete\n- **Pass mark: 43 out of 50**\n- Questions cover 14 categories including road signs, safety, and vehicle handling\n\n### Part 2: Hazard Perception\n- **14 video clips** of real driving scenarios\n- Each clip contains **one developing hazard** (one clip has two)\n- Score points by clicking when you spot the hazard developing\n- **Pass mark: 44 out of 75**\n- Don't click too many times — the system detects cheating patterns\n\n## How to Book\n1. Visit the official GOV.UK website\n2. You'll need your provisional licence number\n3. Choose your test centre and preferred date\n4. Cost: **£23** (2026 rate)\n5. You can book up to 6 months in advance\n\n## How to Revise\n\n### Use Visual Drive's Free Theory Practice\nOur platform has **800+ questions** across all 14 categories, with:\n- Mock tests under timed conditions\n- Daily challenges to build streaks\n- Speed rounds for quick revision\n- Detailed explanations for every answer\n- Exam readiness score to track your progress\n\n### Study the Highway Code\nUse our searchable Highway Code Library to look up any rule, sign, or road marking.\n\n### Practice Hazard Perception\nWatch clips and practice clicking at the right time. Focus on:\n- Pedestrians stepping into the road\n- Vehicles pulling out\n- Road layout changes\n- Weather and visibility changes\n\n## Tips for Test Day\n- Arrive 15 minutes early with your provisional licence\n- You'll get a short tutorial before each section\n- Read each question carefully — some have more than one correct answer\n- For hazard perception, click as soon as you see the hazard developing, not when it's fully dangerous\n\n## After You Pass\nYour theory test certificate is valid for **2 years**. You must pass your practical test within this period, or you'll need to retake the theory.`,
    category: "test-prep", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-05",
  },
  {
    id: "s11", title: "What Happens on Your First Driving Lesson?", slug: "first-lesson",
    excerpt: "Nervous about lesson one? Here's exactly what to expect, from cockpit drill to moving off.",
    content: `## Before the Lesson\nYour instructor will pick you up from your chosen location. They'll be friendly and reassuring — they teach beginners every day!\n\n## The Cockpit Drill\nBefore driving, your instructor will teach you the cockpit drill — adjusting everything for comfort and safety:\n\n### D — Doors\nMake sure all doors are properly closed and locked.\n\n### S — Seat\nAdjust your seat so you can reach the pedals comfortably. You should be able to fully depress the clutch with a slight bend in your knee.\n\n### S — Steering\nYour hands should rest at the 10 and 2 (or 9 and 3) position with elbows slightly bent.\n\n### M — Mirrors\nAdjust your interior mirror and both side mirrors. You should see the road behind and to the sides.\n\n### S — Seatbelt\nAlways put your seatbelt on before starting the engine.\n\n## The Controls\nYour instructor will explain:\n- **Clutch** (left pedal) — controls the connection between engine and wheels\n- **Brake** (middle pedal) — slows and stops the car\n- **Accelerator** (right pedal) — makes the car go faster\n- **Gear stick** — changes gears (in a manual)\n- **Handbrake** — keeps the car stationary\n- **Indicators** — signal your intentions\n\n## Moving Off\nYou'll learn the basic steps:\n1. Press the clutch down fully\n2. Select first gear\n3. Set a little gas (about 1,500 revs)\n4. Slowly bring the clutch up to the biting point\n5. Check mirrors and blind spot\n6. Release the handbrake\n7. Gently let the clutch up while pressing the accelerator\n\n## What You'll Actually Do\nMost first lessons take place on quiet residential streets. You'll practice:\n- Moving off and stopping\n- Steering in a straight line\n- Turning left and right\n- Using mirrors\n\n## Don't Worry About...\n- Stalling — everyone does it, especially at first\n- Being slow — your instructor will guide you\n- Other traffic — your instructor has dual controls\n- Looking silly — you're learning, and that's brilliant\n\n## After Your Lesson\nYour instructor will recap what you covered and what to focus on next. Many instructors give homework, like watching junction approach videos or reading Highway Code sections.`,
    category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2025-12-28",
  },
  {
    id: "s12", title: "Road Signs Every Learner Must Know", slug: "road-signs-guide",
    excerpt: "From speed limits to warning signs — the essential road signs that come up in theory and practical tests.",
    content: `## Why Road Signs Matter\nRoad signs give you vital information about the road ahead. Knowing them is essential for both your theory test and safe driving.\n\n## Sign Shapes and Colours\n\n### Circles Give Orders\n- **Red circle** = prohibition (don't do this)\n- **Blue circle** = mandatory instruction (you must do this)\n\n### Triangles Warn\n- **Red triangle** = warning of a hazard ahead\n\n### Rectangles Inform\n- **Blue rectangles** = motorway information\n- **Green rectangles** = primary route directions\n- **White rectangles** = local directions and supplementary info\n\n## Essential Signs to Know\n\n### Speed Limits\n- **30mph** — red circle with number (often in built-up areas)\n- **National speed limit** — white circle with diagonal black stripe\n  - Single carriageway: 60mph\n  - Dual carriageway/motorway: 70mph\n\n### Stop and Give Way\n- **STOP sign** — red octagon; you must stop completely\n- **Give way** — inverted red triangle; prepare to stop if needed\n\n### No Entry and One Way\n- **No entry** — red circle with white horizontal bar\n- **One way** — blue rectangle with white arrow\n\n### Roundabout Signs\n- Blue circle with white arrows showing direction of traffic flow\n- Often accompanied by directional information signs\n\n### Warning Signs\n- **Bend ahead** — curve arrow in red triangle\n- **Crossroads** — cross shape in red triangle\n- **Pedestrian crossing** — two figures in red triangle\n- **Road narrows** — narrowing lines in red triangle\n- **Slippery road** — car skidding in red triangle\n\n### Parking and Waiting\n- **No waiting** — red circle with single cross on blue\n- **No stopping** — red circle with double cross on blue\n- **Parking** — blue square with white P\n\n## Tips for Learning Signs\n1. Use the Visual Drive Highway Code Library to search any sign\n2. Practice with our theory question bank — signs are heavily tested\n3. Pay attention to signs during your lessons\n4. Group similar signs together when revising\n5. Understand the logic — once you know shapes and colours mean types, you can figure out unfamiliar signs\n\n## Common Theory Test Traps\n- Confusing **no waiting** with **no stopping**\n- Mixing up **national speed limit** values for single vs dual carriageway\n- Not recognising motorway-specific signs\n- Forgetting what **brown signs** mean (tourist attractions)`,
    category: "highway-code", cover_image: null, author_name: "Visual Drive Team", created_at: "2025-12-20",
  },
];

const BlogDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Try DB first
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (data) {
        setPost(data);
      } else {
        // Fallback to static
        const found = STATIC_POSTS.find((p) => p.slug === slug);
        setPost(found || null);
      }
      setLoading(false);
    };
    load();
  }, [slug]);

  useEffect(() => {
    if (post) document.title = `${post.title} | Visual Drive Blog`;
    return () => { document.title = "Visual Drive — Find Your Perfect Driving Instructor"; };
  }, [post]);

  const CATEGORIES: Record<string, string> = {
    news: "News",
    tips: "Driving Tips",
    "test-prep": "Test Prep",
    "highway-code": "Highway Code",
  };

  const CATEGORY_COLORS: Record<string, string> = {
    tips: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    "test-prep": "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    "highway-code": "bg-amber-500/10 text-amber-600 border-amber-500/20",
  };

  // Simple markdown-like rendering for content
  const renderContent = (content: string) => {
    return content.split("\n").map((line, i) => {
      if (line.startsWith("## ")) {
        return <h2 key={i} className="font-display text-xl sm:text-2xl font-bold mt-8 mb-3">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("### ")) {
        return <h3 key={i} className="font-display text-lg sm:text-xl font-semibold mt-6 mb-2">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("- ")) {
        return (
          <li key={i} className="text-sm sm:text-base text-muted-foreground leading-relaxed ml-4 list-disc">
            {renderInline(line.replace("- ", ""))}
          </li>
        );
      }
      if (/^\d+\.\s/.test(line)) {
        return (
          <li key={i} className="text-sm sm:text-base text-muted-foreground leading-relaxed ml-4 list-decimal">
            {renderInline(line.replace(/^\d+\.\s/, ""))}
          </li>
        );
      }
      if (line.trim() === "") return <div key={i} className="h-2" />;
      return <p key={i} className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-2">{renderInline(line)}</p>;
    });
  };

  const renderInline = (text: string) => {
    // Handle **bold**
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="text-foreground font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <div className="animate-pulse text-muted-foreground">Loading article...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <p className="text-muted-foreground">Article not found.</p>
          <Button asChild><Link to="/blog">Back to Blog</Link></Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Header */}
        <section className="pt-24 pb-8 sm:pt-32 sm:pb-12 bg-gradient-to-b from-primary/5 to-transparent border-b border-border/50">
          <div className="container px-4 max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
              <Button variant="ghost" size="sm" className="text-muted-foreground mb-6 -ml-2" asChild>
                <Link to="/blog"><ArrowLeft className="h-3.5 w-3.5 mr-1.5" /> Back to Blog</Link>
              </Button>

              <div className="flex items-center gap-3 mb-4">
                <Badge variant="outline" className={`text-[10px] border ${CATEGORY_COLORS[post.category] || ""}`}>
                  {CATEGORIES[post.category] || post.category}
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(post.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight mb-4">{post.title}</h1>
              {post.excerpt && (
                <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">{post.excerpt}</p>
              )}

              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-border/50">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm font-medium">{post.author_name}</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Content */}
        <section className="py-8 sm:py-14">
          <div className="container px-4 max-w-3xl">
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="prose-like"
            >
              {renderContent(post.content)}
            </motion.article>

            {/* Back to blog */}
            <div className="mt-12 pt-8 border-t border-border/50 flex justify-center">
              <Button variant="outline" size="lg" asChild>
                <Link to="/blog"><ArrowLeft className="h-4 w-4 mr-2" /> Back to all articles</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BlogDetail;
