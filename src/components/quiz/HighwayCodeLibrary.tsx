import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, BookOpen, Star, ChevronRight, ChevronDown, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import RoadSign from "@/components/RoadSign";
import { HIGHWAY_CODE_DATA, HIGHWAY_CODE_CATEGORIES, type HighwayCodeSection } from "@/data/highway-code";

interface HighwayCodeLibraryProps {
  onBack: () => void;
}

const HighwayCodeLibrary = ({ onBack }: HighwayCodeLibraryProps) => {
  const [search, setSearch] = useState("");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredSections = useMemo(() => {
    let sections = HIGHWAY_CODE_DATA;

    if (selectedCategory) {
      sections = sections.filter(s => s.category === selectedCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      sections = sections
        .map(section => ({
          ...section,
          items: section.items.filter(
            item =>
              item.title.toLowerCase().includes(q) ||
              item.content.toLowerCase().includes(q)
          ),
        }))
        .filter(section =>
          section.items.length > 0 ||
          section.title.toLowerCase().includes(q)
        );
    }

    return sections;
  }, [search, selectedCategory]);

  const totalKeyFacts = useMemo(
    () => HIGHWAY_CODE_DATA.reduce((acc, s) => acc + s.items.filter(i => i.keyFact).length, 0),
    []
  );

  const toggleSection = (id: string) => {
    setExpandedSection(prev => (prev === id ? null : id));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold">Highway Code Library</h1>
          <p className="text-xs text-muted-foreground">
            {HIGHWAY_CODE_DATA.length} sections · {totalKeyFacts} key facts
          </p>
        </div>
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <BookOpen className="h-5 w-5 text-primary" />
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search speed limits, road markings, rules..."
          value={search}
          onChange={e => { setSearch(e.target.value); setSelectedCategory(null); }}
          className="pl-9"
        />
      </div>

      {/* Category pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            !selectedCategory
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground hover:bg-secondary/80"
          }`}
        >
          All
        </button>
        {HIGHWAY_CODE_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(prev => prev === cat ? null : cat)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Sections */}
      {filteredSections.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Search className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium">No results found</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search term</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredSections.map(section => {
            const isExpanded = expandedSection === section.id || !!search.trim();
            const keyFactCount = section.items.filter(i => i.keyFact).length;

            return (
              <Card key={section.id} className="overflow-hidden">
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-secondary/30 transition-colors"
                >
                  <span className="text-xl">{section.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{section.title}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {section.items.length} items
                      {keyFactCount > 0 && ` · ${keyFactCount} key facts`}
                    </p>
                  </div>
                  {keyFactCount > 0 && (
                    <Badge className="text-[9px] bg-primary/10 text-primary border-0">
                      <Star className="h-2.5 w-2.5 mr-0.5" /> {keyFactCount}
                    </Badge>
                  )}
                  <ChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-2 border-t border-border pt-3">
                        {section.items.map((item, idx) => (
                          <div
                            key={idx}
                            className={`rounded-lg p-3 text-sm ${
                              item.keyFact
                                ? "bg-primary/5 border border-primary/20"
                                : "bg-secondary/40"
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {item.keyFact && (
                                <Star className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5 fill-primary" />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-xs mb-1">{item.title}</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  {search.trim()
                                    ? highlightSearch(item.content, search)
                                    : item.content}
                                </p>
                              </div>
                              {item.signKey && (
                                <div className="shrink-0 ml-2">
                                  <RoadSign signKey={item.signKey} size={48} />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

function highlightSearch(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-primary/20 text-foreground rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default HighwayCodeLibrary;
