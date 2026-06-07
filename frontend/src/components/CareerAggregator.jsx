import { useState } from 'react'

// ── Aggregation logic matching notebook Cell 6 exactly ──────────────────────
function aggregateStats(test, odi, t20) {
  const all = [test, odi, t20]
  const active = all.filter(f => Number(f.matches) > 0)
  if (active.length === 0) return null

  const mean = key => active.reduce((s, f) => s + (Number(f[key]) || 0), 0) / active.length
  const max = key => Math.max(...all.map(f => Number(f[key]) || 0))

  return {
    matches: max('matches'),
    batting_average: Math.round(mean('average') * 10) / 10,
    strike_rate: Math.round(mean('strike_rate') * 10) / 10,
    centuries: max('centuries'),
    fifties: max('fifties'),
    ducks: max('ducks'),
    runs: max('runs'),
  }
}

function dominantFormat(test, odi, t20) {
  const vals = [
    { fmt: 'Test', m: Number(test.matches) || 0 },
    { fmt: 'ODI', m: Number(odi.matches) || 0 },
    { fmt: 'T20', m: Number(t20.matches) || 0 },
  ]
  return vals.reduce((a, b) => b.m > a.m ? b : a).fmt
}

// ── PLAYER SAMPLES ────────────────────────────────────────────────────────
const SAMPLES = [
  {
    name: 'Virat Kohli',
    stats: {
      test: { matches: 113, average: 49.2, strike_rate: 55.6, centuries: 29, fifties: 30, ducks: 14, runs: 8848 },
      odi: { matches: 292, average: 58.7, strike_rate: 93.6, centuries: 50, fifties: 72, ducks: 16, runs: 13848 },
      t20: { matches: 125, average: 48.7, strike_rate: 137.0, centuries: 1,  fifties: 38, ducks: 5,  runs: 4188 },
    }
  },
  {
    name: 'Yashasvi Jaiswal',
    stats: {
      test: { matches: 28, average: 49.2, strike_rate: 66.0, centuries: 7, fifties: 13, ducks: 5, runs: 2511 },
      odi: { matches: 4, average: 57.0, strike_rate: 86.8, centuries: 1, fifties: 0, ducks: 0, runs: 171 },
      t20: { matches: 23, average: 36.1, strike_rate: 164.3, centuries: 1, fifties: 5, ducks: 3, runs: 723 },
    }
  },
  {
    name: 'Hardik Pandya',
    stats: {
      test: { matches: 11, average: 31.3, strike_rate: 73.9, centuries: 1, fifties: 4, ducks: 2, runs: 532 },
      odi: { matches: 94, average: 32.8, strike_rate: 110.9, centuries: 0, fifties: 11, ducks: 5, runs: 1904 },
      t20: { matches: 138, average: 28.2, strike_rate: 145.9, centuries: 0, fifties: 9, ducks: 8, runs: 2288 },
    }
  },
  {
    name: 'Cheteshwar Pujara',
    stats: {
      test: { matches: 103, average: 43.6, strike_rate: 44.4, centuries: 19, fifties: 35, ducks: 12, runs: 7195 },
      odi: { matches: 5, average: 10.2, strike_rate: 39.2, centuries: 0, fifties: 0, ducks: 0, runs: 51 },
      t20: { matches: 0, average: 0, strike_rate: 0, centuries: 0, fifties: 0, ducks: 0, runs: 0 },
    }
  },
  {
    name: 'Andre Russell',
    stats: {
      test: { matches: 1, average: 2.0, strike_rate: 11.1, centuries: 0, fifties: 0, ducks: 1, runs: 2 },
      odi: { matches: 56, average: 27.2, strike_rate: 130.2, centuries: 0, fifties: 4, ducks: 3, runs: 1034 },
      t20: { matches: 82, average: 22.8, strike_rate: 163.6, centuries: 0, fifties: 2, ducks: 6, runs: 1033 },
    }
  },
  {
    name: 'MS Dhoni',
    stats: {
      test: { matches: 90, average: 38.1, strike_rate: 59.1, centuries: 6, fifties: 33, ducks: 10, runs: 4876 },
      odi: { matches: 350, average: 50.6, strike_rate: 87.6, centuries: 10, fifties: 73, ducks: 10, runs: 10773 },
      t20: { matches: 98, average: 37.6, strike_rate: 126.1, centuries: 0, fifties: 2, ducks: 1, runs: 1617 },
    }
  },
  {
    name: 'Rishabh Pant',
    stats: {
      test: { matches: 49, average: 42.9, strike_rate: 74.2, centuries: 8, fifties: 18, ducks: 8, runs: 3476 },
      odi: { matches: 31, average: 33.5, strike_rate: 106.2, centuries: 1, fifties: 5, ducks: 2, runs: 871 },
      t20: { matches: 76, average: 23.2, strike_rate: 127.3, centuries: 0, fifties: 3, ducks: 6, runs: 1209 },
    }
  },
  {
    name: 'KL Rahul',
    stats: {
      test: { matches: 67, average: 35.9, strike_rate: 51.9, centuries: 11, fifties: 20, ducks: 10, runs: 4053 },
      odi: { matches: 94, average: 50.9, strike_rate: 90.4, centuries: 8, fifties: 20, ducks: 8, runs: 3360 },
      t20: { matches: 72, average: 37.8, strike_rate: 139.1, centuries: 2, fifties: 22, ducks: 7, runs: 2265 },
    }
  }
]

const FORMATS = [
  { key: 'test', label: 'Test', fullLabel: 'Test Matches', icon: '🏆', color: '#f59e0b' },
  { key: 'odi', label: 'ODI', fullLabel: 'One Day Intl.', icon: '🎯', color: '#22c55e' },
  { key: 't20', label: 'T20', fullLabel: 'T20 Internationals', icon: '⚡', color: '#ec4899' },
]

const FIELDS = [
  { key: 'matches', label: 'Matches', step: 1 },
  { key: 'average', label: 'Average', step: 0.1 },
  { key: 'strike_rate', label: 'Strike Rate', step: 0.1 },
  { key: 'centuries', label: '100s', step: 1 },
  { key: 'fifties', label: '50s', step: 1 },
  { key: 'ducks', label: 'Ducks', step: 1 },
  { key: 'runs', label: 'Runs', step: 1 },
]

const EMPTY = { matches: '', average: '', strike_rate: '', centuries: '', fifties: '', ducks: '', runs: '' }

function AggregatedPreview({ agg, dominant }) {
  const fmtColor = { Test: '#f59e0b', ODI: '#22c55e', T20: '#ec4899' }
  const fmtIcon = { Test: '🏆', ODI: '🎯', T20: '⚡' }
  const color = fmtColor[dominant]

  const rows = [
    { label: 'Matches', method: 'max()', value: agg.matches },
    { label: 'Avg', method: 'mean()', value: agg.batting_average },
    { label: 'Strike Rate', method: 'mean()', value: agg.strike_rate },
    { label: '100s', method: 'max()', value: agg.centuries },
    { label: '50s', method: 'max()', value: agg.fifties },
    { label: 'Ducks', method: 'max()', value: agg.ducks },
    { label: 'Runs', method: 'max()', value: agg.runs },
  ]

  return (
    <div className="mt-4 p-4 rounded-2xl border animate-fade-in"
      style={{ background: `${color}0d`, borderColor: `${color}33` }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Aggregated Input</span>
        <span className="text-xs px-2 py-1 rounded-lg font-bold"
          style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}>
          {fmtIcon[dominant]} Dominant: {dominant}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {rows.map(({ label, method, value }) => (
          <div key={label} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/4">
            <div>
              <span className="text-xs text-white font-medium">{label} </span>
              <span className="text-xs text-slate-600">{method}</span>
            </div>
            <span className="font-mono text-sm font-bold" style={{ color }}>{value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CareerAggregator({ onPredict, loading }) {
  const [vals, setVals] = useState({ test: EMPTY, odi: EMPTY, t20: EMPTY })
  const [agg, setAgg] = useState(null)
  const [dominant, setDominant] = useState(null)
  const [error, setError] = useState('')

  const update = (fmt, field, value) => {
    setVals(prev => ({ ...prev, [fmt]: { ...prev[fmt], [field]: value } }))
    if (agg) { setAgg(null); setDominant(null) }
  }

  const handleAggregate = () => {
    const result = aggregateStats(vals.test, vals.odi, vals.t20)
    if (!result) {
      setError('Enter at least one format with Matches > 0.')
      return
    }
    setError('')
    setAgg(result)
    setDominant(dominantFormat(vals.test, vals.odi, vals.t20))
  }

  const loadSample = (sample) => {
    // Convert numbers to strings for input compatibility
    const newVals = {}
    Object.keys(sample.stats).forEach(fmt => {
      newVals[fmt] = Object.fromEntries(
        Object.entries(sample.stats[fmt]).map(([k, v]) => [k, String(v)])
      )
    })
    setVals(newVals)
    setAgg(null)
    setDominant(null)
    setError('')
  }

  const handlePredict = () => {
    if (!agg) {
      setError('Click "Aggregate" first.')
      return
    }
    onPredict(agg)
  }

  return (
    <div className="glass rounded-3xl p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-500/20 flex items-center justify-center text-lg">📐</div>
          <div>
            <h2 className="font-display font-bold text-white text-lg">Career Stats Input</h2>
            <p className="text-xs text-slate-500">Enter stats per format — model auto-aggregates</p>
          </div>
        </div>
      </div>

      {/* ── Sample Buttons ── */}
      <div className="space-y-2">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Sample Player</div>
        <div className="flex flex-wrap gap-2">
          {SAMPLES.map(sample => (
            <button
              key={sample.name}
              onClick={() => loadSample(sample)}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-brand-500/50 hover:bg-brand-500/10 text-xs text-slate-400 hover:text-brand-300 transition-all font-medium"
            >
              👤 {sample.name.split(' ').pop()}
            </button>
          ))}
          <button
            onClick={() => setVals({ test: EMPTY, odi: EMPTY, t20: EMPTY })}
            className="px-3 py-1.5 rounded-lg bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 text-xs text-red-500/60 hover:text-red-400 transition-all font-bold uppercase tracking-tighter"
          >
            Clear
          </button>
        </div>
      </div>

      {/* ── Stat Grid ── */}
      <div>
        {/* Format header row */}
        <div className="flex gap-2 mb-3">
          <div className="w-20 flex-shrink-0" />
          {FORMATS.map(fmt => (
            <div key={fmt.key} className="flex-1 min-w-0">
              <div className="rounded-xl p-2.5 text-center border"
                style={{ background: `${fmt.color}12`, borderColor: `${fmt.color}33` }}>
                <div className="text-xl leading-none mb-0.5">{fmt.icon}</div>
                <div className="text-xs font-bold" style={{ color: fmt.color }}>{fmt.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Field rows */}
        {FIELDS.map(field => (
          <div key={field.key} className="flex gap-2 mb-2 items-center">
            <div className="w-20 flex-shrink-0">
              <span className="text-xs text-slate-500 leading-none">{field.label}</span>
            </div>
            {FORMATS.map(fmt => (
              <div key={fmt.key} className="flex-1 min-w-0">
                <input
                  type="number"
                  min={0}
                  step={field.step}
                  value={vals[fmt.key][field.key]}
                  onChange={e => update(fmt.key, field.key, e.target.value)}
                  placeholder="—"
                  className="w-full bg-surface-3/60 border border-white/8 rounded-lg px-2 py-2 text-center text-xs text-white font-mono placeholder-slate-700 focus:outline-none focus:border-brand-500/50 focus:bg-surface-3 transition-all"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Aggregated preview */}
      {agg && dominant && (
        <AggregatedPreview agg={agg} dominant={dominant} />
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 pt-1">
        <button
          onClick={handleAggregate}
          className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ background: 'linear-gradient(135deg, #334155, #475569)' }}
        >
          📐 Aggregate
        </button>

        <button
          onClick={handlePredict}
          disabled={loading || !agg}
          className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}
        >
          {loading ? (
            <><span className="spinner"></span> Predicting…</>
          ) : (
            <>🔬 Predict DNA</>
          )}
        </button>
      </div>

      <p className="text-[10px] text-slate-600 text-center font-bold tracking-widest uppercase">
        {!agg ? 'Step 1: Aggregate' : 'Step 2: Predict'}
      </p>
    </div>
  )
}
