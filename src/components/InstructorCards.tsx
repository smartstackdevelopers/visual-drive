import { Star, MapPin, ArrowRight, Car, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { allInstructors } from "@/data/instructors";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import VerifiedBadge from "@/components/VerifiedBadge";

const featured = allInstructors.slice(0, 3);

const InstructorCards = () => (
  <section className="py-20 sm:py-24 lg:py-28">
    <div className="max-w-7xl mx-auto px-6 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="lg:flex lg:items-end lg:justify-between mb-12 sm:mb-14"
      >
        <div>
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">Featured</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">Top-rated instructors</h2>
        </div>
        <Button variant="outline" size="lg" className="hidden lg:inline-flex h-11 text-sm font-semibold rounded-full px-6" asChild>
          <Link to="/find-instructors">View All <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {featured.map((inst, i) => (
          <motion.div
            key={inst.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12, duration: 0.5 }}
            className="group relative border border-border/60 rounded-2xl overflow-hidden bg-background hover:border-primary/30 hover:shadow-xl transition-all duration-300"
          >
            {/* Top gradient accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/40" />

            <div className="p-6">
              {/* Header: Avatar + Info + Rating */}
              <div className="flex items-start gap-4 mb-5">
                <div className="relative">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                    <AvatarImage src={inst.avatar} alt={inst.name} className="object-cover" />
                    <AvatarFallback className="bg-primary text-primary-foreground font-bold text-sm">
                      {inst.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                    <div className="bg-green-500 h-3 w-3 rounded-full border-2 border-background" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-[15px] truncate text-foreground">{inst.name}</h3>
                    <VerifiedBadge size="sm" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{inst.school}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3 shrink-0 text-primary/60" /> {inst.areas[0]}
                  </p>
                </div>
              </div>

              {/* Rating bar */}
              <div className="flex items-center gap-2 mb-4 bg-muted/50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, j) => (
                    <Star
                      key={j}
                      className={`h-3.5 w-3.5 ${
                        j < Math.floor(inst.rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-muted text-muted"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-foreground">{inst.rating}</span>
                <span className="text-xs text-muted-foreground">({inst.reviews} reviews)</span>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                <Badge variant="secondary" className="text-xs font-medium h-7 gap-1 rounded-full px-3">
                  <Car className="h-3 w-3" />
                  {inst.transmission}
                </Badge>
                <Badge variant="secondary" className="text-xs font-medium h-7 gap-1 rounded-full px-3">
                  <Shield className="h-3 w-3" />
                  {inst.passRate} pass rate
                </Badge>
                <Badge variant="outline" className="text-xs font-medium h-7 rounded-full px-3 text-muted-foreground">
                  {inst.car}
                </Badge>
              </div>

              {/* Footer: Price + CTA */}
              <div className="flex items-center justify-between pt-4 border-t border-border/60">
                <div>
                  <p className="text-xl font-extrabold text-foreground">
                    £{inst.price}
                    <span className="text-xs font-normal text-muted-foreground">/hr</span>
                  </p>
                </div>
                <Button
                  size="sm"
                  className="h-10 text-[13px] font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 shadow-md shadow-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-shadow"
                  asChild
                >
                  <Link to={`/instructor/${inst.id}`}>View Profile</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 text-center lg:hidden">
        <Button variant="outline" size="lg" className="h-11 text-sm rounded-full px-6" asChild>
          <Link to="/find-instructors">View All Instructors <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  </section>
);

export default InstructorCards;
