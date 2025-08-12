import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Star, Trophy, Target, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { type StoryRecord } from "@/components/ShareStoryForm";
import supabase from "@/lib/supabaseClient";
import StoryComments from "@/components/StoryComments";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";

const mockStories = [
  {
    id: 1,
    title: "From Code Newbie to Tech Intern! 💻",
    excerpt: "After 6 months of learning Python, I finally landed my first tech internship at a startup!",
    fullStory: "I started learning to code in January with zero experience. It was tough at first - debugging felt impossible and I questioned if I was smart enough. But I stuck with it, built 3 projects, and applied to 50+ internships. Last week I got the call that changed everything! Starting as a Software Development Intern next month. To any girl doubting herself - you've got this! 🚀",
    author: "Sarah Chen",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=400&h=400&fit=crop&crop=face",
    likes: 142,
    comments: 23,
    category: "Tech & Innovation",
    timestamp: "2 hours ago"
  },
  {
    id: 2,
    title: "Overcame Public Speaking Fear! 🎤",
    excerpt: "Gave my first presentation to 200+ people after months of anxiety around speaking up.",
    fullStory: "Public speaking used to terrify me. I'd avoid group projects and skip class presentations. But this semester I decided enough was enough. I joined the debate club, practiced in front of mirrors, and slowly built confidence. Yesterday I presented my research to 200+ students and faculty. My hands still shook, but I did it! Sometimes the scariest step is the most rewarding one.",
    author: "Maya Johnson",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face",
    likes: 89,
    comments: 15,
    category: "Personal Growth",
    timestamp: "1 day ago"
  },
  {
    id: 3,
    title: "Started My Own Etsy Business! 🎨",
    excerpt: "Turned my passion for digital art into a profitable side business while in college.",
    fullStory: "Art has always been my escape, but I never thought it could be a business. During quarantine, I started creating digital illustrations and posting them online. Friends encouraged me to sell prints, so I opened an Etsy shop with $50. Six months later, I've made over $3,000 and have 500+ sales! It's amazing how pursuing what you love can turn into something bigger. Now saving for art school!",
    author: "Luna Rodriguez",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
    likes: 267,
    comments: 41,
    category: "Entrepreneurship",
    timestamp: "3 days ago"
  }
];

const StoriesSection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedStory, setExpandedStory] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [lotties, setLotties] = useState<{
    id: number;
    top: string;
    left: string;
    size: number;
    delay: number;
    duration: number;
    src: string;
  }[]>([]);
  const lottieIdRef = useRef(0);
  const [showMine, setShowMine] = useState(false);
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null);
  const [likesById, setLikesById] = useState<Record<string, number>>({});
  const [commentsCountById, setCommentsCountById] = useState<Record<string, number>>({});
  const [likedByUser, setLikedByUser] = useState<Record<string, boolean>>({});

  const toggleExpanded = (id: string) => {
    setExpandedStory(expandedStory === id ? null : id);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Tech & Innovation": return <Trophy className="w-4 h-4" />;
      case "Personal Growth": return <Target className="w-4 h-4" />;
      case "Entrepreneurship": return <Star className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Tech & Innovation": return "bg-primary/10 text-primary border-primary/20";
      case "Personal Growth": return "bg-success/10 text-success border-success/20";
      case "Entrepreneurship": return "bg-accent/10 text-accent border-accent/20";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      setIsSignedIn(Boolean(data.session));
      setCurrentUserId(data.session?.user.id ?? null);
    };
    init();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session));
      setCurrentUserId(session?.user.id ?? null);
    });
    return () => {
      sub.subscription?.unsubscribe();
    };
  }, []);

  // Spawn 2-3 floating lotties at random positions that fade away
  useEffect(() => {
    const sources = [
      "https://lottie.host/5a89a88a-2985-4ab3-980b-a4da028f67b3/jUz8y7HJpX.lottie",
      "https://lottie.host/a48c81a5-0d40-45b3-a622-d028597b0399/hVhoNmSTtZ.lottie",
      "https://lottie.host/7204ff46-3542-490b-a2c1-bb840205fcb0/pWgadocqFz.lottie",
    ];

    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;

    const generate = () => {
      const count = 2 + Math.floor(Math.random() * 2); // 2..3 per cycle
      const placed: {
        top: number;
        left: number;
        rX: number;
        rY: number;
        src: string;
        size: number;
        delay: number;
        duration: number;
      }[] = [];

      const tryPlace = (i: number) => {
        let attempts = 0;
        const size = 160 + Math.random() * 140; // 160..300px
        const rX = (size / vw) * 50; // percentage radius on X
        const rY = (size / vh) * 50; // percentage radius on Y
        const delay = Math.random() * 1.5; // 0..1.5s
        const duration = 6 + Math.random() * 4; // 6..10s
        const src = sources[Math.floor(Math.random() * sources.length)];
        while (attempts < 30) {
          attempts++;
          // Constrain to top section of the Stories section
          const top = 6 + Math.random() * 18; // 6%..24% (top area)
          const left = 8 + Math.random() * 84; // 8%..92%
          const safe = placed.every((p) => {
            const dx = Math.abs(left - p.left);
            const dy = Math.abs(top - p.top);
            const minDx = rX + p.rX + 5; // padding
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
      return placed.map((p, idx) => ({
        id: startId + idx,
        top: `${p.top}%`,
        left: `${p.left}%`,
        size: p.size,
        delay: p.delay,
        duration: p.duration,
        src: p.src,
      }));
    };

    setLotties(generate());
    const cycleMs = 10000; // refresh positions periodically
    const interval = window.setInterval(() => {
      setLotties(generate());
    }, cycleMs);
    return () => window.clearInterval(interval);
  }, []);

  const fetchStories = async () => {
    setIsLoading(true);
    const user = (await supabase.auth.getUser()).data.user;
    let query = supabase
      .from("stories")
      .select("id, title, content, category, author_name, avatar_url, user_id, created_at")
      .order("created_at", { ascending: false })
      .limit(30);
    if (showMine && user) {
      query = query.eq("user_id", user.id);
    }
    const { data, error } = await query;
    if (!error && data) {
      const arr = data as StoryRecord[];
      // Remove any accidental duplicates by id while preserving order
      const seen = new Set<string>();
      const unique = arr.filter((s) => {
        if (seen.has(String(s.id))) return false;
        seen.add(String(s.id));
        return true;
      });
      setStories(unique);
    }
    setIsLoading(false);
  };

  const fetchAggregates = async (storyIds: string[]) => {
    if (storyIds.length === 0) return;
    const { data: likes } = await supabase
      .from("story_likes")
      .select("story_id")
      .in("story_id", storyIds);
    const { data: comments } = await supabase
      .from("story_comments")
      .select("story_id")
      .in("story_id", storyIds);

    const likesMap: Record<string, number> = {};
    likes?.forEach((row: any) => {
      likesMap[row.story_id] = (likesMap[row.story_id] || 0) + 1;
    });
    setLikesById(likesMap);

    const commentsMap: Record<string, number> = {};
    comments?.forEach((row: any) => {
      commentsMap[row.story_id] = (commentsMap[row.story_id] || 0) + 1;
    });
    setCommentsCountById(commentsMap);

    const user = (await supabase.auth.getUser()).data.user;
    if (user) {
      const { data: userLikes } = await supabase
        .from("story_likes")
        .select("story_id")
        .eq("user_id", user.id)
        .in("story_id", storyIds);
      const likedMap: Record<string, boolean> = {};
      userLikes?.forEach((l) => (likedMap[l.story_id] = true));
      setLikedByUser(likedMap);
    } else {
      setLikedByUser({});
    }
  };

  useEffect(() => {
    fetchStories();
  }, [showMine]);

  // Always start collapsed on navigation

  useEffect(() => {
    fetchAggregates(stories.map((s) => s.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stories.length]);

  const toggleLike = async (storyId: string) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) {
      navigate("/signin?redirect=%2Fstories");
      return;
    }
    const isLiked = likedByUser[storyId];
    if (isLiked) {
      await supabase.from("story_likes").delete().eq("story_id", storyId).eq("user_id", user.id);
      setLikedByUser((m) => ({ ...m, [storyId]: false }));
      setLikesById((m) => ({ ...m, [storyId]: Math.max(0, (m[storyId] || 1) - 1) }));
    } else {
      await supabase.from("story_likes").insert({ story_id: storyId, user_id: user.id });
      setLikedByUser((m) => ({ ...m, [storyId]: true }));
      setLikesById((m) => ({ ...m, [storyId]: (m[storyId] || 0) + 1 }));
    }
  };

  return (
    <section id="stories" className="relative py-20 bg-background">
      {/* Background Lottie animations within section so they sit above background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {lotties.map((l) => (
          <div
            key={l.id}
            className="absolute opacity-60"
            style={{
              top: l.top,
              left: l.left,
              transform: "translate(-50%, -50%)",
              animation: `fadePop ${l.duration}s ease-in-out 1 ${l.delay}s`,
            }}
          >
            <dotlottie-wc
              src={l.src}
              style={{ width: `${l.size}px`, height: `${l.size}px`, pointerEvents: "none" }}
              speed="1"
              autoplay
              loop
            ></dotlottie-wc>
          </div>
        ))}
      </div>
      <div className="relative z-10 container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 gradient-text font-pixel leading-tight">
            Inspiring Journeys: Real Voices, Real Wins
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Dive into authentic stories of courage, ambition, and perseverance. Discover how girls like you have overcome challenges and achieved their dreams. Share your own story to inspire and uplift others on their journeys.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant={showMine ? "outline" : "default"}
              size="sm"
              onClick={() => setShowMine(false)}
              className="w-full sm:w-auto"
            >
              View All Stories
            </Button>
            <Button size="sm" asChild className="w-full sm:w-auto">
              <Link to={isSignedIn ? "/share" : "/signin?redirect=%2Fshare"}>Share Story</Link>
            </Button>
            <Button
              variant={showMine ? "default" : "outline"}
              size="sm"
              onClick={() => {
                if (!showMine && !isSignedIn) {
                  navigate("/signin?redirect=%2Fstories");
                  return;
                }
                setShowMine((v) => !v);
              }}
              className="w-full sm:w-auto"
            >
              {showMine ? "My Stories" : "View My Stories"}
            </Button>
          </div>
        </div>

        {/* No inline form here anymore; sharing is moved to /share */}

        {/* Stories Scroll Stack */}
        <div id="tour-stories-list" className="mb-12">
          {(!isLoading && stories.length > 0 && !showMine) ? (
            <ScrollStack
              containerHeight="clamp(60vh, 70vh, 80vh)"
              stackPosition="6%"
              scaleEndPosition="3%"
              itemDistance={80}
              baseScale={0.9}
              itemScale={0.03}
              itemStackDistance={30}
              rotationAmount={0}
              blurAmount={0}
            >
              {stories.map((story) => (
                <ScrollStackItem key={story.id}>
                  <Card className="overflow-hidden rounded-xl border-2 border-border/60 shadow-soft hover:shadow-hover transition min-h-[20rem]">
                    <CardHeader className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <Badge className={`${getCategoryColor(story.category || "Other")} flex items-center gap-1`}>
                          {getCategoryIcon(story.category || "Other")}
                          <span className="hidden sm:inline">{story.category || "Other"}</span>
                          <span className="sm:hidden">{(story.category || "Other").split(' ')[0]}</span>
                        </Badge>
                        <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground border whitespace-nowrap">{new Date(story.created_at).toLocaleString()}</span>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold leading-tight break-words">{story.title}</h3>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className={`text-sm sm:text-base text-muted-foreground whitespace-pre-wrap break-words hyphens-auto ${expandedStory === String(story.id) ? "" : "line-clamp-2"}`} style={{ marginBottom: 0 }}>
                        {story.content}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpanded(String(story.id))}
                        className="text-primary hover:text-primary/80 w-full sm:w-auto px-0 justify-start"
                      >
                        {expandedStory === String(story.id) ? (
                          <>
                            Show less <ChevronUp className="w-4 h-4 ml-1" />
                          </>
                        ) : (
                          <>
                            Read full story <ChevronDown className="w-4 h-4 ml-1" />
                          </>
                        )}
                      </Button>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={story.avatar_url || undefined} alt={story.author_name || "User"} />
                          <AvatarFallback>{(story.author_name || "U").split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{story.author_name || "Anonymous"}</span>
                      </div>
                    </CardContent>
                     <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-0 gap-4">
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`hover:text-primary flex-1 sm:flex-none ${likedByUser[String(story.id)] ? "text-primary" : "text-muted-foreground"}`}
                          onClick={() => toggleLike(String(story.id))}
                        >
                          <Heart className="w-4 h-4 mr-1" /> {likesById[String(story.id)] ?? 0}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-primary flex-1 sm:flex-none"
                       onClick={async () => {
                         const user = (await supabase.auth.getUser()).data.user;
                         if (!user) {
                           navigate('/signin?redirect=%2Fstories');
                           return;
                         }
                         setOpenCommentsFor((prev) => (prev === String(story.id) ? null : String(story.id)));
                       }}
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          {commentsCountById[String(story.id)] ?? 0}
                        </Button>
                      </div>
                      {/* No edit/delete in All Stories view */}
                    </CardFooter>
                    {openCommentsFor === String(story.id) && (
                      <div className="px-4 sm:px-6 pb-6">
                        <StoryComments
                          storyId={String(story.id)}
                          onAdded={() =>
                            setCommentsCountById((m) => ({
                              ...m,
                              [String(story.id)]: (m[String(story.id)] || 0) + 1,
                            }))
                          }
                        />
                      </div>
                    )}
                  </Card>
                </ScrollStackItem>
              ))}
            </ScrollStack>
          ) : (
            // Fallback/simple grid for My Stories or when no stories
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {(isLoading ? [] : stories).map((story) => (
                <Card key={story.id} className="overflow-hidden rounded-xl border-2 border-border/60 shadow-soft hover:shadow-hover transition h-fit">
                  <CardHeader className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <Badge className={`${getCategoryColor(story.category || "Other")} flex items-center gap-1 w-fit`}>
                        {getCategoryIcon(story.category || "Other")}
                        <span className="hidden sm:inline">{story.category || "Other"}</span>
                        <span className="sm:hidden">{story.category?.split(' ')[0] || "Other"}</span>
                      </Badge>
                      <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground border whitespace-nowrap">{new Date(story.created_at).toLocaleString()}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold leading-tight break-words">{story.title}</h3>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className={`text-sm sm:text-base text-muted-foreground whitespace-pre-wrap break-words hyphens-auto ${expandedStory === String(story.id) ? "" : "line-clamp-2"}`}>
                      {story.content}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleExpanded(String(story.id))}
                      className="text-primary hover:text-primary/80 w-full sm:w-auto px-0 justify-start"
                    >
                      {expandedStory === String(story.id) ? (
                        <>
                          Show less <ChevronUp className="w-4 h-4 ml-1" />
                        </>
                      ) : (
                        <>
                          Read full story <ChevronDown className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </Button>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={story.avatar_url || undefined} alt={story.author_name || "User"} />
                        <AvatarFallback>{(story.author_name || "U").split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{story.author_name || "Anonymous"}</span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-0 gap-4">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`hover:text-primary flex-1 sm:flex-none ${likedByUser[String(story.id)] ? "text-primary" : "text-muted-foreground"}`}
                        onClick={() => toggleLike(String(story.id))}
                      >
                        <Heart className="w-4 h-4 mr-1" /> {likesById[String(story.id)] ?? 0}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-primary flex-1 sm:flex-none"
                        onClick={() => setOpenCommentsFor((prev) => (prev === String(story.id) ? null : String(story.id)))}
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        {commentsCountById[String(story.id)] ?? 0}
                      </Button>
                    </div>
                    {currentUserId && story.user_id === currentUserId && showMine && (
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={async () => {
                            const confirmed = window.confirm('Delete this story?');
                            if (!confirmed) return;
                            await supabase.from('stories').delete().eq('id', story.id).eq('user_id', currentUserId);
                            setStories((s) => s.filter((x) => x.id !== story.id));
                          }}
                          className="w-full sm:w-auto"
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </CardFooter>
                </Card>
              ))}
              {!isLoading && stories.length === 0 && (
                <div className="col-span-full text-center text-muted-foreground py-8">No stories yet. {isSignedIn ? "Be the first to share!" : "Sign in to share your story."}</div>
              )}
            </div>
          )}
        </div>

        {/* Load More Button */}
        <div className="text-center">
          <Button variant="outline" size="lg" onClick={fetchStories} className="w-full sm:w-auto">
            Refresh Stories
          </Button>
        </div>
      </div>
    </section>
  );
};

export default StoriesSection;