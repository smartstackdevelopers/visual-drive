import React from "react";

const signs: Record<string, React.FC<{ size?: number }>> = {
  // ───────────── PROHIBITORY SIGNS (red circle) ─────────────
  "no-vehicles": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
    </svg>
  ),
  "no-entry": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#cc0000" />
      <rect x="22" y="50" width="76" height="18" rx="3" fill="white" />
    </svg>
  ),
  "no-motor-vehicles": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      {/* Car body */}
      <path d="M35,58 L40,48 Q42,44 46,44 L74,44 Q78,44 80,48 L85,58" fill="none" stroke="#333" strokeWidth="3" />
      <rect x="33" y="58" width="54" height="16" rx="3" fill="none" stroke="#333" strokeWidth="3" />
      {/* Wheels */}
      <circle cx="44" cy="74" r="5" fill="none" stroke="#333" strokeWidth="2.5" />
      <circle cx="76" cy="74" r="5" fill="none" stroke="#333" strokeWidth="2.5" />
      {/* Motorcycle above */}
      <path d="M48,36 L52,28 L56,28 L54,36" fill="none" stroke="#333" strokeWidth="2" />
      <circle cx="44" cy="36" r="4" fill="none" stroke="#333" strokeWidth="2" />
      <circle cx="58" cy="36" r="4" fill="none" stroke="#333" strokeWidth="2" />
    </svg>
  ),
  "national-speed-limit": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#333" strokeWidth="3" />
      <line x1="25" y1="95" x2="95" y2="25" stroke="#333" strokeWidth="8" />
    </svg>
  ),
  "no-overtaking": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      {/* Red car */}
      <g transform="translate(20,42)">
        <rect x="0" y="5" width="32" height="16" rx="5" fill="#cc0000" />
        <path d="M4,5 L8,-2 L24,-2 L28,5" fill="#cc0000" />
        <circle cx="8" cy="23" r="4" fill="#cc0000" />
        <circle cx="24" cy="23" r="4" fill="#cc0000" />
      </g>
      {/* Black car */}
      <g transform="translate(46,42)">
        <rect x="0" y="5" width="32" height="16" rx="5" fill="#333" />
        <path d="M4,5 L8,-2 L24,-2 L28,5" fill="#333" />
        <circle cx="8" cy="23" r="4" fill="#333" />
        <circle cx="24" cy="23" r="4" fill="#333" />
      </g>
    </svg>
  ),
  "no-stopping": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <line x1="30" y1="30" x2="90" y2="90" stroke="#cc0000" strokeWidth="10" />
      <line x1="90" y1="30" x2="30" y2="90" stroke="#cc0000" strokeWidth="10" />
    </svg>
  ),
  "no-waiting": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <line x1="30" y1="30" x2="90" y2="90" stroke="#cc0000" strokeWidth="10" />
    </svg>
  ),
  "speed-30": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      <text x="60" y="72" textAnchor="middle" fontSize="44" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">30</text>
    </svg>
  ),
  "speed-20": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      <text x="60" y="72" textAnchor="middle" fontSize="44" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">20</text>
    </svg>
  ),
  "no-motorcycles": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      {/* Motorcycle body */}
      <path d="M40,55 Q50,42 60,45 L70,48 Q78,50 75,58" fill="none" stroke="#333" strokeWidth="3" />
      <line x1="62" y1="45" x2="68" y2="38" stroke="#333" strokeWidth="2.5" />
      <line x1="68" y1="38" x2="74" y2="38" stroke="#333" strokeWidth="2.5" />
      {/* Wheels */}
      <circle cx="38" cy="62" r="9" fill="none" stroke="#333" strokeWidth="3" />
      <circle cx="78" cy="62" r="9" fill="none" stroke="#333" strokeWidth="3" />
    </svg>
  ),
  "weight-75t": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      <text x="60" y="58" textAnchor="middle" fontSize="26" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">7.5</text>
      <text x="60" y="78" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">T</text>
    </svg>
  ),
  "height-limit": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      {/* Height markers */}
      <line x1="38" y1="35" x2="38" y2="85" stroke="#333" strokeWidth="3" />
      <line x1="82" y1="35" x2="82" y2="85" stroke="#333" strokeWidth="3" />
      <line x1="32" y1="35" x2="44" y2="35" stroke="#333" strokeWidth="3" />
      <line x1="76" y1="35" x2="88" y2="35" stroke="#333" strokeWidth="3" />
      <text x="60" y="55" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">4.4m</text>
      <text x="60" y="75" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">14'6"</text>
    </svg>
  ),
  "no-pedestrians-cyclists": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="white" stroke="#cc0000" strokeWidth="8" />
      <line x1="60" y1="15" x2="60" y2="105" stroke="#333" strokeWidth="1.5" />
      {/* Pedestrian */}
      <g transform="translate(22,28)">
        <circle cx="16" cy="6" r="6" fill="#333" />
        <line x1="16" y1="12" x2="16" y2="35" stroke="#333" strokeWidth="3.5" />
        <line x1="16" y1="20" x2="6" y2="30" stroke="#333" strokeWidth="3" />
        <line x1="16" y1="20" x2="26" y2="30" stroke="#333" strokeWidth="3" />
        <line x1="16" y1="35" x2="8" y2="50" stroke="#333" strokeWidth="3" />
        <line x1="16" y1="35" x2="24" y2="50" stroke="#333" strokeWidth="3" />
      </g>
      {/* Bicycle */}
      <g transform="translate(62,34)">
        <circle cx="10" cy="30" r="10" fill="none" stroke="#333" strokeWidth="2.5" />
        <circle cx="36" cy="30" r="10" fill="none" stroke="#333" strokeWidth="2.5" />
        <line x1="10" y1="30" x2="23" y2="14" stroke="#333" strokeWidth="2" />
        <line x1="23" y1="14" x2="36" y2="30" stroke="#333" strokeWidth="2" />
        <line x1="23" y1="14" x2="23" y2="6" stroke="#333" strokeWidth="2" />
        <circle cx="25" cy="3" r="3.5" fill="#333" />
      </g>
    </svg>
  ),

  // ───────────── MANDATORY SIGNS (blue circle) ─────────────
  "min-speed-30": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <text x="60" y="72" textAnchor="middle" fontSize="44" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">30</text>
    </svg>
  ),
  "keep-left": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <polygon points="35,60 58,35 58,48 85,48 85,72 58,72 58,85" fill="white" />
    </svg>
  ),
  "ahead-only": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <polygon points="60,25 40,55 52,55 52,90 68,90 68,55 80,55" fill="white" />
    </svg>
  ),
  "cyclists-only": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <g transform="translate(30,25)" fill="none" stroke="white" strokeWidth="3">
        <circle cx="15" cy="45" r="13" />
        <circle cx="45" cy="45" r="13" />
        <line x1="15" y1="45" x2="30" y2="25" />
        <line x1="30" y1="25" x2="45" y2="45" />
        <line x1="30" y1="25" x2="30" y2="15" />
        <circle cx="33" cy="10" r="5" fill="white" />
      </g>
    </svg>
  ),
  "pedestrians-only": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      <g transform="translate(40,18)" fill="white">
        <circle cx="20" cy="8" r="8" />
        <rect x="15" y="18" width="10" height="28" rx="3" />
        <line x1="15" y1="25" x2="5" y2="38" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <line x1="25" y1="25" x2="35" y2="38" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <line x1="17" y1="46" x2="10" y2="65" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <line x1="23" y1="46" x2="30" y2="65" stroke="white" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  ),
  "horse-riders": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#003da5" />
      {/* Horse body */}
      <g transform="translate(28,28)" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
        {/* Horse torso */}
        <path d="M20,45 Q15,35 25,30 L50,28 Q58,28 55,38 L55,45" fill="white" />
        {/* Horse legs */}
        <line x1="22" y1="45" x2="18" y2="60" />
        <line x1="30" y1="45" x2="28" y2="60" />
        <line x1="48" y1="45" x2="46" y2="60" />
        <line x1="55" y1="42" x2="58" y2="60" />
        {/* Horse head & neck */}
        <path d="M20,45 L12,35 L8,25 L14,22" fill="none" />
        {/* Horse ear */}
        <line x1="10" y1="25" x2="8" y2="18" />
        {/* Rider */}
        <circle cx="38" cy="16" r="5" fill="white" />
        <line x1="38" y1="21" x2="38" y2="30" />
        <line x1="38" y1="25" x2="30" y2="30" />
        <line x1="38" y1="25" x2="46" y2="30" />
      </g>
    </svg>
  ),
  "parking": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <rect x="5" y="5" width="110" height="110" rx="8" fill="#003da5" />
      <text x="60" y="82" textAnchor="middle" fontSize="68" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">P</text>
    </svg>
  ),

  // ───────────── WARNING SIGNS (red-bordered triangle) ─────────────
  "other-danger": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <text x="60" y="88" textAnchor="middle" fontSize="52" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">!</text>
    </svg>
  ),
  "school": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Two children walking */}
      <g transform="translate(32,36)">
        {/* Child 1 */}
        <circle cx="18" cy="6" r="6" fill="#333" />
        <line x1="18" y1="12" x2="18" y2="32" stroke="#333" strokeWidth="3" />
        <line x1="18" y1="18" x2="10" y2="26" stroke="#333" strokeWidth="2.5" />
        <line x1="18" y1="18" x2="26" y2="26" stroke="#333" strokeWidth="2.5" />
        <line x1="18" y1="32" x2="12" y2="46" stroke="#333" strokeWidth="2.5" />
        <line x1="18" y1="32" x2="24" y2="46" stroke="#333" strokeWidth="2.5" />
        {/* Child 2 (smaller) */}
        <circle cx="40" cy="10" r="5" fill="#333" />
        <line x1="40" y1="15" x2="40" y2="32" stroke="#333" strokeWidth="2.5" />
        <line x1="40" y1="20" x2="34" y2="27" stroke="#333" strokeWidth="2" />
        <line x1="40" y1="20" x2="46" y2="27" stroke="#333" strokeWidth="2" />
        <line x1="40" y1="32" x2="35" y2="44" stroke="#333" strokeWidth="2" />
        <line x1="40" y1="32" x2="45" y2="44" stroke="#333" strokeWidth="2" />
      </g>
    </svg>
  ),
  "elderly": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Elderly person with walking stick */}
      <g transform="translate(34,34)">
        <circle cx="22" cy="6" r="6" fill="#333" />
        <path d="M22,12 Q20,25 22,32" stroke="#333" strokeWidth="3" fill="none" />
        <line x1="22" y1="18" x2="14" y2="28" stroke="#333" strokeWidth="2.5" />
        <line x1="22" y1="18" x2="30" y2="24" stroke="#333" strokeWidth="2.5" />
        <line x1="22" y1="32" x2="16" y2="48" stroke="#333" strokeWidth="2.5" />
        <line x1="22" y1="32" x2="28" y2="48" stroke="#333" strokeWidth="2.5" />
        {/* Walking stick */}
        <line x1="30" y1="24" x2="34" y2="50" stroke="#333" strokeWidth="2" />
        {/* Second elderly person */}
        <circle cx="44" cy="6" r="6" fill="#333" />
        <path d="M44,12 Q42,25 44,32" stroke="#333" strokeWidth="3" fill="none" />
        <line x1="44" y1="18" x2="36" y2="28" stroke="#333" strokeWidth="2.5" />
        <line x1="44" y1="32" x2="38" y2="48" stroke="#333" strokeWidth="2.5" />
        <line x1="44" y1="32" x2="50" y2="48" stroke="#333" strokeWidth="2.5" />
      </g>
    </svg>
  ),
  "crosswinds": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Windsock */}
      <g transform="translate(35,35)">
        <line x1="25" y1="55" x2="25" y2="0" stroke="#333" strokeWidth="3" />
        <path d="M25,5 L50,12 L50,22 L25,18 Z" fill="#cc0000" stroke="#333" strokeWidth="1.5" />
        <line x1="33" y1="7" x2="33" y2="17" stroke="white" strokeWidth="2" />
        <line x1="40" y1="9" x2="40" y2="19" stroke="white" strokeWidth="2" />
      </g>
    </svg>
  ),
  "steep-hill": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Hill slope */}
      <line x1="30" y1="85" x2="85" y2="42" stroke="#333" strokeWidth="5" />
      {/* Gradient text */}
      <text x="52" y="78" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">10%</text>
    </svg>
  ),
  "slippery-road": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Car skidding */}
      <g transform="translate(30,35)">
        <rect x="12" y="5" width="30" height="14" rx="5" fill="#333" />
        <path d="M16,5 L20,0 L38,0 L42,5" fill="#333" />
        <circle cx="18" cy="22" r="5" fill="#333" />
        <circle cx="36" cy="22" r="5" fill="#333" />
        {/* Skid marks */}
        <path d="M5,35 Q15,28 25,35 Q35,42 45,35 Q52,30 58,35" stroke="#333" strokeWidth="3" fill="none" />
      </g>
    </svg>
  ),
  "road-narrows": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <line x1="38" y1="88" x2="54" y2="38" stroke="#333" strokeWidth="5" />
      <line x1="82" y1="88" x2="66" y2="38" stroke="#333" strokeWidth="5" />
    </svg>
  ),
  "level-crossing": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Gate/barrier */}
      <g transform="translate(30,32)">
        <rect x="0" y="22" width="60" height="5" rx="1" fill="#333" />
        <rect x="0" y="32" width="60" height="5" rx="1" fill="#333" />
        <rect x="26" y="0" width="8" height="55" fill="#333" />
      </g>
    </svg>
  ),
  "deer": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Deer silhouette */}
      <g transform="translate(32,32)" fill="#333">
        {/* Body */}
        <ellipse cx="28" cy="35" rx="18" ry="10" />
        {/* Neck and head */}
        <path d="M14,30 Q8,18 12,12" stroke="#333" strokeWidth="4" fill="none" />
        <circle cx="10" cy="10" r="5" />
        {/* Antlers */}
        <path d="M8,6 L4,0 M8,4 L2,2" stroke="#333" strokeWidth="2" fill="none" />
        <path d="M12,6 L16,0 M12,4 L18,2" stroke="#333" strokeWidth="2" fill="none" />
        {/* Legs */}
        <line x1="16" y1="44" x2="14" y2="58" stroke="#333" strokeWidth="3" />
        <line x1="24" y1="44" x2="22" y2="58" stroke="#333" strokeWidth="3" />
        <line x1="34" y1="44" x2="36" y2="58" stroke="#333" strokeWidth="3" />
        <line x1="40" y1="44" x2="42" y2="58" stroke="#333" strokeWidth="3" />
        {/* Tail */}
        <path d="M46,32 Q50,28 48,26" stroke="#333" strokeWidth="2" fill="none" />
      </g>
    </svg>
  ),
  "falling-rocks": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <g transform="translate(30,30)" fill="#333">
        <polygon points="30,0 42,40 18,40" />
        <circle cx="28" cy="46" r="6" />
        <circle cx="38" cy="48" r="4" />
        <circle cx="22" cy="50" r="3" />
      </g>
    </svg>
  ),
  "cyclist-warning": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <g transform="translate(33,28)" fill="none" stroke="#333" strokeWidth="2.5">
        <circle cx="12" cy="42" r="11" />
        <circle cx="42" cy="42" r="11" />
        <line x1="12" y1="42" x2="27" y2="22" />
        <line x1="27" y1="22" x2="42" y2="42" />
        <line x1="27" y1="22" x2="27" y2="12" />
        <circle cx="29" cy="7" r="5" fill="#333" />
      </g>
    </svg>
  ),
  "low-aircraft": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Aircraft silhouette */}
      <g transform="translate(28,34)" fill="#333">
        {/* Fuselage */}
        <ellipse cx="32" cy="20" rx="26" ry="5" />
        {/* Wings */}
        <polygon points="22,15 42,15 38,8 26,8" />
        {/* Tail */}
        <polygon points="4,18 10,18 8,10 2,12" />
        {/* Engine lines */}
        <rect x="56" y="17" width="6" height="6" rx="2" />
      </g>
    </svg>
  ),
  "uneven-road": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <path d="M30,72 Q42,55 54,72 Q66,89 78,72" stroke="#333" strokeWidth="6" fill="none" />
    </svg>
  ),
  "series-bends": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <path d="M48,88 Q48,68 58,58 Q68,48 68,38 Q68,28 58,28" stroke="#333" strokeWidth="5" fill="none" />
      <polygon points="53,28 58,20 63,30" fill="#333" />
    </svg>
  ),
  "t-junction": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <line x1="35" y1="52" x2="85" y2="52" stroke="#333" strokeWidth="7" />
      <line x1="60" y1="52" x2="60" y2="88" stroke="#333" strokeWidth="7" />
    </svg>
  ),
  "ford": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <path d="M28,62 Q38,52 48,62 Q58,72 68,62 Q78,52 88,62" stroke="#3b82f6" strokeWidth="4" fill="none" />
      <path d="M28,74 Q38,64 48,74 Q58,84 68,74 Q78,64 88,74" stroke="#3b82f6" strokeWidth="4" fill="none" />
    </svg>
  ),
  "two-way-traffic": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Up arrow (red) */}
      <polygon points="48,35 60,20 72,35 65,35 65,80 55,80 55,35" fill="#cc0000" />
      {/* Down arrow (black) */}
      <polygon points="72,75 60,90 48,75 55,75 55,30 65,30 65,75" fill="#333" />
    </svg>
  ),
  "roundabout": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Circular arrows */}
      <circle cx="60" cy="58" r="14" fill="none" stroke="#333" strokeWidth="4" />
      <polygon points="50,46 56,40 56,52" fill="#333" />
      <polygon points="70,70 64,76 64,64" fill="#333" />
      <polygon points="74,52 80,58 68,58" fill="#333" />
    </svg>
  ),
  "hump-bridge": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      <path d="M28,80 Q60,30 92,80" stroke="#333" strokeWidth="5" fill="none" />
    </svg>
  ),
  "give-way": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {/* Inverted triangle */}
      <polygon points="60,110 8,18 112,18" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  ),

  // ───────────── INFORMATION & SPECIAL SIGNS ─────────────
  "stop": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="36,8 84,8 112,36 112,84 84,112 36,112 8,84 8,36" fill="#cc0000" stroke="white" strokeWidth="4" />
      <text x="60" y="72" textAnchor="middle" fontSize="34" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">STOP</text>
    </svg>
  ),
  "one-way": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 140 60">
      <rect x="2" y="2" width="136" height="56" rx="4" fill="#333" />
      <polygon points="90,10 130,30 90,50 90,40 10,40 10,20 90,20" fill="white" />
    </svg>
  ),
  "speed-camera": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <rect x="5" y="5" width="110" height="110" rx="8" fill="white" stroke="#333" strokeWidth="3" />
      <g transform="translate(25,28)">
        <rect x="8" y="12" width="54" height="38" rx="5" fill="#333" />
        <circle cx="35" cy="31" r="14" fill="#666" />
        <circle cx="35" cy="31" r="8" fill="#333" />
        <circle cx="35" cy="31" r="3" fill="#888" />
        <rect x="22" y="5" width="26" height="10" rx="3" fill="#333" />
        {/* Flash */}
        <polygon points="54,8 62,0 58,14 66,6" fill="#f5c518" stroke="#333" strokeWidth="1" />
      </g>
    </svg>
  ),
  "brown-tourist": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 160 60">
      <rect x="2" y="2" width="156" height="56" rx="4" fill="#8B4513" />
      <text x="80" y="28" textAnchor="middle" fontSize="16" fill="white" fontFamily="Arial, sans-serif" fontWeight="bold">Tourist</text>
      <text x="80" y="48" textAnchor="middle" fontSize="16" fill="white" fontFamily="Arial, sans-serif">Attraction</text>
      <circle cx="140" cy="30" r="10" fill="none" stroke="white" strokeWidth="2" />
      <text x="140" y="35" textAnchor="middle" fontSize="14" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">i</text>
    </svg>
  ),
  "motorway-blue": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 160 70">
      <rect x="2" y="2" width="156" height="66" rx="4" fill="#003da5" />
      <rect x="10" y="8" width="40" height="20" rx="3" fill="white" />
      <text x="30" y="23" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#003da5" fontFamily="Arial, sans-serif">M1</text>
      <text x="80" y="52" textAnchor="middle" fontSize="15" fill="white" fontFamily="Arial, sans-serif">The NORTH</text>
      <text x="80" y="38" textAnchor="middle" fontSize="12" fill="white" fontFamily="Arial, sans-serif">Sheffield  32</text>
    </svg>
  ),
  "primary-route": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 160 70">
      <rect x="2" y="2" width="156" height="66" rx="4" fill="#006b3f" />
      <rect x="10" y="8" width="44" height="20" rx="3" fill="#f5c518" />
      <text x="32" y="23" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">A42</text>
      <text x="100" y="25" textAnchor="middle" fontSize="15" fill="white" fontFamily="Arial, sans-serif">Ashby</text>
      <text x="140" y="25" textAnchor="middle" fontSize="14" fill="white" fontFamily="Arial, sans-serif">6</text>
      <text x="100" y="52" textAnchor="middle" fontSize="14" fill="white" fontFamily="Arial, sans-serif">Coalville  3</text>
    </svg>
  ),
  "roadworks-temp": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 160 70">
      <rect x="2" y="2" width="156" height="66" rx="4" fill="#f5c518" />
      <text x="80" y="30" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#333" fontFamily="Arial, sans-serif">ROAD WORKS</text>
      <text x="80" y="50" textAnchor="middle" fontSize="13" fill="#333" fontFamily="Arial, sans-serif">Delays possible</text>
    </svg>
  ),
  "no-through-road": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <rect x="10" y="10" width="100" height="100" rx="6" fill="white" stroke="#003da5" strokeWidth="6" />
      {/* T-bar in red */}
      <line x1="60" y1="90" x2="60" y2="50" stroke="#cc0000" strokeWidth="8" />
      <line x1="35" y1="50" x2="85" y2="50" stroke="#cc0000" strokeWidth="8" />
    </svg>
  ),
  "quayside": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points="60,8 112,102 8,102" fill="white" stroke="#cc0000" strokeWidth="6" strokeLinejoin="round" />
      {/* Car near water */}
      <g transform="translate(28,38)">
        <rect x="16" y="0" width="28" height="14" rx="4" fill="#333" />
        <circle cx="22" cy="17" r="4" fill="#333" />
        <circle cx="38" cy="17" r="4" fill="#333" />
        {/* Quayside edge */}
        <line x1="8" y1="25" x2="56" y2="25" stroke="#333" strokeWidth="3" />
        {/* Water */}
        <path d="M8,32 Q16,28 24,32 Q32,36 40,32 Q48,28 56,32" stroke="#3b82f6" strokeWidth="2.5" fill="none" />
        <path d="M8,38 Q16,34 24,38 Q32,42 40,38 Q48,34 56,38" stroke="#3b82f6" strokeWidth="2.5" fill="none" />
      </g>
    </svg>
  ),
  "chevron-bend": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 80">
      <rect x="2" y="2" width="116" height="76" rx="4" fill="white" stroke="#333" strokeWidth="2" />
      <polygon points="20,65 35,35 50,65" fill="none" stroke="#cc0000" strokeWidth="5" strokeLinejoin="round" />
      <polygon points="45,65 60,35 75,65" fill="none" stroke="#cc0000" strokeWidth="5" strokeLinejoin="round" />
      <polygon points="70,65 85,35 100,65" fill="none" stroke="#cc0000" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  ),
  // Pelican / Toucan / Puffin crossing signals
  "pelican-crossing": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <rect x="30" y="5" width="60" height="110" rx="8" fill="#333" />
      <circle cx="60" cy="30" r="16" fill="#cc0000" />
      <circle cx="60" cy="68" r="16" fill="#444" stroke="#555" strokeWidth="1" />
      <circle cx="60" cy="96" r="12" fill="#f5c518" />
      {/* Red man */}
      <g transform="translate(52,20)" fill="white">
        <circle cx="8" cy="2" r="3" />
        <line x1="8" y1="5" x2="8" y2="14" stroke="white" strokeWidth="2" />
        <line x1="8" y1="8" x2="3" y2="12" stroke="white" strokeWidth="1.5" />
        <line x1="8" y1="8" x2="13" y2="12" stroke="white" strokeWidth="1.5" />
        <line x1="8" y1="14" x2="4" y2="20" stroke="white" strokeWidth="1.5" />
        <line x1="8" y1="14" x2="12" y2="20" stroke="white" strokeWidth="1.5" />
      </g>
    </svg>
  ),
  "zebra-crossing": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 80">
      <rect x="2" y="2" width="116" height="76" rx="4" fill="#555" />
      {/* Zebra stripes */}
      {[0,1,2,3,4,5,6].map(i => (
        <rect key={i} x={12 + i*14} y="20" width="8" height="40" fill="white" />
      ))}
      {/* Belisha beacons */}
      <circle cx="10" cy="16" r="8" fill="#f5c518" stroke="#333" strokeWidth="2" />
      <line x1="10" y1="24" x2="10" y2="76" stroke="#333" strokeWidth="3" />
      <circle cx="110" cy="16" r="8" fill="#f5c518" stroke="#333" strokeWidth="2" />
      <line x1="110" y1="24" x2="110" y2="76" stroke="#333" strokeWidth="3" />
    </svg>
  ),
  "box-junction": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <rect x="10" y="10" width="100" height="100" fill="#f5c518" stroke="#333" strokeWidth="2" />
      {/* Cross-hatching */}
      <line x1="10" y1="10" x2="110" y2="110" stroke="#333" strokeWidth="3" />
      <line x1="110" y1="10" x2="10" y2="110" stroke="#333" strokeWidth="3" />
      <line x1="35" y1="10" x2="110" y2="85" stroke="#333" strokeWidth="2" />
      <line x1="10" y1="35" x2="85" y2="110" stroke="#333" strokeWidth="2" />
      <line x1="85" y1="10" x2="10" y2="85" stroke="#333" strokeWidth="2" />
      <line x1="110" y1="35" x2="35" y2="110" stroke="#333" strokeWidth="2" />
    </svg>
  ),
  "l-plates": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 100 120">
      <rect x="5" y="5" width="90" height="110" rx="4" fill="white" stroke="#cc0000" strokeWidth="4" />
      <text x="50" y="85" textAnchor="middle" fontSize="72" fontWeight="bold" fill="#cc0000" fontFamily="Arial, sans-serif">L</text>
    </svg>
  ),
  "p-plates": ({ size = 120 }) => (
    <svg width={size} height={size} viewBox="0 0 100 120">
      <rect x="5" y="5" width="90" height="110" rx="4" fill="white" stroke="#006b3f" strokeWidth="4" />
      <text x="50" y="85" textAnchor="middle" fontSize="72" fontWeight="bold" fill="#006b3f" fontFamily="Arial, sans-serif">P</text>
    </svg>
  ),
};

interface RoadSignProps {
  signKey: string;
  size?: number;
  className?: string;
}

const RoadSign = ({ signKey, size = 100, className = "" }: RoadSignProps) => {
  const SignComponent = signs[signKey];
  if (!SignComponent) return null;

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <SignComponent size={size} />
    </div>
  );
};

export default RoadSign;
