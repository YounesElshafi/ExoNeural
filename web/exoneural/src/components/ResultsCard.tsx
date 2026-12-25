import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, Globe, Loader2, Telescope } from 'lucide-react';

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

interface ResultsCardProps {
  result: PredictionResult | null;
  loading: boolean;
  onViewInMap: () => void;
}

const ResultsCard: React.FC<ResultsCardProps> = ({ result, loading, onViewInMap }) => {
  const getStatusMeta = (prediction: string) => {
    switch (prediction) {
      case 'Confirmed Exoplanet':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-[var(--status-confirmed)]" strokeWidth={1.75} />,
          textColor: 'text-[var(--status-confirmed)]',
          barColor: 'bg-[var(--status-confirmed)]',
          badgeBg: 'bg-[rgba(16,185,129,0.12)] border-[rgba(16,185,129,0.3)]',
        };
      case 'Candidate Exoplanet':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-[var(--status-candidate)]" strokeWidth={1.75} />,
          textColor: 'text-[var(--status-candidate)]',
          barColor: 'bg-[var(--status-candidate)]',
          badgeBg: 'bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.3)]',
        };
      case 'False Positive':
        return {
          icon: <XCircle className="w-5 h-5 text-[var(--status-false-positive)]" strokeWidth={1.75} />,
          textColor: 'text-[var(--status-false-positive)]',
          barColor: 'bg-[var(--status-false-positive)]',
          badgeBg: 'bg-[rgba(239,68,68,0.12)] border-[rgba(239,68,68,0.3)]',
        };
      default:
        return {
          icon: <Telescope className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />,
          textColor: 'text-[var(--accent)]',
          barColor: 'bg-[var(--accent)]',
          badgeBg: 'bg-[var(--accent-muted)] border-[rgba(14,165,233,0.3)]',
        };
    }
  };

  if (!result && !loading) {
    return (
      <section aria-label="Classification telemetry" className="surface-panel p-6 flex flex-col justify-between">
        <div className="pb-4 mb-5 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-[var(--text-primary)]">
              Classification Output
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Model confidence and class probability distribution
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">KOI Telemetry</span>
        </div>

        {/* Orbital Wireframe Telemetry Preview */}
        <div className="relative rounded-xl bg-[#050810] border border-[var(--border-hairline)] overflow-hidden mb-5">
          <svg
            viewBox="0 0 420 185"
            className="w-full h-44 block"
            role="img"
            aria-label="Orbital transit telemetry schematic"
          >
            <defs>
              <radialGradient id="idle-star-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="1" />
                <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="idle-planet-fill" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#050810" stopOpacity="0.9" />
              </radialGradient>
            </defs>

            {/* Subtle background star points */}
            <circle cx="48" cy="36" r="0.9" fill="#9AA7BD" opacity="0.5" />
            <circle cx="372" cy="42" r="1" fill="#7DD3FC" opacity="0.5" />
            <circle cx="328" cy="146" r="0.8" fill="#9AA7BD" opacity="0.4" />
            <circle cx="94" cy="148" r="0.8" fill="#9AA7BD" opacity="0.4" />

            {/* Host star on left */}
            <circle cx="102" cy="108" r="28" fill="url(#idle-star-glow)" />
            <circle cx="102" cy="108" r="8" fill="#FEF9C3" />

            {/* Tilted orbital ellipse */}
            <ellipse
              cx="236"
              cy="92"
              rx="108"
              ry="34"
              transform="rotate(-10 236 92)"
              fill="none"
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth="1.2"
            />

            {/* Wireframe target exoplanet */}
            <g transform="translate(236, 92)">
              <circle r="44" fill="url(#idle-planet-fill)" stroke="rgba(125, 211, 252, 0.55)" strokeWidth="1" />
              <ellipse rx="44" ry="15" fill="none" stroke="rgba(125, 211, 252, 0.25)" strokeWidth="0.8" />
              <ellipse rx="44" ry="30" fill="none" stroke="rgba(125, 211, 252, 0.2)" strokeWidth="0.8" />
              <ellipse rx="16" ry="44" fill="none" stroke="rgba(125, 211, 252, 0.25)" strokeWidth="0.8" />
              <ellipse rx="32" ry="44" fill="none" stroke="rgba(125, 211, 252, 0.2)" strokeWidth="0.8" />
              <line x1="-44" y1="0" x2="44" y2="0" stroke="rgba(125, 211, 252, 0.3)" strokeWidth="0.8" />
              <line x1="0" y1="-44" x2="0" y2="44" stroke="rgba(125, 211, 252, 0.3)" strokeWidth="0.8" />
            </g>

            {/* Orbiting transit node */}
            <circle cx="242" cy="126" r="7" fill="#94A3B8" stroke="#050810" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-xl p-4 mb-4">
          <h3 className="text-sm font-medium text-[var(--text-primary)] mb-1">
            Awaiting Target Parameters
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Select a classifier and enter 25 Kepler parameters—or load a sample target—to run classification.
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-[var(--text-muted)]">
            Status: <span className="text-[var(--text-primary)]">Idle (Ready)</span>
          </span>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="px-2 py-0.5 rounded bg-[rgba(16,185,129,0.12)] text-[var(--status-confirmed)]">
              Confirmed
            </span>
            <span className="px-2 py-0.5 rounded bg-[rgba(245,158,11,0.12)] text-[var(--status-candidate)]">
              Candidate
            </span>
            <span className="px-2 py-0.5 rounded bg-[rgba(239,68,68,0.12)] text-[var(--status-false-positive)]">
              False Positive
            </span>
          </div>
        </div>
      </section>
    );
  }

  const meta = result ? getStatusMeta(result.prediction) : getStatusMeta('default');

  return (
    <section aria-label="Classification telemetry" className="surface-panel p-6 flex flex-col justify-between">
      <div className="pb-4 mb-5 border-b border-[var(--border-hairline)] flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-[var(--text-primary)]">
            Classification Output
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Model confidence and class probability distribution
          </p>
        </div>
        {result && !result.error && (
          <span className="text-xs font-mono text-[var(--text-muted)]">Kepler KOI</span>
        )}
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin mb-3" strokeWidth={1.5} />
          <p className="text-sm text-[var(--text-secondary)]">Running model inference...</p>
        </div>
      ) : result ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6 flex-1 flex flex-col justify-between"
        >
          {result.error ? (
            <div className="p-4 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-sm text-[var(--status-false-positive)]">
              Classification failed: {result.error}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Primary verdict */}
              <div className={`p-4 rounded-xl border ${meta.badgeBg} flex items-center justify-between gap-4`}>
                <div className="flex items-center gap-3">
                  {meta.icon}
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">Predicted class</p>
                    <h3 className={`text-xl font-medium ${meta.textColor}`}>
                      {result.prediction}
                    </h3>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[var(--text-secondary)]">Confidence</p>
                  <p className="text-2xl font-mono font-medium tabular-nums text-[var(--text-primary)]">
                    {(result.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Confidence bar */}
              <div className="w-full h-2 bg-[var(--bg-deep)] rounded-full overflow-hidden border border-[var(--border-hairline)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(0, result.confidence * 100))}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${meta.barColor}`}
                />
              </div>

              {/* Class probability breakdown */}
              {result.probabilities && (
                <div className="bg-[var(--bg-deep)] rounded-xl border border-[var(--border-hairline)] p-4 space-y-3">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Class probabilities
                  </p>
                  <div className="space-y-2.5">
                    {Object.entries(result.probabilities)
                      .sort(([keyA], [keyB]) => {
                        const order = ['Confirmed Exoplanet', 'Candidate Exoplanet', 'False Positive'];
                        return order.indexOf(keyA) - order.indexOf(keyB);
                      })
                      .map(([label, probability]) => {
                        const isPrediction = label === result.prediction;
                        return (
                          <div key={label} className="space-y-1">
                            <div className="flex justify-between items-center text-xs">
                              <span className={isPrediction ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}>
                                {label}
                              </span>
                              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                                {(probability * 100).toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full h-1 bg-[var(--bg-raised)] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isPrediction ? meta.barColor : 'bg-[var(--text-muted)]'}`}
                                style={{ width: `${Math.min(100, Math.max(0, probability * 100))}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          )}

          {!result.error && (
            <div className="pt-4 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={onViewInMap}
                className="w-full py-2.5 px-4 bg-[#0099FF] hover:bg-[#0EA5E9] text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Globe className="w-4 h-4" strokeWidth={1.5} />
                <span>Open in Galaxy Map</span>
              </button>
            </div>
          )}
        </motion.div>
      ) : null}
    </section>
  );
};

export default ResultsCard;
