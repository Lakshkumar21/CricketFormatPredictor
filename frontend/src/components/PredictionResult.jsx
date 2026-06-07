import { useEffect, useState } from 'react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, Cell
} from 'recharts'

const FORMAT_CONFIG = {
  Test: {
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.4)',
    bg: 'from-amber-500/20 to-amber-600/5',
    border: 'border-amber-500/30',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    icon: '🏆',
    tagline: 'Test Specialist',
    description: '5-day endurance champion'
  },
  ODI: {
    color: '#22c55e',
    glow: 'rgba(34,197,94,0.4)',
    bg: 'from-emerald-500/20 to-emerald-600/5',
    border: 'border-emerald-500/30',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    icon: '🎯',
    tagline: 'ODI Specialist',
    description: '50-over balanced performer'
  },
  T20: {
    color: '#ec4899',
    glow: 'rgba(236,72,153,0.4)',
    bg: 'from-pink-500/20 to-pink-600/5',
    border: 'border-pink-500/30',
    badge: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    icon: '⚡',
    tagline: 'T20 Specialist',
    description: '20-over powerhouse player'
  }
}

// Animated confidence bar
function ConfBar({ label, value, color, isWinner }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 100)
    return () => clearTimeout(t)
  }, [value])

  return (
    <div className={`p-3 rounded-xl transition-all ${isWinner ? 'glass-subtle' : ''}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm">{FORMAT_CONFIG[label]?.icon}</span>
          <span className={`text-sm font-semibold ${isWinner ? 'text-white' : 'text-slate-400'}`}>{label}</span>
          {isWinner && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-white/10 text-white/70">Predicted</span>
          )}
        </div>
        <span className="font-mono text-sm font-bold" style={{ color: isWinner ? color : '#64748b' }}>
          {value.toFixed(1)}%
        </span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${width}%`, background: isWinner ? color : '#334155' }}
        />
      </div>
    </div>
  )
}

export default function PredictionResult({ result, stats }) {
  const fmt = result.predicted_format
  const cfg = FORMAT_CONFIG[fmt]

  // Build radar data for player profile
  const radarData = [
    { subject: 'Matches', value: Math.min(100, (Number(stats.matches) / 300) * 100) },
    { subject: 'Average', value: Math.min(100, (Number(stats.batting_average) / 80) * 100) },
    { subject: 'Strike Rate', value: Math.min(100, (Number(stats.strike_rate) / 200) * 100) },
    { subject: 'Centuries', value: Math.min(100, (Number(stats.centuries) / 50) * 100) },
    { subject: 'Fifties', value: Math.min(100, (Number(stats.fifties) / 100) * 100) },
    { subject: 'Ducks', value: Math.min(100, (Number(stats.ducks) / 50) * 100) },
    { subject: 'Runs', value: Math.min(100, (Number(stats.runs) / 15000) * 100) }
  ]

  return (
    <div className={`glass rounded-3xl overflow-hidden border ${cfg.border}`}
      style={{ boxShadow: `0 0 40px ${cfg.glow}` }}
    >
      {/* ── Format Header ── */}
      <div className={`bg-gradient-to-br ${cfg.bg} p-8 text-center border-b border-white/5`}>
        <div
          className="text-7xl mb-4 inline-block animate-bounce-subtle"
          style={{ filter: `drop-shadow(0 0 20px ${cfg.glow})` }}
        >
          {cfg.icon}
        </div>
        <div className="font-display font-black text-4xl text-white mb-1">{fmt}</div>
        <div className="text-slate-400 text-sm">{cfg.description}</div>

        {/* Confidence badge */}
        <div
          className="inline-flex items-center gap-2 mt-4 px-5 py-2 rounded-full text-white font-bold text-lg border pulse-ring"
          style={{
            background: `${cfg.color}22`,
            borderColor: cfg.color,
            '--format-glow': cfg.glow
          }}
        >
          <span>🎯</span>
          <span>{result.confidence.toFixed(1)}% Confidence</span>
        </div>

        {/* Hybrid note */}
        {result.is_hybrid && result.hybrid_note && (
          <div className="mt-4 mx-auto max-w-sm px-4 py-2 rounded-xl bg-white/8 border border-white/15 text-sm text-yellow-300 flex items-center gap-2">
            <span>✨</span>
            <span>{result.hybrid_note}</span>
          </div>
        )}
      </div>

      {/* ── Confidence Breakdown ── */}
      <div className="p-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Probability Breakdown
        </h3>
        <div className="space-y-2">
          {/* Sort: winner first */}
          {Object.entries(result.probabilities)
            .sort(([, a], [, b]) => b - a)
            .map(([label, value]) => (
              <ConfBar
                key={label}
                label={label}
                value={value}
                color={FORMAT_CONFIG[label]?.color}
                isWinner={label === fmt}
              />
            ))}
        </div>
      </div>

      {/* ── Radar Chart ── */}
      <div className="px-6 pb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Player Profile Radar
        </h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
              />
              <Radar
                dataKey="value"
                stroke={cfg.color}
                fill={cfg.color}
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
