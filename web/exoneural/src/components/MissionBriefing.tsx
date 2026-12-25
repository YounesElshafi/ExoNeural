import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Target, Telescope, Users, ChevronRight, ChevronLeft, Play } from 'lucide-react';

interface MissionBriefingProps {
  onComplete: () => void;
}

const MissionBriefing: React.FC<MissionBriefingProps> = ({ onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const briefingSlides = [
    {
      icon: <Rocket className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.5} />,
      title: 'Mission Briefing',
      subtitle: 'ExoNeural Transit Observatory',
      content:
        'Explore and classify exoplanet candidates from Kepler Object of Interest (KOI) telemetry using trained gradient-boosted and ensemble models.',
    },
    {
      icon: <Target className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.5} />,
      title: 'Objectives',
      subtitle: 'Signal Separation',
      content:
        'Analyze 25 orbital, planetary, stellar, and photometric parameters to distinguish confirmed worlds from candidates and false positives.',
    },
    {
      icon: <Telescope className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.5} />,
      title: 'Instrumentation',
      subtitle: '4 Classifier Pipelines',
      content:
        'Switch between LightGBM, XGBoost, Random Forest, and Ensemble models, inspect confidence distributions, and log discoveries to the Galaxy Map.',
    },
    {
      icon: <Users className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.5} />,
      title: 'Crew Manifest',
      subtitle: 'NASA Space Apps Challenge 2025',
      content:
        'Built by five machine learning engineers, data engineers, and researchers to make exoplanet transit screening transparent and interactive.',
    },
  ];

  useEffect(() => {
    if (isAutoPlaying && currentSlide < briefingSlides.length - 1) {
      const timer = setTimeout(() => {
        setCurrentSlide((prev) => prev + 1);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [currentSlide, isAutoPlaying, briefingSlides.length]);

  const nextSlide = () => {
    setIsAutoPlaying(false);
    if (currentSlide < briefingSlides.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    setIsAutoPlaying(false);
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-2xl w-full space-y-6">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>Mission Briefing</span>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Skip to workbench
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="surface-panel p-8 sm:p-10 space-y-6"
          >
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center justify-center">
                {briefingSlides[currentSlide].icon}
              </div>
              <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                {currentSlide + 1} / {briefingSlides.length}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-mono text-[var(--accent)]">
                {briefingSlides[currentSlide].subtitle}
              </p>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                {briefingSlides[currentSlide].title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed pt-1">
                {briefingSlides[currentSlide].content}
              </p>
            </div>

            {/* Progress indicators */}
            <div className="flex items-center gap-2 pt-2">
              {briefingSlides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => {
                    setCurrentSlide(index);
                    setIsAutoPlaying(false);
                  }}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                    index === currentSlide
                      ? 'w-8 bg-[var(--accent)]'
                      : 'w-2 bg-[var(--bg-raised)] hover:bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={prevSlide}
                disabled={currentSlide === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-sm font-medium rounded-lg hover:border-[var(--border-strong)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                Previous
              </button>

              {currentSlide === briefingSlides.length - 1 ? (
                <button
                  type="button"
                  onClick={onComplete}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg-deep)] text-sm font-medium rounded-lg hover:opacity-90 active:scale-[0.98] transition-[opacity,transform]"
                >
                  <Play className="w-4 h-4" strokeWidth={1.75} />
                  Launch workbench
                </button>
              ) : (
                <button
                  type="button"
                  onClick={nextSlide}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg-deep)] text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
                >
                  Next
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MissionBriefing;
