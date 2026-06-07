// Feature definitions with slider ranges, icons, and descriptions
const FIELDS = [
  {
    key: 'matches',
    label: 'Matches Played',
    icon: '🗓️',
    min: 0, max: 500, step: 1,
    hint: 'Total international matches across all formats',
    unit: ''
  },
  {
    key: 'batting_average',
    label: 'Batting Average',
    icon: '📊',
    min: 0, max: 100, step: 0.1,
    hint: 'Runs per dismissal — key for Test format',
    unit: ''
  },
  {
    key: 'strike_rate',
    label: 'Strike Rate',
    icon: '⚡',
    min: 0, max: 300, step: 0.1,
    hint: '⭐ MOST IMPORTANT feature (~45% importance)',
    unit: '',
    important: true
  },
  {
    key: 'centuries',
    label: 'Centuries (100s)',
    icon: '💯',
    min: 0, max: 100, step: 1,
    hint: 'Number of centuries scored',
    unit: ''
  },
  {
    key: 'fifties',
    label: 'Fifties (50s)',
    icon: '🏅',
    min: 0, max: 200, step: 1,
    hint: 'Number of half-centuries scored',
    unit: ''
  },
  {
    key: 'ducks',
    label: 'Ducks (0s)',
    icon: '🦆',
    min: 0, max: 100, step: 1,
    hint: 'Dismissals for zero runs',
    unit: ''
  },
  {
    key: 'runs',
    label: 'Total Runs',
    icon: '🏃',
    min: 0, max: 30000, step: 10,
    hint: 'Career total runs scored',
    unit: ''
  }
]

export default function InputForm({ stats, setStats, errors, setErrors }) {
  const handleChange = (key, value) => {
    setStats(prev => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors(prev => { const e = { ...prev }; delete e[key]; return e })
    }
  }

  return (
    <div className="glass rounded-3xl p-6 space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-400 text-sm">
          📋
        </div>
        <div>
          <h2 className="font-display font-bold text-white text-lg">Player Statistics</h2>
          <p className="text-xs text-slate-500">7 batting features • all required</p>
        </div>
      </div>

      {FIELDS.map((field) => {
        const val = stats[field.key]
        const numVal = val === '' ? 0 : Number(val)
        const pct = Math.min(100, (numVal / field.max) * 100)

        return (
          <div key={field.key} className="group">
            {/* Label row */}
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor={`input-${field.key}`}
                className="flex items-center gap-1.5 text-sm font-medium text-slate-300"
              >
                <span>{field.icon}</span>
                <span>{field.label}</span>
                {field.important && (
                  <span className="text-xs px-1.5 py-0.5 rounded-md bg-brand-500/15 text-brand-400 border border-brand-500/20 font-semibold">
                    KEY
                  </span>
                )}
              </label>
              <input
                id={`input-${field.key}`}
                type="number"
                min={field.min}
                max={field.max}
                step={field.step}
                value={val}
                placeholder="0"
                onChange={e => handleChange(field.key, e.target.value)}
                className={`stat-input w-24 text-right font-mono text-sm ${
                  errors[field.key] ? 'border-red-500/60 focus:border-red-400' : ''
                }`}
              />
            </div>

            {/* Slider */}
            <div className="relative">
              <input
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={numVal || 0}
                onChange={e => handleChange(field.key, e.target.value)}
                style={{
                  background: `linear-gradient(90deg, #0ea5e9 ${pct}%, #243558 ${pct}%)`
                }}
                className="w-full"
              />
            </div>

            {/* Hint / Error */}
            {errors[field.key] ? (
              <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                <span>⚠️</span> {errors[field.key]}
              </p>
            ) : (
              <p className="text-xs text-slate-600 mt-1 group-hover:text-slate-500 transition-colors">
                {field.hint}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
