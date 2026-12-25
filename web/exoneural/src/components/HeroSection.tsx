import React, { useState } from 'react';
import { motion } from 'framer-motion';

export type HeroModelOption = 'LightGBM' | 'XGBoost' | 'RandomForest' | 'Ensemble';
export type HeroPresetOption = 'confirmed' | 'candidate' | 'false_positive' | 'hot_jupiter';
export type HeroInputMode = 'manual' | 'csv';

interface HeroSectionProps {
  onLaunch: (config: {
    model: HeroModelOption;
    preset: HeroPresetOption;
    inputMode: HeroInputMode;
  }) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onLaunch }) => {
  const [model, setModel] = useState<HeroModelOption>('LightGBM');
  const [preset, setPreset] = useState<HeroPresetOption>('confirmed');
  const [inputMode, setInputMode] = useState<HeroInputMode>('manual');

  const handleLaunch = () => {
    onLaunch({ model, preset, inputMode });
    const target = document.getElementById('workbench');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label="ExoNeural Hero"
      className="relative w-full min-h-[100dvh] flex flex-col justify-end overflow-hidden bg-[#050810]"
    >
      {/* Supplied Hero Background Image — scaled & positioned cleanly for both mobile & desktop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-no-repeat bg-[length:175%_auto] bg-[position:50%_3.75rem] sm:bg-cover sm:bg-[position:50%_18%]"
        style={{
          backgroundImage: "url('/images/hero-bg.jpg')",
        }}
      />

      {/* Top & bottom atmospheric vignettes for nav legibility & body transition */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 8, 16, 0.55) 0%, rgba(5, 8, 16, 0.04) 24%, rgba(5, 8, 16, 0.08) 62%, rgba(5, 8, 16, 0.92) 92%, #050810 100%)',
        }}
      />

      {/* Bottom Transparent Architectural Command Bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-6 pb-4 sm:pb-10"
      >
        <div className="bg-[#050810]/35 sm:bg-transparent backdrop-blur-[2px] sm:backdrop-blur-none border border-white/25 rounded-none overflow-hidden grid grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Classifier Model */}
          <div className="px-3 py-2 sm:px-4 sm:py-3 border-b border-r lg:border-b-0 border-white/20 flex flex-col justify-center">
            <label
              htmlFor="hero-model"
              className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#B8C4D8] mb-0.5 sm:mb-1"
            >
              Classifier Model
            </label>
            <div className="relative flex items-center">
              <select
                id="hero-model"
                value={model}
                onChange={(e) => setModel(e.target.value as HeroModelOption)}
                className="w-full appearance-none bg-transparent font-display text-xs sm:text-base uppercase tracking-[0.06em] font-semibold text-white pr-4 sm:pr-5 focus:outline-none cursor-pointer"
              >
                <option value="LightGBM" className="bg-[#060B16]">LightGBM</option>
                <option value="XGBoost" className="bg-[#060B16]">XGBoost</option>
                <option value="RandomForest" className="bg-[#060B16]">RandomForest</option>
                <option value="Ensemble" className="bg-[#060B16]">Ensemble</option>
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 text-[9px] sm:text-[10px] text-white"
              >
                ▼
              </span>
            </div>
          </div>

          {/* Column 2: Target Preset */}
          <div className="px-3 py-2 sm:px-4 sm:py-3 border-b lg:border-b-0 lg:border-r border-white/20 flex flex-col justify-center">
            <label
              htmlFor="hero-preset"
              className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#B8C4D8] mb-0.5 sm:mb-1"
            >
              Target Preset
            </label>
            <div className="relative flex items-center">
              <select
                id="hero-preset"
                value={preset}
                onChange={(e) => setPreset(e.target.value as HeroPresetOption)}
                className="w-full appearance-none bg-transparent font-display text-xs sm:text-base uppercase tracking-[0.06em] font-semibold text-white pr-4 sm:pr-5 focus:outline-none cursor-pointer"
              >
                <option value="confirmed" className="bg-[#060B16]">Confirmed KOI</option>
                <option value="candidate" className="bg-[#060B16]">Candidate World</option>
                <option value="false_positive" className="bg-[#060B16]">False Positive</option>
                <option value="hot_jupiter" className="bg-[#060B16]">Hot Jupiter</option>
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 text-[9px] sm:text-[10px] text-white"
              >
                ▼
              </span>
            </div>
          </div>

          {/* Column 3: Input Mode */}
          <div className="px-3 py-2 sm:px-4 sm:py-3 border-b border-r lg:border-b-0 border-white/20 flex flex-col justify-center">
            <label
              htmlFor="hero-mode"
              className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#B8C4D8] mb-0.5 sm:mb-1"
            >
              Input Mode
            </label>
            <div className="relative flex items-center">
              <select
                id="hero-mode"
                value={inputMode}
                onChange={(e) => setInputMode(e.target.value as HeroInputMode)}
                className="w-full appearance-none bg-transparent font-display text-xs sm:text-base uppercase tracking-[0.06em] font-semibold text-white pr-4 sm:pr-5 focus:outline-none cursor-pointer"
              >
                <option value="manual" className="bg-[#060B16]">Manual · 25 Params</option>
                <option value="csv" className="bg-[#060B16]">CSV Batch Upload</option>
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 text-[9px] sm:text-[10px] text-white"
              >
                ▼
              </span>
            </div>
          </div>

          {/* Column 4: Catalog */}
          <div className="px-3 py-2 sm:px-4 sm:py-3 border-b lg:border-b-0 lg:border-r border-white/20 flex flex-col justify-center">
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#B8C4D8] mb-0.5 sm:mb-1">
              Archive
            </span>
            <span className="font-display text-xs sm:text-base uppercase tracking-[0.06em] font-semibold text-white">
              Kepler KOI
            </span>
          </div>

          {/* Column 5: Primary Action */}
          <button
            type="button"
            onClick={handleLaunch}
            className="col-span-2 lg:col-span-1 py-2.5 sm:py-3 px-4 bg-[#0099FF] hover:bg-[#0EA5E9] active:bg-[#0284C7] text-white font-display font-semibold tracking-[0.12em] uppercase text-xs sm:text-sm rounded-none transition-colors flex items-center justify-center"
          >
            Launch Classifier
          </button>
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
