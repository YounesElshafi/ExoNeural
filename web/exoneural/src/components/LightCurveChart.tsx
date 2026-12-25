import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';

const LightCurveChart: React.FC = () => {
  const data = useMemo(() => {
    const points = [];
    const totalPoints = 100;
    const transitStart = 40;
    const transitEnd = 60;
    const transitDepth = 0.02;

    for (let i = 0; i < totalPoints; i++) {
      let modelFlux = 1.0;
      if (i >= transitStart && i <= transitEnd) {
        const transitProgress = (i - transitStart) / (transitEnd - transitStart);
        const transitShape = Math.sin(transitProgress * Math.PI);
        modelFlux -= transitDepth * transitShape;
      }

      const noise = Math.sin(i * 1.9) * 0.0018 + Math.cos(i * 0.7) * 0.0011;
      const observed = modelFlux + noise;

      points.push({
        time: Number((i * 0.1).toFixed(1)),
        brightness: Number(modelFlux.toFixed(4)),
        observed: Number(observed.toFixed(4)),
      });
    }
    return points;
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--bg-deep)] border border-[var(--border-strong)] rounded-lg px-3 py-2 shadow-lg text-xs font-mono tabular-nums space-y-0.5">
          <p className="text-[var(--text-secondary)]">
            Time: <span className="text-[var(--text-primary)]">{Number(label).toFixed(1)} d</span>
          </p>
          <p className="text-[var(--text-secondary)]">
            Model flux: <span className="text-[var(--accent-hover)]">{Number(payload[0].value).toFixed(4)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <section aria-label="Simulated transit light curve" className="surface-panel p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 mb-6 border-b border-[var(--border-hairline)]">
        <div>
          <h3 className="text-lg font-medium text-[var(--text-primary)]">
            Reference Transit Light Curve
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Simulated normalized stellar flux showing a 2.0% planetary transit dip
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-mono tabular-nums">
          <div>
            <span className="text-[var(--text-muted)] block">Depth</span>
            <span className="text-[var(--text-primary)]">2.0%</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Duration</span>
            <span className="text-[var(--text-primary)]">2.0 d</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Samples</span>
            <span className="text-[var(--text-primary)]">100</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">S/N Ratio</span>
            <span className="text-[var(--text-primary)]">24.8</span>
          </div>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.08)" />
            <XAxis
              dataKey="time"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(148, 163, 184, 0.14)' }}
              tickFormatter={(value) => `${Number(value).toFixed(1)}d`}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(148, 163, 184, 0.14)' }}
              domain={['dataMin - 0.004', 'dataMax + 0.004']}
              tickFormatter={(value) => Number(value).toFixed(3)}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              x={5.0}
              stroke="rgba(14, 165, 233, 0.35)"
              strokeDasharray="4 4"
            />
            <Scatter
              dataKey="observed"
              fill="rgba(56, 189, 248, 0.45)"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="brightness"
              stroke="#0EA5E9"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: '#38BDF8',
                stroke: '#050810',
                strokeWidth: 2,
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default LightCurveChart;
