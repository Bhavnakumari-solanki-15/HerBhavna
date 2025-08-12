import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Target, Users } from "lucide-react";
import { Link } from "react-router-dom";

const SectionsOverview = () => {
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-soft">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-pixel gradient-text drop-shadow leading-tight">
            What you can explore
          </h2>
        </div>

        <div className="grid gap-6 sm:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {/* Stories */}
          <Link to="/stories" className="group">
            <Card className="h-full overflow-hidden rounded-xl border-2 border-border/60 shadow-soft group-hover:shadow-hover transition">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-center">
                  <Badge variant="secondary" className="mb-3 inline-flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    Stories
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm sm:text-base leading-relaxed text-primary font-semibold text-center">Your voice matters — tell your story, inspire the world.</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed text-center">Share your personal journey with a simple form—choose a title, category, and add your story. Sign in to join a supportive community.</p>
              </CardContent>
            </Card>
          </Link>

          {/* Achievements */}
          <Link to="/achievements" className="group">
            <Card className="h-full overflow-hidden rounded-xl border-2 border-border/60 shadow-soft group-hover:shadow-hover transition">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-center">
                  <Badge variant="secondary" className="mb-3 inline-flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Achievements
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm sm:text-base leading-relaxed text-primary font-semibold text-center">Showcase your wins — your achievements, your pride.</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed text-center">Browse inspiring achievements and upload your own with images and titles to motivate others in the community.</p>
              </CardContent>
            </Card>
          </Link>

          {/* Community */}
          <Link to="/community" className="group md:col-span-2 lg:col-span-1">
            <Card className="h-full overflow-hidden rounded-xl border-2 border-border/60 shadow-soft group-hover:shadow-hover transition">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-center">
                  <Badge variant="secondary" className="mb-3 inline-flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Community
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm sm:text-base leading-relaxed text-primary font-semibold text-center">Connect, support, and grow — together we rise.</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed text-center">Join conversations across events, tips, motivation, and support with easy voice-enabled posts.</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SectionsOverview; 