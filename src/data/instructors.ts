import avatarCarol from "@/assets/avatar-carol.jpg";
import avatarAlice from "@/assets/avatar-alice.jpg";
import avatarJames from "@/assets/avatar-james.jpg";
import avatarEmily from "@/assets/avatar-emily.jpg";
import avatarDavid from "@/assets/avatar-david.jpg";
import avatarSarah from "@/assets/avatar-sarah.jpg";

export interface Instructor {
  id: string;
  name: string;
  school: string;
  transmission: string;
  price: number;
  areas: string[];
  rating: number;
  reviews: number;
  car: string;
  about: string;
  passRate: string;
  avatar: string;
  gender?: "male" | "female" | "other";
  testimonials: { name: string; rating: number; date: string; text: string }[];
}

export const allInstructors: Instructor[] = [
  {
    id: "carol-white",
    name: "Carol White",
    school: "White Driving Academy",
    transmission: "Automatic",
    price: 38,
    areas: ["Birmingham B1", "Birmingham B2"],
    rating: 5.0,
    reviews: 64,
    car: "VW Golf DSG",
    about: "Automatic only. Calm approach, ideal for anxious learners.",
    passRate: "96%",
    avatar: avatarCarol,
    gender: "female",
    testimonials: [
      { name: "David Student", rating: 5, date: "07 Mar 2026", text: "Carol was incredibly patient and helped me pass first time!" },
      { name: "Emma Learner", rating: 5, date: "01 Mar 2026", text: "Best instructor I could have asked for. Very calm and clear." },
    ],
  },
  {
    id: "alice-smith",
    name: "Alice Smith",
    school: "Smith Driving School",
    transmission: "Manual",
    price: 35,
    areas: ["London NW1", "London SW1A", "London W1"],
    rating: 4.8,
    reviews: 112,
    car: "Ford Fiesta",
    about: "Experienced manual instructor with over 10 years teaching in central London. Great with nervous beginners.",
    passRate: "92%",
    avatar: avatarAlice,
    gender: "female",
    testimonials: [
      { name: "Tom R.", rating: 5, date: "05 Mar 2026", text: "Alice made learning to drive so easy and stress-free." },
      { name: "Sarah K.", rating: 4, date: "28 Feb 2026", text: "Very thorough and professional. Highly recommend." },
    ],
  },
  {
    id: "james-okonkwo",
    name: "James Okonkwo",
    school: "Okonkwo Drive",
    transmission: "Automatic",
    price: 32,
    areas: ["Manchester M1", "Manchester M2"],
    rating: 4.9,
    reviews: 89,
    car: "Toyota Yaris Hybrid",
    about: "Friendly and supportive automatic instructor. Specialises in intensive courses and test preparation.",
    passRate: "91%",
    avatar: avatarJames,
    gender: "male",
    testimonials: [
      { name: "Priya M.", rating: 5, date: "04 Mar 2026", text: "James is amazing! Passed my test after just 20 hours." },
    ],
  },
  {
    id: "emily-chen",
    name: "Emily Chen",
    school: "Chen's Driving Lessons",
    transmission: "Manual",
    price: 40,
    areas: ["London E1", "London E2"],
    rating: 5.0,
    reviews: 214,
    car: "MINI Cooper",
    about: "Top-rated manual instructor in East London. Structured lesson plans tailored to each student.",
    passRate: "97%",
    avatar: avatarEmily,
    gender: "female",
    testimonials: [
      { name: "Jake W.", rating: 5, date: "06 Mar 2026", text: "Emily is the best! Her structured approach really works." },
      { name: "Lisa T.", rating: 5, date: "02 Mar 2026", text: "Worth every penny. Passed first time with zero minors." },
    ],
  },
  {
    id: "david-brown",
    name: "David Brown",
    school: "Brown's Auto School",
    transmission: "Manual",
    price: 30,
    areas: ["Leeds LS1", "Leeds LS2"],
    rating: 4.7,
    reviews: 45,
    car: "Vauxhall Corsa",
    about: "Affordable lessons in Leeds. Patient and encouraging, great for complete beginners.",
    passRate: "88%",
    avatar: avatarDavid,
    gender: "male",
    testimonials: [
      { name: "Mark D.", rating: 5, date: "03 Mar 2026", text: "David is so patient. Really built up my confidence." },
    ],
  },
  {
    id: "sarah-mitchell",
    name: "Sarah Mitchell",
    school: "Mitchell Driving",
    transmission: "Automatic",
    price: 36,
    areas: ["Bristol BS1", "Bristol BS2"],
    rating: 4.6,
    reviews: 78,
    car: "Nissan Qashqai",
    about: "Relaxed, no-pressure lessons in Bristol. Specialises in helping anxious drivers gain confidence.",
    passRate: "94%",
    avatar: avatarSarah,
    gender: "female",
    testimonials: [
      { name: "Anna P.", rating: 5, date: "01 Mar 2026", text: "Sarah helped me overcome my fear of driving. Wonderful instructor." },
    ],
  },
];
