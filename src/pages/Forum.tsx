import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { motion } from "framer-motion";
import { MessageCircle, Plus, ArrowLeft, Send, User, Clock, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface ForumPost {
  id: string; user_id: string; title: string; content: string;
  category: string; created_at: string; author_name?: string; comment_count?: number;
}

interface Comment {
  id: string; user_id: string; content: string; created_at: string; author_name?: string;
}

const CATEGORIES = [
  { value: "all", label: "All Topics" },
  { value: "general", label: "General" },
  { value: "test-tips", label: "Test Tips" },
  { value: "lessons", label: "Lessons" },
  { value: "instructors", label: "Instructors" },
  { value: "theory", label: "Theory" },
];

const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-secondary text-secondary-foreground",
  "test-tips": "bg-emerald-500/10 text-emerald-600",
  lessons: "bg-blue-500/10 text-blue-600",
  instructors: "bg-violet-500/10 text-violet-600",
  theory: "bg-amber-500/10 text-amber-600",
};

const Forum = () => {
  const { user } = useAuth();
  useSEO({
    title: "Learner Driver Forum — Discuss & Share Tips",
    description: "Join the UK's friendliest learner driver community. Ask questions, share tips, and connect with other students and instructors.",
    path: "/forum",
    breadcrumbs: [{ name: "Forum", path: "/forum" }],
    ogImage: "https://visualdrive.co.uk/og/og-forum.jpg",
  });
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [category, setCategory] = useState("all");
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("general");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Community Forum | Visual Drive";
    return () => { document.title = "Visual Drive — Find Your Perfect Driving Instructor"; };
  }, []);

  const fetchPosts = async () => {
    const { data } = await supabase.from("forum_posts").select("*").order("created_at", { ascending: false });
    if (data) {
      const userIds = [...new Set(data.map((p: any) => p.user_id))];
      const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", userIds);
      const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);
      const { data: commentData } = await supabase.from("forum_comments").select("post_id");
      const countMap = new Map<string, number>();
      commentData?.forEach((c: any) => { countMap.set(c.post_id, (countMap.get(c.post_id) || 0) + 1); });
      setPosts(data.map((p: any) => ({ ...p, author_name: nameMap.get(p.user_id) || "Anonymous", comment_count: countMap.get(p.id) || 0 })));
    }
  };

  const fetchComments = async (postId: string) => {
    const { data } = await supabase.from("forum_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true });
    if (data) {
      const userIds = [...new Set(data.map((c: any) => c.user_id))];
      const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", userIds);
      const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);
      setComments(data.map((c: any) => ({ ...c, author_name: nameMap.get(c.user_id) || "Anonymous" })));
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const openPost = (post: ForumPost) => { setSelectedPost(post); fetchComments(post.id); };

  const createPost = async () => {
    if (!user || !newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);
    const { error } = await supabase.from("forum_posts").insert({ user_id: user.id, title: newTitle.trim(), content: newContent.trim(), category: newCategory });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Post created!" }); setCreateOpen(false); setNewTitle(""); setNewContent(""); fetchPosts(); }
    setSubmitting(false);
  };

  const addComment = async () => {
    if (!user || !selectedPost || !newComment.trim()) return;
    const { error } = await supabase.from("forum_comments").insert({ post_id: selectedPost.id, user_id: user.id, content: newComment.trim() });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { setNewComment(""); fetchComments(selectedPost.id); }
  };

  const filtered = category === "all" ? posts : posts.filter((p) => p.category === category);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Hero */}
        {!selectedPost && (
          <section className="pt-24 pb-10 sm:pt-32 sm:pb-14 bg-gradient-to-b from-primary/5 to-transparent border-b border-border/50">
            <div className="container px-4">
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-2xl mx-auto">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-medium tracking-wide text-primary uppercase mb-5">
                  <Users className="h-3.5 w-3.5" /> Community
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-bold mb-4">Forum</h1>
                <p className="text-muted-foreground text-sm sm:text-lg">
                  Share experiences, ask questions, and connect with other learners and instructors.
                </p>
                {user && (
                  <Button size="sm" onClick={() => setCreateOpen(true)} className="mt-5 rounded-xl">
                    <Plus className="h-4 w-4 mr-1.5" /> New Post
                  </Button>
                )}
              </motion.div>
            </div>
          </section>
        )}

        <section className={selectedPost ? "pt-24 pb-16" : "py-8 sm:py-14"}>
          <div className="container px-4 max-w-3xl">
            {selectedPost ? (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                <button onClick={() => setSelectedPost(null)} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                  <ArrowLeft className="h-4 w-4" /> Back to forum
                </button>
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm mb-6">
                  <CardContent className="p-6">
                    <Badge className={`text-[10px] mb-3 ${CATEGORY_COLORS[selectedPost.category] || "bg-secondary text-secondary-foreground"}`}>
                      {selectedPost.category}
                    </Badge>
                    <h1 className="font-display text-xl sm:text-2xl font-bold mb-3">{selectedPost.title}</h1>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1"><User className="h-3 w-3" /> {selectedPost.author_name}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(selectedPost.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">{selectedPost.content}</p>
                  </CardContent>
                </Card>

                <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-primary" /> Comments ({comments.length})
                </h3>
                <div className="space-y-3 mb-6">
                  {comments.map((c) => (
                    <Card key={c.id} className="border-border/50 bg-card/80">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[10px] font-bold text-primary">
                            {c.author_name?.charAt(0) || "?"}
                          </div>
                          <span className="text-xs font-medium">{c.author_name}</span>
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {new Date(c.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{c.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                  {comments.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center">No comments yet. Be the first!</p>}
                </div>

                {user ? (
                  <div className="flex gap-2">
                    <Textarea placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} className="bg-card border-border/50 rounded-xl" rows={2} />
                    <Button onClick={addComment} disabled={!newComment.trim()} className="shrink-0 self-end rounded-xl">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Card className="border-border/50 bg-card/80">
                    <CardContent className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">Log in to join the conversation.</p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                {/* Category pills */}
                <div className="flex flex-wrap gap-2 mb-6 justify-center">
                  {CATEGORIES.map((c) => (
                    <button key={c.value} onClick={() => setCategory(c.value)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                        category === c.value
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-card border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                      }`}>
                      {c.label}
                    </button>
                  ))}
                </div>

                {/* Posts */}
                <div className="space-y-3">
                  {filtered.map((post, i) => (
                    <motion.div key={post.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                      <button onClick={() => openPost(post)}
                        className="w-full text-left rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5 hover:border-primary/20 hover:shadow-sm transition-all">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {post.author_name?.charAt(0) || "?"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h3 className="font-display font-semibold text-sm">{post.title}</h3>
                              <Badge className={`text-[9px] ${CATEGORY_COLORS[post.category] || "bg-secondary text-secondary-foreground"}`}>
                                {post.category}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{post.content}</p>
                            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                              <span>{post.author_name}</span>
                              <span>{new Date(post.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                              <span className="flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" /> {post.comment_count}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </div>

                {filtered.length === 0 && (
                  <div className="text-center py-16">
                    <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                      <MessageCircle className="h-7 w-7 text-muted-foreground/40" />
                    </div>
                    <p className="font-display font-semibold mb-1">{posts.length === 0 ? "No posts yet" : "No posts in this category"}</p>
                    <p className="text-sm text-muted-foreground">
                      {posts.length === 0 ? "Be the first to start a discussion!" : "Try another category."}
                    </p>
                  </div>
                )}

                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader><DialogTitle className="font-display">Create Post</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                      <Input placeholder="Post title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="bg-card border-border/50 rounded-xl" />
                      <Select value={newCategory} onValueChange={setNewCategory}>
                        <SelectTrigger className="bg-card border-border/50 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.filter((c) => c.value !== "all").map((c) => (
                            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Textarea placeholder="What's on your mind?" value={newContent} onChange={(e) => setNewContent(e.target.value)} className="bg-card border-border/50 rounded-xl" rows={4} />
                      <Button className="w-full rounded-xl" onClick={createPost} disabled={submitting || !newTitle.trim() || !newContent.trim()}>
                        {submitting ? "Posting..." : "Post"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </motion.div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Forum;
