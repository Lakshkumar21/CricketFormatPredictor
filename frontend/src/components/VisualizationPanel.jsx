import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  Cell, Legend
} from 'recharts'

// Static feature importance from report / RF model
const IMPORTANCE_DATA = [
  { name: 'Strike Rate',    value: 45, color: '#ec4899' },
  { name: 'Avg',            value: 25, color: '#6366f1' },
  { name: 'Total Runs',     value: 12, color: '#0ea5e9' },
  { name: 'Matches',        value: 8,  color: '#22c55e' },
  { name: 'Fifties',        value: 5,  color: '#f59e0b' },
  { name: 'Centuries',      value: 3,  color: '#a78bfa' },
  { name: 'Ducks',          value: 2,  color: '#94a3b8' }
]

// Format archetype profiles for radar
const FORMAT_PROFILES = [
  { subject: 'Matches',     Test: 80, ODI: 70, T20: 50 },
  { subject: 'Average',     Test: 90, ODI: 65, T20: 40 },
  { subject: 'Strike Rate', Test: 25, ODI: 50, T20: 90 },
  { subject: 'Centuries',   Test: 85, ODI: 60, T20: 20 },
  { subject: 'Fifties',     Test: 75, ODI: 80, T20: 55 },
  { subject: 'Ducks',       Test: 50, ODI: 45, T20: 60 },
  { subject: 'Runs',        Test: 90, ODI: 75, T20: 50 }
]

// SR distribution insight data (approximate from report/data)
const SR_DISTRIBUTION = [
  { format: 'Test', q1: 40, median: 53, q3: 68, icon: '🏆', color: '#f59e0b' },
  { format: 'ODI',  q1: 68, median: 84, q3: 96, icon: '🎯', color: '#22c55e' },
  { format: 'T20',  q1: 110, median: 130, q3: 155, icon: '⚡', color: '#ec4899' }
]

const AVG_DISTRIBUTION = [
  { format: 'Test', q1: 28, median: 38, q3: 51, icon: '🏆', color: '#f59e0b' },
  { format: 'ODI',  q1: 24, median: 34, q3: 44, icon: '🎯', color: '#22c55e' },
  { format: 'T20',  q1: 18, median: 26, q3: 34, icon: '⚡', color: '#ec4899' }
]

// Model accuracy comparison
const MODEL_ACCURACY = [
  { name: 'k-NN',            acc: 81.8, color: '#6366f1' },
  { name: 'SVM',             acc: 84.5, color: '#0ea5e9' },
  { name: 'Random Forest',   acc: 85.2, color: '#22c55e' },
  { name: 'Neural Network',  acc: 86.5, color: '#f59e0b' },
  { name: 'Ensemble (Ours)', acc: 88.2, color: '#ec4899' }
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass rounded-xl p-3 border border-white/10 text-sm">
        <p className="text-white font-semibold mb-1">{label || payload[0]?.name}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || p.fill }}>
            {p.name}: <strong>{p.value}%</strong>
          </p>
        ))}
      </div>
    )
  }
  return null
}

function SectionHeader({ icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-9 h-9 rounded-xl bg-brand-500/20 flex items-center justify-center text-lg">
        {icon}
      </div>
      <div>
        <h2 className="font-display font-bold text-white text-lg">{title}</h2>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  )
}

export default function VisualizationPanel() {
  return (
    <div className="px-4 py-10 max-w-7xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-subtle text-xs text-brand-400 font-medium mb-6 border border-brand-500/20">
          <span>📊</span> Data-driven insights
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black mb-4">
          Format <span className="gradient-text">Insights</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          Visual breakdowns of what separates Test, ODI, and T20 players based on the training data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ── Feature Importance ── */}
        <div className="glass rounded-3xl p-6 animate-slide-up card-hover">
          <SectionHeader icon="🎯" title="Feature Importance" subtitle="What defines each format? (Random Forest)" />
          <div className="mb-4 p-3 rounded-xl bg-pink-500/10 border border-pink-500/20 text-sm text-pink-300">
            ⚡ <strong>Strike Rate</strong> dominates at 45% — the single biggest predictor of T20 DNA
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={IMPORTANCE_DATA} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" domain={[0, 50]} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => `${v}%`} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={80} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {IMPORTANCE_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Model Accuracy Comparison ── */}
        <div className="glass rounded-3xl p-6 animate-slide-up card-hover">
          <SectionHeader icon="🏅" title="Model Accuracy Comparison" subtitle="How each model performs on test data" />
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-300">
            🏆 <strong>Ensemble Voting</strong> outperforms all individual models at <strong>88.22%</strong>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MODEL_ACCURACY} margin={{ bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} angle={-15} textAnchor="end" />
                <YAxis domain={[75, 92]} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => `${v}%`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="acc" radius={[4, 4, 0, 0]}>
                  {MODEL_ACCURACY.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Strike Rate Distribution ── */}
        <div className="glass rounded-3xl p-6 animate-slide-up card-hover">
          <SectionHeader icon="⚡" title="Strike Rate by Format" subtitle="Distribution of SR across formats" />
          <div className="space-y-4 mt-2">
            {SR_DISTRIBUTION.map(({ format, q1, median, q3, icon, color }) => (
              <div key={format} className="flex items-center gap-4">
                <div className="w-16 flex-shrink-0 flex items-center gap-1.5">
                  <span>{icon}</span>
                  <span className="text-sm font-bold" style={{ color }}>{format}</span>
                </div>
                <div className="flex-1 relative h-8 bg-white/4 rounded-lg overflow-hidden">
                  {/* IQR box */}
                  <div
                    className="absolute top-1 bottom-1 rounded"
                    style={{
                      left: `${(q1 / 200) * 100}%`,
                      width: `${((q3 - q1) / 200) * 100}%`,
                      background: `${color}33`,
                      border: `1px solid ${color}66`
                    }}
                  />
                  {/* Median line */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5"
                    style={{ left: `${(median / 200) * 100}%`, background: color }}
                  />
                </div>
                <div className="text-xs text-slate-500 flex-shrink-0 font-mono w-28 text-right">
                  {q1}–{median}–{q3}
                </div>
              </div>
            ))}
            <div className="flex justify-between text-xs text-slate-600 px-16 mt-1">
              <span>0</span><span>50</span><span>100</span><span>150</span><span>200</span>
            </div>
            <p className="text-xs text-slate-500 text-center">Strike Rate axis → (Q1 | Median | Q3)</p>
          </div>
        </div>

        {/* ── Average Distribution ── */}
        <div className="glass rounded-3xl p-6 animate-slide-up card-hover">
          <SectionHeader icon="📊" title="Batting Average by Format" subtitle="How averages differ across formats" />
          <div className="space-y-4 mt-2">
            {AVG_DISTRIBUTION.map(({ format, q1, median, q3, icon, color }) => (
              <div key={format} className="flex items-center gap-4">
                <div className="w-16 flex-shrink-0 flex items-center gap-1.5">
                  <span>{icon}</span>
                  <span className="text-sm font-bold" style={{ color }}>{format}</span>
                </div>
                <div className="flex-1 relative h-8 bg-white/4 rounded-lg overflow-hidden">
                  <div
                    className="absolute top-1 bottom-1 rounded"
                    style={{
                      left:  `${(q1 / 70) * 100}%`,
                      width: `${((q3 - q1) / 70) * 100}%`,
                      background: `${color}33`,
                      border: `1px solid ${color}66`
                    }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5"
                    style={{ left: `${(median / 70) * 100}%`, background: color }}
                  />
                </div>
                <div className="text-xs text-slate-500 flex-shrink-0 font-mono w-28 text-right">
                  {q1}–{median}–{q3}
                </div>
              </div>
            ))}
            <div className="flex justify-between text-xs text-slate-600 px-16 mt-1">
              <span>0</span><span>17</span><span>35</span><span>52</span><span>70</span>
            </div>
            <p className="text-xs text-slate-500 text-center">Average axis → (Q1 | Median | Q3)</p>
          </div>
        </div>

        {/* ── Format Archetype Radar ── */}
        <div className="glass rounded-3xl p-6 lg:col-span-2 animate-slide-up card-hover">
          <SectionHeader icon="🕸️" title="Format Archetype Profiles" subtitle="Ideal stat profile for each cricket format (normalized 0–100)" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={FORMAT_PROFILES}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Radar name="Test" dataKey="Test" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="ODI"  dataKey="ODI"  stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="T20"  dataKey="T20"  stroke="#ec4899" fill="#ec4899" fillOpacity={0.15} strokeWidth={2} />
                <Legend
                  formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '12px' }}>{value}</span>}
                />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            {[
              { fmt: 'Test', desc: 'High Average + High Runs + Low SR', color: '#f59e0b', icon: '🏆' },
              { fmt: 'ODI',  desc: 'Balanced Average & Strike Rate', color: '#22c55e', icon: '🎯' },
              { fmt: 'T20',  desc: 'Max Strike Rate + Lower Average', color: '#ec4899', icon: '⚡' }
            ].map(({ fmt, desc, color, icon }) => (
              <div key={fmt} className="text-center p-3 rounded-xl" style={{ background: `${color}11`, border: `1px solid ${color}33` }}>
                <div className="text-2xl mb-1">{icon}</div>
                <div className="text-sm font-bold mb-1" style={{ color }}>{fmt}</div>
                <div className="text-xs text-slate-500">{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Model Performance (ROC-AUC) ── */}
        <div className="glass rounded-3xl p-6 lg:col-span-2 animate-slide-up card-hover">
          <SectionHeader icon="📈" title="Model Performance (ROC-AUC)" subtitle="Determining format classification quality" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-sm text-indigo-300">
                🚀 <strong>AUC Scores:</strong> The model shows near-perfect classification for Test players (0.97) and high reliability for T20 (0.96) and ODI (0.93) classes.
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                The ROC (Receiver Operating Characteristic) curve highlights the "True Positive Rate" vs "False Positive Rate". 
                The closer the curve is to the top-left corner, the more accurate the model is at separating cricket formats.
              </p>
              <div className="space-y-2">
                {[
                  { label: 'Test Class AUC', val: '0.97', color: '#22c55e' },
                  { label: 'T20 Class AUC', val: '0.96', color: '#ec4899' },
                  { label: 'ODI Class AUC', val: '0.93', color: '#0ea5e9' }
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-xs font-semibold text-slate-300">{s.label}</span>
                    <span className="text-xs font-bold font-mono" style={{ color: s.color }}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 group">
              <img 
                src="/assets/roc_auc.png" 
                alt="ROC-AUC Curve Analysis" 
                className="w-full h-auto transform group-hover:scale-105 transition-transform duration-700" 
              />
            </div>
          </div>
        </div>

        {/* ── Dataset Stats ── */}
        <div className="glass rounded-3xl p-6 lg:col-span-2 animate-slide-up">
          <SectionHeader icon="📦" title="Dataset Overview" subtitle="Training data from ESPN Cricinfo scraping" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Players', value: '1,481', icon: '👥', color: '#0ea5e9' },
              { label: 'ODI Players', value: '725', icon: '🎯', color: '#22c55e' },
              { label: 'T20 Players', value: '692', icon: '⚡', color: '#ec4899' },
              { label: 'Test Players', value: '64', icon: '🏆', color: '#f59e0b' }
            ].map(({ label, value, icon, color }) => (
              <div key={label} className="glass-subtle rounded-2xl p-4 text-center">
                <div className="text-2xl mb-2">{icon}</div>
                <div className="text-2xl font-black font-display" style={{ color }}>{value}</div>
                <div className="text-xs text-slate-500 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
