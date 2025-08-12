import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import SectionsOverview from "@/components/SectionsOverview";
import Footer from "@/components/Footer";
import supabase from "@/lib/supabaseClient";
import { useEffect } from "react";

const Index = () => {
  // Ensure session is initialized on landing (useful after redirect)
  useEffect(() => {
    supabase.auth.getSession();
  }, []);
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <SectionsOverview />
      <Footer />
    </div>
  );
};

export default Index;
