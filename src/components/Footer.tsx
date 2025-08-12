import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Heart, Mail, Github, Linkedin, Star } from "lucide-react";
import logo from "@/assets/HerBhavna.png";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border/40">
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Brand Section */}
          <div className="lg:col-span-2 space-y-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-warm rounded border-2 border-primary p-1">
                <img src={logo} alt="HerBhavna" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold gradient-text font-pixel">HerBhavna</h3>
              </div>
            </Link>
            
            <p className="text-muted-foreground max-w-md text-sm sm:text-base leading-relaxed">
              Empowering girls to share their stories, celebrate achievements, and support each other 
              on their journey to success. Your story matters and can inspire others! ✨
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.linkedin.com/in/bhavna-solanki-a03b8728a/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded border border-input text-foreground hover:text-primary transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://github.com/Bhavnakumari-solanki-15"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded border border-input text-foreground hover:text-primary transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="mailto:Bhavnakumari.solanki.15@gmail.com"
                className="inline-flex h-10 w-10 items-center justify-center rounded border border-input text-foreground hover:text-primary transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation (Explore) */}
          <div className="space-y-4 lg:col-start-4">
            <h4 className="font-semibold text-foreground text-base sm:text-lg">Explore</h4>
            <div className="space-y-3">
              <Link to="/stories" className="block text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors py-1">
                Success Stories
              </Link>
              <Link to="/achievements" className="block text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors py-1">
                Achievement Guide
              </Link>
              <Link to="/community" className="block text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors py-1">
                Community Board
              </Link>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2 text-sm text-muted-foreground">
            <span>© {new Date().getFullYear()} HerBhavna</span>
            <span className="hidden sm:inline">•</span>
            <span>Made with</span>
            <Heart className="w-4 h-4 text-primary fill-current" />
            <span>for inspiring girls everywhere</span>
          </div>
          
          <div>
            <a
              href="mailto:bhavnakumari.solanki.15@gmail.com"
              className="text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline break-all"
            >
              bhavnakumari.solanki.15@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;