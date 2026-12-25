import React from 'react';
import { Users, Award, Compass } from 'lucide-react';

interface FooterProps {
  onNavigateTeam?: () => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigateTeam }) => {
  return (
    <footer className="relative z-10 mt-16 pt-12 pb-10 border-t border-[var(--border-hairline)]">
      <div className="text-center mb-8">
        <h3 className="font-display text-2xl sm:text-3xl font-semibold uppercase tracking-[0.06em] text-[var(--text-primary)]">
          Project Scope &amp; Team
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="surface-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 text-[var(--text-primary)] mb-2">
              <Users className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
              <h4 className="text-sm font-medium">ExoNeural Team</h4>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Five engineers and researchers building open machine-learning tools for exoplanet transit classification.
            </p>
          </div>
          {onNavigateTeam && (
            <button
              type="button"
              onClick={onNavigateTeam}
              className="mt-4 self-start text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
            >
              View team roster →
            </button>
          )}
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)] mb-2">
            <Award className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
            <h4 className="text-sm font-medium">NASA Space Apps Challenge</h4>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Built for the 2025 Hackathon using NASA Exoplanet Archive Kepler Object of Interest (KOI) datasets.
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)] mb-2">
            <Compass className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
            <h4 className="text-sm font-medium">Mission Scope</h4>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Making transit light-curve screening and planetary parameter inspection accessible to students and researchers.
          </p>
        </div>
      </div>

      <div className="pt-6 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <p>© 2025 ExoNeural Team · NASA Space Apps Challenge 2025</p>
        <p className="font-mono">Kepler / KOI Transit Analysis Console</p>
      </div>
    </footer>
  );
};

export default Footer;
