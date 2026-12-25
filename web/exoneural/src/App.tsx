import React, { useState, useEffect, useRef, Suspense, lazy } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Home, Map, Globe, BookOpen } from "lucide-react";

import SpaceBackground from "./components/SpaceBackground";
import HeroSection from "./components/HeroSection";
import type {
  HeroInputMode,
  HeroModelOption,
  HeroPresetOption,
} from "./components/HeroSection";
import Header from "./components/Header";
import PredictionForm from "./components/PredictionForm";
import type { ExternalFormConfig } from "./components/PredictionForm";
import ResultsCard from "./components/ResultsCard";
import LightCurveChart from "./components/LightCurveChart";
import FeaturedTargets from "./components/FeaturedTargets";
import Footer from "./components/Footer";
import MissionBriefing from "./components/MissionBriefing";
import CaptainMessage from "./components/CaptainMessage";
import IntroSequence from "./components/IntroSequence";
import LoadingSpinner from "./components/LoadingSpinner";

// Lazy load heavy components
const TeamPage = lazy(() => import("./components/TeamPage"));
const GalaxyMap = lazy(() => import("./components/GalaxyMap"));
const PlanetAnalysis = lazy(() => import("./components/PlanetAnalysis"));
const MissionLogbook = lazy(() => import("./components/MissionLogbook"));

// API Configuration
const API_BASE_URL = "https://exoneural-backend-repo-b2x7.onrender.com";

interface PredictionResult {
  prediction: string;
  confidence: number;
  status?: string;
  error?: string;
  probabilities?: {
    'False Positive': number;
    'Candidate Exoplanet': number;
    'Confirmed Exoplanet': number;
  };
}

export interface Planet {
  id: string;
  name: string;
  mass: number;
  radius: number;
  orbitalPeriod: number;
  distance: number;
  equilibriumTemp: number;
  stellarTemp: number;
  stellarRadius: number;
  detectionConfidence: number;
  classification: 'confirmed' | 'candidate' | 'false-positive';
  discoveryDate: string;
  notes?: string;
  inputData?: any;
  rawPrediction?: string;
  probabilities?: any;
}

type PageId = "intro" | "briefing" | "home" | "map" | "analysis" | "logbook" | "team";

const VALID_PAGES: PageId[] = ["intro", "briefing", "home", "map", "analysis", "logbook", "team"];

function getInitialPage(): PageId {
  try {
    const hash = window.location.hash.replace("#", "") as PageId;
    if (VALID_PAGES.includes(hash)) return hash;
    const saved = sessionStorage.getItem("exoneural_current_page") as PageId | null;
    if (saved && VALID_PAGES.includes(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return "intro";
}

function getInitialPlanets(): Planet[] {
  try {
    const saved = sessionStorage.getItem("exoneural_planets");
    if (saved) return JSON.parse(saved);
  } catch {
    // Ignore storage errors
  }
  return [];
}

function App() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMessage, setShowMessage] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [externalFormConfig, setExternalFormConfig] = useState<ExternalFormConfig | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);

  const [discoveredPlanets, setDiscoveredPlanets] = useState<Planet[]>(getInitialPlanets);
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem("exoneural_current_page", currentPage);
      if (window.location.hash !== `#${currentPage}`) {
        window.history.replaceState(null, "", `#${currentPage}`);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentPage]);

  useEffect(() => {
    try {
      sessionStorage.setItem("exoneural_planets", JSON.stringify(discoveredPlanets));
    } catch {
      // Ignore storage errors
    }
  }, [discoveredPlanets]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "") as PageId;
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleUserInteraction = () => {
    if (audioRef.current && !audioPlaying) {
      audioRef.current.volume = 0.4;
      audioRef.current
        .play()
        .then(() => {
          setAudioPlaying(true);
        })
        .catch(() => {
          // Autoplay blocked until user interacts
        });
    }
    document.removeEventListener("click", handleUserInteraction);
  };

  useEffect(() => {
    document.addEventListener("click", handleUserInteraction);
    return () => {
      document.removeEventListener("click", handleUserInteraction);
    };
  }, []);

  useEffect(() => {
    if (result && !result.error && result.confidence > 0) {
      setShowMessage(true);
    }
  }, [result]);

  const generatePlanetName = (index: number) => {
    const prefixes = ["Kepler", "TRAPPIST", "Proxima", "TOI", "HD", "WASP", "HAT-P", "K2", "EPIC"];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const number = 1000 + index + Math.floor(Math.random() * 9000);
    const suffix = String.fromCharCode(98 + Math.floor(Math.random() * 8));
    return `${prefix}-${number}${suffix}`;
  };

  const classifyPlanet = (prediction: string): 'confirmed' | 'candidate' | 'false-positive' => {
    const pred = prediction.toLowerCase();
    if (pred.includes("confirmed")) return "confirmed";
    if (pred.includes("candidate")) return "candidate";
    return "false-positive";
  };

  const handlePredict = async (data: any) => {
    setLoading(true);
    setError(null);
    setShowMessage(false);

    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, data);
      const predictionData = response.data;

      setResult(predictionData);
      if (predictionData && predictionData.confidence !== undefined && !predictionData.error) {
        const classification = classifyPlanet(predictionData.prediction);

        const newPlanet: Planet = {
          id: `planet-${Date.now()}`,
          name: generatePlanetName(discoveredPlanets.length),
          mass: parseFloat(data.koi_prad) || 1.0,
          radius: parseFloat(data.koi_prad) || 1.0,
          orbitalPeriod: parseFloat(data.koi_period) || 365,
          distance: parseFloat(data.koi_sma) || 1.0,
          equilibriumTemp: parseFloat(data.koi_teq) || 288,
          stellarTemp: parseFloat(data.koi_steff) || 5778,
          stellarRadius: parseFloat(data.koi_srad) || 1.0,
          detectionConfidence: predictionData.confidence,
          classification,
          discoveryDate: new Date().toISOString(),
          notes: "",
          inputData: data,
          rawPrediction: predictionData.prediction,
          probabilities: predictionData.probabilities,
        };

        setDiscoveredPlanets((prev) => [...prev, newPlanet]);
        setSelectedPlanet(newPlanet);
      }
    } catch (err: any) {
      console.error("Prediction error:", err);

      let errorMessage = "Unexpected error occurred";
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.code === "ECONNREFUSED" || err.message?.includes("Network Error")) {
        errorMessage = "Cannot connect to backend. Ensure the prediction service is reachable.";
      }
      setError(errorMessage);
      setResult({
        prediction: "Error",
        confidence: 0,
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleHeroLaunch = ({
    model,
    preset,
    inputMode,
  }: {
    model: HeroModelOption;
    preset: HeroPresetOption;
    inputMode: HeroInputMode;
  }) => {
    setExternalFormConfig({
      model,
      preset,
      inputMode,
      step: 3,
      nonce: Date.now(),
    });
  };

  const handleFeaturedTargetSelect = (preset: 'confirmed' | 'candidate' | 'hot_jupiter') => {
    setExternalFormConfig({
      model: "LightGBM",
      preset,
      inputMode: "manual",
      step: 3,
      nonce: Date.now(),
    });
  };

  const handleCompleteIntro = () => {
    setCurrentPage("briefing");
  };

  const handleCompleteBriefing = () => {
    setCurrentPage("home");
  };

  const handleViewInMap = () => {
    setCurrentPage("map");
    setShowMessage(false);
  };

  const handleCloseMessage = () => {
    setShowMessage(false);
  };

  const handleSelectPlanet = (planet: Planet) => {
    setSelectedPlanet(planet);
    setCurrentPage("analysis");
  };

  const handleUpdatePlanetNotes = (planetId: string, notes: string) => {
    setDiscoveredPlanets((prev) =>
      prev.map((p) => (p.id === planetId ? { ...p, notes } : p))
    );
  };

  const navigateTo = (page: PageId) => {
    setCurrentPage(page);
  };

  const stats = {
    total: discoveredPlanets.length,
    confirmed: discoveredPlanets.filter((p) => p.classification === "confirmed").length,
    candidate: discoveredPlanets.filter((p) => p.classification === "candidate").length,
    falsePositive: discoveredPlanets.filter((p) => p.classification === "false-positive").length,
    avgConfidence:
      discoveredPlanets.length > 0
        ? (
            (discoveredPlanets.reduce((s, p) => s + p.detectionConfidence, 0) /
              discoveredPlanets.length) *
            100
          ).toFixed(1)
        : "0.0",
  };

  const navItems: {
    id: PageId;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    disabled?: boolean;
    badge?: number;
  }[] = [
    { id: "home", label: "Detection", icon: Home },
    {
      id: "map",
      label: "Galaxy Map",
      icon: Map,
      disabled: discoveredPlanets.length === 0,
      badge: discoveredPlanets.length > 0 ? discoveredPlanets.length : undefined,
    },
    {
      id: "analysis",
      label: "Analysis",
      icon: Globe,
      disabled: discoveredPlanets.length === 0,
    },
    {
      id: "logbook",
      label: "Logbook",
      icon: BookOpen,
      disabled: discoveredPlanets.length === 0,
    },
    { id: "team", label: "Team", icon: Users },
  ];

  const showNav = currentPage !== "briefing" && currentPage !== "intro";

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[var(--bg-deep)] text-[var(--text-primary)]">
      <audio ref={audioRef} src="/ambient-loop.mp3" loop preload="auto" />

      <SpaceBackground />

      {showNav && (
        <header
          className={`${
            currentPage === "home" && !isScrolled
              ? "fixed top-0 inset-x-0 bg-gradient-to-b from-[#050810]/85 via-[#050810]/40 to-transparent"
              : `${
                  currentPage === "home" ? "fixed top-0 inset-x-0" : "sticky top-0"
                } bg-gradient-to-r from-[#071124]/95 via-[#0B1D3A]/95 to-[#071124]/95 backdrop-blur-md border-b border-sky-400/25 shadow-[0_4px_24px_rgba(0,0,0,0.45)]`
          } z-30 transition-[background-color,border-color,box-shadow] duration-300`}
        >
          {/* Desktop Navbar (md+): symmetric [Detection, Galaxy Map] EXONEURAL [Analysis, Logbook, Team] */}
          <div className="hidden md:flex max-w-5xl mx-auto px-6 h-16 items-center justify-center gap-8 lg:gap-10">
            <nav aria-label="Primary navigation left" className="flex items-center gap-6 lg:gap-8">
              {navItems.slice(0, 2).map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    disabled={item.disabled}
                    className={`font-display uppercase tracking-[0.14em] text-xs lg:text-sm transition-colors ${
                      isActive
                        ? "text-[#38BDF8]"
                        : item.disabled
                        ? "text-white/30 cursor-not-allowed"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {item.badge !== undefined && (
                      <span className="ml-1.5 text-[10px] font-mono text-[var(--accent-hover)]">
                        ({item.badge})
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="font-nasa text-base sm:text-lg tracking-[0.28em] text-white hover:text-[var(--accent-hover)] transition-colors shrink-0"
            >
              EXONEURAL
            </button>

            <nav aria-label="Primary navigation right" className="flex items-center gap-6 lg:gap-8">
              {navItems.slice(2).map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    disabled={item.disabled}
                    className={`font-display uppercase tracking-[0.14em] text-xs lg:text-sm transition-colors ${
                      isActive
                        ? "text-[#38BDF8]"
                        : item.disabled
                        ? "text-white/30 cursor-not-allowed"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Mobile Navbar (< md): Desktop-style centered EXONEURAL + inline links */}
          <div className="md:hidden px-3 py-2.5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="font-nasa text-sm tracking-[0.26em] text-white"
            >
              EXONEURAL
            </button>
            <nav
              aria-label="Mobile navigation"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
            >
              {navItems.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    disabled={item.disabled}
                    className={`font-display uppercase tracking-[0.12em] text-[11px] transition-colors ${
                      isActive
                        ? "text-[#38BDF8]"
                        : item.disabled
                        ? "text-white/30 cursor-not-allowed"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {item.badge !== undefined && (
                      <span className="ml-1 text-[10px] font-mono text-[var(--accent-hover)]">
                        ({item.badge})
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>
      )}

      {/* Main Pages */}
      <main className="relative z-10 min-h-screen">
        {currentPage === "intro" && (
          <IntroSequence onComplete={handleCompleteIntro} />
        )}

        {currentPage === "briefing" && (
          <MissionBriefing onComplete={handleCompleteBriefing} />
        )}

        {currentPage === "home" && (
          <>
            <HeroSection onLaunch={handleHeroLaunch} />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
              <Header />

              {/* Discovery Stats Banner */}
              {discoveredPlanets.length > 0 && (
                <motion.section
                  aria-label="Session detection summary"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-8 surface-panel p-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h2 className="text-sm font-medium text-[var(--text-primary)]">
                        Session Detection Telemetry
                      </h2>
                      <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)] mt-0.5">
                        {stats.total} target{stats.total !== 1 ? "s" : ""} logged · Mean confidence {stats.avgConfidence}%
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 sm:gap-4">
                      <div className="px-3.5 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg">
                        <span className="block text-[11px] text-[var(--text-muted)]">Confirmed</span>
                        <span className="text-lg font-mono font-medium tabular-nums text-[var(--status-confirmed)]">
                          {stats.confirmed}
                        </span>
                      </div>
                      <div className="px-3.5 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg">
                        <span className="block text-[11px] text-[var(--text-muted)]">Candidate</span>
                        <span className="text-lg font-mono font-medium tabular-nums text-[var(--status-candidate)]">
                          {stats.candidate}
                        </span>
                      </div>
                      <div className="px-3.5 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg">
                        <span className="block text-[11px] text-[var(--text-muted)]">False positive</span>
                        <span className="text-lg font-mono font-medium tabular-nums text-[var(--status-false-positive)]">
                          {stats.falsePositive}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.section>
              )}

              {error && (
                <div
                  role="alert"
                  className="mb-8 p-4 bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] rounded-xl text-sm text-[var(--status-false-positive)]"
                >
                  <p className="font-medium">Connection error</p>
                  <p className="mt-1 text-xs opacity-90">{error}</p>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 items-stretch">
                <PredictionForm
                  onPredict={handlePredict}
                  loading={loading}
                  externalConfig={externalFormConfig}
                />
                <ResultsCard
                  result={result}
                  loading={loading}
                  onViewInMap={handleViewInMap}
                />
              </div>

              <LightCurveChart />

              <FeaturedTargets onSelectTarget={handleFeaturedTargetSelect} />

              <Footer onNavigateTeam={() => navigateTo("team")} />
            </div>
          </>
        )}

        {currentPage === "map" && (
          <Suspense fallback={<LoadingSpinner message="Loading Galaxy Map..." size="lg" />}>
            <GalaxyMap
              planets={discoveredPlanets}
              onSelectPlanet={handleSelectPlanet}
            />
          </Suspense>
        )}

        {currentPage === "analysis" && (
          <Suspense fallback={<LoadingSpinner message="Loading Analysis Dashboard..." size="lg" />}>
            <PlanetAnalysis
              planets={discoveredPlanets}
              selectedPlanet={selectedPlanet}
              onSelectPlanet={handleSelectPlanet}
            />
          </Suspense>
        )}

        {currentPage === "logbook" && (
          <Suspense fallback={<LoadingSpinner message="Loading Mission Logbook..." size="lg" />}>
            <MissionLogbook
              planets={discoveredPlanets}
              onSelectPlanet={handleSelectPlanet}
              onUpdateNotes={handleUpdatePlanetNotes}
            />
          </Suspense>
        )}

        {currentPage === "team" && (
          <Suspense fallback={<LoadingSpinner message="Loading Team..." size="lg" />}>
            <TeamPage />
          </Suspense>
        )}
      </main>

      <AnimatePresence>
        {showMessage && result && (
          <CaptainMessage
            prediction={result.prediction}
            confidence={result.confidence}
            onClose={handleCloseMessage}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
