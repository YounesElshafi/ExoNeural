import React from 'react';
import { motion } from 'framer-motion';

const Header: React.FC = () => {
  return (
    <motion.header
      id="workbench"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="pt-28 sm:pt-24 pb-8 text-center max-w-3xl mx-auto"
    >
      <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--accent)] mb-2">
        NASA Space Apps Challenge 2025 // Machine Learning Platform
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold uppercase tracking-[0.03em] text-[var(--text-primary)] mb-2">
        ExoNeural
      </h2>
      <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
        Exoplanet transit classification workbench. Analyze 25 Kepler orbital, stellar, and
        photometric parameters to separate confirmed worlds from candidates and false positives.
      </p>
    </motion.header>
  );
};

export default Header;
