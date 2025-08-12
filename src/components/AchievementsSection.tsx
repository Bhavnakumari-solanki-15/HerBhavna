import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Target, ChevronLeft, ChevronRight, ChevronsLeftRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { AchievementRecord } from "@/components/AchievementShareForm";
import supabase from "@/lib/supabaseClient";
import { useEffect, useRef, useState } from "react";
// import CircularGallery from "@/components/CircularGallery"; // replaced with simple carousel
import { useToast } from "@/hooks/use-toast";

// Removed progress steps and popular categories per request

const AchievementsSection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [items, setItems] = useState<AchievementRecord[]>([]);
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  // Carousel index for "all" view
  const [currentIdx, setCurrentIdx] = useState(0);
  const nextItem = () => setCurrentIdx((i) => (items.length ? (i + 1) % items.length : 0));
  const prevItem = () => setCurrentIdx((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
  useEffect(() => { setCurrentIdx(0); }, [items.length]);

  // Swipe/drag handling
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const handleTouchStart = (x: number, y: number) => {
    startXRef.current = x;
    startYRef.current = y;
    movedRef.current = false;
  };
  const handleTouchMove = (x: number, y: number) => {
    if (startXRef.current == null || startYRef.current == null) return;
    const dx = x - startXRef.current;
    const dy = y - startYRef.current;
    if (Math.hypot(dx, dy) > 6) movedRef.current = true;
  };
  const handleTouchEnd = (x: number, y: number) => {
    if (startXRef.current == null || startYRef.current == null) return;
    const dx = x - startXRef.current;
    const dy = y - startYRef.current;
    startXRef.current = null;
    startYRef.current = null;
    // horizontal swipe threshold
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextItem(); else prevItem();
      setShowSwipeGuide(false);
      try { localStorage.setItem('ach_swipe_seen', '1'); } catch {}
    }
  };

  // one-time swipe guide
  const [showSwipeGuide, setShowSwipeGuide] = useState(false);
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem('ach_swipe_seen') === '1'; } catch {}
    setShowSwipeGuide(!seen);
    const t = window.setTimeout(() => setShowSwipeGuide(false), 5000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      setIsSignedIn(Boolean(data.session));
      setUserId(data.session?.user.id ?? null);
    };
    init();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsSignedIn(Boolean(session));
      setUserId(session?.user.id ?? null);
    });
    return () => sub.subscription?.unsubscribe();
  }, []);

  const fetchAchievements = async () => {
    console.log('Fetching achievements with filter:', filter);
    setIsLoading(true);
    setError(null);
    
    try {
      let query = supabase
        .from("achievements")
        .select("id, user_id, title, image_url, author_name, avatar_url, created_at")
        .order("created_at", { ascending: false })
        .limit(24);

      if (filter === "mine") {
        if (!userId) {
          setItems([]);
          setIsLoading(false);
          return;
        }
        query = query.eq("user_id", userId);
      }

      const { data, error: supabaseError } = await query;
      
      if (supabaseError) {
        console.error('Error fetching achievements:', supabaseError);
        setError('Failed to load achievements. Please try again.');
        setItems([]);
        return;
      }
      
      console.log('Fetched achievements:', data);
      const achievements = (data as AchievementRecord[]) || [];
      setItems(achievements);
      
      if (filter === "all") {
        const galleryItems = achievements.slice(0, 12).map((a) => ({ image: a.image_url, text: a.title }));
        console.log('Items for simple carousel:', galleryItems.length);
      }
    } catch (err) {
      console.error('Unexpected error fetching achievements:', err);
      setError('An unexpected error occurred. Please try again.');
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, userId]);
 
  // Floating header animations (non-overlapping, looped)
  useEffect(() => {
    const sources = [
      "https://lottie.host/34b95eda-3e2d-455b-aa75-88079019f1ba/xbjmQjBqfT.lottie",
      "https://lottie.host/7f961921-1755-4727-9ec1-e61273fcadd3/O5u65dJBvf.lottie",
      "https://lottie.host/855dae40-b446-4388-ac36-8ca981142237/0IrqJ3VKpE.lottie",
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
        const rX = (size / vw) * 50;
        const rY = (size / vh) * 50;
        const delay = Math.random() * 1.5;
        const duration = 6 + Math.random() * 4; // 6..10s
        const src = sources[Math.floor(Math.random() * sources.length)];
        while (attempts < 30) {
          attempts++;
          const top = 6 + Math.random() * 18; // top area 6%..24%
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
    const interval = window.setInterval(() => setLotties(generate()), 10000);
    return () => window.clearInterval(interval);
  }, []);
  return (
    <section id="achievements" className="relative py-20 bg-muted/20">
      {/* Background Lottie animations (top area only) */}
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
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 gradient-text font-pixel leading-tight">
            Pathways to Success: Track, Learn, and Celebrate
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore a vibrant gallery of achievements showcasing milestones big and small. Find practical tips, success stories, and motivational examples to help you plan and celebrate your own progress. Upload your achievements to inspire the community.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
              className="w-full sm:w-auto"
            >
              Explore Achievements
            </Button>
            <Button
              variant={filter === "mine" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                if (!isSignedIn) {
                  navigate('/signin?redirect=%2Fachievements');
                  return;
                }
                setFilter("mine");
              }}
              className="w-full sm:w-auto"
            >
              Your Achievements
            </Button>
            <Button size="sm" onClick={() => (isSignedIn ? navigate('/achievements/share') : navigate('/signin?redirect=%2Fachievements%2Fshare'))} className="w-full sm:w-auto">Share Achievement</Button>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAchievements}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? "Loading..." : "Refresh"}
            </Button>
          </div>
        </div>


        {/* Share Achievement - moved to separate page */}

        {/* Explore Achievements - Simple Swipe Carousel */}
        {filter === "all" && (
          <div className="max-w-5xl mx-auto mb-12 sm:mb-20 select-none">
            <h3 className="text-xl sm:text-2xl font-bold mb-4">Explore Achievements</h3>
            {isLoading ? (
              <div className="text-center py-16 text-muted-foreground">Loading achievements…</div>
            ) : error ? (
              <div className="text-center py-16 text-destructive">{error}</div>
            ) : items.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🏆</div>
                <h4 className="text-xl font-semibold mb-2">No Achievements Yet</h4>
                <p className="text-muted-foreground mb-6">Be the first to share your achievements and inspire others!</p>
                <Button onClick={() => navigate('/achievements/share')} className="w-full sm:w-auto">
                  Share Your First Achievement
                </Button>
              </div>
            ) : (
              <div
                className="relative"
                onMouseDown={(e) => handleTouchStart(e.clientX, e.clientY)}
                onMouseMove={(e) => handleTouchMove(e.clientX, e.clientY)}
                onMouseUp={(e) => handleTouchEnd(e.clientX, e.clientY)}
                onMouseLeave={(e) => handleTouchEnd(e.clientX, e.clientY)}
                onTouchStart={(e) => handleTouchStart(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchMove={(e) => handleTouchMove(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchEnd={(e) => handleTouchEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY)}
              >
                {/* Slide */}
                {(() => {
                  const a = items[currentIdx];
                  const dateStr = a ? new Date(a.created_at).toLocaleString() : '';
                  return (
                    <Card className="overflow-hidden rounded-xl border-2 border-border/60 shadow-soft hover:shadow-hover transition">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="font-semibold text-lg leading-tight line-clamp-2">{a?.title || 'Untitled achievement'}</h4>
                          <span className="shrink-0 text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground border">
                            {dateStr}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="relative rounded-lg border bg-gradient-soft p-2 sm:p-3">
                          <AspectRatio ratio={16 / 9}>
                            <img
                              src={a?.image_url}
                              alt={a?.title}
                              className="w-full h-full object-contain rounded-md"
                            />
                          </AspectRatio>
                          <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-border/60" />
                        </div>
                        {a?.author_name && (
                          <div className="text-sm text-muted-foreground">Shared by <span className="font-medium text-foreground">{a.author_name}</span></div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })()}

                {/* One-time swipe guide */}
                {showSwipeGuide && items.length > 1 && (
                  <div className="absolute inset-x-0 -bottom-10 sm:-bottom-12 flex items-center justify-center pointer-events-none">
                    <div className="px-3 py-1.5 rounded-full bg-white/80 text-foreground text-xs sm:text-sm shadow-soft animate-pulse flex items-center gap-2">
                      <ChevronsLeftRight className="w-4 h-4" />
                      Swipe to see more
                    </div>
                  </div>
                )}

                {/* Dots */}
                <div className="flex items-center justify-center gap-2 mt-4">
                  {items.map((_, i) => (
                    <button
                      key={_.id}
                      onClick={() => { setCurrentIdx(i); setShowSwipeGuide(false); try { localStorage.setItem('ach_swipe_seen','1'); } catch {} }}
                      aria-label={`Go to item ${i + 1}`}
                      className={`w-2.5 h-2.5 rounded-full ${i === currentIdx ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Achievement Feed (only in "Your Achievements") */}
        {filter === "mine" && (
          <div id="tour-achievements-list" className="max-w-5xl mx-auto mb-12 sm:mb-16">
            <h3 className="text-xl sm:text-2xl font-bold mb-6">Recent Achievements</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {items.map((a) => (
                <Card key={a.id} className="overflow-hidden rounded-xl border-2 border-border/60 shadow-soft hover:shadow-hover transition">
                  <CardHeader className="pb-2">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <h4 className="font-semibold break-words text-base sm:text-lg leading-tight line-clamp-2">{a.title}</h4>
                      <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground border shrink-0">{new Date(a.created_at).toLocaleString()}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="relative rounded-lg border bg-gradient-soft p-2">
                      <AspectRatio ratio={16 / 9}>
                        <img
                          src={a.image_url}
                          alt={a.title}
                          className="w-full h-full object-contain rounded-md"
                        />
                      </AspectRatio>
                      <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-border/60" />
                    </div>
                    <div className="text-sm text-muted-foreground">Shared by {a.author_name || 'Anonymous'}</div>
                    {userId && a.user_id === userId && (
                      <div className="flex justify-end">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={async () => {
                            const ok = window.confirm('Delete this achievement?');
                            if (!ok) return;
                            await supabase.from('achievements').delete().eq('id', a.id).eq('user_id', userId);
                            setItems((prev) => prev.filter((x) => x.id !== a.id));
                            toast({ title: 'Achievement deleted' });
                          }}
                          className="w-full sm:w-auto"
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
              {items.length === 0 && (
                <div className="col-span-full text-center text-muted-foreground py-8">No achievements yet.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AchievementsSection;