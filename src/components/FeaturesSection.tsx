import { Shield, MapPin, Star, CreditCard, CheckCircle, Clock } from "lucide-react";

const features = [
  { icon: Shield, title: "Verified & Vetted", desc: "Every instructor is DBS checked, DVSA licensed, and fully insured." },
  { icon: MapPin, title: "Local to You", desc: "Find qualified instructors in your area with real-time availability." },
  { icon: Star, title: "Honest Reviews", desc: "Read genuine, verified reviews from real learners." },
  { icon: CreditCard, title: "Transparent Pricing", desc: "Compare prices upfront — no hidden fees or charges." },
  { icon: Clock, title: "Instant Booking", desc: "Book your first lesson in under 2 minutes." },
  { icon: CheckCircle, title: "Track Progress", desc: "Monitor your journey with skill checklists and notes." },
];

const FeaturesSection = () => (
  <section className="py-16 sm:py-24">
    <div className="container px-4">
      <div className="text-center mb-12 sm:mb-16">
        <p className="text-sm font-semibold text-primary mb-2">Why Visual Drive</p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
          Everything you need to get on the road
        </h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
        {features.map((f) => (
          <div
            key={f.title}
            className="group rounded-lg border border-border p-4 sm:p-6 hover:border-primary/20 hover:shadow-card-hover transition-all duration-200"
          >
            <div className="mb-3 h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <f.icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <h3 className="font-semibold text-sm sm:text-base mb-1">{f.title}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
