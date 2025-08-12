import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Star, Heart, ArrowRight, TrendingUp } from "lucide-react";
import heroImage from "@/assets/hero-image.png";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section id="tour-hero" className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-gradient-soft">
      {/* Pixel grid overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-30" style={{
        backgroundImage: `linear-gradient(hsla(25,20%,15%,0.05) 1px, transparent 1px), linear-gradient(90deg, hsla(25,20%,15%,0.05) 1px, transparent 1px)`,
        backgroundSize: '20px 20px'
      }} />

      {/* Floating decoration elements - hidden on mobile for better performance */}
      <div className="absolute inset-0 pointer-events-none hidden sm:block">
        <div className="absolute top-20 left-10 w-8 h-8 bg-primary/20 rounded floating" style={{ animationDelay: '0s' }}></div>
        <div className="absolute top-40 right-20 w-6 h-6 bg-accent/30 rounded floating" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-32 left-20 w-10 h-10 bg-success/20 rounded floating" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-60 right-40 text-accent sparkle">
          <Star className="w-6 h-6" />
        </div>
        <div className="absolute bottom-20 right-10 text-primary sparkle" style={{ animationDelay: '1s' }}>
          <Sparkles className="w-8 h-8" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left space-y-6 sm:space-y-8 animate-fade-in order-2 lg:order-1">
            <div className="space-y-4">
              <Badge variant="secondary" className="mb-4 achievement-badge">
                <Heart className="w-3 h-3 mr-1" />
                Empowering Girls
              </Badge>
              
              <h1 className="font-bold leading-tight font-pixel text-primary">
                <span className="text-xl sm:text-2xl lg:text-3xl">HerBhavna —</span>
                <br />
                <span className="text-sm sm:text-base lg:text-lg uppercase tracking-wide">Her voice. Her success. Our strength.</span>
              </h1>
              
              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Where her voice is heard,
                <br />
                her success shines,
                <br />
                and her community grows stronger together.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button variant="hero" size="xl" className="group w-full sm:w-auto" asChild>
                <Link to="/stories">
                  <Sparkles className="w-5 h-5" />
                  Share Your Story
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative order-1 lg:order-2">
            <div className="relative story-card p-4 sm:p-6 bg-card border-4 border-primary/20 shadow-pixel">
              <img 
                src={heroImage} 
                alt="Girls celebrating achievements"
                className="w-full h-auto rounded-lg"
              />
              <div className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 bg-accent text-accent-foreground rounded-full p-1.5 sm:p-2 bounce-gentle">
                <Star className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="absolute -bottom-2 -left-2 sm:-bottom-3 sm:-left-3 bg-success text-success-foreground rounded-full p-1.5 sm:p-2 pulse-soft">
                <Heart className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;