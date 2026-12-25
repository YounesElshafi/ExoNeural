import React from 'react';
import { motion } from 'framer-motion';

export interface FeaturedTargetItem {
  name: string;
  subtitle: string;
  distance: string;
  orbitalPeriod: string;
  transitDepth: string;
  presetKey: 'confirmed' | 'candidate' | 'hot_jupiter';
  image: string;
}

interface FeaturedTargetsProps {
  onSelectTarget: (preset: 'confirmed' | 'candidate' | 'hot_jupiter') => void;
}

const FEATURED_TARGETS: FeaturedTargetItem[] = [
  {
    name: 'Kepler-452b',
    subtitle: 'Earth-like / Rocky candidate',
    distance: '1,402 ly',
    orbitalPeriod: '385 days',
    transitDepth: '0.10%',
    presetKey: 'confirmed',
    image: '/images/planet-kepler-452b.jpg',
  },
  {
    name: 'Kepler-22b',
    subtitle: 'Ocean World candidate',
    distance: '635 ly',
    orbitalPeriod: '290 days',
    transitDepth: '0.15%',
    presetKey: 'candidate',
    image: '/images/planet-kepler-22b.jpg',
  },
  {
    name: 'Kepler-186f',
    subtitle: 'Red dwarf habitable zone',
    distance: '582 ly',
    orbitalPeriod: '130 days',
    transitDepth: '0.08%',
    presetKey: 'hot_jupiter',
    image: '/images/planet-kepler-186f.jpg',
  },
];

const FeaturedTargets: React.FC<FeaturedTargetsProps> = ({ onSelectTarget }) => {
  const handleSelect = (presetKey: 'confirmed' | 'candidate' | 'hot_jupiter') => {
    onSelectTarget(presetKey);
    const workbench = document.getElementById('workbench');
    if (workbench) {
      workbench.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section aria-label="Featured Kepler targets" className="mt-16 mb-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--text-muted)] mb-2">
          Journeys Beyond · Kepler Objects of Interest
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold uppercase tracking-[0.04em] text-[var(--text-primary)]">
          Featured Targets &amp; Candidates
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-2">
          Representative Kepler systems illustrating the range of planetary radii, orbital periods, and transit depths.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FEATURED_TARGETS.map((target, index) => (
          <motion.button
            key={target.name}
            type="button"
            onClick={() => handleSelect(target.presetKey)}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card overflow-hidden text-left group hover:border-[var(--border-strong)] transition-colors focus-visible:outline-none"
          >
            {/* Planetary visual viewport */}
            <div className="relative h-48 bg-[#050810] overflow-hidden border-b border-[var(--border-hairline)]">
              <img
                src={target.image}
                alt={target.name}
                loading="lazy"
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-instrument group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D1424]/75 via-transparent to-transparent"
              />
            </div>

            {/* Target telemetry */}
            <div className="p-5 space-y-4">
              <div>
                <h3 className="text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-hover)] transition-colors">
                  {target.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{target.subtitle}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)] text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Distance</span>
                  <span className="text-[var(--text-primary)]">{target.distance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Orbital Period</span>
                  <span className="text-[var(--text-primary)]">{target.orbitalPeriod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Transit Depth</span>
                  <span className="text-[var(--text-primary)]">{target.transitDepth}</span>
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
};

export default FeaturedTargets;
