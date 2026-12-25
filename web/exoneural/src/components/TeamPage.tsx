import React from 'react';
import { motion } from 'framer-motion';
import { Code, Database, Brain, Film } from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
  description: string;
  icon: React.ReactNode;
}

const TeamPage: React.FC = () => {
  const teamMembers: TeamMember[] = [
    {
      name: 'Unis Shrief',
      role: 'Machine Learning Engineer (Leader)',
      description:
        'Team lead and ML engineer specializing in astronomical time-series modeling and exoplanet transit classification.',
      icon: <Brain className="w-4 h-4" strokeWidth={1.5} />,
    },
    {
      name: 'Sameh Sobhi',
      role: 'Data Engineer',
      description:
        'Focuses on large-scale Kepler dataset ingestion, pipeline optimization, and feature store management.',
      icon: <Database className="w-4 h-4" strokeWidth={1.5} />,
    },
    {
      name: 'Omar Abdelall',
      role: 'Data Engineer',
      description:
        'Handles data cleaning, preprocessing, and feature engineering for the 25-parameter KOI classification pipeline.',
      icon: <Database className="w-4 h-4" strokeWidth={1.5} />,
    },
    {
      name: 'Amr Samy',
      role: 'Fullstack Web Developer',
      description:
        'Built the web interface, interactive telemetry visualizations, and backend API integration.',
      icon: <Code className="w-4 h-4" strokeWidth={1.5} />,
    },
    {
      name: 'Yassmin Awni',
      role: 'Researcher & Video Editor',
      description:
        'Leads astrophysics literature research on transit detection and produces mission documentation and visual media.',
      icon: <Film className="w-4 h-4" strokeWidth={1.5} />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="pb-8 mb-10 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end md:justify-between gap-4"
      >
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>NASA Space Apps Challenge 2025</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            ExoNeural Team
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Five engineers and researchers collaborating on accessible machine learning for exoplanet transit discovery.
          </p>
        </div>

        <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
          5 contributors
        </span>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teamMembers.map((member, index) => (
          <motion.article
            key={member.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.3,
              delay: index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="surface-card p-6 flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent)] shrink-0">
                  {member.icon}
                </div>
                <span className="text-xs font-mono text-[var(--text-muted)] text-right">
                  {member.role}
                </span>
              </div>

              <h2 className="text-lg font-medium text-[var(--text-primary)] mb-2">
                {member.name}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {member.description}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
};

export default TeamPage;
