import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface IntroSequenceProps {
  onComplete: () => void;
}

const scenes = [
  {
    id: 0,
    code: '01 // INTRODUCTION',
    duration: 5000,
    image: '/images/intro/scene-1.jpg',
    text: 'This is ExoNeural',
    subtext: 'An exoplanet transit classification workbench built on NASA open data.',
    meta: 'KEPLER · K2 · TESS ARCHIVE',
  },
  {
    id: 1,
    code: '02 // SURVEY DATA',
    duration: 6000,
    image: '/images/intro/scene-2.jpg',
    text: 'Kepler, K2, and TESS scanned hundreds of thousands of stars',
    subtext: 'Recording subtle brightness dips as distant planets cross their host stars.',
    meta: 'PHOTOMETRIC TIME-SERIES',
  },
  {
    id: 2,
    code: '03 // CLASSIFICATION',
    duration: 5500,
    image: '/images/intro/scene-3.jpg',
    text: 'Separating real worlds from false positives',
    subtext: 'Trained classifiers evaluate 25 orbital, stellar, and photometric parameters.',
    meta: 'LIGHTGBM · ENSEMBLE TELEMETRY',
  },
  {
    id: 3,
    code: '04 // THE CATALOG',
    duration: 5500,
    image: '/images/intro/scene-4.jpg',
    text: 'Explore the catalog directly',
    subtext: 'Inspect confidence scores, orbital maps, and planetary telemetry in one place.',
    meta: 'READY TO LAUNCH WORKBENCH',
  },
];

export default function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [currentScene, setCurrentScene] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [skipIntro, setSkipIntro] = useState(false);

  const backgroundAudioRef = useRef<HTMLAudioElement>(null);
  const backgroundAudioPath = '/sounds/space-ambient.mp3';

  // Preload scene backgrounds to prevent flicker during transitions
  useEffect(() => {
    scenes.forEach((scene) => {
      const img = new Image();
      img.src = scene.image;
    });
  }, []);

  // Auto-advance timer
  useEffect(() => {
    if (skipIntro) {
      if (backgroundAudioRef.current) backgroundAudioRef.current.pause();
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      if (currentScene < scenes.length - 1) {
        setCurrentScene((prev) => prev + 1);
      } else {
        onComplete();
      }
    }, scenes[currentScene].duration);

    return () => clearTimeout(timer);
  }, [currentScene, skipIntro, onComplete]);

  // Ambient audio lifecycle
  useEffect(() => {
    const audio = backgroundAudioRef.current;
    if (!audio) return;

    audio.src = backgroundAudioPath;
    audio.loop = false;
    audio.volume = 0.6;
    audio.onended = () => {
      onComplete();
    };

    if (audioEnabled) {
      audio.play().catch(() => {
        // Autoplay blocked until user interaction
      });
    } else {
      audio.pause();
    }

    return () => {
      audio.pause();
      audio.onended = null;
    };
  }, [audioEnabled, onComplete]);

  const handleSkip = useCallback(() => {
    setSkipIntro(true);
  }, []);

  const goPrev = useCallback(() => {
    setCurrentScene((prev) => Math.max(0, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    if (currentScene < scenes.length - 1) {
      setCurrentScene((prev) => prev + 1);
    } else {
      setSkipIntro(true);
    }
  }, [currentScene]);

  // Keyboard navigation (Left/Right arrows, Escape to skip)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleSkip();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip, goNext, goPrev]);

  const toggleAudio = () => {
    setAudioEnabled((prev) => !prev);
  };

  const active = scenes[currentScene];

  return (
    <div className="fixed inset-0 bg-[#050810] z-50 overflow-hidden select-none">
      <audio ref={backgroundAudioRef} preload="auto" />

      {/* Background artwork layer with Ken Burns slow drift */}
      <AnimatePresence mode="sync">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 0.72, scale: 1.0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{
            opacity: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: active.duration / 1000 + 1.2, ease: 'linear' },
          }}
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: `url(${active.image})` }}
          aria-hidden="true"
        />
      </AnimatePresence>

      {/* Atmospheric vignette & top/bottom readability gradients */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(5, 8, 16, 0.78) 0%, rgba(5, 8, 16, 0.35) 55%, rgba(5, 8, 16, 0.9) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050810]/70 via-transparent to-[#050810]/85"
        aria-hidden="true"
      />

      {/* Foreground HUD layout */}
      <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md text-xs font-mono text-slate-300">
            <span
              className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]"
              aria-hidden="true"
            />
            <span>ExoNeural · NASA Space Apps 2025</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={audioEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
              className="p-2.5 bg-white/[0.05] backdrop-blur-md border border-white/10 hover:border-white/25 rounded-lg text-slate-300 hover:text-white transition-colors"
            >
              {audioEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-400" strokeWidth={1.5} />
              ) : (
                <VolumeX className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-[#050810] text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.12)]"
            >
              <span>{currentScene === scenes.length - 1 ? 'Enter workbench' : 'Skip intro'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        {/* Center copy */}
        <main className="max-w-3xl mx-auto text-center px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 backdrop-blur-sm text-[11px] font-mono tracking-[0.18em] text-sky-300 uppercase">
                {active.code}
              </div>

              <h2 className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-white leading-[1.1] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
                {active.text}
              </h2>

              <p className="max-w-xl mx-auto text-base sm:text-lg text-slate-300/90 leading-relaxed">
                {active.subtext}
              </p>

              <div className="pt-2 text-[11px] font-mono tracking-[0.2em] text-slate-400/80 uppercase">
                {active.meta}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom progress & controls */}
        <footer className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-mono text-slate-400">
            NASA Open Data · Kepler · K2 · TESS
          </div>

          <div className="flex items-center gap-3">
            {/* Step controls */}
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentScene === 0}
                aria-label="Previous scene"
                className="p-1.5 rounded-md bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:border-white/25 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next scene"
                className="p-1.5 rounded-md bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:border-white/25 transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Animated timeline segments */}
            <div className="flex items-center gap-2">
              {scenes.map((scene, index) => {
                const isActive = index === currentScene;
                const isPast = index < currentScene;

                return (
                  <button
                    key={scene.id}
                    type="button"
                    aria-label={`Go to scene ${index + 1}`}
                    onClick={() => setCurrentScene(index)}
                    className={`relative h-1.5 rounded-full overflow-hidden transition-[width] duration-300 ${
                      isActive ? 'w-12 bg-white/15' : 'w-5 bg-white/15 hover:bg-white/30'
                    }`}
                  >
                    {isPast && <span className="absolute inset-0 bg-slate-300" />}
                    {isActive && (
                      <motion.span
                        key={`progress-${active.id}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: active.duration / 1000, ease: 'linear' }}
                        className="absolute inset-0 origin-left bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}