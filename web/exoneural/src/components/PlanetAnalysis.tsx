import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity,
  Droplet,
  Wind,
  Zap,
  Globe,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Search,
  Telescope,
  Menu,
  X,
  Clock,
  Thermometer,
  Scale,
  CircleDot,
} from 'lucide-react';
import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  ResponsiveContainer,
} from 'recharts';
import type { Planet } from '../App';

interface PlanetAnalysisProps {
  planets: Planet[];
  selectedPlanet?: Planet | null;
  onSelectPlanet?: (planet: Planet) => void;
}

const PlanetAnalysis: React.FC<PlanetAnalysisProps> = ({
  planets = [],
  selectedPlanet: externalSelected,
  onSelectPlanet,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'science' | 'analysis'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (externalSelected) {
      const idx = planets.findIndex((p) => p.id === externalSelected.id);
      if (idx !== -1) setCurrentIndex(idx);
    }
  }, [externalSelected, planets]);

  const safeIndex = Math.min(currentIndex, Math.max(0, planets.length - 1));
  const planet = planets[safeIndex];

  const filteredTargets = useMemo(() => {
    return planets
      .map((p, idx) => ({ planet: p, idx }))
      .filter(({ planet: p }) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [planets, searchTerm]);

  // Phase-folded light curve data tailored to the selected planet's classification & depth
  const lightCurveData = useMemo(() => {
    if (!planet) return [];
    const points = [];
    const isFP = planet.classification === 'false-positive';
    const rawDepth = planet.inputData?.koi_depth
      ? Math.min(0.08, Math.max(0.008, Number(planet.inputData.koi_depth) / 100000))
      : 0.032;

    for (let i = 0; i <= 80; i++) {
      const phase = Number((-4 + i * 0.1).toFixed(2));
      let modelFlux = 1.0;

      if (Math.abs(phase) <= 1.1) {
        const norm = (phase + 1.1) / 2.2;
        const dip = Math.sin(norm * Math.PI);
        modelFlux -= rawDepth * dip;
        if (isFP) {
          modelFlux += Math.sin(phase * 9) * 0.008;
        }
      }

      const jitterA = Math.sin(i * 1.7 + safeIndex) * (isFP ? 0.011 : 0.005);
      const jitterB = Math.cos(i * 2.3 + safeIndex) * (isFP ? 0.009 : 0.004);

      points.push({
        phase,
        model: Number(modelFlux.toFixed(4)),
        obs1: Number((modelFlux + jitterA).toFixed(4)),
        obs2: Number((modelFlux + jitterB).toFixed(4)),
      });
    }
    return points;
  }, [planet, safeIndex]);

  if (planets.length === 0 || !planet) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6">
        <div className="text-center max-w-md surface-panel p-8">
          <div className="w-12 h-12 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent)] mx-auto mb-4">
            <Telescope className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-medium text-[var(--text-primary)] mb-2">
            No Exoplanets Selected
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Use the Detection workbench to classify stellar telemetry and inspect targets here.
          </p>
        </div>
      </div>
    );
  }

  const getStatusTheme = (classification: Planet['classification']) => {
    switch (classification) {
      case 'confirmed':
        return {
          icon: CheckCircle2,
          label: 'Confirmed Exoplanet',
          shortLabel: 'CONFIRMED',
          hex: '#10b981',
          badgeClass:
            'bg-[rgba(16,185,129,0.12)] border-[rgba(16,185,129,0.35)] text-[#10b981]',
          panelClass: 'bg-[rgba(16,185,129,0.06)] border-[rgba(16,185,129,0.3)]',
          recommendation:
            'Priority confirmation: transit geometry and photometric profile align with a genuine planetary body. Proceed to atmospheric spectroscopy.',
          recommendationTag: 'RECOMMENDATION: PRIORITY CHARACTERIZATION',
          diagnosticSummary:
            'High-confidence planetary transit signature with consistent periodicity and clean ingress/egress symmetry.',
          tags: ['Transit Symmetry: High', 'Stellar Jitter: Low', 'Profile: Planetary'],
        };
      case 'candidate':
        return {
          icon: Activity,
          label: 'Candidate Exoplanet',
          shortLabel: 'CANDIDATE',
          hex: '#f59e0b',
          badgeClass:
            'bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.35)] text-[#f59e0b]',
          panelClass: 'bg-[rgba(245,158,11,0.06)] border-[rgba(245,158,11,0.3)]',
          recommendation:
            'Candidate requires follow-up radial velocity or secondary transit observation to rule out grazing eclipsing binaries.',
          recommendationTag: 'RECOMMENDATION: SCHEDULE FOLLOW-UP',
          diagnosticSummary:
            'Promising transit dip detected, though signal-to-noise or impact parameter warrants secondary verification.',
          tags: ['Transit Symmetry: Moderate', 'SNR: Review', 'Profile: Candidate'],
        };
      case 'false-positive':
        return {
          icon: AlertTriangle,
          label: 'False Positive',
          shortLabel: 'FALSE POSITIVE',
          hex: '#ef4444',
          badgeClass:
            'bg-[rgba(239,68,68,0.12)] border-[rgba(239,68,68,0.35)] text-[#ef4444]',
          panelClass: 'bg-[rgba(239,68,68,0.06)] border-[rgba(239,68,68,0.3)]',
          recommendation:
            'Classification as false positive suggests this signal does not represent a planetary transit. Archive for systematics training.',
          recommendationTag: 'RECOMMENDATION: ARCHIVE AS FALSE POSITIVE',
          diagnosticSummary:
            'Signal classified as a false positive. Likely caused by stellar activity, centroid offset, or instrumental artifacts.',
          tags: ['Stellar Jitter: High', 'Signal-to-Noise: Low', 'Artifact Profile: Non-Planetary'],
        };
    }
  };

  const getPlanetType = (p: Planet) => {
    if (p.mass > 100) return 'Gas Giant';
    if (p.mass > 10) return 'Ice Giant';
    if (p.mass > 2) return 'Super-Earth';
    return 'Terrestrial';
  };

  const theme = getStatusTheme(planet.classification);
  const StatusIcon = theme.icon;

  const impactParam = planet.inputData?.koi_impact
    ? Number(planet.inputData.koi_impact).toFixed(2)
    : '0.42';
  const radiusRatio = planet.inputData?.koi_ror
    ? Number(planet.inputData.koi_ror).toFixed(3)
    : (planet.radius * 0.01).toFixed(3);
  const transitDuration = planet.inputData?.koi_duration
    ? Number(planet.inputData.koi_duration).toFixed(1)
    : '3.8';

  const handleSelectTarget = (idx: number) => {
    setCurrentIndex(idx);
    setIsDrawerOpen(false);
    if (onSelectPlanet && planets[idx]) {
      onSelectPlanet(planets[idx]);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col bg-[#050810]/70">
      {/* Main 3-Column Workbench */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[260px_1fr_360px] min-h-0 relative">
        {/* Mobile target drawer backdrop */}
        {isDrawerOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => setIsDrawerOpen(false)}
          />
        )}

        {/* LEFT PANEL: Target List */}
        <aside
          aria-label="Analyzed targets"
          className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-auto bg-[#070B14] border-r border-[var(--border-hairline)] flex flex-col transform transition-transform duration-300 lg:relative lg:translate-x-0 ${
            isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 border-b border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                Targets ({planets.length})
              </span>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Close target list"
                className="lg:hidden p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter targets..."
                className="w-full pl-8 pr-3 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredTargets.map(({ planet: p, idx }) => {
              const t = getStatusTheme(p.classification);
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectTarget(idx)}
                  className={`w-full p-3 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-muted)] border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-[var(--text-primary)]">{p.name}</span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                      {idx + 1}/{planets.length}
                    </span>
                  </div>
                  <div className="mb-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded border text-[10px] font-mono ${t.badgeClass}`}
                    >
                      {t.shortLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                    <span>{getPlanetType(p)}</span>
                    <span className="tabular-nums">Conf: {(p.detectionConfidence * 100).toFixed(1)}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER PANEL: Transit Geometry Schematic + Phase-Folded Light Curve */}
        <section aria-label="Transit schematic and light curve" className="p-4 sm:p-6 space-y-5 overflow-y-auto">
          {/* Breadcrumb & Target Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              >
                <Menu className="w-3.5 h-3.5" />
                Targets
              </button>
              <span className="text-sm text-[var(--text-secondary)]">Analysis Workbench</span>
              <span className="text-[var(--text-muted)]">›</span>
              <h1 className="text-sm sm:text-base font-medium text-[var(--text-primary)]">
                Target: {planet.name}
              </h1>
              <span className="px-2 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-secondary)]">
                {getPlanetType(planet)}
              </span>
              <span className={`px-2 py-0.5 rounded border text-[11px] font-mono ${theme.badgeClass}`}>
                {theme.label} · {(planet.detectionConfidence * 100).toFixed(1)}% Confidence
              </span>
            </div>
          </div>

          {/* 1. 2D Vector Transit Geometry Schematic */}
          <div className="surface-panel p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Transit Geometry &amp; Profile (2D Vector Schematic)
              </h2>
              <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                Impact b = {impactParam}
              </span>
            </div>

            <div className="rounded-xl bg-[#050810] border border-[var(--border-hairline)] p-3 overflow-hidden">
              <svg
                viewBox="0 0 640 220"
                className="w-full h-48 sm:h-56 block"
                role="img"
                aria-label={`2D transit geometry schematic for ${planet.name}`}
              >
                <defs>
                  <radialGradient id="host-star-disc" cx="45%" cy="42%" r="55%">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="65%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </radialGradient>
                </defs>

                {/* Subtle grid lines */}
                <line x1="20" y1="110" x2="620" y2="110" stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <line x1="300" y1="16" x2="300" y2="204" stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />

                {/* Host Star */}
                <circle cx="300" cy="100" r="64" fill="url(#host-star-disc)" opacity="0.95" />
                <circle cx="300" cy="100" r="64" fill="none" stroke="rgba(253, 224, 71, 0.35)" strokeWidth="6" />

                {/* Star radius annotation */}
                <line x1="300" y1="100" x2="345" y2="55" stroke="#38BDF8" strokeWidth="1.2" />
                <text x="354" y="60" fill="#EEF2F9" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  Rp / R★ = {radiusRatio}
                </text>

                {/* Transit Chord Path */}
                <line x1="110" y1="132" x2="510" y2="132" stroke="#64748B" strokeWidth="1.2" />
                <polygon points="510,128 518,132 510,136" fill="#9AA7BD" />

                {/* Contact Points T1, T2, T4, T5 */}
                <circle cx="242" cy="132" r="3" fill="#38BDF8" />
                <text x="228" y="124" fill="#9AA7BD" fontSize="10" fontFamily="JetBrains Mono, monospace">T1</text>

                <circle cx="256" cy="132" r="3" fill="#38BDF8" />
                <text x="244" y="148" fill="#9AA7BD" fontSize="10" fontFamily="JetBrains Mono, monospace">T2</text>

                <circle cx="344" cy="132" r="3" fill="#38BDF8" />
                <text x="350" y="124" fill="#9AA7BD" fontSize="10" fontFamily="JetBrains Mono, monospace">T4</text>

                <circle cx="358" cy="132" r="3" fill="#38BDF8" />
                <text x="362" y="148" fill="#9AA7BD" fontSize="10" fontFamily="JetBrains Mono, monospace">T5</text>

                {/* Impact parameter bracket */}
                <line x1="196" y1="100" x2="196" y2="132" stroke="#38BDF8" strokeWidth="1" />
                <text x="84" y="120" fill="#9AA7BD" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  Transit Chord: b = {impactParam}
                </text>

                {/* Transit Duration bracket */}
                <line x1="242" y1="176" x2="358" y2="176" stroke="#64748B" strokeWidth="1" />
                <line x1="242" y1="170" x2="242" y2="182" stroke="#64748B" strokeWidth="1" />
                <line x1="358" y1="170" x2="358" y2="182" stroke="#64748B" strokeWidth="1" />
                <text x="248" y="196" fill="#9AA7BD" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  Transit Duration: {transitDuration}h
                </text>

                {/* Exiting Planet Silhouette */}
                <circle
                  cx="438"
                  cy="132"
                  r="13"
                  fill="#0B1221"
                  stroke={theme.hex}
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>

          {/* 2. Phase-Folded Transit Light Curve */}
          <div className="surface-panel p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  Phase-Folded Transit Light Curve (Data Analysis)
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Normalized flux vs orbital phase — {planet.name}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums" style={{ color: theme.hex }}>
                {(planet.detectionConfidence * 100).toFixed(1)}% {theme.shortLabel}
              </span>
            </div>

            <div className="h-64 w-full bg-[#050810] rounded-xl border border-[var(--border-hairline)] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={lightCurveData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.08)" />
                  <XAxis
                    dataKey="phase"
                    stroke="#64748B"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `${v}h`}
                  />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickLine={false}
                    domain={['dataMin - 0.01', 'dataMax + 0.01']}
                    tickFormatter={(v) => Number(v).toFixed(3)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#050810',
                      borderColor: 'rgba(148, 163, 184, 0.28)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  <ReferenceArea
                    x1={-1.1}
                    x2={1.1}
                    fill={theme.hex}
                    fillOpacity={0.08}
                    strokeOpacity={0.35}
                  />
                  <Scatter dataKey="obs1" fill="rgba(56, 189, 248, 0.55)" isAnimationActive={false} />
                  <Scatter dataKey="obs2" fill="rgba(248, 113, 113, 0.45)" isAnimationActive={false} />
                  <Line
                    type="monotone"
                    dataKey="model"
                    stroke={theme.hex}
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: Overview / Scientific Data / AI Analysis */}
        <aside
          aria-label="Target diagnostics and parameters"
          className="border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] bg-[#070B14]/90 flex flex-col"
        >
          {/* Tabs */}
          <div className="grid grid-cols-3 border-b border-[var(--border-hairline)]">
            {[
              { id: 'overview' as const, label: 'Overview', icon: Activity },
              { id: 'science' as const, label: 'Scientific', icon: Zap },
              { id: 'analysis' as const, label: 'AI Analysis', icon: Wind },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-3.5 text-xs font-medium border-b-2 transition-colors ${
                    isActive
                      ? 'border-[var(--accent)] text-[var(--text-primary)] bg-[var(--bg-surface)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeTab === 'overview' && (
              <>
                {/* Mission Recommendation */}
                <div className={`p-4 rounded-xl border ${theme.panelClass} space-y-2.5`}>
                  <div className="flex items-center gap-2">
                    <StatusIcon className="w-4 h-4" style={{ color: theme.hex }} />
                    <h3 className="text-sm font-medium" style={{ color: theme.hex }}>
                      Mission Recommendation
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {theme.recommendation}
                  </p>
                  <div
                    className={`inline-block px-2.5 py-1 rounded border text-[10px] font-mono ${theme.badgeClass}`}
                  >
                    {theme.recommendationTag}
                  </div>
                </div>

                {/* AI Classification Diagnostic */}
                <div className="surface-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-medium text-[var(--text-primary)]">
                      AI Classification Diagnostic
                    </h3>
                    <span className="text-sm font-mono font-semibold tabular-nums" style={{ color: theme.hex }}>
                      {(planet.detectionConfidence * 100).toFixed(2)}%
                    </span>
                  </div>

                  <div className="w-full h-2 bg-[var(--bg-deep)] rounded-full overflow-hidden border border-[var(--border-hairline)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${planet.detectionConfidence * 100}%`,
                        backgroundColor: theme.hex,
                      }}
                    />
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {theme.diagnosticSummary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {theme.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-[var(--bg-deep)] border border-[var(--border-hairline)] text-[10px] font-mono text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Key Parameters 2x2 Grid */}
                <div>
                  <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-2.5">
                    Key Parameters
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="surface-card p-3.5">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                        <span>Mass</span>
                        <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
                      </div>
                      <div className="text-lg font-mono font-medium tabular-nums text-[var(--text-primary)]">
                        {planet.mass.toFixed(2)}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">Earth Masses (M⊕)</div>
                    </div>

                    <div className="surface-card p-3.5">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                        <span>Radius</span>
                        <CircleDot className="w-3.5 h-3.5 text-[var(--accent)]" />
                      </div>
                      <div className="text-lg font-mono font-medium tabular-nums text-[var(--text-primary)]">
                        {planet.radius.toFixed(2)}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">Earth Radii (R⊕)</div>
                    </div>

                    <div className="surface-card p-3.5">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                        <span>Orbital Period</span>
                        <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                      </div>
                      <div className="text-lg font-mono font-medium tabular-nums text-[var(--text-primary)]">
                        {planet.orbitalPeriod.toFixed(1)}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">Days</div>
                    </div>

                    <div className="surface-card p-3.5">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                        <span>Temperature</span>
                        <Thermometer className="w-3.5 h-3.5 text-[var(--accent)]" />
                      </div>
                      <div className="text-lg font-mono font-medium tabular-nums text-[var(--text-primary)]">
                        {planet.equilibriumTemp.toFixed(0)}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">Kelvin (K)</div>
                    </div>
                  </div>
                </div>

                {/* Host Star Summary */}
                <div className="surface-card p-4 space-y-2 text-xs font-mono tabular-nums">
                  <h3 className="text-xs font-sans font-medium text-[var(--text-primary)] mb-2">
                    Host Star Parameters
                  </h3>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Stellar Temp</span>
                    <span className="text-[var(--text-primary)]">{planet.stellarTemp} K</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Stellar Radius</span>
                    <span className="text-[var(--text-primary)]">{planet.stellarRadius.toFixed(2)} R☉</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Semi-Major Axis</span>
                    <span className="text-[var(--text-primary)]">{planet.distance.toFixed(3)} AU</span>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'science' && (
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  Derived Physical &amp; Orbital Metrics
                </h3>
                {[
                  { label: 'Planetary Mass', value: `${planet.mass.toFixed(4)} M⊕`, icon: Activity },
                  { label: 'Planetary Radius', value: `${planet.radius.toFixed(4)} R⊕`, icon: Globe },
                  {
                    label: 'Bulk Density',
                    value: `${(planet.mass / Math.pow(Math.max(0.1, planet.radius), 3)).toFixed(2)} g/cm³`,
                    icon: Zap,
                  },
                  {
                    label: 'Surface Gravity',
                    value: `${(planet.mass / Math.pow(Math.max(0.1, planet.radius), 2)).toFixed(2)} g`,
                    icon: Activity,
                  },
                  { label: 'Orbital Period', value: `${planet.orbitalPeriod.toFixed(2)} days`, icon: Wind },
                  { label: 'Semi-Major Axis', value: `${planet.distance.toFixed(4)} AU`, icon: Globe },
                  {
                    label: 'Equilibrium Temp',
                    value: `${planet.equilibriumTemp.toFixed(1)} K (${(planet.equilibriumTemp - 273.15).toFixed(1)} °C)`,
                    icon: Thermometer,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="surface-card px-4 py-3 flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <Icon className="w-3.5 h-3.5 text-[var(--accent)]" />
                        {item.label}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'analysis' && (
              <div className="space-y-4">
                <div className={`p-4 rounded-xl border ${theme.panelClass} space-y-2`}>
                  <h3 className="text-xs font-medium flex items-center gap-2" style={{ color: theme.hex }}>
                    <TrendingUp className="w-4 h-4" />
                    Detection Confidence Analysis
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {planet.classification === 'confirmed'
                      ? `ExoNeural classified ${planet.name} as a Confirmed Exoplanet with ${(planet.detectionConfidence * 100).toFixed(1)}% confidence. Transit depth, duration, and stellar parameters strongly support a planetary origin.`
                      : planet.classification === 'candidate'
                      ? `${planet.name} is classified as a Candidate Exoplanet (${(planet.detectionConfidence * 100).toFixed(1)}% confidence). Additional radial velocity or secondary transit observations are recommended.`
                      : `This signal is classified as a False Positive (${(planet.detectionConfidence * 100).toFixed(1)}% confidence), indicating stellar variability, centroid offset, or instrumental systematics.`}
                  </p>
                </div>

                <div className="surface-card p-4 space-y-3">
                  <h4 className="text-xs font-medium text-[var(--text-primary)]">Key Findings</h4>
                  {[
                    {
                      icon: Activity,
                      title: 'Signal Characteristics',
                      text:
                        planet.classification === 'confirmed'
                          ? 'Transit depth, duration, and periodicity align with planetary transit geometry.'
                          : planet.classification === 'candidate'
                          ? 'Transit profile shows planetary traits requiring secondary verification.'
                          : 'Signal characteristics diverge from expected planetary transit geometry.',
                    },
                    {
                      icon: Wind,
                      title: 'Stellar Context',
                      text: `Host star Teff of ${planet.stellarTemp} K and radius ${planet.stellarRadius.toFixed(2)} R☉ anchor the transit depth ratio.`,
                    },
                    {
                      icon: Droplet,
                      title: 'Physical Plausibility',
                      text: `Estimated mass (${planet.mass.toFixed(2)} M⊕) and radius (${planet.radius.toFixed(2)} R⊕).`,
                    },
                  ].map((finding) => {
                    const Icon = finding.icon;
                    return (
                      <div key={finding.title} className="flex items-start gap-2.5 text-xs">
                        <Icon className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{finding.title}</p>
                          <p className="text-[var(--text-secondary)] leading-relaxed mt-0.5">
                            {finding.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Telemetry Status Bar */}
      <div className="border-t border-[var(--border-hairline)] bg-[#050810] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
        <span className="tabular-nums">
          Target: {safeIndex + 1} of {planets.length} selected · {planet.name}
        </span>
        <span>DATA SOURCE: NASA EXOPLANET ARCHIVE · ANALYSIS WORKBENCH</span>
      </div>
    </div>
  );
};

export default PlanetAnalysis;
