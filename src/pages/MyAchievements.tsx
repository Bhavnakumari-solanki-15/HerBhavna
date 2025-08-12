import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import supabase from "@/lib/supabaseClient";
import type { AchievementRecord } from "@/components/AchievementShareForm";

const MyAchievements = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [items, setItems] = useState<AchievementRecord[]>([]);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        const redirect = encodeURIComponent(location.pathname);
        navigate(`/signin?redirect=${redirect}`, { replace: true });
        return;
      }
      const userId = data.session.user.id;
      const { data: rows } = await supabase
        .from("achievements")
        .select("id, user_id, title, image_url, author_name, avatar_url, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      setItems((rows as AchievementRecord[]) || []);
      setChecking(false);
    };
    init();
  }, [location.pathname, navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto animate-pulse">
            <div className="h-10 bg-muted rounded w-1/3 mb-4" />
            <div className="h-6 bg-muted rounded w-2/3 mb-8" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <Card className="story-card mb-10">
            <CardHeader>
              <CardTitle>My Achievements</CardTitle>
              <CardDescription>Only the achievements you've shared.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((a) => (
                  <Card key={a.id} className="story-card overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold break-words">{a.title}</h4>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(a.created_at).toLocaleString()}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <img src={a.image_url} alt={a.title} className="w-full h-56 object-cover rounded-md border" />
                      <div className="text-sm text-muted-foreground">Shared by {a.author_name || "Anonymous"}</div>
                    </CardContent>
                  </Card>
                ))}
                {items.length === 0 && (
                  <div className="col-span-full text-center text-muted-foreground">You haven't posted any achievements yet.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MyAchievements;



