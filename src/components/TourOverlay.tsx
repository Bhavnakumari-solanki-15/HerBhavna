import { useEffect, useRef, useState } from "react";
import { useTour } from "@/context/TourContext";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const TourOverlay = () => {
  const { isIntroOpen, openIntro, closeIntro, start, isActive, currentIndex, steps, next, end, voiceEnabled, setVoiceEnabled } = useTour();
  const step = steps[currentIndex];
  const [showCard, setShowCard] = useState(false);
  const highlightRef = useRef<HTMLElement | null>(null);
  const STEP_DURATION_MS = 12000; // total time per step (slower)
  const SCROLL_DURATION_MS = 8000; // part of step reserved for auto-scroll

  // Auto-scroll, highlight, and auto-advance
  useEffect(() => {
    if (!isActive) return;
    setShowCard(true);
    // Always start at the top of the page on each route
    try { window.scrollTo({ top: 0 }); } catch {}

    // Wait at the beginning of the Home step to announce name and tagline
    const initialDelay = currentIndex === 0 ? 1500 : 250;
    const scrollTimer = window.setTimeout(() => {
      // Always start at the top of the page on each route
      try { window.scrollTo({ top: 0 }); } catch {}

      if (step?.anchorId) {
        const el = document.getElementById(step.anchorId) as HTMLElement | null;
        if (el) {
          highlightRef.current = el;
          try {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          } catch {}
          el.classList.add("ring-4", "ring-accent", "ring-offset-4");
        }
      }
      // Smooth auto scroll across the page to emphasize content
      const startY = window.scrollY;
      const targetY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const distance = targetY - startY;
      const startTime = performance.now();
      const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
      const stepFrame = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / SCROLL_DURATION_MS);
        const nextY = startY + distance * easeInOut(progress);
        window.scrollTo({ top: nextY });
        if (progress < 1) requestAnimationFrame(stepFrame);
      };
      requestAnimationFrame(stepFrame);
    }, initialDelay);

    const hideTimer = window.setTimeout(() => setShowCard(false), Math.max(0, STEP_DURATION_MS - 800));
    const nextTimer = window.setTimeout(() => next(), STEP_DURATION_MS);

    // Voice narration per section
    if (voiceEnabled && step) {
      // Build narration: Home → title only; others → title + description + key points
      let utteranceText = "";
      if (currentIndex === 0) {
        utteranceText = step.title;
      } else {
        const bullets = Array.isArray((step as any).points)
          ? (step as any).points.slice(0, 3).join('. ')
          : '';
        utteranceText = [step.title, step.description, bullets].filter(Boolean).join('. ');
      }
      try {
        const synth = window.speechSynthesis;
        const pickFemaleVoice = (): SpeechSynthesisVoice | null => {
          const voices = synth.getVoices();
          const byName = voices.find(v => /female|zira|samantha|victoria|karen|google uk english female/i.test(v.name));
          if (byName) return byName;
          const en = voices.find(v => /en[-_]/i.test(v.lang));
          return en || voices[0] || null;
        };
        const speak = () => {
          const utter = new SpeechSynthesisUtterance(utteranceText);
          const voice = pickFemaleVoice();
          if (voice) utter.voice = voice;
          utter.rate = 0.9; // slower
          utter.pitch = 1.1; // slightly higher pitch
          synth.cancel();
          synth.speak(utter);
        };
        // voices might load async
        if (synth.getVoices().length === 0) {
          const handler = () => {
            speak();
            synth.removeEventListener('voiceschanged', handler);
          };
          synth.addEventListener('voiceschanged', handler);
          // fallback in case event doesn't fire
          setTimeout(speak, 300);
        } else {
          speak();
        }
      } catch {
        // ignore if speech not supported
      }
    }

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(nextTimer);
      if (highlightRef.current) {
        highlightRef.current.classList.remove("ring-4", "ring-accent", "ring-offset-4");
        highlightRef.current = null;
      }
      try { window.speechSynthesis.cancel(); } catch {}
    };
  }, [isActive, currentIndex, step?.anchorId, next, voiceEnabled]);

  return (
    <>
      {/* Floating launcher removed; AI Mode is triggered via the Share Story header button */}

      {/* Intro dialog */}
      {isIntroOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle>AI Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                I’ll guide you through the app step-by-step: Home → Sign in → Stories → Achievements → Community.
                You’ll see a brief card on each page describing what you can do there.
              </p>
              <div className="mt-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium">Voice narration</div>
                  <div className="text-xs text-muted-foreground">Let AI read the tour aloud while scrolling</div>
                </div>
                <Switch checked={voiceEnabled} onCheckedChange={setVoiceEnabled} />
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button variant="outline" onClick={closeIntro}>Close</Button>
              <Button onClick={start}>Start</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Step overlay */}
      {isActive && (
        <div className="pointer-events-none">
          <div className={`fixed z-50 bottom-6 ${step?.align === 'left' ? 'left-6' : step?.align === 'right' ? 'right-6' : 'right-6'} w-[min(92%,480px)] transition-all duration-500 ${showCard ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Card aria-live="polite" className="pointer-events-auto shadow-2xl border-2 border-primary/30 backdrop-blur bg-card/95">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
                  {step.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {currentIndex === 0 ? '' : step.description}
                </p>
              </CardContent>
              <CardFooter className="justify-end gap-2">
                <Button variant="outline" onClick={end}>End</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </>
  );
};

export default TourOverlay;


