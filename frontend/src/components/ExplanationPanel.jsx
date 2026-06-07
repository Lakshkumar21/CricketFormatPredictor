// Rule-based layman explanation engine
// Logic derived from report: SR→T20, Avg→Test, Balanced→ODI
function generateLaymanExplanation(result, stats) {
  const fmt = result.predicted_format
  const sr = Number(stats.strike_rate)
  const avg = Number(stats.batting_average)
  const matches = Number(stats.matches)
  const runs = Number(stats.runs)

  const explanations = {
    T20: {
      summary: `This player is built for the fast-paced T20 format! 🚀`,
      points: [
        sr > 140
          ? `🔥 Explosive strike rate of ${sr.toFixed(1)} — they score much faster than average (ideal T20: 130+)`
          : `⚡ Strike rate of ${sr.toFixed(1)} shows aggressive scoring that suits T20 cricket`,
        avg < 35
          ? `🎯 Lower average (${avg.toFixed(1)}) suggests a risk-taking, attacking approach typical in T20s`
          : `✅ Decent average of ${avg.toFixed(1)} makes them a reliable T20 middle-order option`,
        `📱 T20 cricket rewards players who score quickly and take risks — this player's stats match that perfectly`,
        `🏟️ Think of them like Rohit Sharma or Andre Russell in the powerplay — maximum impact, minimum balls`
      ]
    },
    Test: {
      summary: `This player has the patience and technique for Test cricket! 🏆`,
      points: [
        avg > 40
          ? `📊 High batting average of ${avg.toFixed(1)} — they don't get out easily (Test ideal: 40+)`
          : `🛡️ Their consistency suggests defensive solidity needed for 5-day Test matches`,
        sr < 65
          ? `⏳ Low strike rate of ${sr.toFixed(1)} shows they play cautiously and build long innings — exactly Test-style`
          : `⚖️ Their controlled approach suits the patient game of Test cricket`,
        `🎓 Test cricket is about surviving 5 days, building partnerships, and wearing down bowlers`,
        `👑 Think legends like Rahul Dravid or Steve Smith — technique over power, patience over aggression`
      ]
    },
    ODI: {
      summary: `This player is the complete package — an ODI specialist! 🎯`,
      points: [
        `⚖️ Balanced strike rate (${sr.toFixed(1)}) and average (${avg.toFixed(1)}) — ODI cricket needs BOTH aggression AND stability`,
        `🔄 They can play anchor when needed, then accelerate in the death overs — classic 50-over cricket`,
        `📈 ${matches} matches suggest experience across different match situations`,
        `🌟 Think MS Dhoni or Virat Kohli — adapt to what the team needs at any point in 50 overs`
      ]
    }
  }

  return explanations[fmt]
}

// Feature importance scores (from report / RF model)
const FEATURE_IMPORTANCE = [
  { name: 'Strike Rate', key: 'strike_rate', importance: 0.45, icon: '⚡', fmt_signal: 'T20 → High, Test → Low' },
  { name: 'Batting Average', key: 'batting_average', importance: 0.25, icon: '📊', fmt_signal: 'Test → High, T20 → Low' },
  { name: 'Total Runs', key: 'runs', importance: 0.12, icon: '🏃', fmt_signal: 'Test → Very High' },
  { name: 'Matches Played', key: 'matches', importance: 0.08, icon: '🗓️', fmt_signal: 'Indicates experience' },
  { name: 'Fifties', key: 'fifties', importance: 0.05, icon: '🏅', fmt_signal: 'ODI → High count' },
  { name: 'Centuries', key: 'centuries', importance: 0.03, icon: '💯', fmt_signal: 'Test → High, T20 → Rare' },
  { name: 'Ducks', key: 'ducks', importance: 0.02, icon: '🦆', fmt_signal: 'Aggressive formats' }
]

// Feature-level reasoning card
function FeatureCard({ feature, statValue, fmt }) {
  const val = Number(statValue) || 0
  const pct = Math.min(100, (feature.importance / 0.45) * 100)

  // Generate per-feature verdict
  const getVerdict = () => {
    if (feature.key === 'strike_rate') {
      if (val > 130) return { label: 'T20 Level', color: '#ec4899' }
      if (val > 80) return { label: 'ODI Range', color: '#22c55e' }
      return { label: 'Test Range', color: '#f59e0b' }
    }
    if (feature.key === 'batting_average') {
      if (val > 45) return { label: 'Test Level', color: '#f59e0b' }
      if (val > 30) return { label: 'ODI Range', color: '#22c55e' }
      return { label: 'T20 Range', color: '#ec4899' }
    }
    return null
  }

  const verdict = getVerdict()

  return (
    <div className="glass-subtle rounded-2xl p-4 flex items-start gap-4 hover:border-white/10 border border-transparent transition-all">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg flex-shrink-0">
        {feature.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white">{feature.name}</span>
            {verdict && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-md font-medium"
                style={{ background: `${verdict.color}22`, color: verdict.color, border: `1px solid ${verdict.color}44` }}
              >
                {verdict.label}
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500 font-mono">{(feature.importance * 100).toFixed(0)}% weight</span>
        </div>

        {/* Importance bar */}
        <div className="h-1.5 bg-white/5 rounded-full mb-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="text-xs text-slate-500">{feature.fmt_signal}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="text-lg font-bold font-mono text-white">{val.toLocaleString()}</div>
        <div className="text-xs text-slate-600">your stat</div>
      </div>
    </div>
  )
}

export default function ExplanationPanel({ result, stats }) {
  const { summary, points } = generateLaymanExplanation(result, stats)
  const fmt = result.predicted_format

  const fmtColors = { Test: '#f59e0b', ODI: '#22c55e', T20: '#ec4899' }
  const color = fmtColors[fmt]

  return (
    <div className="space-y-6">

      {/* ── Section A: Layman Explanation ── */}
      <div className="glass rounded-3xl p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            💬
          </div>
          <div>
            <h3 className="font-display font-bold text-white">Simple Explanation</h3>
            <p className="text-xs text-slate-500">In plain English — no jargon</p>
          </div>
        </div>

        {/* Summary callout */}
        <div
          className="rounded-2xl p-4 mb-5 border"
          style={{ background: `${color}11`, borderColor: `${color}33` }}
        >
          <p className="text-base font-semibold text-white">{summary}</p>
        </div>

        {/* Bullet points */}
        <ul className="space-y-3">
          {points.map((point, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
              <span className="mt-0.5 text-base flex-shrink-0">{point.split(' ')[0]}</span>
              <span>{point.split(' ').slice(1).join(' ')}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Section B: Feature-Based Reasoning ── */}
      <div className="glass rounded-3xl p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-400">
            🔍
          </div>
          <div>
            <h3 className="font-display font-bold text-white">Feature Analysis</h3>
            <p className="text-xs text-slate-500">How each stat influenced the prediction</p>
          </div>
        </div>

        {/* Model reasoning text */}
        <div className="p-4 rounded-xl bg-white/3 border border-white/5 mb-5 text-sm text-slate-300 leading-relaxed">
          <span className="text-white font-semibold">Model insight: </span>
          {result.format_reasoning}
        </div>

        {/* Feature cards */}
        <div className="space-y-3">
          {FEATURE_IMPORTANCE.map((feature) => (
            <FeatureCard
              key={feature.key}
              feature={feature}
              statValue={stats[feature.key]}
              fmt={fmt}
            />
          ))}
        </div>

        {/* Rule-based legend */}
        <div className="mt-5 pt-5 border-t border-white/5">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Format DNA Rules (from report)</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { fmt: 'Test', signal: 'High Avg, Low SR', color: '#f59e0b', icon: '🏆' },
              { fmt: 'ODI', signal: 'Balanced Avg & SR', color: '#22c55e', icon: '🎯' },
              { fmt: 'T20', signal: 'High SR, Lower Avg', color: '#ec4899', icon: '⚡' }
            ].map(({ fmt: f, signal, color: c, icon }) => (
              <div
                key={f}
                className="rounded-xl p-3 text-center border"
                style={{ background: `${c}11`, borderColor: `${c}33` }}
              >
                <div className="text-xl mb-1">{icon}</div>
                <div className="text-xs font-bold" style={{ color: c }}>{f}</div>
                <div className="text-xs text-slate-500 mt-0.5 leading-tight">{signal}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
