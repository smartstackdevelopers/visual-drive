export interface HighwayCodeSection {
  id: string;
  title: string;
  icon: string;
  category: string;
  items: HighwayCodeItem[];
}

export interface HighwayCodeItem {
  title: string;
  content: string;
  keyFact?: boolean;
  signKey?: string;
}

export const HIGHWAY_CODE_CATEGORIES = [
  "Speed Limits",
  "Road Markings",
  "Traffic Signs",
  "Traffic Lights",
  "Road Users",
  "Junctions & Roundabouts",
  "Motorways",
  "Stopping Distances",
  "Pedestrian Crossings",
  "Parking Rules",
  "Vehicle Safety",
  "Emergencies",
] as const;

export const HIGHWAY_CODE_DATA: HighwayCodeSection[] = [
  {
    id: "speed-limits",
    title: "Speed Limits",
    icon: "🚗",
    category: "Speed Limits",
    items: [
      {
        title: "Built-up areas",
        content: "30 mph unless signs show otherwise. Look for street lights — if they are 200 yards (183m) apart or less, the speed limit is usually 30 mph.",
        keyFact: true,
      },
      {
        title: "Single carriageway",
        content: "60 mph for cars and motorcycles. 50 mph for cars towing caravans/trailers. Some roads may have lower limits shown by signs.",
        keyFact: true,
      },
      {
        title: "Dual carriageway",
        content: "70 mph for cars and motorcycles. 60 mph for cars towing caravans/trailers. 60 mph for buses, coaches, and minibuses.",
        keyFact: true,
      },
      {
        title: "Motorway",
        content: "70 mph for cars and motorcycles. 60 mph for cars towing caravans/trailers. Variable speed limits may apply on smart motorways.",
        keyFact: true,
      },
      {
        title: "20 mph zones",
        content: "Found in residential areas, near schools, and in town centres. Often have traffic calming measures like speed bumps.",
      },
      {
        title: "National speed limit sign",
        content: "A white circular sign with a black diagonal stripe means the national speed limit applies: 30 mph in built-up areas, 60 mph on single carriageways, 70 mph on dual carriageways/motorways.",
        signKey: "national-speed-limit",
        keyFact: true,
      },
      {
        title: "Speed limit for goods vehicles",
        content: "Goods vehicles over 7.5 tonnes: 50 mph on single carriageways, 56 mph on dual carriageways, 60 mph on motorways (with speed limiter).",
      },
      {
        title: "Temporary speed limits",
        content: "Shown at roadworks or in variable speed limit areas on smart motorways. Always obey temporary limits — speed cameras may be active.",
      },
    ],
  },
  {
    id: "road-markings",
    title: "Road Markings",
    icon: "🛤️",
    category: "Road Markings",
    items: [
      {
        title: "White broken centre line",
        content: "Separates traffic flowing in opposite directions. You can cross this line to overtake if it is safe.",
      },
      {
        title: "White solid centre line",
        content: "Do NOT cross or straddle this line unless turning into a side road or passing a stationary vehicle, a road maintenance vehicle, a pedal cycle, or a horse travelling at 10 mph or less.",
        keyFact: true,
      },
      {
        title: "Double white lines (nearest solid)",
        content: "You must NOT cross or straddle the line nearest to you. You may cross the line furthest from you if it is broken and safe to do so.",
        keyFact: true,
      },
      {
        title: "Hatched markings",
        content: "Bordered by broken white lines — you should not enter unless safe. Bordered by solid white lines — you MUST NOT enter except in an emergency.",
        keyFact: true,
      },
      {
        title: "Yellow box junction",
        content: "You MUST NOT enter unless your exit is clear. Exception: you can wait in the box if turning right and only stopped by oncoming traffic or vehicles also turning right.",
        keyFact: true,
      },
      {
        title: "Single yellow line",
        content: "No waiting during times shown on nearby signs. Outside those times you may wait and unload.",
      },
      {
        title: "Double yellow lines",
        content: "No waiting at any time. You may stop briefly to drop off or pick up passengers, unless there are also kerb markings.",
        keyFact: true,
      },
      {
        title: "Red lines (Red Route)",
        content: "Single red line: no stopping during times shown. Double red line: no stopping at any time. Found mainly in London.",
      },
      {
        title: "Zig-zag lines",
        content: "White zig-zag lines near pedestrian crossings — you MUST NOT park or overtake the lead vehicle on this area.",
        keyFact: true,
      },
      {
        title: "Lane arrows",
        content: "White arrows painted on the road indicate which direction traffic in that lane must go. Get into the correct lane in good time.",
      },
    ],
  },
  {
    id: "traffic-signs",
    title: "Traffic Signs",
    icon: "🚦",
    category: "Traffic Signs",
    items: [
      {
        title: "Circular signs — orders",
        content: "Red circle = prohibition (things you must NOT do). Blue circle = positive instruction (things you MUST do). Remember: circles give orders.",
        keyFact: true,
      },
      {
        title: "Triangular signs — warnings",
        content: "Red-bordered triangles warn of hazards ahead. The symbol inside tells you what the hazard is. Slow down and be prepared.",
        keyFact: true,
      },
      {
        title: "Rectangular signs — information",
        content: "Blue rectangles on motorways, green on primary routes, white on minor roads. Brown for tourist destinations.",
        keyFact: true,
      },
      {
        title: "Stop sign",
        content: "The only octagonal sign. You MUST stop at the line. A 'Give Way' sign (inverted triangle) means give way to traffic on the main road.",
        signKey: "stop",
        keyFact: true,
      },
      {
        title: "Give Way sign",
        content: "Inverted red triangle. Slow down and be ready to stop. Give way to traffic on the main road.",
        signKey: "give-way",
      },
      {
        title: "No entry",
        content: "Red circle with white horizontal bar. You must not enter this road from this direction.",
        signKey: "no-entry",
        keyFact: true,
      },
      {
        title: "One way",
        content: "Blue rectangular sign with a white arrow indicating the direction of traffic flow.",
      },
      {
        title: "Mini roundabout",
        content: "Blue circular sign with white arrows. Traffic goes clockwise around the white circle.",
        signKey: "mini-roundabout",
      },
      {
        title: "No overtaking",
        content: "Red circle with two cars side by side. Do not overtake any moving vehicle.",
        signKey: "no-overtaking",
      },
      {
        title: "School crossing patrol",
        content: "Warning sign showing children. Often accompanied by flashing amber lights during school hours.",
      },
    ],
  },
  {
    id: "traffic-lights",
    title: "Traffic Lights",
    icon: "🚥",
    category: "Traffic Lights",
    items: [
      {
        title: "Red light",
        content: "Stop and wait behind the stop line. Do not go until the light changes to green.",
        keyFact: true,
      },
      {
        title: "Red and amber together",
        content: "Stop. Do not pass through or start until green shows. This means the lights are about to change to green.",
        keyFact: true,
      },
      {
        title: "Green light",
        content: "You may go if the way is clear. Check for pedestrians and other traffic before proceeding.",
      },
      {
        title: "Amber light",
        content: "Stop at the stop line. You may only continue if you have already crossed the stop line or are so close that stopping would cause an accident.",
        keyFact: true,
      },
      {
        title: "Green filter arrow",
        content: "You may go in the direction of the arrow regardless of other signals. Give way to pedestrians and traffic already in the junction.",
      },
      {
        title: "Flashing amber at pelican crossing",
        content: "Give way to pedestrians who are still on the crossing. If the crossing is clear, you may proceed with caution.",
        keyFact: true,
      },
      {
        title: "Temporary traffic lights",
        content: "Found at roadworks. Treat them the same as permanent lights. A red light means stop.",
      },
    ],
  },
  {
    id: "road-users",
    title: "Road Users",
    icon: "🚶",
    category: "Road Users",
    items: [
      {
        title: "Pedestrians",
        content: "Always give way to pedestrians at junctions if they have started to cross. Give them plenty of room, especially children, elderly, and disabled people.",
        keyFact: true,
      },
      {
        title: "Cyclists",
        content: "Give cyclists at least 1.5 metres of space when overtaking at speeds up to 30 mph, and at least 2 metres at higher speeds. Check for cyclists before opening your door.",
        keyFact: true,
      },
      {
        title: "Motorcyclists",
        content: "Motorcyclists are vulnerable. Always check your mirrors and blind spots before changing lanes. They can be harder to see, especially in bad weather.",
      },
      {
        title: "Horse riders",
        content: "Slow down and give them plenty of room. Pass wide and slow. Do not rev your engine or sound your horn as this may frighten the horse.",
        keyFact: true,
      },
      {
        title: "Large vehicles",
        content: "Give large vehicles extra room. They need more space to turn and may swing out before turning. Don't overtake on the left. Stay out of their blind spots.",
        keyFact: true,
      },
      {
        title: "Emergency vehicles",
        content: "Pull over safely when you hear sirens or see flashing blue lights. Do not mount the kerb or break the law. Do not enter bus lanes or block junctions.",
        keyFact: true,
      },
      {
        title: "Buses",
        content: "Give way to buses signalling to pull out from a bus stop, especially in a built-up area. Be patient — they are providing a public service.",
      },
      {
        title: "Powered mobility vehicles",
        content: "These small vehicles are used by disabled people. Treat them the same as pedestrians on the pavement or as slow-moving vehicles on the road.",
      },
    ],
  },
  {
    id: "junctions",
    title: "Junctions & Roundabouts",
    icon: "🔄",
    category: "Junctions & Roundabouts",
    items: [
      {
        title: "Approaching a junction",
        content: "Use the MSM routine: Mirror, Signal, Manoeuvre. Check mirrors, signal in good time, and position your vehicle correctly.",
        keyFact: true,
      },
      {
        title: "Roundabout approach",
        content: "Give way to traffic from the right unless road markings direct otherwise. Keep moving if the way is clear.",
        keyFact: true,
      },
      {
        title: "Turning left at roundabout",
        content: "Approach in the left lane. Signal left on approach. Stay in the left lane throughout.",
      },
      {
        title: "Going straight at roundabout",
        content: "Approach in either lane (unless markings say otherwise). No signal on approach. Signal left after passing the exit before yours.",
        keyFact: true,
      },
      {
        title: "Turning right at roundabout",
        content: "Approach in the right lane. Signal right on approach. Move to the left lane after passing the exit before yours and signal left.",
      },
      {
        title: "Box junctions",
        content: "Do not enter unless your exit is clear. You may wait in the box only when turning right if your exit is clear but you are prevented by oncoming traffic.",
        keyFact: true,
      },
      {
        title: "T-junctions",
        content: "Traffic on the main road has priority. Look both ways before emerging. Use the 'peep and creep' method if your view is blocked.",
      },
      {
        title: "Unmarked crossroads",
        content: "No road has priority. Proceed with great caution and be prepared to give way.",
      },
    ],
  },
  {
    id: "motorways",
    title: "Motorways",
    icon: "🛣️",
    category: "Motorways",
    items: [
      {
        title: "Who cannot use motorways",
        content: "Pedestrians, cyclists, horse riders, certain slow-moving vehicles, and learner drivers (unless with an approved instructor in a car displaying L plates from June 2018).",
        keyFact: true,
      },
      {
        title: "Joining the motorway",
        content: "Build up speed on the slip road (acceleration lane) to match motorway traffic. Give way to traffic already on the motorway. Adjust your speed to fit safely into the traffic flow.",
        keyFact: true,
      },
      {
        title: "Lane discipline",
        content: "Keep to the left lane unless overtaking. Return to the left lane once you have finished overtaking. Do not undertake (overtake on the left) except in congested conditions.",
        keyFact: true,
      },
      {
        title: "Hard shoulder",
        content: "Only stop on the hard shoulder in a genuine emergency. Switch on your hazard lights and use the emergency telephone. On smart motorways, the hard shoulder may be used as a running lane.",
        keyFact: true,
      },
      {
        title: "Smart motorways",
        content: "Use overhead gantry signs. A red X means the lane is closed — do not drive in it. Variable speed limits are enforced by cameras. Emergency refuge areas replace the hard shoulder.",
        keyFact: true,
      },
      {
        title: "Leaving the motorway",
        content: "Indicate left in good time. Move into the left lane well before your exit. Reduce speed on the slip road, not the motorway. Check your speedometer — you may be going faster than you think.",
        keyFact: true,
      },
      {
        title: "Motorway fog",
        content: "Use dipped headlights. Use rear fog lights if visibility is below 100 metres. Keep a safe distance — you should be able to stop in the distance you can see.",
      },
      {
        title: "Tiredness on motorways",
        content: "Monotonous driving increases drowsiness. Take a break every 2 hours. Stop at services — do not stop on the hard shoulder for a rest.",
        keyFact: true,
      },
    ],
  },
  {
    id: "stopping-distances",
    title: "Stopping Distances",
    icon: "📏",
    category: "Stopping Distances",
    items: [
      {
        title: "Thinking + braking = stopping",
        content: "Stopping distance = thinking distance + braking distance. Thinking distance is the distance travelled while deciding to brake. Braking distance is the distance to stop once brakes are applied.",
        keyFact: true,
      },
      {
        title: "20 mph",
        content: "Thinking: 6m (20ft). Braking: 6m (20ft). Total stopping: 12m (40ft) — about 3 car lengths.",
        keyFact: true,
      },
      {
        title: "30 mph",
        content: "Thinking: 9m (30ft). Braking: 14m (45ft). Total stopping: 23m (75ft) — about 6 car lengths.",
        keyFact: true,
      },
      {
        title: "40 mph",
        content: "Thinking: 12m (40ft). Braking: 24m (80ft). Total stopping: 36m (120ft) — about 9 car lengths.",
      },
      {
        title: "50 mph",
        content: "Thinking: 15m (50ft). Braking: 38m (125ft). Total stopping: 53m (175ft) — about 13 car lengths.",
      },
      {
        title: "60 mph",
        content: "Thinking: 18m (60ft). Braking: 55m (180ft). Total stopping: 73m (240ft) — about 18 car lengths.",
        keyFact: true,
      },
      {
        title: "70 mph",
        content: "Thinking: 21m (70ft). Braking: 75m (245ft). Total stopping: 96m (315ft) — about 24 car lengths.",
        keyFact: true,
      },
      {
        title: "Wet conditions",
        content: "Stopping distances can DOUBLE in wet weather. On ice they can be TEN TIMES further. Always increase your following distance.",
        keyFact: true,
      },
      {
        title: "Two-second rule",
        content: "In dry conditions, keep at least a 2-second gap from the vehicle in front. Double this in wet weather. Use a fixed reference point to measure.",
        keyFact: true,
      },
    ],
  },
  {
    id: "pedestrian-crossings",
    title: "Pedestrian Crossings",
    icon: "🚸",
    category: "Pedestrian Crossings",
    items: [
      {
        title: "Zebra crossing",
        content: "Give way to pedestrians waiting or on the crossing. Slow down and be ready to stop. Do not wave pedestrians across — they need to decide when it's safe.",
        keyFact: true,
      },
      {
        title: "Pelican crossing",
        content: "Traffic-light controlled with a push button for pedestrians. Flashing amber means give way to pedestrians still crossing, then you may go if clear.",
        keyFact: true,
      },
      {
        title: "Puffin crossing",
        content: "Similar to pelican but sensors detect pedestrians on the crossing. The green light for drivers will not show until the crossing is clear. No flashing amber phase.",
        keyFact: true,
      },
      {
        title: "Toucan crossing",
        content: "Shared by pedestrians and cyclists. Both can cross together. Wider than a pelican crossing. No flashing amber phase.",
        keyFact: true,
      },
      {
        title: "Pegasus crossing",
        content: "Also called an equestrian crossing. Used by horse riders as well as pedestrians and cyclists. Has higher controls for riders on horseback.",
      },
      {
        title: "School crossing patrol",
        content: "When a school crossing patrol shows a stop sign, you MUST stop. Do not wave children across. Wait until the patrol has returned to the pavement.",
        keyFact: true,
      },
    ],
  },
  {
    id: "parking",
    title: "Parking Rules",
    icon: "🅿️",
    category: "Parking Rules",
    items: [
      {
        title: "Where NOT to park",
        content: "Never park on a pedestrian crossing, zig-zag lines, clearway, bus stop, opposite or within 10m of a junction, near a school entrance, on a cycle lane, or where it would block emergency access.",
        keyFact: true,
      },
      {
        title: "Parking at night",
        content: "On roads with a speed limit over 30 mph, you must use parking lights. Cars can park without lights on roads with a 30 mph limit, facing the direction of traffic flow.",
        keyFact: true,
      },
      {
        title: "Parking on a hill — uphill",
        content: "Turn the steering wheel away from the kerb and leave in gear. If the vehicle rolls back, it will turn into the kerb and stop.",
        keyFact: true,
      },
      {
        title: "Parking on a hill — downhill",
        content: "Turn the steering wheel towards the kerb and leave in reverse gear. Apply the handbrake firmly.",
        keyFact: true,
      },
      {
        title: "Blue badge parking",
        content: "Blue badge holders can park on yellow lines for up to 3 hours (unless there is a ban on loading/unloading). The badge and clock must be displayed.",
      },
      {
        title: "Controlled parking zones",
        content: "Entry signs show the hours of operation. Within the zone, there may be no repeater signs — the zone rules apply throughout.",
      },
    ],
  },
  {
    id: "vehicle-safety",
    title: "Vehicle Safety",
    icon: "🔧",
    category: "Vehicle Safety",
    items: [
      {
        title: "Tyre tread depth",
        content: "The legal minimum tread depth is 1.6mm across the central three-quarters of the tread, around the entire circumference. Below this is illegal and dangerous.",
        keyFact: true,
      },
      {
        title: "Tyre pressure",
        content: "Check tyre pressures weekly when tyres are cold. Incorrect pressure affects handling, braking, and fuel consumption. Check your vehicle handbook for correct pressures.",
        keyFact: true,
      },
      {
        title: "Seat belts",
        content: "Drivers MUST wear a seat belt unless exempt. You are responsible for ensuring passengers under 14 wear a belt. Adult passengers are responsible for their own belt.",
        keyFact: true,
      },
      {
        title: "Head restraints",
        content: "Correctly adjusted head restraints reduce the risk of neck injury (whiplash) in a crash. The top should be at least as high as the top of your eyes.",
      },
      {
        title: "Lights check",
        content: "Regularly check all lights are working: headlights (dipped and main beam), brake lights, indicators, fog lights, and number plate light.",
      },
      {
        title: "Windscreen washer fluid",
        content: "Keep topped up at all times. It is an offence to use wipers without washer fluid. Add screen wash to prevent freezing in winter.",
      },
      {
        title: "Engine oil",
        content: "Check oil level regularly using the dipstick. Oil should be between the minimum and maximum marks. Top up if needed — do not overfill.",
      },
      {
        title: "Coolant",
        content: "Check coolant level when the engine is cold. A warning light on the dashboard means the engine is overheating — stop as soon as it's safe.",
      },
    ],
  },
  {
    id: "emergencies",
    title: "Emergencies",
    icon: "🚨",
    category: "Emergencies",
    items: [
      {
        title: "Motorway breakdown",
        content: "Pull onto the hard shoulder or emergency refuge area. Switch on hazard lights. Leave via the left door. Walk to an emergency phone — arrows on posts show the way. Do NOT cross the carriageway.",
        keyFact: true,
      },
      {
        title: "At the scene of an accident",
        content: "Warn other traffic, call 999, do not move casualties unless in danger, do not remove helmets from motorcyclists, give first aid if trained.",
        keyFact: true,
      },
      {
        title: "First on scene — priorities",
        content: "D.R.A.B.C: Danger, Response, Airway, Breathing, Circulation. Ensure the area is safe before helping. Check for consciousness. Open the airway by tilting the head back.",
        keyFact: true,
      },
      {
        title: "Fire in a vehicle",
        content: "Stop as quickly and safely as possible. Get everyone out. Call 999. Do not open the bonnet if you suspect an engine fire — it could feed the flames.",
        keyFact: true,
      },
      {
        title: "Tyre blowout",
        content: "Hold the steering wheel firmly. Do not brake harshly. Allow the vehicle to slow down gradually. Pull over when safe.",
        keyFact: true,
      },
      {
        title: "Brake failure",
        content: "Pump the brake pedal rapidly. Use a lower gear to slow down. Use the handbrake carefully. Look for an escape route — avoid other vehicles and pedestrians.",
      },
      {
        title: "Aquaplaning",
        content: "Caused by water between your tyres and the road. Ease off the accelerator and allow speed to reduce. Do not brake or steer sharply.",
        keyFact: true,
      },
      {
        title: "Reporting an accident",
        content: "You must report an accident to the police within 24 hours if someone is injured and you did not exchange details at the scene. Stop and give your details if asked.",
        keyFact: true,
      },
    ],
  },
];
