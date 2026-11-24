import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, ArrowLeft, Search, Phone, Video, MoreVertical, Check, CheckCheck, Smile } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format, isToday, isYesterday } from "date-fns";

interface Conversation {
  userId: string;
  name: string;
  lastMessage: string;
  unread: number;
  lastTime?: string;
  lastAt?: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

interface ChatInterfaceProps {
  conversations: Conversation[];
  convoMessages: Message[];
  selectedConvo: string | null;
  newMessage: string;
  userId: string;
  otherLabel?: string; // "Instructor" or "Student"
  onSelectConvo: (userId: string) => void;
  onSendMessage: () => void;
  onChangeMessage: (msg: string) => void;
}

const formatMessageTime = (dateStr: string) => {
  const d = new Date(dateStr);
  return format(d, "HH:mm");
};

const formatConvoTime = (dateStr?: string) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd/MM/yy");
};

const groupMessagesByDate = (messages: Message[]) => {
  const groups: { date: string; messages: Message[] }[] = [];
  let currentDate = "";
  for (const msg of messages) {
    const d = new Date(msg.created_at);
    let label: string;
    if (isToday(d)) label = "Today";
    else if (isYesterday(d)) label = "Yesterday";
    else label = format(d, "EEEE, d MMMM yyyy");
    if (label !== currentDate) {
      currentDate = label;
      groups.push({ date: label, messages: [msg] });
    } else {
      groups[groups.length - 1].messages.push(msg);
    }
  }
  return groups;
};

const ChatInterface = ({
  conversations,
  convoMessages,
  selectedConvo,
  newMessage,
  userId,
  otherLabel = "Contact",
  onSelectConvo,
  onSendMessage,
  onChangeMessage,
}: ChatInterfaceProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [convoMessages]);

  const selectedName = conversations.find(c => c.userId === selectedConvo)?.name || "";
  const selectedInitials = selectedName.split(" ").map(n => n[0]).join("").slice(0, 2);
  const filteredConversations = searchQuery
    ? conversations.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : conversations;
  const messageGroups = groupMessagesByDate(convoMessages);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-0 h-[calc(100vh-200px)] min-h-[500px] rounded-2xl overflow-hidden border border-border/40 bg-card">
      {/* ─── Conversation List ─── */}
      <div className={`flex flex-col border-r border-border/30 bg-card ${selectedConvo ? "hidden lg:flex" : "flex"}`}>
        {/* Header */}
        <div className="px-4 py-4 border-b border-border/20 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Chats</h2>
            <Badge variant="secondary" className="text-[10px] h-5">{conversations.length}</Badge>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm bg-secondary/50 border-border/30 rounded-xl"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
              <div className="h-16 w-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8 text-primary/30" />
              </div>
              <p className="text-sm font-medium text-muted-foreground mb-1">No conversations</p>
              <p className="text-xs text-muted-foreground/60">Messages will appear here</p>
            </div>
          ) : (
            filteredConversations.map((c) => {
              const initials = c.name.split(" ").map(n => n[0]).join("").slice(0, 2);
              const timeStr = formatConvoTime(c.lastTime || c.lastAt);
              const isActive = selectedConvo === c.userId;
              return (
                <button
                  key={c.userId}
                  onClick={() => onSelectConvo(c.userId)}
                  className={`w-full text-left px-4 py-3.5 transition-all border-b border-border/10 ${
                    isActive ? "bg-primary/8" : "hover:bg-secondary/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <div className={`h-12 w-12 rounded-full flex items-center justify-center font-semibold text-sm ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-gradient-to-br from-primary/20 to-primary/5 text-primary"
                      }`}>
                        {initials}
                      </div>
                      {c.unread > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[9px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-sm">
                          {c.unread}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-sm ${c.unread > 0 ? "font-bold" : "font-medium"}`}>{c.name}</span>
                        <span className={`text-[10px] shrink-0 ${c.unread > 0 ? "text-primary font-semibold" : "text-muted-foreground"}`}>{timeStr}</span>
                      </div>
                      <p className={`text-xs truncate ${c.unread > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                        {c.lastMessage}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ─── Chat Area ─── */}
      <div className={`flex flex-col bg-background/50 ${!selectedConvo ? "hidden lg:flex" : "flex"}`}>
        {selectedConvo ? (
          <>
            {/* Chat Header */}
            <div className="px-4 py-3 border-b border-border/20 bg-card flex items-center gap-3 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-8 w-8 shrink-0"
                onClick={() => onSelectConvo("")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-sm shrink-0">
                <span className="text-xs font-bold text-primary-foreground">{selectedInitials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{selectedName}</p>
                <p className="text-[10px] text-muted-foreground">{otherLabel}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4" style={{ backgroundImage: "radial-gradient(circle at 20% 80%, hsl(var(--primary) / 0.02) 0%, transparent 50%)" }}>
              {convoMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-2">
                    <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center mx-auto">
                      <Send className="h-5 w-5 text-primary/30" />
                    </div>
                    <p className="text-xs text-muted-foreground">Send a message to start the conversation</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  {messageGroups.map((group) => (
                    <div key={group.date}>
                      {/* Date separator */}
                      <div className="flex items-center justify-center my-4">
                        <span className="bg-secondary/80 text-muted-foreground text-[10px] font-medium px-3 py-1 rounded-full backdrop-blur-sm">
                          {group.date}
                        </span>
                      </div>
                      {/* Messages in group */}
                      {group.messages.map((m, idx) => {
                        const isMine = m.sender_id === userId;
                        const nextMsg = group.messages[idx + 1];
                        const isLastInGroup = !nextMsg || nextMsg.sender_id !== m.sender_id;
                        return (
                          <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${isMine ? "justify-end" : "justify-start"} ${isLastInGroup ? "mb-2" : "mb-0.5"}`}
                          >
                            <div className={`max-w-[80%] sm:max-w-[70%]`}>
                              <div className={`px-3.5 py-2 text-sm leading-relaxed relative ${
                                isMine
                                  ? `bg-primary text-primary-foreground ${isLastInGroup ? "rounded-2xl rounded-br-sm" : "rounded-2xl"}`
                                  : `bg-card border border-border/30 shadow-sm ${isLastInGroup ? "rounded-2xl rounded-bl-sm" : "rounded-2xl"}`
                              }`}>
                                <span className="break-words">{m.content}</span>
                                <span className={`text-[9px] ml-2 inline-flex items-center gap-0.5 align-bottom ${
                                  isMine ? "text-primary-foreground/60" : "text-muted-foreground"
                                }`}>
                                  {formatMessageTime(m.created_at)}
                                  {isMine && (
                                    m.read
                                      ? <CheckCheck className="h-3 w-3 ml-0.5" />
                                      : <Check className="h-3 w-3 ml-0.5" />
                                  )}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border/20 bg-card shrink-0">
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <Input
                    value={newMessage}
                    onChange={(e) => onChangeMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="pr-4 bg-secondary/30 border-border/30 rounded-2xl h-11 text-sm"
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSendMessage(); } }}
                  />
                </div>
                <Button
                  onClick={onSendMessage}
                  size="icon"
                  className="shrink-0 rounded-full h-11 w-11 shadow-sm"
                  disabled={!newMessage.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="h-20 w-20 rounded-3xl bg-primary/5 flex items-center justify-center mb-5">
              <MessageSquare className="h-10 w-10 text-primary/20" />
            </div>
            <h3 className="font-display font-bold text-lg mb-1.5">Your Messages</h3>
            <p className="text-sm text-muted-foreground max-w-[280px]">
              Select a conversation from the left to start chatting
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;
