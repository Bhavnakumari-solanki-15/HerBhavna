import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import supabase from "@/lib/supabaseClient";
import AchievementShareForm from "@/components/AchievementShareForm";

const ShareAchievement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        const redirect = encodeURIComponent(location.pathname);
        navigate(`/signin?redirect=${redirect}`, { replace: true });
        return;
      }
      setChecking(false);
    };
    check();
  }, [location.pathname, navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto animate-pulse">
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
        <div className="max-w-2xl mx-auto">
          <AchievementShareForm onCreated={() => navigate("/achievements")} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ShareAchievement;




