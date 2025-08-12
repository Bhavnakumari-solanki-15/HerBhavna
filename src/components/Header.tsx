import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Stars, Sparkles, Users, Menu, X } from "lucide-react";
import { useTour } from "@/context/TourContext";
import logo from "@/assets/HerBhavna.png";
import { Link } from "react-router-dom";
import supabase from "@/lib/supabaseClient";
import { useEffect, useRef, useState } from "react";

const Header = () => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const tour = (() => {
    try {
      return useTour();
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      setIsSignedIn(Boolean(data.session));
    };
    init();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session));
    });
    return () => {
      sub.subscription?.unsubscribe();
    };
  }, []);

  // Ensure the header is flush to the very top and content is offset correctly
  useEffect(() => {
    const applyHeaderHeight = () => {
      const h = headerRef.current?.offsetHeight || 0;
      document.documentElement.style.setProperty('--app-header-height', `${h}px`);
      document.body.classList.add('has-fixed-header');
    };
    applyHeaderHeight();
    const ro = new ResizeObserver(applyHeaderHeight);
    if (headerRef.current) ro.observe(headerRef.current);
    window.addEventListener('resize', applyHeaderHeight);
    return () => {
      window.removeEventListener('resize', applyHeaderHeight);
      ro.disconnect();
      document.body.classList.remove('has-fixed-header');
      document.documentElement.style.removeProperty('--app-header-height');
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobileMenuOpen && !(event.target as Element).closest('.mobile-menu-container')) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  return (
    <header ref={headerRef} className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left: Hamburger on mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMobileMenu}
              className="p-2 mobile-menu-container"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Logo and Brand */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3" onClick={closeMobileMenu}>
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-warm rounded border-2 border-primary p-1 floating">
              <img src={logo} alt="HerBhavna" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold gradient-text font-pixel">
                HerBhavna
              </h1>
            </div>
          </Link>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6 mr-2">
              <Link to="/stories" className="text-sm font-medium hover:text-primary transition-colors">
                Stories
              </Link>
              <Link to="/achievements" className="text-sm font-medium hover:text-primary transition-colors">
                Achievements
              </Link>
              <Link to="/community" className="text-sm font-medium hover:text-primary transition-colors">
                Community
              </Link>
            </nav>

            {/* Desktop CTA Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              {!isSignedIn ? (
                <Button variant="outline" size="sm" asChild>
                  <Link to="/signin">Sign In</Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={handleSignOut}>
                  Sign Out
                </Button>
              )}
              <div className="relative">
                <Button
                  variant="hero"
                  size="sm"
                  className="relative"
                  onClick={() => tour?.openIntro?.()}
                >
                  <Sparkles className="w-4 h-4" />
                  AI Mode
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full sparkle"></div>
                </Button>
              </div>
            </div>

            {/* Mobile: AI Mode on right */}
            <div className="lg:hidden flex items-center">
              <Button
                variant="hero"
                size="sm"
                className="relative"
                onClick={() => tour?.openIntro?.()}
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">AI Mode</span>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full sparkle"></div>
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t border-border/40 mobile-menu-container">
            <nav className="flex flex-col space-y-4 pt-4 animate-fade-in">
              <Link 
                to="/stories" 
                className="text-base font-medium hover:text-primary transition-colors py-2 px-2 rounded-md hover:bg-muted/50"
                onClick={closeMobileMenu}
              >
                Stories
              </Link>
              <Link 
                to="/achievements" 
                className="text-base font-medium hover:text-primary transition-colors py-2 px-2 rounded-md hover:bg-muted/50"
                onClick={closeMobileMenu}
              >
                Achievements
              </Link>
              <Link 
                to="/community" 
                className="text-base font-medium hover:text-primary transition-colors py-2 px-2 rounded-md hover:bg-muted/50"
                onClick={closeMobileMenu}
              >
                Community
              </Link>
              
              {/* Mobile Auth Buttons */}
              <div className="pt-4 border-t border-border/40">
                {!isSignedIn ? (
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full" asChild>
                      <Link to="/signin" onClick={closeMobileMenu}>Sign In</Link>
                    </Button>
                    <Button variant="hero" className="w-full" asChild>
                      <Link to="/signup" onClick={closeMobileMenu}>Sign Up</Link>
                    </Button>
                  </div>
                ) : (
                  <Button variant="outline" className="w-full" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;