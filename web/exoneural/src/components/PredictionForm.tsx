import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Upload,
  Loader2,
  RotateCcw,
  Cpu,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRight,
  ChevronLeft,
  Check,
  HelpCircle,
  XCircle,
  Flame,
} from 'lucide-react';

const PARAMS = [
  // Orbital / System Parameters
  { name: 'koi_period', label: 'Orbital Period', unit: 'days', placeholder: '41.749', category: 'orbital' },
  { name: 'koi_sma', label: 'Semi-Major Axis', unit: 'AU', placeholder: '0.228', category: 'orbital' },
  { name: 'koi_incl', label: 'Orbital Inclination', unit: 'deg', placeholder: '89.77', category: 'orbital' },
  { name: 'koi_eccen', label: 'Eccentricity', unit: '', placeholder: '0.0', category: 'orbital' },
  { name: 'koi_dor', label: 'Distance / Stellar Radius', unit: '', placeholder: '57.11', category: 'orbital' },

  // Planet Properties
  { name: 'koi_prad', label: 'Planet Radius', unit: 'R⊕', placeholder: '2.94', category: 'planet' },
  { name: 'koi_teq', label: 'Equilibrium Temp.', unit: 'K', placeholder: '486.0', category: 'planet' },
  { name: 'koi_insol', label: 'Stellar Insolation', unit: 'I⊕', placeholder: '13.22', category: 'planet' },
  { name: 'koi_ror', label: 'Planet / Star Radius Ratio', unit: '', placeholder: '0.0294', category: 'planet' },
  { name: 'koi_count', label: 'KOI Multiplicity', unit: '', placeholder: '3', category: 'planet' },

  // Transit / Observation Parameters
  { name: 'koi_impact', label: 'Transit Impact Parameter', unit: '', placeholder: '0.226', category: 'transit' },
  { name: 'koi_duration', label: 'Transit Duration', unit: 'hours', placeholder: '5.6098', category: 'transit' },
  { name: 'koi_depth', label: 'Transit Depth', unit: 'ppm', placeholder: '1055.4', category: 'transit' },
  { name: 'koi_num_transits', label: 'Transits Observed', unit: '', placeholder: '34.0', category: 'transit' },
  { name: 'koi_model_snr', label: 'Model Signal-to-Noise', unit: '', placeholder: '95.0', category: 'transit' },

  // Stellar Properties
  { name: 'koi_steff', label: 'Stellar Effective Temp.', unit: 'K', placeholder: '5506.0', category: 'stellar' },
  { name: 'koi_slogg', label: 'Stellar Surface Gravity', unit: 'log10(cm/s²)', placeholder: '4.473', category: 'stellar' },
  { name: 'koi_smet', label: 'Stellar Metallicity', unit: 'log10(Fe/H)', placeholder: '0.04', category: 'stellar' },
  { name: 'koi_srad', label: 'Stellar Radius', unit: 'R☉', placeholder: '0.914', category: 'stellar' },
  { name: 'koi_smass', label: 'Stellar Mass', unit: 'M☉', placeholder: '0.904', category: 'stellar' },
  { name: 'koi_srho', label: 'Stellar Density', unit: 'g/cm³', placeholder: '2.021', category: 'stellar' },

  // False Positive Flags
  { name: 'koi_fpflag_nt', label: 'Not Transit Flag (NT)', unit: '0 or 1', placeholder: '0', category: 'flags' },
  { name: 'koi_fpflag_ss', label: 'Stellar Status Flag (SS)', unit: '0 or 1', placeholder: '0', category: 'flags' },
  { name: 'koi_fpflag_co', label: 'Centroid Offset Flag (CO)', unit: '0 or 1', placeholder: '0', category: 'flags' },
  { name: 'koi_fpflag_ec', label: 'Ephemeris Match Flag (EC)', unit: '0 or 1', placeholder: '0', category: 'flags' },
] as const;

const PRESETS = {
  confirmed: {
    koi_period: 41.74938613, koi_prad: 2.94, koi_sma: 0.228, koi_incl: 89.77, koi_teq: 486.0,
    koi_insol: 13.22, koi_impact: 0.226, koi_duration: 5.6098, koi_depth: 1055.4, koi_dor: 57.11,
    koi_eccen: 0.0, koi_ror: 0.029414, koi_steff: 5506.0, koi_slogg: 4.473, koi_smet: 0.04,
    koi_srad: 0.914, koi_smass: 0.904, koi_srho: 2.02141, koi_num_transits: 34.0, koi_count: 3,
    koi_model_snr: 95.0, koi_fpflag_nt: 0, koi_fpflag_ss: 0, koi_fpflag_co: 0, koi_fpflag_ec: 0,
  },
  candidate: {
    koi_period: 8.2927558, koi_prad: 1.01, koi_sma: 0.0807, koi_incl: 86.52, koi_teq: 927.0,
    koi_insol: 174.36, koi_impact: 0.6346, koi_duration: 4.784, koi_depth: 103.3, koi_dor: 10.43,
    koi_eccen: 0.0, koi_ror: 0.009775, koi_steff: 6146.0, koi_slogg: 4.497, koi_smet: -0.26,
    koi_srad: 0.943, koi_smass: 1.02, koi_srho: 0.31213, koi_num_transits: 158.0, koi_count: 2,
    koi_model_snr: 8.4, koi_fpflag_nt: 0, koi_fpflag_ss: 0, koi_fpflag_co: 0, koi_fpflag_ec: 0,
  },
  false_positive: {
    koi_period: 0.518071538, koi_prad: 42.1, koi_sma: 0.0126, koi_incl: 34.22, koi_teq: 2536.0,
    koi_insol: 9823.05, koi_impact: 1.264, koi_duration: 1.7865, koi_depth: 2195.5, koi_dor: 1.529,
    koi_eccen: 0.0, koi_ror: 0.318862, koi_steff: 5876.0, koi_slogg: 4.273, koi_smet: -0.02,
    koi_srad: 1.209, koi_smass: 0.999, koi_srho: 0.25201, koi_num_transits: 178.0, koi_count: 1,
    koi_model_snr: 152.1, koi_fpflag_nt: 0, koi_fpflag_ss: 1, koi_fpflag_co: 1, koi_fpflag_ec: 0,
  },
  hot_jupiter: {
    koi_period: 3.5, koi_prad: 11.2, koi_sma: 0.05, koi_incl: 88.5, koi_teq: 1200.0,
    koi_insol: 1500.0, koi_impact: 0.5, koi_duration: 3.8, koi_depth: 15000.0, koi_dor: 15.0,
    koi_eccen: 0.01, koi_ror: 0.1, koi_steff: 5850.0, koi_slogg: 4.4, koi_smet: 0.05,
    koi_srad: 1.05, koi_smass: 1.1, koi_srho: 1.0, koi_num_transits: 500.0, koi_count: 1,
    koi_model_snr: 500.0, koi_fpflag_nt: 0, koi_fpflag_ss: 0, koi_fpflag_co: 0, koi_fpflag_ec: 0,
  },
};

const ACCURACIES_DATA = {
  LightGBM: 0.9295,
  XGBoost: 0.9275,
  RandomForest: 0.9314,
  Ensemble: 0.9314,
};

type ModelName = keyof typeof ACCURACIES_DATA;
type Category = 'orbital' | 'planet' | 'stellar' | 'transit' | 'flags';
const modelOptions: ModelName[] = ['LightGBM', 'XGBoost', 'RandomForest', 'Ensemble'];
const categories: { id: Category; label: string }[] = [
  { id: 'orbital', label: 'Orbital' },
  { id: 'planet', label: 'Planet' },
  { id: 'stellar', label: 'Stellar' },
  { id: 'transit', label: 'Transit' },
  { id: 'flags', label: 'Flags' },
];

interface Hyperparameters {
  n_estimators: string;
  max_depth: string;
  learning_rate: string;
}

export interface ExternalFormConfig {
  model: ModelName;
  preset?: keyof typeof PRESETS;
  inputMode?: 'manual' | 'csv';
  step?: 1 | 2 | 3;
  nonce: number;
}

interface PredictionFormProps {
  onPredict: (data: any) => void;
  loading: boolean;
  externalConfig?: ExternalFormConfig | null;
}

interface Step3Props extends PredictionFormProps {
  selectedModel: ModelName;
  hyperparams: Hyperparameters;
  onBack: () => void;
  formData: Record<string, string>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  inputMethod: 'manual' | 'csv';
  setInputMethod: React.Dispatch<React.SetStateAction<'manual' | 'csv'>>;
  activePreset: keyof typeof PRESETS | null;
  setActivePreset: React.Dispatch<React.SetStateAction<keyof typeof PRESETS | null>>;
}

const Step3FeatureInput: React.FC<Step3Props> = ({
  onPredict,
  loading,
  selectedModel,
  hyperparams,
  onBack,
  formData,
  setFormData,
  inputMethod,
  setInputMethod,
  activePreset,
  setActivePreset,
}) => {
  const [activeCategory, setActiveCategory] = useState<Category>('orbital');
  const [csvError, setCsvError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setActivePreset(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePresetLoad = (presetName: keyof typeof PRESETS) => {
    const preset = PRESETS[presetName];
    const stringified = Object.entries(preset).reduce(
      (acc, [key, value]) => ({ ...acc, [key]: String(value) }),
      {} as Record<string, string>
    );
    setFormData(stringified);
    setActivePreset(presetName);
  };

  const handleReset = () => {
    setFormData(PARAMS.reduce((acc, p) => ({ ...acc, [p.name]: '' }), {} as Record<string, string>));
    setActivePreset(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const parsedFeatures: Record<string, number> = {};
    for (const param of PARAMS) {
      const value = formData[param.name];
      parsedFeatures[param.name] = value === '' ? NaN : parseFloat(value);
    }

    const predictionData = {
      ...parsedFeatures,
      model_name: selectedModel,
      ...(selectedModel !== 'Ensemble' && {
        n_estimators: parseInt(hyperparams.n_estimators, 10),
        max_depth: parseInt(hyperparams.max_depth, 10),
        learning_rate: parseFloat(hyperparams.learning_rate),
      }),
    };

    onPredict(predictionData);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCsvError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter((r) => r.trim() !== '');
      if (rows.length < 2) {
        setCsvError('CSV must include a header row and at least one data row.');
        return;
      }

      const headers = rows[0].split(',').map((h) => h.trim());
      const expectedHeaders = PARAMS.map((p) => p.name);
      const missing = expectedHeaders.filter((h) => !headers.includes(h));

      if (missing.length > 0) {
        setCsvError(`Missing required columns: ${missing.slice(0, 4).join(', ')}${missing.length > 4 ? '…' : ''}`);
        return;
      }

      const data = rows.slice(1).map((row) => {
        const values = row.split(',').map((v) => v.trim());
        const obj: Record<string, any> = {
          model_name: selectedModel,
          ...(selectedModel !== 'Ensemble' && {
            n_estimators: parseInt(hyperparams.n_estimators, 10),
            max_depth: parseInt(hyperparams.max_depth, 10),
            learning_rate: parseFloat(hyperparams.learning_rate),
          }),
        };
        expectedHeaders.forEach((h) => {
          const idx = headers.indexOf(h);
          const value = idx !== -1 && values[idx] !== undefined ? values[idx] : '';
          obj[h] = value === '' ? NaN : parseFloat(value);
        });
        return obj;
      });

      onPredict({ data, batch: true });
    };
    reader.readAsText(file);
  };

  const filteredParams = PARAMS.filter((p) => p.category === activeCategory);
  const filledCount = PARAMS.filter((p) => formData[p.name] !== '').length;

  return (
    <motion.div
      key="step3-form"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Active model summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--bg-raised)] border border-[var(--border-hairline)] rounded-lg text-xs">
        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">{selectedModel}</span>
          {selectedModel !== 'Ensemble' && (
            <span className="font-mono text-[var(--text-muted)] tabular-nums">
              n={hyperparams.n_estimators} · depth={hyperparams.max_depth} · lr={hyperparams.learning_rate}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          Change model
        </button>
      </div>

      {/* Input method segmented control */}
      <div className="grid grid-cols-2 p-1 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg">
        <button
          type="button"
          onClick={() => setInputMethod('manual')}
          className={`py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            inputMethod === 'manual'
              ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
          }`}
        >
          Manual parameters
        </button>
        <button
          type="button"
          onClick={() => setInputMethod('csv')}
          className={`py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            inputMethod === 'csv'
              ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
          }`}
        >
          CSV batch upload
        </button>
      </div>

      {inputMethod === 'manual' ? (
        <div className="space-y-5">
          {/* Quick Load Presets */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Sample Kepler targets
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                {filledCount}/25 filled
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handlePresetLoad('confirmed')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  activePreset === 'confirmed'
                    ? 'bg-[rgba(52,211,153,0.14)] border-[rgba(52,211,153,0.4)] text-[var(--status-confirmed)]'
                    : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Check className="w-3.5 h-3.5 text-[var(--status-confirmed)]" strokeWidth={1.75} />
                Confirmed
              </button>
              <button
                type="button"
                onClick={() => handlePresetLoad('candidate')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  activePreset === 'candidate'
                    ? 'bg-[rgba(251,191,36,0.14)] border-[rgba(251,191,36,0.4)] text-[var(--status-candidate)]'
                    : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-[var(--status-candidate)]" strokeWidth={1.75} />
                Candidate
              </button>
              <button
                type="button"
                onClick={() => handlePresetLoad('false_positive')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  activePreset === 'false_positive'
                    ? 'bg-[rgba(248,113,113,0.14)] border-[rgba(248,113,113,0.4)] text-[var(--status-false-positive)]'
                    : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <XCircle className="w-3.5 h-3.5 text-[var(--status-false-positive)]" strokeWidth={1.75} />
                False positive
              </button>
              <button
                type="button"
                onClick={() => handlePresetLoad('hot_jupiter')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  activePreset === 'hot_jupiter'
                    ? 'bg-[var(--accent-muted)] border-[rgba(56,189,248,0.4)] text-[var(--accent)]'
                    : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                Hot Jupiter
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-[var(--border-hairline)]">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-2 text-xs font-medium whitespace-nowrap rounded-t-md border-b-2 transition-colors ${
                  activeCategory === cat.id
                    ? 'border-[var(--accent)] text-[var(--text-primary)] bg-[var(--bg-raised)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredParams.map((param) => (
                <div key={param.name}>
                  <label
                    htmlFor={param.name}
                    className="flex items-baseline justify-between text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    <span>{param.label}</span>
                    {param.unit && (
                      <span className="font-mono text-[var(--text-muted)]">{param.unit}</span>
                    )}
                  </label>
                  <input
                    id={param.name}
                    type="text"
                    inputMode="decimal"
                    name={param.name}
                    value={formData[param.name]}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-sm font-mono tabular-nums text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                    placeholder={param.placeholder}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 bg-[#0099FF] hover:bg-[#0EA5E9] text-white font-medium text-sm rounded-lg active:scale-[0.98] transition-[background-color,transform] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
                    <span>Classifying target...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" strokeWidth={1.75} />
                    <span>Run classification</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                aria-label="Reset all parameters"
                title="Reset all parameters"
                className="px-3.5 py-3 bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[var(--text-secondary)] rounded-lg hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border border-dashed border-[var(--border-strong)] rounded-xl p-6 text-center bg-[var(--bg-deep)]">
            <Upload className="w-8 h-8 text-[var(--accent)] mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-sm font-medium text-[var(--text-primary)] mb-1">
              Upload Kepler parameter CSV
            </p>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              File must include all 25 KOI feature columns with exact header names.
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mb-5 font-mono break-all bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 rounded-lg text-left leading-relaxed">
              {PARAMS.map((p) => p.name).join(', ')}
            </p>
            {csvError && (
              <p className="text-xs text-[var(--status-false-positive)] mb-4">{csvError}</p>
            )}
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="csv-upload"
              disabled={loading}
            />
            <label
              htmlFor="csv-upload"
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg cursor-pointer transition-opacity ${
                loading
                  ? 'bg-[var(--bg-raised)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                  : 'bg-[var(--text-primary)] text-[var(--bg-deep)] hover:opacity-90'
              }`}
            >
              <Upload className="w-4 h-4" strokeWidth={1.5} />
              {loading ? 'Processing...' : 'Select CSV file'}
            </label>
          </div>
        </div>
      )}
    </motion.div>
  );
};

interface Step2Props {
  onContinue: () => void;
  selectedModel: ModelName;
}

const Step2Accuracies: React.FC<Step2Props> = ({ onContinue, selectedModel }) => {
  return (
    <motion.div
      key="step2-accuracies"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div>
        <div className="flex items-center gap-2 text-base font-medium text-[var(--text-primary)]">
          <CheckCircle2 className="w-4 h-4 text-[var(--status-confirmed)]" strokeWidth={1.75} />
          <h3>Benchmark validation accuracy</h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Evaluated on the Kepler Object of Interest (KOI) test split.
        </p>
      </div>

      <div className="divide-y divide-[var(--border-hairline)] bg-[var(--bg-deep)] rounded-xl border border-[var(--border-hairline)] overflow-hidden">
        {Object.entries(ACCURACIES_DATA).map(([model, accuracy]) => {
          const isSelected = model === selectedModel;
          return (
            <div
              key={model}
              className={`flex items-center justify-between px-4 py-3 text-sm ${
                isSelected ? 'bg-[var(--accent-muted)]' : ''
              }`}
            >
              <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSelected ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]'
                  }`}
                />
                {model}
                {isSelected && (
                  <span className="text-[11px] font-mono text-[var(--accent)]">Selected</span>
                )}
              </span>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                {(accuracy * 100).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="w-full py-3 px-4 bg-[var(--text-primary)] text-[var(--bg-deep)] rounded-lg text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] flex items-center justify-center gap-2"
      >
        <span>Continue to parameters</span>
        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </motion.div>
  );
};

interface Step1Props {
  onPreTrain: () => void;
  selectedModel: ModelName;
  setSelectedModel: (model: ModelName) => void;
  hyperparams: Hyperparameters;
  setHyperparams: React.Dispatch<React.SetStateAction<Hyperparameters>>;
}

const Step1ModelSelection: React.FC<Step1Props> = ({
  onPreTrain,
  selectedModel,
  setSelectedModel,
  hyperparams,
  setHyperparams,
}) => {
  const handleHyperparamChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setHyperparams((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <motion.div
      key="step1-selection"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <label
          htmlFor="model-select"
          className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]"
        >
          <Cpu className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
          <span>Classifier model</span>
        </label>
        <select
          id="model-select"
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value as ModelName)}
          className="w-full px-3.5 py-2.5 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
        >
          {modelOptions.map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </select>

        {selectedModel !== 'Ensemble' && (
          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
              <span>Model hyperparameters</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'n_estimators', label: 'Estimators', min: 1, step: 1 },
                { key: 'max_depth', label: 'Max depth', min: 1, step: 1 },
                { key: 'learning_rate', label: 'Learning rate', min: 0.01, step: 0.01 },
              ].map(({ key, label, min, step }) => {
                const hKey = key as keyof Hyperparameters;
                return (
                  <div key={key}>
                    <label
                      htmlFor={`hp-${key}`}
                      className="block text-xs text-[var(--text-muted)] mb-1"
                    >
                      {label}
                    </label>
                    <input
                      id={`hp-${key}`}
                      type="number"
                      name={key}
                      value={hyperparams[hKey]}
                      onChange={handleHyperparamChange}
                      min={min}
                      step={step}
                      className="w-full px-3 py-2 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-sm font-mono tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onPreTrain}
        className="w-full py-3 px-4 bg-[#0099FF] hover:bg-[#0EA5E9] text-white rounded-lg text-sm font-medium active:scale-[0.98] transition-[background-color,transform] flex items-center justify-center gap-2"
      >
        <span>Inspect model benchmarks</span>
        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </motion.div>
  );
};

const PredictionForm: React.FC<PredictionFormProps> = ({ onPredict, loading, externalConfig }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedModel, setSelectedModel] = useState<ModelName>('LightGBM');
  const [hyperparams, setHyperparams] = useState<Hyperparameters>({
    n_estimators: '100',
    max_depth: '10',
    learning_rate: '0.1',
  });
  const [formData, setFormData] = useState<Record<string, string>>(
    PARAMS.reduce((acc, p) => ({ ...acc, [p.name]: '' }), {} as Record<string, string>)
  );
  const [inputMethod, setInputMethod] = useState<'manual' | 'csv'>('manual');
  const [activePreset, setActivePreset] = useState<keyof typeof PRESETS | null>(null);

  React.useEffect(() => {
    if (!externalConfig) return;
    if (externalConfig.model) {
      setSelectedModel(externalConfig.model);
    }
    if (externalConfig.inputMode) {
      setInputMethod(externalConfig.inputMode);
    }
    if (externalConfig.preset) {
      const preset = PRESETS[externalConfig.preset];
      const stringified = Object.entries(preset).reduce(
        (acc, [key, value]) => ({ ...acc, [key]: String(value) }),
        {} as Record<string, string>
      );
      setFormData(stringified);
      setActivePreset(externalConfig.preset);
    }
    if (externalConfig.step) {
      setStep(externalConfig.step);
    }
  }, [externalConfig]);

  const steps = [
    { id: 1 as const, label: '1. Model' },
    { id: 2 as const, label: '2. Benchmarks' },
    { id: 3 as const, label: '3. Parameters' },
  ];

  const currentStepComponent = useMemo(() => {
    switch (step) {
      case 1:
        return (
          <Step1ModelSelection
            onPreTrain={() => setStep(2)}
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            hyperparams={hyperparams}
            setHyperparams={setHyperparams}
          />
        );
      case 2:
        return (
          <Step2Accuracies
            onContinue={() => setStep(3)}
            selectedModel={selectedModel}
          />
        );
      case 3:
        return (
          <Step3FeatureInput
            onPredict={onPredict}
            loading={loading}
            selectedModel={selectedModel}
            hyperparams={hyperparams}
            onBack={() => setStep(1)}
            formData={formData}
            setFormData={setFormData}
            inputMethod={inputMethod}
            setInputMethod={setInputMethod}
            activePreset={activePreset}
            setActivePreset={setActivePreset}
          />
        );
    }
  }, [step, onPredict, loading, selectedModel, hyperparams, formData, inputMethod, activePreset]);

  return (
    <section aria-label="Target parameter configuration" className="surface-panel p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 mb-5 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="text-lg font-medium text-[var(--text-primary)]">
            Transit Classification
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Configure classifier and enter 25 Kepler target parameters
          </p>
        </div>

        {/* Interactive step tabs */}
        <nav aria-label="Prediction steps" className="flex items-center gap-1 bg-[var(--bg-deep)] p-1 rounded-lg border border-[var(--border-hairline)]">
          {steps.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                step === s.id
                  ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </div>

      <AnimatePresence mode="wait">{currentStepComponent}</AnimatePresence>
    </section>
  );
};

export default PredictionForm;
