import React, { useState, useCallback, useRef } from 'react';
import {
  Search,
  Filter,
  Globe,
  ZoomIn,
  ZoomOut,
  Crosshair,
  TrendingUp,
  Menu,
  X,
  MousePointerClick,
} from 'lucide-react';
import type { Planet } from '../App';

interface GalaxyMapProps {
  planets: Planet[];
  onSelectPlanet: (planet: Planet) => void;
}

const GalaxyMap: React.FC<GalaxyMapProps> = ({ planets = [], onSelectPlanet }) => {
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClassification, setFilterClassification] = useState('all');
  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });
  const hasDragged = useRef(false);

  const filteredPlanets = planets.filter((planet) => {
    const matchesSearch = planet.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterClassification === 'all' || planet.classification === filterClassification;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: planets.length,
    confirmed: planets.filter((p) => p.classification === 'confirmed').length,
    candidate: planets.filter((p) => p.classification === 'candidate').length,
    falsePositive: planets.filter((p) => p.classification === 'false-positive').length,
    avgConfidence:
      planets.length > 0
        ? (
            (planets.reduce((sum, p) => sum + p.detectionConfidence, 0) / planets.length) *
            100
          ).toFixed(1)
        : '0.0',
  };

  const getClassificationColor = (classification: Planet['classification']) => {
    switch (classification) {
      case 'confirmed':
        return {
          main: '#10b981',
          glow: 'rgba(16, 185, 129, 0.35)',
          sphere: 'radial-gradient(circle at 32% 28%, #6ee7b7 0%, #0284c7 45%, #064e3b 90%)',
        };
      case 'candidate':
        return {
          main: '#f59e0b',
          glow: 'rgba(245, 158, 11, 0.35)',
          sphere: 'radial-gradient(circle at 32% 28%, #fde68a 0%, #d97706 50%, #451a03 90%)',
        };
      case 'false-positive':
        return {
          main: '#ef4444',
          glow: 'rgba(239, 68, 68, 0.35)',
          sphere: 'radial-gradient(circle at 32% 28%, #fca5a5 0%, #dc2626 50%, #450a0a 90%)',
        };
    }
  };

  const getClassificationLabel = (classification: Planet['classification']) => {
    switch (classification) {
      case 'confirmed':
        return 'Confirmed Exoplanet';
      case 'candidate':
        return 'Candidate Exoplanet';
      case 'false-positive':
        return 'False Positive';
    }
  };

  const handleDragStart = useCallback(
    (clientX: number, clientY: number) => {
      setIsDragging(true);
      hasDragged.current = false;
      dragStart.current = {
        x: clientX,
        y: clientY,
        offsetX: mapOffset.x,
        offsetY: mapOffset.y,
      };
    },
    [mapOffset]
  );

  const handleDragMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!isDragging) return;
      const dx = clientX - dragStart.current.x;
      const dy = clientY - dragStart.current.y;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        hasDragged.current = true;
      }

      setMapOffset({
        x: dragStart.current.offsetX + dx,
        y: dragStart.current.offsetY + dy,
      });
    },
    [isDragging]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handlePlanetClick = (planet: Planet) => {
    if (!hasDragged.current) {
      setSelectedPlanet(planet);
    }
  };

  const handleViewDetails = () => {
    if (selectedPlanet && onSelectPlanet) {
      onSelectPlanet(selectedPlanet);
    }
  };

  const handleResetView = () => {
    setZoom(1);
    setMapOffset({ x: 0, y: 0 });
  };

  if (planets.length === 0) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center p-6">
        <div className="text-center max-w-md surface-panel p-8">
          <div className="w-12 h-12 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent)] mx-auto mb-4">
            <Globe className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-medium text-[var(--text-primary)] mb-2">
            No targets mapped yet
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Run a classification in Detection to populate the orbital map with discovered worlds.
          </p>
          <div className="bg-[var(--bg-deep)] rounded-lg p-4 border border-[var(--border-hairline)] text-left">
            <div className="text-xs text-[var(--text-secondary)] space-y-2">
              <p className="font-medium text-[var(--text-primary)]">Classification legend</p>
              <div className="flex justify-between">
                <span>Confirmed</span>
                <span className="text-[var(--status-confirmed)] font-mono">Confirmed Exoplanet</span>
              </div>
              <div className="flex justify-between">
                <span>Candidate</span>
                <span className="text-[var(--status-candidate)] font-mono">Candidate Exoplanet</span>
              </div>
              <div className="flex justify-between">
                <span>False positive</span>
                <span className="text-[var(--status-false-positive)] font-mono">Not an Exoplanet</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex relative overflow-hidden">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Left Telemetry & Target Sidebar */}
      <aside
        aria-label="Exoplanet map controls"
        className={`fixed inset-y-0 left-0 z-50 w-80 bg-[#070B14]/95 backdrop-blur-xl border-r border-[var(--border-hairline)] flex flex-col transform transition-transform duration-300 ease-instrument md:relative md:translate-x-0 md:flex-shrink-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-[var(--border-hairline)] space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">Exoplanet Map</h2>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close map sidebar"
              className="md:hidden p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg bg-[var(--bg-raised)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] w-4 h-4" />
            <input
              type="text"
              placeholder="Search planets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] w-4 h-4 pointer-events-none" />
            <select
              value={filterClassification}
              onChange={(e) => setFilterClassification(e.target.value)}
              aria-label="Filter by classification"
              className="w-full pl-9 pr-3 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">All Classifications</option>
              <option value="confirmed">Confirmed Exoplanets</option>
              <option value="candidate">Candidate Exoplanets</option>
              <option value="false-positive">False Positives</option>
            </select>
          </div>

          {/* 5 Compact Stat Cards */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--accent-muted)] border border-[rgba(14,165,233,0.28)]">
              <span className="text-xs text-[var(--text-primary)]">Total Detected</span>
              <span className="text-base font-mono font-semibold tabular-nums text-[var(--accent-hover)]">
                {stats.total}
              </span>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[rgba(16,185,129,0.08)] border border-[rgba(16,185,129,0.25)]">
              <span className="text-xs text-[var(--text-primary)]">Confirmed Exoplanets</span>
              <span className="flex items-center gap-2 text-base font-mono font-semibold tabular-nums text-[var(--status-confirmed)]">
                <span className="w-2 h-2 rounded-full bg-[var(--status-confirmed)]" />
                {stats.confirmed}
              </span>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.25)]">
              <div>
                <span className="block text-xs text-[var(--text-primary)]">Candidates</span>
                <span className="block text-[10px] text-[var(--text-muted)]">Require study</span>
              </div>
              <span className="flex items-center gap-2 text-base font-mono font-semibold tabular-nums text-[var(--status-candidate)]">
                <span className="w-2 h-2 rounded-full bg-[var(--status-candidate)]" />
                {stats.candidate}
              </span>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.25)]">
              <div>
                <span className="block text-xs text-[var(--text-primary)]">False Positives</span>
                <span className="block text-[10px] text-[var(--text-muted)]">Not exoplanets</span>
              </div>
              <span className="flex items-center gap-2 text-base font-mono font-semibold tabular-nums text-[var(--status-false-positive)]">
                <span className="w-2 h-2 rounded-full bg-[var(--status-false-positive)]" />
                {stats.falsePositive}
              </span>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-deep)] border border-[var(--border-hairline)]">
              <span className="text-xs text-[var(--text-secondary)]">Mean confidence</span>
              <span className="text-sm font-mono font-semibold tabular-nums text-[var(--accent-hover)]">
                {stats.avgConfidence}%
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Target List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredPlanets.map((planet) => {
            const colors = getClassificationColor(planet.classification);
            const isSelected = selectedPlanet?.id === planet.id;
            return (
              <button
                key={planet.id}
                type="button"
                onClick={() => handlePlanetClick(planet)}
                onMouseEnter={() => setHoveredPlanet(planet.id)}
                onMouseLeave={() => setHoveredPlanet(null)}
                className={`w-full p-3 rounded-lg text-left transition-colors border ${
                  isSelected
                    ? 'bg-[var(--accent-muted)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {planet.name}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: colors.main }}
                  />
                </div>
                <div className="text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Confidence</span>
                    <span className="font-mono tabular-nums" style={{ color: colors.main }}>
                      {(planet.detectionConfidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Classification</span>
                    <span className="font-medium" style={{ color: colors.main }}>
                      {getClassificationLabel(planet.classification)}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--bg-deep)] rounded-full h-1 mt-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${planet.detectionConfidence * 100}%`,
                        backgroundColor: colors.main,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Orbital System Canvas */}
      <div
        className={`flex-1 relative overflow-hidden select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 1) {
            handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onTouchEnd={handleDragEnd}
      >
        <button
          type="button"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open map sidebar"
          className="md:hidden absolute top-4 left-4 z-30 p-2.5 bg-[#070B14]/90 backdrop-blur-md rounded-lg border border-[var(--border-hairline)] text-[var(--accent-hover)]"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Subtle Coordinate Grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(56, 189, 248, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.25) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${zoom})`,
          }}
        />

        {/* Orbital System Stage */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative"
            style={{
              width: '860px',
              height: '860px',
              transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${zoom})`,
            }}
          >
            {/* Concentric Orbital Rings & Degree Ticks */}
            <svg
              aria-hidden="true"
              viewBox="0 0 860 860"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {[150, 230, 310, 390].map((r, i) => (
                <g key={r}>
                  <circle
                    cx="430"
                    cy="430"
                    r={r}
                    fill="none"
                    stroke={i === 1 ? 'rgba(245, 158, 11, 0.22)' : 'rgba(148, 163, 184, 0.16)'}
                    strokeWidth="1"
                    strokeDasharray={i === 2 ? '4 6' : undefined}
                  />
                </g>
              ))}
              {/* Subtle radial crosshair */}
              <line x1="430" y1="40" x2="430" y2="820" stroke="rgba(148, 163, 184, 0.07)" strokeWidth="1" />
              <line x1="40" y1="430" x2="820" y2="430" stroke="rgba(148, 163, 184, 0.07)" strokeWidth="1" />
            </svg>

            {/* Central Host Star */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <div
                className="w-24 h-24 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 38% 35%, #FEF08A 0%, #F59E0B 48%, #9A3412 88%)',
                  boxShadow:
                    '0 0 70px rgba(245, 158, 11, 0.45), 0 0 140px rgba(234, 88, 12, 0.2)',
                }}
              />
            </div>

            {/* Orbiting Planets */}
            {filteredPlanets.map((planet, index) => {
              const angle = (index / Math.max(1, filteredPlanets.length)) * Math.PI * 2 - Math.PI / 4;
              const radius = [150, 230, 310, 390][index % 4];
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              const size = Math.min(48, Math.max(22, 22 + (planet.radius / 3) * 14));
              const colors = getClassificationColor(planet.classification);
              const isHighlighted =
                hoveredPlanet === planet.id || selectedPlanet?.id === planet.id;

              return (
                <button
                  key={planet.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlanetClick(planet);
                  }}
                  onMouseEnter={() => setHoveredPlanet(planet.id)}
                  onMouseLeave={() => setHoveredPlanet(null)}
                  aria-label={`Inspect ${planet.name}`}
                  className="absolute cursor-pointer transition-transform duration-200 focus:outline-none"
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    transform: `translate(-50%, -50%) scale(${isHighlighted ? 1.15 : 1})`,
                  }}
                >
                  {/* Classification ring */}
                  <span
                    className="block rounded-full border"
                    style={{
                      width: `${size + 12}px`,
                      height: `${size + 12}px`,
                      borderColor: colors.main,
                      opacity: isHighlighted ? 0.9 : 0.45,
                      padding: '5px',
                    }}
                  >
                    <span
                      className="block w-full h-full rounded-full"
                      style={{
                        background: colors.sphere,
                        boxShadow: `0 0 18px ${colors.glow}`,
                      }}
                    />
                  </span>

                  {/* Floating Callout Label */}
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 -top-11 whitespace-nowrap px-2.5 py-1 rounded bg-[#070B14]/90 border text-[11px] font-mono transition-opacity ${
                      isHighlighted ? 'opacity-100' : 'opacity-80'
                    }`}
                    style={{ borderColor: `${colors.main}66` }}
                  >
                    <span className="text-[var(--text-primary)] font-medium block leading-tight">
                      {planet.name}
                    </span>
                    <span className="text-[10px]" style={{ color: colors.main }}>
                      [{(planet.detectionConfidence * 100).toFixed(1)}%]
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Planet Inspector Card */}
        {selectedPlanet && (
          <div className="absolute top-4 right-4 w-11/12 max-w-xs bg-[#070B14]/95 backdrop-blur-xl rounded-xl p-5 border border-[var(--border-strong)] shadow-2xl z-30">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-medium text-[var(--text-primary)]">
                {selectedPlanet.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPlanet(null)}
                aria-label="Close planet details"
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="mb-4 p-3.5 rounded-lg border"
              style={{
                backgroundColor: `${getClassificationColor(selectedPlanet.classification).main}15`,
                borderColor: `${getClassificationColor(selectedPlanet.classification).main}55`,
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-[var(--text-secondary)]">AI Detection Score</span>
                <TrendingUp
                  className="w-3.5 h-3.5"
                  style={{ color: getClassificationColor(selectedPlanet.classification).main }}
                />
              </div>
              <div
                className="text-2xl font-mono font-semibold tabular-nums"
                style={{ color: getClassificationColor(selectedPlanet.classification).main }}
              >
                {(selectedPlanet.detectionConfidence * 100).toFixed(1)}%
              </div>
              <div
                className="text-xs font-medium mt-0.5"
                style={{ color: getClassificationColor(selectedPlanet.classification).main }}
              >
                {getClassificationLabel(selectedPlanet.classification)}
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono tabular-nums mb-4">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Mass</span>
                <span className="text-[var(--text-primary)]">{selectedPlanet.mass.toFixed(2)} M⊕</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Radius</span>
                <span className="text-[var(--text-primary)]">{selectedPlanet.radius.toFixed(2)} R⊕</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Orbital Period</span>
                <span className="text-[var(--text-primary)]">
                  {selectedPlanet.orbitalPeriod.toFixed(1)} days
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Temperature</span>
                <span className="text-[var(--text-primary)]">
                  {selectedPlanet.equilibriumTemp.toFixed(0)} K
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Distance</span>
                <span className="text-[var(--text-primary)]">{selectedPlanet.distance.toFixed(3)} AU</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleViewDetails}
              className="w-full py-2.5 px-4 bg-[#0099FF] hover:bg-[#0EA5E9] text-white rounded-lg text-xs font-medium transition-colors"
            >
              Inspect telemetry →
            </button>
          </div>
        )}

        {/* Classification Legend (Bottom-Left) */}
        <div className="hidden sm:block absolute bottom-4 left-4 bg-[#070B14]/90 backdrop-blur-md rounded-xl p-4 border border-[var(--border-hairline)] z-20">
          <div className="text-xs space-y-2">
            <div className="font-medium text-[var(--text-primary)] mb-2">Classification Legend</div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--status-confirmed)]" />
              <span>Confirmed Exoplanet</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--status-candidate)]" />
              <span>Candidate Exoplanet</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--status-false-positive)]" />
              <span>False Positive</span>
            </div>
            <div className="pt-2 mt-2 border-t border-[var(--border-hairline)] flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Click planets for details</span>
            </div>
          </div>
        </div>

        {/* Zoom & Reset Controls (Bottom-Right) */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-20">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(z + 0.2, 2))}
            aria-label="Zoom in"
            className="p-2.5 bg-[#070B14]/90 backdrop-blur-md rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))}
            aria-label="Zoom out"
            className="p-2.5 bg-[#070B14]/90 backdrop-blur-md rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view"
            className="p-2.5 bg-[#070B14]/90 backdrop-blur-md rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GalaxyMap;
