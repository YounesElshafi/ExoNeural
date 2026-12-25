import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Ban, AlertTriangle, X } from 'lucide-react';

interface CaptainMessageProps {
  prediction: string;
  confidence: number;
  onClose: () => void;
}

const CaptainMessage: React.FC<CaptainMessageProps> = ({ prediction, confidence, onClose }) => {
  const confidencePercent = (confidence * 100).toFixed(1);

  const isConfirmedExoplanet = prediction === 'Confirmed Exoplanet';
  const isFalsePositive = prediction === 'False Positive';

  const commanderAvatarSource = '/OIP-removebg-preview.jpg';

  let reportTitle: string;
  let statusBadgeClass: string;
  let icon: React.ReactNode;
  let statusSummary: string;

  if (isFalsePositive) {
    reportTitle = 'False positive detected';
    statusBadgeClass = 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.3)] text-[var(--status-false-positive)]';
    icon = <Ban className="w-5 h-5 text-[var(--status-false-positive)]" strokeWidth={1.75} />;
    statusSummary = 'Signal classified as non-planetary. Archived as discarded.';
  } else if (isConfirmedExoplanet) {
    reportTitle = 'Confirmed exoplanet';
    statusBadgeClass = 'bg-[rgba(52,211,153,0.12)] border-[rgba(52,211,153,0.3)] text-[var(--status-confirmed)]';
    icon = <CheckCircle2 className="w-5 h-5 text-[var(--status-confirmed)]" strokeWidth={1.75} />;
    statusSummary = 'Target added to priority catalog for orbital and habitability review.';
  } else {
    reportTitle = 'Candidate logged';
    statusBadgeClass = 'bg-[rgba(251,191,36,0.12)] border-[rgba(251,191,36,0.3)] text-[var(--status-candidate)]';
    icon = <AlertTriangle className="w-5 h-5 text-[var(--status-candidate)]" strokeWidth={1.75} />;
    statusSummary = 'Target logged as a candidate. Open Analysis to inspect planetary metrics.';
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="commander-report-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="surface-panel p-6 w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-3">
            <img
              src={commanderAvatarSource}
              alt="Mission Telemetry Officer"
              className="w-10 h-10 rounded-full border border-[var(--border-strong)] object-cover bg-[var(--bg-deep)]"
            />
            <div>
              <p className="text-xs font-mono text-[var(--text-muted)]">Mission Telemetry</p>
              <h3 id="commander-report-title" className="text-sm font-medium text-[var(--text-primary)]">
                Classification Report
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className={`p-3.5 rounded-xl border ${statusBadgeClass} flex items-center gap-3 mb-4`}>
          {icon}
          <div>
            <p className="text-sm font-medium">{reportTitle}</p>
            <p className="text-xs font-mono tabular-nums opacity-90">
              Model confidence: {confidencePercent}%
            </p>
          </div>
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
          {statusSummary}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 bg-[var(--text-primary)] text-[var(--bg-deep)] rounded-lg text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-[opacity,transform]"
        >
          Acknowledge
        </button>
      </motion.div>
    </motion.div>
  );
};

export default CaptainMessage;
