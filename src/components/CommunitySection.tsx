import { useEffect, useState, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Users, Send, Image, Smile, Pin, Mic, MicOff } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import supabase from "@/lib/supabaseClient";
import { useNavigate } from "react-router-dom";

type Category = "Events" | "Tips" | "Motivation" | "Support" | "Other";

type CommunityPost = {
  id: number;
  author: string;
  avatar: string;
  timestamp: string;
  content: string;
  likes: number;
  comments: number;
  isPinned: boolean;
  category: Category;
  userId?: string | null;
  deviceId?: string | null;
  createdAt?: number;
  lastEditedAt?: number;
};

const seedPosts: CommunityPost[] = [];

const CommunitySection = () => {
  const navigate = useNavigate();
  const [newPost, setNewPost] = useState("");
  const [showPostForm, setShowPostForm] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>("Support");
  const [posts, setPosts] = useState<CommunityPost[]>(seedPosts);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [authorName, setAuthorName] = useState<string>("Guest");
  const [authorAvatar, setAuthorAvatar] = useState<string>("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [lotties, setLotties] = useState<{ id: number; top: string; left: string; size: number; delay: number; duration: number; src: string }[]>([]);
  const lottieIdRef = useRef(0);
  const [deviceId] = useState<string>(() => {
    const key = "community_device_id_v1";
    let id = localStorage.getItem(key);
    if (!id) {
      // generate a simple guid
      id = (crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`);
      try { localStorage.setItem(key, id); } catch {}
    }
    return id;
  });
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>("");

  // Voice dictation (Web Speech API)
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported] = useState<boolean>(() => typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition));
  const recognitionRef = useRef<any | null>(null);
  const transcriptBufferRef = useRef<string>("");

  const startDictation = () => {
    if (!speechSupported || isRecording) return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          transcriptBufferRef.current += res[0].transcript + " ";
        }
      }
    };
    recognition.onerror = () => {
      setIsRecording(false);
    };
    recognition.onend = () => {
      setIsRecording(false);
      if (transcriptBufferRef.current.trim()) {
        const finalText = transcriptBufferRef.current.trim();
        setNewPost((prev) => {
          const prefix = prev && !prev.endsWith(" ") ? prev + " " : prev;
          return (prefix + finalText).trimStart();
        });
      }
      transcriptBufferRef.current = "";
    };
    try {
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } catch {
      setIsRecording(false);
    }
  };

  const stopDictation = () => {
    try {
      recognitionRef.current?.stop?.();
    } finally {
      recognitionRef.current = null;
      setIsRecording(false);
    }
  };

  const LS_POSTS_KEY = "community_posts_v1";
  const LS_TAB_KEY = "community_active_tab_v1";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_POSTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CommunityPost[];
        if (Array.isArray(parsed)) setPosts(parsed);
      }
      const tab = localStorage.getItem(LS_TAB_KEY) as Category | null;
      if (tab === "Events" || tab === "Tips" || tab === "Motivation" || tab === "Support" || tab === "Other") {
        setActiveCategory(tab);
      }
      // load auth user for author info
      supabase.auth.getSession().then(({ data }) => {
        const session = data.session;
        setIsSignedIn(Boolean(session));
        setCurrentUserId(session?.user.id ?? null);
        const name = (session?.user.user_metadata?.full_name as string | undefined) || session?.user.email?.split("@")[0] || "Guest";
        const avatar = (session?.user.user_metadata?.avatar_url as string | undefined) || "";
        setAuthorName(name);
        setAuthorAvatar(avatar);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
        setIsSignedIn(Boolean(session));
        setCurrentUserId(session?.user.id ?? null);
        const name = (session?.user.user_metadata?.full_name as string | undefined) || session?.user.email?.split("@")[0] || "Guest";
        const avatar = (session?.user.user_metadata?.avatar_url as string | undefined) || "";
        setAuthorName(name);
        setAuthorAvatar(avatar);
      });
      return () => sub.subscription?.unsubscribe();
    } catch {
      // ignore malformed storage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_POSTS_KEY, JSON.stringify(posts));
    } catch {
      // ignore quota/storage errors
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_TAB_KEY, activeCategory);
    } catch {
      // ignore
    }
  }, [activeCategory]);

  // Floating header lottie animations (top area only, non-overlapping)
  useEffect(() => {
    const sources = [
      "https://lottie.host/2866812c-e6dc-4af2-9244-47180d540d6a/ZQrfI8UjcI.lottie",
      "https://lottie.host/acbc478f-eaed-44b3-9472-58699b602b19/JNZWYQL1lR.lottie",
      "https://lottie.host/0e383205-80a2-4ac0-bc47-c7545a15a510/2TL0PciZ10.lottie",
    ];

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    const generate = () => {
      const count = 2 + Math.floor(Math.random() * 2); // 2..3 per cycle
      const placed: { top: number; left: number; rX: number; rY: number; src: string; size: number; delay: number; duration: number }[] = [];

      const tryPlace = (i: number) => {
        let attempts = 0;
        const size = 160 + Math.random() * 140;
        const rX = (size / vw) * 50;
        const rY = (size / vh) * 50;
        const delay = Math.random() * 1.5;
        const duration = 6 + Math.random() * 4;
        const src = sources[Math.floor(Math.random() * sources.length)];
        while (attempts < 30) {
          attempts++;
          const top = 6 + Math.random() * 18; // 6%..24%
          const left = 8 + Math.random() * 84; // 8%..92%
          const safe = placed.every((p) => {
            const dx = Math.abs(left - p.left);
            const dy = Math.abs(top - p.top);
            const minDx = rX + p.rX + 5;
            const minDy = rY + p.rY + 5;
            return dx > minDx && dy > minDy;
          });
          if (safe) {
            placed.push({ top, left, rX, rY, src, size, delay, duration });
            return;
          }
        }
        placed.push({ top: 8 + i * 6, left: 12 + i * 25, rX, rY, src, size, delay, duration });
      };

      Array.from({ length: count }).forEach((_, i) => tryPlace(i));

      const startId = lottieIdRef.current;
      lottieIdRef.current += placed.length;
      return placed.map((p, idx) => ({ id: startId + idx, top: `${p.top}%`, left: `${p.left}%`, size: p.size, delay: p.delay, duration: p.duration, src: p.src }));
    };

    setLotties(generate());
    const interval = window.setInterval(() => setLotties(generate()), 10000);
    return () => window.clearInterval(interval);
  }, []);

  const renderContentWithLinks = (text: string): ReactNode[] => {
    const regex = /(https?:\/\/[^\s]+)/gi;
    const segments: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const url = match[0];
      if (start > lastIndex) {
        segments.push(text.slice(lastIndex, start));
      }
      segments.push(
        <a key={`url-${start}`} href={url} target="_blank" rel="noopener noreferrer" className="underline text-primary break-all">
          {url}
        </a>
      );
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      segments.push(text.slice(lastIndex));
    }
    return segments;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Support": return "bg-success/10 text-success border-success/20";
      case "Tips": return "bg-primary/10 text-primary border-primary/20";
      case "Events": return "bg-accent/10 text-accent border-accent/20";
      case "Motivation": return "bg-secondary text-secondary-foreground border-secondary";
      case "Other": return "bg-muted text-muted-foreground border-border";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  const formatShortDateTime = (ms: number): string => {
    const d = new Date(ms);
    const dd = d.getDate();
    const mm = d.getMonth() + 1;
    const yy = d.getFullYear() % 100;
    const hh = d.getHours();
    const min = d.getMinutes();
    return `${dd}/${mm}/${yy} ${hh}:${min.toString().padStart(2, "0")}`;
  };

  const handleSubmitPost = () => {
    if (!isSignedIn) {
      navigate('/signin?redirect=%2Fcommunity');
      return;
    }
    if (newPost.trim()) {
      const next: CommunityPost = {
        id: Date.now(),
        author: authorName || "Guest",
        avatar: authorAvatar || "https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=400&h=400&fit=crop&crop=face",
        timestamp: "",
        content: newPost.trim(),
        likes: 0,
        comments: 0,
        isPinned: false,
        category: activeCategory,
        userId: currentUserId,
        deviceId,
        createdAt: Date.now()
      };
      setPosts((prev) => [next, ...prev]);
      setNewPost("");
      setShowPostForm(false);
    }
  };

  const canManage = (post: CommunityPost): boolean => {
    if (post.userId && currentUserId) return post.userId === currentUserId;
    if (post.deviceId) return post.deviceId === deviceId;
    if (post.author && (post.author === authorName || post.author === "You")) return true;
    return false;
  };

  const startEdit = (post: CommunityPost) => {
    setEditingPostId(post.id);
    setEditText(post.content);
  };

  const saveEdit = () => {
    if (editingPostId == null) return;
    const updated = posts.map((p) => (p.id === editingPostId ? { ...p, content: editText, lastEditedAt: Date.now() } : p));
    setPosts(updated);
    setEditingPostId(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingPostId(null);
    setEditText("");
  };

  const deletePost = (postId: number) => {
    const ok = window.confirm("Delete this post?");
    if (!ok) return;
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  // Normalize existing posts from older versions (backfill timestamps and ownership)
  useEffect(() => {
    if (!posts || posts.length === 0) return;
    let changed = false;
    const normalized = posts.map((p) => {
      const np: CommunityPost = { ...p };
      if (!np.createdAt) { np.createdAt = Date.now(); changed = true; }
      if (!np.deviceId) { np.deviceId = deviceId; changed = true; }
      if (!np.userId && currentUserId) { np.userId = currentUserId; changed = true; }
      return np;
    });
    if (changed) setPosts(normalized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  return (
    <section id="community" className="relative py-20 bg-background">
      {/* Lottie animations background (constrained to header area) */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 z-0 overflow-hidden h-36 sm:h-44">
        {lotties.map((l) => (
          <div
            key={l.id}
            className="absolute opacity-60"
            style={{ top: l.top, left: l.left, transform: 'translate(-50%, -50%)', animation: `fadePop ${l.duration}s ease-in-out 1 ${l.delay}s` }}
          >
            <dotlottie-wc src={l.src} style={{ width: `${l.size}px`, height: `${l.size}px`, pointerEvents: 'none' }} speed="1" autoplay loop></dotlottie-wc>
          </div>
        ))}
        {/* bottom fade to hide overlap */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-background" />
      </div>
      <div className="relative z-10 container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 gradient-text font-pixel leading-tight">
            Connect & Support: Grow Together, Thrive Together
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Join a welcoming space where you can ask questions, share valuable advice, and celebrate wins with peers. Engage in meaningful conversations across topics like motivation, events, tips, and support—powered by easy voice-enabled posting.
          </p>
          <div className="mt-6">
            <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as Category)}>
              <TabsList className="grid grid-cols-2 sm:grid-cols-5 max-w-3xl mx-auto gap-1 sm:gap-2 p-1 rounded-xl border bg-card shadow-soft">
                <TabsTrigger value="Events" className="text-xs sm:text-sm whitespace-nowrap">Events</TabsTrigger>
                <TabsTrigger value="Tips" className="text-xs sm:text-sm whitespace-nowrap">Tips</TabsTrigger>
                <TabsTrigger value="Motivation" className="text-xs sm:text-sm whitespace-nowrap">Motivation</TabsTrigger>
                <TabsTrigger value="Support" className="text-xs sm:text-sm whitespace-nowrap">Support</TabsTrigger>
                <TabsTrigger value="Other" className="text-xs sm:text-sm whitespace-nowrap">Other</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Post Creation */}
          <Card className="overflow-hidden rounded-xl border-2 border-border/60 shadow-soft mb-6 sm:mb-8 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=400&h=400&fit=crop&crop=face" />
                  <AvatarFallback>You</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  {!showPostForm ? (
                    <Button 
                      variant="outline" 
                      className="w-full justify-start text-muted-foreground"
                      onClick={() => {
                        if (!isSignedIn) {
                          navigate('/signin?redirect=%2Fcommunity');
                          return;
                        }
                        setShowPostForm(true);
                      }}
                    >
                      Share to {activeCategory}...
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <Textarea
                        placeholder={`What's on your mind for ${activeCategory}?${isRecording ? " (Recording...)" : ""}`}
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                        className="min-h-[110px] resize-none"
                      />
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          {speechSupported && (
                            <Button
                              variant={isRecording ? "destructive" : "ghost"}
                              size="sm"
                              onClick={() => (isRecording ? stopDictation() : startDictation())}
                              aria-pressed={isRecording}
                              title={isRecording ? "Stop voice input" : "Start voice input"}
                           >
                              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </Button>
                          )}
                          {isRecording && (
                            <span className="ml-2 text-sm text-destructive flex items-center gap-1 select-none">
                              <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                              Recording…
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <Button variant="outline" size="sm" onClick={() => setShowPostForm(false)} className="flex-1 sm:flex-none">
                            Cancel
                          </Button>
                          <Button 
                            variant="pixel" 
                            size="sm" 
                            onClick={handleSubmitPost}
                            disabled={!newPost.trim()}
                            className="flex-1 sm:flex-none"
                          >
                            <Send className="w-4 h-4 mr-1" />
                            Post
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Community Posts */}
          <div className="space-y-4 sm:space-y-6">
            {posts
              .filter((p) => p.category === activeCategory)
              .map((post) => (
              <Card key={post.id} className={`overflow-hidden rounded-xl border-2 border-border/60 shadow-soft bg-card ${post.isPinned ? 'border-accent bg-accent/5' : ''}`}>
                <CardHeader className="pb-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={post.avatar} alt={post.author} />
                      <AvatarFallback>{post.author.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                        <span className="font-semibold truncate">{post.author}</span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className={`text-xs ${getCategoryColor(post.category)}`}>
                            {post.category}
                          </Badge>
                          {post.isPinned && (
                            <Badge variant="secondary" className="text-xs">
                              <Pin className="w-3 h-3 mr-1" />
                              Pinned
                            </Badge>
                          )}
                        </div>
                        {canManage(post) && (
                          <div className="flex items-center gap-2 ml-auto">
                            {editingPostId === post.id ? (
                              <>
                                <Button variant="outline" size="sm" onClick={saveEdit} className="text-xs">Save</Button>
                                <Button variant="ghost" size="sm" onClick={cancelEdit} className="text-xs">Cancel</Button>
                              </>
                            ) : (
                              <>
                                <Button variant="ghost" size="sm" onClick={() => startEdit(post)} className="text-xs">Edit</Button>
                                <Button variant="ghost" size="sm" onClick={() => deletePost(post.id)} className="text-xs">Delete</Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                       <span className="text-xs text-muted-foreground">
                         {post.createdAt ? formatShortDateTime(post.createdAt) : ""}
                         {post.lastEditedAt ? ` (edited ${formatShortDateTime(post.lastEditedAt)})` : ""}
                       </span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  {editingPostId === post.id ? (
                    <div className="space-y-2">
                      <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="min-h-[110px] resize-none" />
                      <div className="text-xs text-muted-foreground">Editing...</div>
                    </div>
                  ) : (
                    <p className="mb-1 leading-relaxed break-words whitespace-pre-wrap">{renderContentWithLinks(post.content)}</p>
                  )}
                </CardContent>
              </Card>
            ))}
            {posts.filter((p) => p.category === activeCategory).length === 0 && (
              <div className="text-center text-muted-foreground py-8">No posts in {activeCategory} yet. Be the first to share!</div>
            )}
          </div>

          {/* Load More */}
          <div className="text-center mt-6 sm:mt-8">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">Load More Posts</Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunitySection;