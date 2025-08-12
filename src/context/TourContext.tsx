import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type TourStep = {
  path: string;
  title: string;
  description: string;
  anchorId?: string; // element to scroll to and highlight
  align?: "left" | "right" | "center";
  points?: string[];
  legacyDescription?: string;
};

type TourContextValue = {
  isIntroOpen: boolean;
  isActive: boolean;
  currentIndex: number;
  steps: TourStep[];
  voiceEnabled: boolean;
  openIntro: () => void;
  closeIntro: () => void;
  start: () => void;
  next: () => void;
  end: () => void;
  setVoiceEnabled: (on: boolean) => void;
};

const TourContext = createContext<TourContextValue | null>(null);

export const useTour = (): TourContextValue => {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used within TourProvider");
  return ctx;
};

export const TourProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isIntroOpen, setIntroOpen] = useState(false);
  const [isActive, setActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const steps: TourStep[] = useMemo(
    () => [
      {
        path: "/",
        title: "HerBhavna — Her voice. Her success. Our strength.",
        description: "",
        anchorId: "tour-hero",
        align: "center",
        points: [
          "Pause here briefly, then we’ll scroll",
          "Explore stories, achievements, and community",
          "Share your story to inspire others",
        ],
      },
      {
        path: "/signin",
        title: "Sign in",
        description: "Secure authentication. Your data will not be shared with anyone.",
        anchorId: "tour-signin",
        align: "right",
        points: [
          "Secure authentication",
          "Your data will not be shared with anyone",
          "Sign in to share stories and achievements",
          "You can sign out from the header",
        ],
      },
      {
        path: "/stories",
        title: "Stories",
        description:
          "Read inspiring stories from the community and share your own journey.",
        anchorId: "tour-stories-list",
        align: "left",
        points: [
          "Expand any card with Read full story",
          "Like and comment on posts",
          "Use View My Stories to filter to your posts",
          "Share your own story from the header",
          "Fresh stories appear first",
        ],
      },
      {
        path: "/achievements",
        title: "Achievements",
        description:
          "Browse and share milestones. Celebrate your progress and inspire others.",
        anchorId: "tour-achievements-list",
        align: "right",
        points: [
          "A visual grid of recent achievements",
          "Switch to Your Achievements to see your posts",
          "Each card shows title, image and author",
          "Share a new achievement from the top actions",
          "Content is moderated by Row Level Security",
        ],
      },
      {
        path: "/community",
        title: "Community Board",
        description:
          "Post quick updates, ask questions, and support others in real time.",
        anchorId: "tour-community-composer",
        align: "left",
        points: [
          "Compose quick updates in the editor",
          "Use the mic to dictate your message",
          "Only authors can edit/delete their own posts",
          "Browse by category tabs",
          "Load more to see older posts",
        ],
      },
    ],
    []
  );

  const goToStep = useCallback(
    (index: number) => {
      const bounded = Math.max(0, Math.min(index, steps.length - 1));
      setCurrentIndex(bounded);
      const step = steps[bounded];
      if (location.pathname !== step.path) navigate(step.path);
    },
    [navigate, steps, location.pathname]
  );

  const openIntro = useCallback(() => setIntroOpen(true), []);
  const closeIntro = useCallback(() => setIntroOpen(false), []);

  const start = useCallback(() => {
    setIntroOpen(false);
    setActive(true);
    goToStep(0);
  }, [goToStep]);

  const next = useCallback(() => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= steps.length) {
      setActive(false);
      navigate("/");
      try { window.scrollTo({ top: 0 }); } catch {}
      return;
    }
    goToStep(nextIndex);
  }, [currentIndex, steps.length, goToStep, navigate]);

  const end = useCallback(() => {
    setActive(false);
    setIntroOpen(false);
    navigate("/");
    try { window.scrollTo({ top: 0 }); } catch {}
  }, [navigate]);

  const value: TourContextValue = {
    isIntroOpen,
    isActive,
    currentIndex,
    steps,
    voiceEnabled,
    openIntro,
    closeIntro,
    start,
    next,
    end,
    setVoiceEnabled,
  };

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
};

export default TourContext;


