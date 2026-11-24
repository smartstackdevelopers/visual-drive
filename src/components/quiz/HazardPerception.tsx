import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, ArrowLeft, AlertTriangle, CheckCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface Hazard {
  time: number;
  description: string;
  points: number;
  // Position & animation for the SVG element
  element: "pedestrian" | "cyclist" | "car-door" | "vehicle" | "horse" | "tractor" | "bus" | "ambulance" | "child" | "debris" | "motorcycle";
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface HazardScenario {
  id: number;
  title: string;
  description: string;
  scene: "residential" | "country" | "urban" | "motorway" | "school" | "roundabout";
  hazards: Hazard[];
  duration: number;
}

const SCENARIOS: HazardScenario[] = [
  {
    id: 1, title: "Residential Street", description: "Driving along a residential street with parked cars",
    scene: "residential",
    hazards: [
      { time: 3, description: "Child running from behind parked car", points: 5, element: "child", startX: 20, startY: 75, endX: 55, endY: 55 },
      { time: 7, description: "Car door opening ahead", points: 3, element: "car-door", startX: 65, startY: 65, endX: 65, endY: 65 },
      { time: 12, description: "Cyclist emerging from side road", points: 4, element: "cyclist", startX: 85, startY: 30, endX: 50, endY: 55 },
    ],
    duration: 15,
  },
  {
    id: 2, title: "Country Road", description: "Narrow country road with bends ahead",
    scene: "country",
    hazards: [
      { time: 4, description: "Horse rider around the bend", points: 5, element: "horse", startX: 80, startY: 35, endX: 55, endY: 50 },
      { time: 8, description: "Tractor pulling out of field", points: 4, element: "tractor", startX: 15, startY: 40, endX: 45, endY: 50 },
      { time: 13, description: "Debris on the road surface", points: 3, element: "debris", startX: 50, startY: 60, endX: 50, endY: 60 },
    ],
    duration: 15,
  },
  {
    id: 3, title: "Urban Junction", description: "Approaching a busy urban junction",
    scene: "urban",
    hazards: [
      { time: 2, description: "Pedestrian crossing on red", points: 5, element: "pedestrian", startX: 15, startY: 45, endX: 60, endY: 55 },
      { time: 6, description: "Motorcycle filtering through traffic", points: 4, element: "motorcycle", startX: 85, startY: 50, endX: 40, endY: 55 },
      { time: 10, description: "Bus pulling out from stop", points: 3, element: "bus", startX: 75, startY: 40, endX: 50, endY: 50 },
      { time: 14, description: "Ambulance approaching with sirens", points: 5, element: "ambulance", startX: 50, startY: 10, endX: 50, endY: 45 },
    ],
    duration: 16,
  },
  {
    id: 4, title: "Motorway", description: "Driving on the motorway in moderate traffic",
    scene: "motorway",
    hazards: [
      { time: 3, description: "Vehicle ahead braking suddenly", points: 5, element: "vehicle", startX: 50, startY: 30, endX: 50, endY: 45 },
      { time: 7, description: "Debris on the carriageway", points: 4, element: "debris", startX: 40, startY: 50, endX: 40, endY: 50 },
      { time: 11, description: "Vehicle merging without looking", points: 5, element: "vehicle", startX: 80, startY: 35, endX: 55, endY: 50 },
    ],
    duration: 14,
  },
  {
    id: 5, title: "School Zone", description: "Driving past a school during pickup time",
    scene: "school",
    hazards: [
      { time: 2, description: "Children running across the road", points: 5, element: "child", startX: 20, startY: 40, endX: 65, endY: 55 },
      { time: 5, description: "Ice cream van stopping suddenly", points: 3, element: "vehicle", startX: 70, startY: 35, endX: 70, endY: 50 },
      { time: 9, description: "Parent opening car door into traffic", points: 4, element: "car-door", startX: 30, startY: 55, endX: 30, endY: 55 },
      { time: 12, description: "Lollipop person stepping out", points: 5, element: "pedestrian", startX: 55, startY: 35, endX: 55, endY: 55 },
    ],
    duration: 15,
  },
  {
    id: 6, title: "Roundabout Approach", description: "Approaching a multi-lane roundabout",
    scene: "roundabout",
    hazards: [
      { time: 3, description: "Vehicle cutting across lanes", points: 4, element: "vehicle", startX: 70, startY: 30, endX: 40, endY: 55 },
      { time: 6, description: "Cyclist in your blind spot", points: 5, element: "cyclist", startX: 35, startY: 60, endX: 50, endY: 50 },
      { time: 10, description: "Emergency vehicle approaching", points: 5, element: "ambulance", startX: 50, startY: 10, endX: 50, endY: 40 },
    ],
    duration: 13,
  },
  // ─── 8 NEW SCENARIOS ───
  {
    id: 7, title: "Dual Carriageway", description: "Driving on a busy dual carriageway",
    scene: "motorway",
    hazards: [
      { time: 3, description: "Vehicle swerving into your lane", points: 5, element: "vehicle", startX: 60, startY: 30, endX: 45, endY: 50 },
      { time: 8, description: "Motorcycle overtaking at speed", points: 4, element: "motorcycle", startX: 20, startY: 55, endX: 60, endY: 40 },
    ],
    duration: 12,
  },
  {
    id: 8, title: "Suburban Road", description: "Quiet suburban road with driveways",
    scene: "residential",
    hazards: [
      { time: 3, description: "Car reversing out of driveway", points: 5, element: "vehicle", startX: 25, startY: 50, endX: 45, endY: 55 },
      { time: 7, description: "Dog running into the road", points: 4, element: "child", startX: 70, startY: 70, endX: 50, endY: 55 },
      { time: 11, description: "Cyclist turning without signalling", points: 3, element: "cyclist", startX: 50, startY: 35, endX: 30, endY: 50 },
    ],
    duration: 14,
  },
  {
    id: 9, title: "High Street", description: "Busy high street with shops and pedestrians",
    scene: "urban",
    hazards: [
      { time: 2, description: "Pedestrian stepping off kerb looking at phone", points: 5, element: "pedestrian", startX: 25, startY: 40, endX: 50, endY: 55 },
      { time: 6, description: "Delivery van double-parked", points: 3, element: "bus", startX: 65, startY: 45, endX: 65, endY: 50 },
      { time: 10, description: "Child chasing ball into road", points: 5, element: "child", startX: 75, startY: 65, endX: 50, endY: 55 },
    ],
    duration: 13,
  },
  {
    id: 10, title: "Country Lane", description: "Single-track country lane with passing places",
    scene: "country",
    hazards: [
      { time: 3, description: "Oncoming vehicle on narrow road", points: 5, element: "vehicle", startX: 50, startY: 25, endX: 50, endY: 50 },
      { time: 8, description: "Horse and rider ahead", points: 4, element: "horse", startX: 45, startY: 35, endX: 45, endY: 50 },
    ],
    duration: 11,
  },
  {
    id: 11, title: "Town Centre", description: "Navigating through a busy town centre",
    scene: "urban",
    hazards: [
      { time: 2, description: "Bus stopping suddenly ahead", points: 4, element: "bus", startX: 50, startY: 30, endX: 50, endY: 48 },
      { time: 5, description: "Pedestrians crossing at lights", points: 5, element: "pedestrian", startX: 30, startY: 45, endX: 60, endY: 50 },
      { time: 9, description: "Cyclist weaving between cars", points: 4, element: "cyclist", startX: 70, startY: 55, endX: 40, endY: 50 },
      { time: 13, description: "Ambulance approaching from behind", points: 5, element: "ambulance", startX: 50, startY: 80, endX: 50, endY: 45 },
    ],
    duration: 16,
  },
  {
    id: 12, title: "Motorway Roadworks", description: "Passing through motorway roadworks with cones",
    scene: "motorway",
    hazards: [
      { time: 3, description: "Worker stepping near carriageway", points: 5, element: "pedestrian", startX: 30, startY: 40, endX: 40, endY: 50 },
      { time: 7, description: "Vehicle ahead not slowing for limit", points: 4, element: "vehicle", startX: 55, startY: 25, endX: 55, endY: 45 },
      { time: 11, description: "Lane narrowing suddenly", points: 3, element: "debris", startX: 60, startY: 50, endX: 50, endY: 55 },
    ],
    duration: 14,
  },
  {
    id: 13, title: "Village Road", description: "Driving through a quiet village",
    scene: "residential",
    hazards: [
      { time: 4, description: "Elderly pedestrian crossing slowly", points: 5, element: "pedestrian", startX: 20, startY: 45, endX: 55, endY: 55 },
      { time: 8, description: "Tractor emerging from farm gate", points: 4, element: "tractor", startX: 75, startY: 40, endX: 50, endY: 50 },
      { time: 12, description: "Parked car door opening", points: 3, element: "car-door", startX: 35, startY: 55, endX: 35, endY: 55 },
    ],
    duration: 15,
  },
  {
    id: 14, title: "Ring Road", description: "Fast-moving traffic on a ring road",
    scene: "motorway",
    hazards: [
      { time: 2, description: "Vehicle cutting in from slip road", points: 5, element: "vehicle", startX: 80, startY: 40, endX: 55, endY: 50 },
      { time: 6, description: "Motorcycle filtering at speed", points: 4, element: "motorcycle", startX: 25, startY: 50, endX: 55, endY: 45 },
      { time: 10, description: "Debris from unsecured load", points: 5, element: "debris", startX: 45, startY: 45, endX: 45, endY: 55 },
    ],
    duration: 13,
  },
];

// ─── SVG Scene Components ───

const RoadScene = ({ scene, elapsed, duration, hazards }: { scene: string; elapsed: number; duration: number; hazards: Hazard[] }) => {
  const progress = elapsed / duration;

  return (
    <svg viewBox="0 0 800 450" className="w-full h-full" style={{ background: "linear-gradient(180deg, #87CEEB 0%, #B0D4E8 40%, #6B8E6B 40%, #5A7D5A 100%)" }}>
      {/* Sky */}
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#87CEEB" />
          <stop offset="100%" stopColor="#B8D4E3" />
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#555" />
          <stop offset="100%" stopColor="#444" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="800" height="180" fill="url(#sky)" />

      {/* Scene-specific backgrounds */}
      {scene === "residential" && <ResidentialBackground progress={progress} />}
      {scene === "country" && <CountryBackground progress={progress} />}
      {scene === "urban" && <UrbanBackground progress={progress} />}
      {scene === "motorway" && <MotorwayBackground progress={progress} />}
      {scene === "school" && <SchoolBackground progress={progress} />}
      {scene === "roundabout" && <RoundaboutBackground progress={progress} />}

      {/* Road */}
      <RoadSurface scene={scene} />

      {/* Animated hazard elements */}
      {hazards.map((h, idx) => {
        const hazardProgress = Math.max(0, Math.min(1, (elapsed - h.time + 2) / 3));
        if (elapsed < h.time - 2) return null;
        return <HazardElement key={idx} hazard={h} progress={hazardProgress} />;
      })}

      {/* Dashboard overlay */}
      <rect x="0" y="380" width="800" height="70" fill="#1a1a1a" rx="0" />
      <rect x="250" y="390" width="300" height="50" rx="25" fill="#333" stroke="#555" strokeWidth="1" />
      <circle cx="400" cy="415" r="18" fill="#444" stroke="#666" strokeWidth="1" />
      
      {/* Speed indicator */}
      <text x="400" y="420" textAnchor="middle" fill="#0f0" fontSize="14" fontFamily="monospace">30</text>
      <text x="400" y="432" textAnchor="middle" fill="#888" fontSize="8" fontFamily="monospace">mph</text>

      {/* Rear-view mirror */}
      <ellipse cx="400" cy="30" rx="80" ry="22" fill="#222" stroke="#444" strokeWidth="1.5" />
      <ellipse cx="400" cy="30" rx="75" ry="18" fill="#667" opacity="0.5" />
    </svg>
  );
};

const RoadSurface = ({ scene }: { scene: string }) => {
  const isMotorway = scene === "motorway";
  const roadWidth = isMotorway ? 500 : 300;
  const roadX = (800 - roadWidth) / 2;

  return (
    <g>
      {/* Road with perspective */}
      <polygon
        points={`${roadX},450 ${roadX + roadWidth},450 ${400 + 60},180 ${400 - 60},180`}
        fill="#444"
      />
      {/* Road edges */}
      <line x1={roadX} y1={450} x2={400 - 60} y2={180} stroke="#fff" strokeWidth="2" />
      <line x1={roadX + roadWidth} y1={450} x2={400 + 60} y2={180} stroke="#fff" strokeWidth="2" />
      {/* Center line dashes */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const t = i / 8;
        const y1 = 180 + t * 200;
        const y2 = y1 + 15;
        return <line key={i} x1={400} y1={y1} x2={400} y2={y2} stroke="#fff" strokeWidth="2" strokeDasharray="none" />;
      })}
      {/* If motorway, add extra lanes */}
      {isMotorway && (
        <>
          <line x1={roadX + roadWidth / 3} y1={450} x2={400 - 20} y2={180} stroke="#fff" strokeWidth="1" strokeDasharray="15,15" />
          <line x1={roadX + (roadWidth * 2) / 3} y1={450} x2={400 + 20} y2={180} stroke="#fff" strokeWidth="1" strokeDasharray="15,15" />
        </>
      )}
    </g>
  );
};

const ResidentialBackground = ({ progress }: { progress: number }) => (
  <g>
    {/* Houses left */}
    {[0, 1, 2].map(i => (
      <g key={`hl-${i}`} transform={`translate(${30 + i * 80}, ${100 + i * 15})`}>
        <rect x="0" y="0" width="60" height="70" fill="#D4956B" stroke="#8B6914" strokeWidth="1" />
        <polygon points="0,0 30,-25 60,0" fill="#8B4513" />
        <rect x="22" y="40" width="16" height="30" fill="#5C3317" />
        <rect x="8" y="15" width="14" height="14" fill="#87CEEB" stroke="#333" strokeWidth="1" />
        <rect x="38" y="15" width="14" height="14" fill="#87CEEB" stroke="#333" strokeWidth="1" />
      </g>
    ))}
    {/* Houses right */}
    {[0, 1, 2].map(i => (
      <g key={`hr-${i}`} transform={`translate(${530 + i * 80}, ${100 + i * 15})`}>
        <rect x="0" y="0" width="55" height="65" fill="#C4A882" stroke="#8B6914" strokeWidth="1" />
        <polygon points="0,0 27.5,-22 55,0" fill="#654321" />
        <rect x="20" y="38" width="15" height="27" fill="#5C3317" />
        <rect x="7" y="12" width="12" height="12" fill="#87CEEB" stroke="#333" strokeWidth="1" />
      </g>
    ))}
    {/* Parked cars */}
    <g transform="translate(180, 280)">
      <rect x="0" y="8" width="40" height="18" rx="4" fill="#c00" />
      <rect x="5" y="0" width="30" height="14" rx="3" fill="#900" />
      <circle cx="8" cy="26" r="5" fill="#222" />
      <circle cx="32" cy="26" r="5" fill="#222" />
    </g>
    <g transform="translate(200, 240)">
      <rect x="0" y="8" width="35" height="16" rx="4" fill="#36c" />
      <rect x="4" y="0" width="27" height="12" rx="3" fill="#258" />
      <circle cx="7" cy="24" r="4" fill="#222" />
      <circle cx="28" cy="24" r="4" fill="#222" />
    </g>
    {/* Trees */}
    {[0, 1].map(i => (
      <g key={`t-${i}`} transform={`translate(${100 + i * 550}, ${140 + i * 20})`}>
        <rect x="8" y="30" width="6" height="25" fill="#5C3317" />
        <circle cx="11" cy="20" r="18" fill="#2E7D32" />
      </g>
    ))}
    {/* Pavement */}
    <rect x="0" y="350" width="200" height="30" fill="#999" />
    <rect x="600" y="350" width="200" height="30" fill="#999" />
  </g>
);

const CountryBackground = ({ progress }: { progress: number }) => (
  <g>
    {/* Rolling hills */}
    <ellipse cx="200" cy="180" rx="250" ry="40" fill="#4A7D3A" />
    <ellipse cx="600" cy="180" rx="200" ry="35" fill="#3D6E30" />
    <ellipse cx="400" cy="185" rx="300" ry="30" fill="#5A8D4A" />
    {/* Hedgerows */}
    <rect x="0" y="200" width="160" height="180" rx="10" fill="#2E5E1E" />
    <rect x="640" y="200" width="160" height="180" rx="10" fill="#2E5E1E" />
    {/* Gate */}
    <g transform="translate(120, 260)">
      <rect x="0" y="0" width="4" height="50" fill="#8B6914" />
      <rect x="36" y="0" width="4" height="50" fill="#8B6914" />
      <rect x="0" y="5" width="40" height="3" fill="#A0855A" />
      <rect x="0" y="20" width="40" height="3" fill="#A0855A" />
      <rect x="0" y="35" width="40" height="3" fill="#A0855A" />
    </g>
    {/* Distant trees */}
    {[100, 250, 550, 700].map((x, i) => (
      <g key={i} transform={`translate(${x}, ${140 + Math.sin(i) * 10})`}>
        <rect x="3" y="15" width="4" height="20" fill="#5C3317" />
        <circle cx="5" cy="8" r="12" fill="#2E7D32" opacity="0.8" />
      </g>
    ))}
    {/* Grass verge */}
    <rect x="0" y="350" width="200" height="30" fill="#4CAF50" />
    <rect x="600" y="350" width="200" height="30" fill="#4CAF50" />
  </g>
);

const UrbanBackground = ({ progress }: { progress: number }) => (
  <g>
    {/* Buildings */}
    {[0, 1, 2].map(i => (
      <g key={`bl-${i}`}>
        <rect x={10 + i * 65} y={80 + i * 20} width="55" height={100 - i * 10} fill="#8899AA" stroke="#667" strokeWidth="1" />
        {[0, 1, 2, 3].map(j => (
          <rect key={j} x={18 + i * 65 + (j % 2) * 22} y={90 + i * 20 + Math.floor(j / 2) * 25} width="12" height="15" fill="#FFE082" opacity="0.7" />
        ))}
      </g>
    ))}
    {[0, 1, 2].map(i => (
      <g key={`br-${i}`}>
        <rect x={560 + i * 70} y={85 + i * 18} width="60" height={95 - i * 8} fill="#7788AA" stroke="#667" strokeWidth="1" />
        {[0, 1, 2, 3].map(j => (
          <rect key={j} x={568 + i * 70 + (j % 2) * 24} y={95 + i * 18 + Math.floor(j / 2) * 22} width="13" height="14" fill="#FFE082" opacity="0.6" />
        ))}
      </g>
    ))}
    {/* Traffic lights */}
    <g transform="translate(380, 160)">
      <rect x="0" y="0" width="4" height="60" fill="#333" />
      <rect x="-8" y="-35" width="20" height="35" rx="3" fill="#222" />
      <circle cx="2" cy="-25" r="4" fill="#f00" />
      <circle cx="2" cy="-15" r="4" fill="#fa0" opacity="0.3" />
      <circle cx="2" cy="-5" r="4" fill="#0f0" opacity="0.3" />
    </g>
    {/* Bus stop */}
    <g transform="translate(620, 250)">
      <rect x="0" y="0" width="4" height="60" fill="#333" />
      <rect x="-10" y="0" width="24" height="18" rx="2" fill="#E53935" />
      <text x="2" y="13" fill="#fff" fontSize="7" fontFamily="sans-serif">BUS</text>
    </g>
    {/* Pavement */}
    <rect x="0" y="350" width="200" height="30" fill="#AAA" />
    <rect x="600" y="350" width="200" height="30" fill="#AAA" />
    {/* Zebra crossing */}
    {[0, 1, 2, 3, 4, 5].map(i => (
      <rect key={i} x={370 + i * 10} y={320} width="6" height="30" fill="#fff" opacity="0.8" />
    ))}
  </g>
);

const MotorwayBackground = ({ progress }: { progress: number }) => (
  <g>
    {/* Flat landscape */}
    <rect x="0" y="160" width="800" height="20" fill="#6B8E23" />
    {/* Motorway barriers */}
    <rect x="100" y="200" width="8" height="180" fill="#BDBDBD" />
    <rect x="692" y="200" width="8" height="180" fill="#BDBDBD" />
    {/* Gantry sign */}
    <g transform="translate(300, 50)">
      <rect x="0" y="60" width="4" height="120" fill="#666" />
      <rect x="196" y="60" width="4" height="120" fill="#666" />
      <rect x="0" y="50" width="200" height="40" rx="3" fill="#003366" stroke="#006" strokeWidth="1" />
      <text x="100" y="75" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="sans-serif" fontWeight="bold">M1 North</text>
    </g>
    {/* Distant vehicles */}
    <rect x="350" y="200" width="20" height="10" rx="2" fill="#888" opacity="0.5" />
    <rect x="420" y="195" width="18" height="9" rx="2" fill="#666" opacity="0.4" />
    {/* Chevrons on barrier */}
    {[0, 1, 2, 3].map(i => (
      <g key={i} transform={`translate(${105}, ${220 + i * 40})`}>
        <polygon points="0,0 8,5 0,10" fill="#fff" />
      </g>
    ))}
  </g>
);

const SchoolBackground = ({ progress }: { progress: number }) => (
  <g>
    {/* School building */}
    <g transform="translate(550, 80)">
      <rect x="0" y="0" width="180" height="120" fill="#C4956A" stroke="#8B6914" strokeWidth="1" />
      <rect x="70" y="80" width="40" height="40" fill="#5C3317" />
      <text x="90" y="25" textAnchor="middle" fill="#333" fontSize="10" fontFamily="sans-serif" fontWeight="bold">SCHOOL</text>
      {[0, 1, 2, 3, 4].map(i => (
        <rect key={i} x={15 + i * 35} y="35" width="20" height="25" fill="#87CEEB" stroke="#333" strokeWidth="1" />
      ))}
      {/* Clock */}
      <circle cx="90" cy="60" r="8" fill="#fff" stroke="#333" strokeWidth="1" />
    </g>
    {/* Fence */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
      <rect key={i} x={540 + i * 15} y="200" width="3" height="40" fill="#8B6914" />
    ))}
    <rect x="540" y="200" width="120" height="3" fill="#8B6914" />
    <rect x="540" y="220" width="120" height="3" fill="#8B6914" />
    {/* 20 mph sign */}
    <g transform="translate(180, 170)">
      <rect x="8" y="30" width="4" height="50" fill="#666" />
      <circle cx="10" cy="15" r="15" fill="#fff" stroke="#E53935" strokeWidth="3" />
      <text x="10" y="20" textAnchor="middle" fill="#333" fontSize="12" fontFamily="sans-serif" fontWeight="bold">20</text>
    </g>
    {/* Trees */}
    {[80, 500].map((x, i) => (
      <g key={i} transform={`translate(${x}, 130)`}>
        <rect x="6" y="25" width="5" height="30" fill="#5C3317" />
        <circle cx="8" cy="15" r="18" fill="#2E7D32" />
      </g>
    ))}
    {/* Pavement */}
    <rect x="0" y="350" width="200" height="30" fill="#999" />
    <rect x="600" y="350" width="200" height="30" fill="#999" />
    {/* Zigzag lines */}
    {[0, 1, 2, 3].map(i => (
      <line key={i} x1={280 + i * 25} y1={340} x2={290 + i * 25} y2={360} stroke="#fff" strokeWidth="3" />
    ))}
  </g>
);

const RoundaboutBackground = ({ progress }: { progress: number }) => (
  <g>
    {/* Roundabout circle */}
    <ellipse cx="400" cy="200" rx="80" ry="40" fill="#4CAF50" stroke="#fff" strokeWidth="3" />
    <ellipse cx="400" cy="200" rx="60" ry="30" fill="#388E3C" />
    {/* Roundabout sign */}
    <g transform="translate(370, 130)">
      <polygon points="15,0 30,26 0,26" fill="#fff" stroke="#E53935" strokeWidth="2" />
      <circle cx="15" cy="17" r="4" fill="none" stroke="#333" strokeWidth="1.5" />
      {/* Arrows */}
      <line x1="11" y1="17" x2="8" y2="14" stroke="#333" strokeWidth="1" />
      <line x1="19" y1="17" x2="22" y2="14" stroke="#333" strokeWidth="1" />
    </g>
    {/* Exit roads */}
    <rect x="380" y="240" width="40" height="140" fill="#444" />
    <rect x="300" y="180" width="100" height="2" fill="#444" />
    <rect x="400" y="180" width="100" height="2" fill="#444" />
    {/* Buildings around */}
    {[50, 650].map((x, i) => (
      <g key={i}>
        <rect x={x} y={100} width="80" height="100" fill="#8899AA" stroke="#667" strokeWidth="1" />
        {[0, 1, 2, 3].map(j => (
          <rect key={j} x={x + 10 + (j % 2) * 35} y={115 + Math.floor(j / 2) * 30} width="20" height="18" fill="#FFE082" opacity="0.6" />
        ))}
      </g>
    ))}
    {/* Pavement */}
    <rect x="0" y="350" width="200" height="30" fill="#999" />
    <rect x="600" y="350" width="200" height="30" fill="#999" />
  </g>
);

// ─── Hazard element SVGs ───
const HazardElement = ({ hazard, progress }: { hazard: Hazard; progress: number }) => {
  const x = hazard.startX + (hazard.endX - hazard.startX) * Math.min(progress, 1);
  const y = hazard.startY + (hazard.endY - hazard.startY) * Math.min(progress, 1);
  const opacity = Math.min(progress * 2, 1);
  const scale = 0.5 + progress * 0.5;
  const px = (x / 100) * 800;
  const py = (y / 100) * 450;

  return (
    <g transform={`translate(${px}, ${py}) scale(${scale})`} opacity={opacity}>
      {hazard.element === "pedestrian" && <PersonSVG color="#E53935" />}
      {hazard.element === "child" && <ChildSVG />}
      {hazard.element === "cyclist" && <CyclistSVG />}
      {hazard.element === "car-door" && <CarDoorSVG />}
      {hazard.element === "vehicle" && <VehicleSVG color="#37474F" />}
      {hazard.element === "horse" && <HorseSVG />}
      {hazard.element === "tractor" && <TractorSVG />}
      {hazard.element === "bus" && <BusSVG />}
      {hazard.element === "ambulance" && <AmbulanceSVG />}
      {hazard.element === "debris" && <DebrisSVG />}
      {hazard.element === "motorcycle" && <MotorcycleSVG />}
    </g>
  );
};

const PersonSVG = ({ color = "#E53935" }: { color?: string }) => (
  <g>
    <circle cx="0" cy="-18" r="5" fill="#FFB74D" />
    <rect x="-4" y="-13" width="8" height="14" rx="2" fill={color} />
    <rect x="-4" y="1" width="3" height="10" fill="#1565C0" />
    <rect x="1" y="1" width="3" height="10" fill="#1565C0" />
  </g>
);

const ChildSVG = () => (
  <g>
    <circle cx="0" cy="-12" r="4" fill="#FFB74D" />
    <rect x="-3" y="-8" width="6" height="10" rx="2" fill="#FF7043" />
    <rect x="-3" y="2" width="2.5" height="7" fill="#1565C0" />
    <rect x="0.5" y="2" width="2.5" height="7" fill="#1565C0" />
    {/* Backpack */}
    <rect x="3" y="-7" width="4" height="6" rx="1" fill="#4CAF50" />
  </g>
);

const CyclistSVG = () => (
  <g>
    {/* Wheels */}
    <circle cx="-8" cy="5" r="7" fill="none" stroke="#333" strokeWidth="1.5" />
    <circle cx="8" cy="5" r="7" fill="none" stroke="#333" strokeWidth="1.5" />
    {/* Frame */}
    <line x1="-8" y1="5" x2="0" y2="-5" stroke="#1565C0" strokeWidth="2" />
    <line x1="0" y1="-5" x2="8" y2="5" stroke="#1565C0" strokeWidth="2" />
    <line x1="-8" y1="5" x2="8" y2="5" stroke="#1565C0" strokeWidth="1.5" />
    {/* Rider */}
    <circle cx="0" cy="-12" r="4" fill="#FFB74D" />
    <rect x="-3" y="-8" width="6" height="6" rx="1" fill="#FF9800" />
    {/* Helmet */}
    <ellipse cx="0" cy="-14" rx="5" ry="3" fill="#FDD835" />
  </g>
);

const CarDoorSVG = () => (
  <g>
    {/* Car body */}
    <rect x="-20" y="-5" width="40" height="18" rx="4" fill="#607D8B" />
    <rect x="-15" y="-12" width="30" height="12" rx="3" fill="#455A64" />
    {/* Open door */}
    <rect x="15" y="-5" width="20" height="18" rx="1" fill="#78909C" transform="rotate(-30, 15, -5)" />
    {/* Wheels */}
    <circle cx="-12" cy="13" r="5" fill="#222" />
    <circle cx="12" cy="13" r="5" fill="#222" />
    {/* Warning triangle */}
    <polygon points="25,-15 30,-5 20,-5" fill="#FF9800" stroke="#E65100" strokeWidth="1" />
    <text x="25" y="-8" textAnchor="middle" fill="#E65100" fontSize="6" fontWeight="bold">!</text>
  </g>
);

const VehicleSVG = ({ color = "#37474F" }: { color?: string }) => (
  <g>
    <rect x="-18" y="-3" width="36" height="16" rx="4" fill={color} />
    <rect x="-13" y="-10" width="26" height="12" rx="3" fill={color} opacity="0.8" />
    {/* Brake lights */}
    <rect x="-18" y="1" width="4" height="4" rx="1" fill="#F44336" />
    <rect x="14" y="1" width="4" height="4" rx="1" fill="#F44336" />
    <circle cx="-10" cy="13" r="4" fill="#222" />
    <circle cx="10" cy="13" r="4" fill="#222" />
  </g>
);

const HorseSVG = () => (
  <g>
    {/* Horse body */}
    <ellipse cx="0" cy="0" rx="14" ry="8" fill="#8D6E63" />
    {/* Legs */}
    <rect x="-10" y="8" width="3" height="12" fill="#795548" />
    <rect x="-4" y="8" width="3" height="12" fill="#795548" />
    <rect x="4" y="8" width="3" height="12" fill="#795548" />
    <rect x="10" y="8" width="3" height="12" fill="#795548" />
    {/* Head & neck */}
    <rect x="12" y="-10" width="4" height="15" fill="#8D6E63" transform="rotate(15, 12, -10)" />
    <ellipse cx="18" cy="-12" rx="5" ry="4" fill="#8D6E63" />
    {/* Rider */}
    <circle cx="0" cy="-14" r="4" fill="#FFB74D" />
    <rect x="-3" y="-10" width="6" height="8" rx="1" fill="#1B5E20" />
    {/* Hi-vis vest */}
    <rect x="-3" y="-10" width="6" height="3" fill="#FFEB3B" />
  </g>
);

const TractorSVG = () => (
  <g>
    {/* Body */}
    <rect x="-15" y="-8" width="30" height="20" rx="3" fill="#388E3C" />
    {/* Cab */}
    <rect x="-5" y="-18" width="18" height="14" rx="2" fill="#2E7D32" />
    <rect x="0" y="-16" width="10" height="8" rx="1" fill="#87CEEB" opacity="0.7" />
    {/* Wheels */}
    <circle cx="-10" cy="12" r="7" fill="#333" stroke="#555" strokeWidth="1" />
    <circle cx="10" cy="12" r="10" fill="#333" stroke="#555" strokeWidth="1" />
    {/* Exhaust */}
    <rect x="-14" y="-20" width="3" height="8" fill="#666" />
  </g>
);

const BusSVG = () => (
  <g>
    {/* Body */}
    <rect x="-25" y="-15" width="50" height="28" rx="3" fill="#E53935" />
    {/* Windows */}
    {[-15, -5, 5, 15].map((wx, i) => (
      <rect key={i} x={wx} y={-12} width="8" height="10" rx="1" fill="#BBDEFB" />
    ))}
    {/* Destination display */}
    <rect x="-22" y="-13" width="6" height="4" fill="#FFF176" />
    {/* Wheels */}
    <circle cx="-15" cy="13" r="5" fill="#222" />
    <circle cx="15" cy="13" r="5" fill="#222" />
    {/* Door */}
    <rect x="20" y="-5" width="5" height="18" fill="#C62828" />
  </g>
);

const AmbulanceSVG = () => (
  <g>
    {/* Body */}
    <rect x="-22" y="-10" width="44" height="22" rx="3" fill="#fff" stroke="#ddd" strokeWidth="1" />
    {/* Stripe */}
    <rect x="-22" y="2" width="44" height="5" fill="#4CAF50" />
    {/* Cross */}
    <rect x="-4" y="-8" width="8" height="2" fill="#F44336" />
    <rect x="-1" y="-11" width="2" height="8" fill="#F44336" />
    {/* Blue lights */}
    <rect x="-18" y="-14" width="6" height="4" rx="2" fill="#2196F3">
      <animate attributeName="opacity" values="1;0.3;1" dur="0.5s" repeatCount="indefinite" />
    </rect>
    <rect x="12" y="-14" width="6" height="4" rx="2" fill="#2196F3">
      <animate attributeName="opacity" values="0.3;1;0.3" dur="0.5s" repeatCount="indefinite" />
    </rect>
    {/* Wheels */}
    <circle cx="-13" cy="12" r="5" fill="#222" />
    <circle cx="13" cy="12" r="5" fill="#222" />
  </g>
);

const DebrisSVG = () => (
  <g>
    {[0, 1, 2, 3, 4].map(i => (
      <rect
        key={i}
        x={-10 + i * 5 + Math.sin(i) * 3}
        y={-3 + Math.cos(i * 2) * 3}
        width={4 + i % 2 * 3}
        height={3 + i % 3}
        fill={i % 2 === 0 ? "#795548" : "#9E9E9E"}
        transform={`rotate(${i * 30}, ${-10 + i * 5}, 0)`}
      />
    ))}
  </g>
);

const MotorcycleSVG = () => (
  <g>
    {/* Wheels */}
    <circle cx="-8" cy="5" r="6" fill="none" stroke="#333" strokeWidth="1.5" />
    <circle cx="8" cy="5" r="6" fill="none" stroke="#333" strokeWidth="1.5" />
    {/* Frame */}
    <line x1="-8" y1="5" x2="0" y2="-3" stroke="#333" strokeWidth="2" />
    <line x1="0" y1="-3" x2="8" y2="5" stroke="#333" strokeWidth="2" />
    {/* Engine */}
    <rect x="-4" y="0" width="8" height="5" rx="1" fill="#444" />
    {/* Rider */}
    <circle cx="0" cy="-10" r="4" fill="#FFB74D" />
    <rect x="-3" y="-6" width="6" height="5" rx="1" fill="#212121" />
    {/* Helmet */}
    <ellipse cx="0" cy="-12" rx="5" ry="3.5" fill="#1A237E" />
    {/* Headlight */}
    <circle cx="10" cy="0" r="2" fill="#FFF176" />
  </g>
);

// ─── DVSA Scoring: 0-5 points per hazard based on response time ───
const DVSA_WINDOWS = [
  { maxDiff: 0.5, score: 5 },
  { maxDiff: 1.0, score: 4 },
  { maxDiff: 1.5, score: 3 },
  { maxDiff: 2.0, score: 2 },
  { maxDiff: 2.5, score: 1 },
];

function dvsaScore(diff: number): number {
  for (const w of DVSA_WINDOWS) {
    if (diff <= w.maxDiff) return w.score;
  }
  return 0;
}

const MOCK_CLIP_COUNT = 14;
const MOCK_PASS_MARK_HP = 44;

// ─── Main Component ───

interface HazardPerceptionProps {
  onBack: () => void;
}

type HazardMode = "menu" | "select" | "playing" | "results" | "mock-intro" | "mock-playing" | "mock-transition" | "mock-results";

interface ClipResult {
  scenario: HazardScenario;
  score: number;
  maxScore: number;
  detected: number[];
}

const HazardPerception = ({ onBack }: HazardPerceptionProps) => {
  const [mode, setMode] = useState<HazardMode>("menu");
  const [scenario, setScenario] = useState<HazardScenario | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [clicks, setClicks] = useState<{ time: number; x: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [detectedHazards, setDetectedHazards] = useState<number[]>([]);
  const [flashHazard, setFlashHazard] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const sceneRef = useRef<HTMLDivElement>(null);

  // Mock test state
  const [mockClips, setMockClips] = useState<HazardScenario[]>([]);
  const [mockIndex, setMockIndex] = useState(0);
  const [mockResults, setMockResults] = useState<ClipResult[]>([]);

  const startScenario = (s: HazardScenario, nextMode: HazardMode = "playing") => {
    setScenario(s);
    setElapsed(0);
    setClicks([]);
    setScore(0);
    setDetectedHazards([]);
    setFlashHazard(null);
    setMode(nextMode);
  };

  const startMockTest = () => {
    const shuffled = [...SCENARIOS].sort(() => Math.random() - 0.5).slice(0, MOCK_CLIP_COUNT);
    setMockClips(shuffled);
    setMockIndex(0);
    setMockResults([]);
    setMode("mock-intro");
  };

  const startNextMockClip = () => {
    if (mockIndex < mockClips.length) {
      startScenario(mockClips[mockIndex], "mock-playing");
    }
  };

  const finishMockClipRef = useRef<() => void>(() => {});

  finishMockClipRef.current = () => {
    if (!scenario) return;
    const maxScore = scenario.hazards.length * 5;
    setMockResults(prev => [...prev, { scenario, score, maxScore, detected: [...detectedHazards] }]);
    const nextIdx = mockIndex + 1;
    setMockIndex(nextIdx);
    if (nextIdx >= mockClips.length) {
      setMode("mock-results");
    } else {
      setMode("mock-transition");
    }
  };

  useEffect(() => {
    if (mode !== "playing" && mode !== "mock-playing") return;
    if (!scenario) return;
    intervalRef.current = setInterval(() => {
      setElapsed(t => {
        if (t + 0.1 >= scenario.duration) {
          if (mode === "mock-playing") {
            setTimeout(() => finishMockClipRef.current(), 0);
          } else {
            setMode("results");
          }
          return scenario.duration;
        }
        return Math.round((t + 0.1) * 10) / 10;
      });
    }, 100);
    return () => clearInterval(intervalRef.current);
  }, [mode, scenario]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "playing" && mode !== "mock-playing") return;
    if (!scenario) return;
    const rect = sceneRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setClicks(prev => [...prev, { time: elapsed, x, y }]);

    scenario.hazards.forEach((h, idx) => {
      if (detectedHazards.includes(idx)) return;
      const diff = Math.abs(elapsed - h.time);
      if (diff <= 2.5) {
        const pts = dvsaScore(diff);
        setScore(s => s + pts);
        setDetectedHazards(prev => [...prev, idx]);
        setFlashHazard(h.description);
        setTimeout(() => setFlashHazard(null), 1500);
      }
    });
  }, [mode, scenario, elapsed, detectedHazards]);

  // ─── MENU ───
  if (mode === "menu") {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-display text-xl font-bold">Hazard Perception</h1>
            <p className="text-xs text-muted-foreground">{SCENARIOS.length} scenarios available</p>
          </div>
        </div>

        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Eye className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-display text-base font-bold">Full Mock HP Test</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {MOCK_CLIP_COUNT} clips · DVSA scoring (0-5) · Pass: {MOCK_PASS_MARK_HP}/75
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">Mirrors the real hazard perception test</p>
              </div>
              <Button onClick={startMockTest} size="sm" className="shrink-0 w-full sm:w-auto">
                Start Mock Test
              </Button>
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="font-display text-sm font-bold mb-3">Practice Individual Clips</h2>
          <Button variant="outline" size="sm" onClick={() => setMode("select")} className="gap-2">
            <ChevronRight className="h-3.5 w-3.5" /> Browse All {SCENARIOS.length} Scenarios
          </Button>
        </div>
      </motion.div>
    );
  }

  // ─── MOCK INTRO ───
  if (mode === "mock-intro") {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-5">
            <div className="mx-auto h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Eye className="h-10 w-10 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold">Mock Hazard Perception Test</h1>
            <div className="text-left space-y-3 max-w-md mx-auto">
              {[
                `You will watch ${MOCK_CLIP_COUNT} clips of driving scenarios`,
                "Click/tap as soon as you see a developing hazard",
                "Score 0-5 points per hazard based on reaction time",
                `Pass mark: ${MOCK_PASS_MARK_HP} out of 75`,
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Badge variant="secondary" className="shrink-0 mt-0.5">{i + 1}</Badge>
                  <p className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={startNextMockClip} size="lg">Begin Test</Button>
              <Button variant="outline" onClick={() => setMode("menu")}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // ─── MOCK TRANSITION ───
  if (mode === "mock-transition") {
    const lastResult = mockResults[mockResults.length - 1];
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 text-center space-y-4">
            <p className="text-sm text-muted-foreground">Clip {mockIndex} of {mockClips.length} complete</p>
            <h2 className="font-display text-xl font-bold">{lastResult?.scenario.title}</h2>
            <p className="text-3xl font-display font-bold text-primary">{lastResult?.score}/{lastResult?.maxScore}</p>
            <p className="text-sm text-muted-foreground">{lastResult?.detected.length}/{lastResult?.scenario.hazards.length} hazards detected</p>
            <Progress value={(mockIndex / mockClips.length) * 100} className="h-2" />
            <p className="text-xs text-muted-foreground">{mockClips.length - mockIndex} clips remaining</p>
            <Button onClick={startNextMockClip} size="lg" className="gap-2">
              <ChevronRight className="h-4 w-4" /> Next Clip
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // ─── MOCK RESULTS ───
  if (mode === "mock-results") {
    const totalScore = mockResults.reduce((a, r) => a + r.score, 0);
    const totalMax = mockResults.reduce((a, r) => a + r.maxScore, 0);
    const totalHazards = mockResults.reduce((a, r) => a + r.scenario.hazards.length, 0);
    const totalDetected = mockResults.reduce((a, r) => a + r.detected.length, 0);
    const passed = totalScore >= MOCK_PASS_MARK_HP;

    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-5">
            <div className={`mx-auto h-20 w-20 rounded-2xl flex items-center justify-center ${passed ? "bg-primary/10" : "bg-destructive/10"}`}>
              <Eye className={`h-10 w-10 ${passed ? "text-primary" : "text-destructive"}`} />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">{passed ? "You Passed! 🎉" : "Not Quite Yet"}</h1>
            <p className={`text-5xl font-display font-bold ${passed ? "text-primary" : "text-destructive"}`}>{totalScore}/{totalMax}</p>
            <p className="text-muted-foreground">Pass mark: {MOCK_PASS_MARK_HP}/75 · {totalDetected}/{totalHazards} hazards detected</p>

            <div className="text-left space-y-2 pt-4 border-t">
              <p className="text-sm font-semibold mb-3">Clip-by-Clip Results</p>
              {mockResults.map((r, i) => {
                const clipPct = Math.round((r.score / r.maxScore) * 100);
                return (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-xs font-mono text-muted-foreground w-6">{i + 1}.</span>
                    <span className="flex-1 truncate">{r.scenario.title}</span>
                    <span className="text-xs text-muted-foreground">{r.detected.length}/{r.scenario.hazards.length}</span>
                    <span className={`font-semibold text-xs ${clipPct >= 60 ? "text-primary" : "text-destructive"}`}>{r.score}/{r.maxScore}</span>
                  </div>
                );
              })}
            </div>

            <div className="text-left space-y-1 pt-4 border-t">
              <p className="text-sm font-semibold mb-2">DVSA Scoring Guide</p>
              <div className="grid grid-cols-5 gap-1 text-center">
                {[5, 4, 3, 2, 1].map(s => (
                  <div key={s} className="rounded-lg bg-secondary/60 p-2">
                    <p className="text-lg font-bold font-display text-primary">{s}</p>
                    <p className="text-[9px] text-muted-foreground">{s === 5 ? "< 0.5s" : s === 4 ? "< 1s" : s === 3 ? "< 1.5s" : s === 2 ? "< 2s" : "< 2.5s"}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={startMockTest} className="gap-2"><Eye className="h-4 w-4" /> Retake Mock</Button>
              <Button variant="outline" onClick={() => setMode("menu")}>Back to Menu</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // ─── PRACTICE SELECT ───
  if (mode === "select") {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setMode("menu")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-display text-xl font-bold">Practice Scenarios</h1>
            <p className="text-xs text-muted-foreground">Click/tap when you spot a developing hazard</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {SCENARIOS.map(s => (
            <button key={s.id} onClick={() => startScenario(s)} className="w-full text-left p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{s.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium">{s.hazards.length} hazards</span>
                    <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium">{s.duration}s</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1 group-hover:text-primary" />
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    );
  }

  // ─── SINGLE RESULTS ───
  if (mode === "results" && scenario) {
    const maxScore = scenario.hazards.length * 5;
    const pct = Math.round((score / maxScore) * 100);
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <div className={`mx-auto h-20 w-20 rounded-2xl flex items-center justify-center ${pct >= 60 ? "bg-primary/10" : "bg-destructive/10"}`}>
              <Eye className={`h-10 w-10 ${pct >= 60 ? "text-primary" : "text-destructive"}`} />
            </div>
            <h1 className="font-display text-2xl font-bold">{scenario.title} — Results</h1>
            <p className="text-4xl font-display font-bold text-primary">{score}/{maxScore}</p>
            <p className="text-muted-foreground">You detected {detectedHazards.length} of {scenario.hazards.length} hazards</p>

            <div className="text-left space-y-2 pt-4 border-t">
              <p className="text-sm font-semibold mb-2">Hazard Breakdown</p>
              {scenario.hazards.map((h, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  {detectedHazards.includes(idx) ? <CheckCircle className="h-4 w-4 text-primary shrink-0" /> : <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />}
                  <span className="flex-1 text-muted-foreground">{h.description}</span>
                  <span className="text-xs font-mono text-muted-foreground">@{h.time}s</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={() => startScenario(scenario)} className="gap-2">Try Again</Button>
              <Button variant="outline" onClick={() => setMode("select")}>Other Scenarios</Button>
              <Button variant="outline" onClick={() => setMode("menu")}>Back</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // ─── PLAYING (practice or mock) ───
  if (!scenario) return null;
  const progressPct = (elapsed / scenario.duration) * 100;
  const isMockPlaying = mode === "mock-playing";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => { clearInterval(intervalRef.current); if (isMockPlaying) finishMockClipRef.current(); else setMode("select"); }}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <p className="font-semibold text-sm">{isMockPlaying ? `Clip ${mockIndex + 1}/${mockClips.length}: ` : ""}{scenario.title}</p>
          <p className="text-xs text-muted-foreground">Click when you spot a hazard developing!</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground">{detectedHazards.length}/{scenario.hazards.length} found</span>
          <span className="text-sm font-mono font-semibold text-primary">{Math.ceil(scenario.duration - elapsed)}s</span>
        </div>
      </div>

      <Progress value={progressPct} className="h-1.5" />

      <div ref={sceneRef} onClick={handleClick} className="relative w-full aspect-video rounded-xl overflow-hidden cursor-crosshair select-none border-2 border-border shadow-lg">
        <RoadScene scene={scenario.scene} elapsed={elapsed} duration={scenario.duration} hazards={scenario.hazards} />
        <AnimatePresence>
          {clicks.slice(-5).map((c, i) => (
            <motion.div key={`${c.time}-${i}`} initial={{ scale: 0, opacity: 0.8 }} animate={{ scale: 2.5, opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute w-6 h-6 rounded-full border-2 border-primary pointer-events-none" style={{ left: `${c.x}%`, top: `${c.y}%`, transform: "translate(-50%, -50%)" }} />
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {flashHazard && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold shadow-lg pointer-events-none z-10">
              ✅ {flashHazard}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute top-2 right-2 bg-background/90 rounded-lg px-3 py-1 text-sm font-bold shadow pointer-events-none">Score: {score}</div>
      </div>

      <p className="text-center text-xs text-muted-foreground">👆 Click anywhere on the scene when you see a hazard developing</p>
    </motion.div>
  );
};

export default HazardPerception;
