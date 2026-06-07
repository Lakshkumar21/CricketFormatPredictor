const SECTIONS = [
  {
    id: 'problem',
    icon: '🎯',
    title: 'Problem Statement',
    color: '#0ea5e9',
    content: (
      <>
        <p className="text-slate-300 leading-relaxed">
          Cricket has evolved into three distinct formats — <strong className="text-white">Test</strong>, <strong className="text-white">ODI</strong>, and <strong className="text-white">T20</strong> — each demanding a unique
          physiological and technical skill-set.
        </p>
        <div className="mt-4 p-4 rounded-xl bg-brand-500/10 border border-brand-500/20">
          <p className="text-sm text-brand-300">
            <strong>Core Question:</strong> Can we quantitatively define a player's "Format DNA" using only their batting statistics
            — eliminating subjective selector bias?
          </p>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { fmt: 'Test', desc: 'Defensive resilience & high averages over 5 days', color: '#f59e0b', icon: '🏆' },
            { fmt: 'ODI', desc: '50-over balance of aggression and consistency', color: '#22c55e', icon: '🎯' },
            { fmt: 'T20', desc: 'Explosive strike rate and boundary hitting', color: '#ec4899', icon: '⚡' }
          ].map(({ fmt, desc, color, icon }) => (
            <div key={fmt} className="p-3 rounded-xl text-center border" style={{ background: `${color}11`, borderColor: `${color}33` }}>
              <div className="text-xl mb-1">{icon}</div>
              <div className="text-sm font-bold" style={{ color }}>{fmt}</div>
              <div className="text-xs text-slate-500 mt-1 leading-tight">{desc}</div>
            </div>
          ))}
        </div>
      </>
    )
  },
  {
    id: 'features',
    icon: '📋',
    title: 'Input Features Used',
    color: '#22c55e',
    content: (
      <>
        <p className="text-slate-400 text-sm mb-4">
          Exactly 7 batting performance features scraped from ESPN Cricinfo:
        </p>
        <div className="space-y-2">
          {[
            { name: 'Matches Played',   icon: '🗓️', key: 'Matches',    desc: 'Total international appearances',     weight: 8  },
            { name: 'Batting Average',  icon: '📊', key: 'Average',    desc: 'Runs per dismissal',                  weight: 25 },
            { name: 'Strike Rate',      icon: '⚡', key: 'StrikeRate', desc: '#1 most important feature (45%)',      weight: 45, star: true },
            { name: 'Centuries (100s)', icon: '💯', key: 'Centuries',  desc: 'Scores of 100 or more',               weight: 3  },
            { name: 'Fifties (50s)',    icon: '🏅', key: 'Fifties',    desc: 'Scores between 50 and 99',            weight: 5  },
            { name: 'Ducks (0s)',       icon: '🦆', key: 'Ducks',      desc: 'Dismissals for zero runs',            weight: 2  },
            { name: 'Total Runs',       icon: '🏃', key: 'Runs',       desc: 'Career total runs accumulated',       weight: 12 }
          ].map(({ name, icon, key, desc, weight, star }) => (
            <div key={key} className={`flex items-center gap-4 p-3 rounded-xl ${star ? 'bg-pink-500/10 border border-pink-500/25' : 'bg-white/3 border border-white/5'}`}>
              <span className="text-lg flex-shrink-0">{icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">{name}</span>
                  {star && <span className="text-xs px-1.5 py-0.5 rounded bg-pink-500/25 text-pink-300 border border-pink-500/30 font-bold">KEY</span>}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
              </div>
              <div className="text-xs font-mono text-slate-500 flex-shrink-0">{weight}%</div>
            </div>
          ))}
        </div>
      </>
    )
  },
  {
    id: 'cleaning',
    icon: '🧹',
    title: 'Data Cleaning & Preprocessing',
    color: '#0ea5e9',
    content: (
      <>
        <p className="text-slate-400 text-sm mb-4">
          Raw data from ESPN Cricinfo required significant refinement before training could begin:
        </p>
        <div className="space-y-4">
          {[
            {
              title: 'Missing Value Imputation',
              icon: '🩹',
              desc: 'Players with zero appearances in a specific format had "NaN" stats. We imputed 0 for Strike Rate and Average to ensure the feature vectors remained mathematically consistent.'
            },
            {
              title: 'Multi-Format Aggregation',
              icon: '🏗️',
              desc: 'Our model requires a single 7-feature input per player. We aggregated career stats by taking the maximum for counts (Matches, Runs) and computing weighted means for rates (Avg, SR).'
            },
            {
              title: 'Threshold Filtering',
              icon: '🚿',
              desc: 'To remove "noise" from the dataset, we filtered out experimental players who had fewer than 2 total matches. This ensured the model focused on established player archetypes.'
            }
          ].map(({ title, icon, desc }) => (
            <div key={title} className="p-4 rounded-xl bg-white/3 border border-white/5 hover:border-white/10 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl">{icon}</span>
                <span className="text-sm font-bold text-white">{title}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </>
    )
  },
  {
    id: 'models',
    icon: '🤖',
    title: 'Models Used',
    color: '#6366f1',
    content: (
      <>
        <p className="text-slate-400 text-sm mb-4">Four classifiers were trained and benchmarked:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              name: 'K-Nearest Neighbors', short: 'k-NN', icon: '🔵', acc: '81.8%', color: '#6366f1',
              desc: "Simple distance-based classifier. Classifies a player based on the 7 nearest similar players in the training data. Uses k=7 neighbors."
            },
            {
              name: 'Support Vector Machine', short: 'SVM', icon: '🔴', acc: '84.5%', color: '#ef4444',
              desc: "Finds the optimal hyperplane separating formats in 7D space. Uses RBF kernel and balanced class weights to handle the Test class imbalance."
            },
            {
              name: 'Random Forest', short: 'RF', icon: '🟢', acc: '85.2%', color: '#22c55e',
              desc: "100 decision trees vote on format classification. Provides feature importance scores — confirmed Strike Rate as #1 predictor."
            },
            {
              name: 'Neural Network (MLP)', short: 'NN', icon: '🟡', acc: '86.5%', color: '#f59e0b',
              desc: "Multi-Layer Perceptron with hidden layers (64→32 neurons), ReLU activation, and Softmax output. Captures non-linear stat patterns."
            }
          ].map(({ name, short, icon, acc, color, desc }) => (
            <div key={short} className="glass-subtle rounded-2xl p-4 border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{icon}</span>
                  <div>
                    <div className="text-sm font-bold text-white">{short}</div>
                    <div className="text-xs text-slate-500">{name}</div>
                  </div>
                </div>
                <span className="text-sm font-bold font-mono" style={{ color }}>{acc}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </>
    )
  },
  {
    id: 'final-model',
    icon: '🏆',
    title: 'Final Production Model',
    color: '#f59e0b',
    content: (
      <>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 to-transparent border border-amber-500/25 mb-5">
          <div className="text-2xl font-black font-display text-white mb-1">
            Ensemble Voting Classifier
          </div>
          <div className="text-amber-400 text-sm font-semibold">Neural Network + SVM + Random Forest  •  Soft Voting</div>
          <div className="mt-3 text-sm text-slate-300 leading-relaxed">
            Combines the probability outputs (soft voting) of all three models and averages them.
            The format with the highest average probability wins — more robust than any single model.
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Accuracy', value: '88.22%', icon: '🎯', color: '#22c55e' },
            { label: 'Latency', value: '<0.1s', icon: '⚡', color: '#0ea5e9' },
            { label: 'Model Size', value: '~200 KB', icon: '💾', color: '#6366f1' }
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="glass-subtle rounded-xl p-4 text-center">
              <div className="text-xl mb-1">{icon}</div>
              <div className="text-xl font-black font-mono" style={{ color }}>{value}</div>
              <div className="text-xs text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
          <div className="flex -space-x-2">
            {['🟡', '🔴', '🟢'].map((e, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-surface-3 border border-white/10 flex items-center justify-center text-sm">{e}</div>
            ))}
          </div>
          <div className="text-sm text-slate-400">
            NN + SVM + RF → <strong className="text-white">Soft Vote</strong> → Final Format DNA 🧬
          </div>
        </div>
      </>
    )
  },
  {
    id: 'findings',
    icon: '🔍',
    title: 'Key Findings',
    color: '#ec4899',
    content: (
      <>
        <div className="space-y-3">
          {[
            { icon: '⚡', title: 'Strike Rate is the #1 Predictor', desc: 'At ~45% importance, SR alone can broadly separate T20 players from Test players. No other feature comes close.', color: '#ec4899' },
            { icon: '📊', title: 'Test Players Have High Averages', desc: 'Test specialists average 38+ compared to ~26 for T20 players. Survival across long innings is a measurable trait.', color: '#f59e0b' },
            { icon: '🎯', title: 'ODI DNA is a Hybrid Vector', desc: 'ODI players show balanced SR (70–95) and average (30–44) — a mathematical blend of Test stability and T20 aggression.', color: '#22c55e' },
            { icon: '🏆', title: '88.22% Ensemble Accuracy', desc: 'The VotingClassifier outperforms all individual models. Soft voting smooths out individual model biases.', color: '#6366f1' },
            { icon: '⚖️', title: '1.5× Weight for Test Matching', desc: 'Test matches are weighted 1.5× during labeling to respect the traditionalist format and prevent class imbalance.', color: '#0ea5e9' }
          ].map(({ icon, title, desc, color }) => (
            <div key={title} className="flex gap-4 p-4 rounded-xl glass-subtle border border-white/5 hover:border-white/10 transition-colors">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: `${color}22` }}>
                {icon}
              </div>
              <div>
                <div className="text-sm font-semibold text-white mb-1">{title}</div>
                <div className="text-xs text-slate-400 leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </>
    )
  },
  {
    id: 'advanced',
    icon: '🧠',
    title: 'Advanced Concepts',
    color: '#a78bfa',
    content: (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              icon: '⚖️', name: 'Class Weighting', color: '#6366f1',
              desc: "To handle the minority Test class, we applied 1.5× weights during labeling and model training. This ensures the model doesn't ignore Test players despite having fewer total samples."
            },
            {
              icon: '🔧', name: 'GridSearchCV Tuning', color: '#0ea5e9',
              desc: "5-fold cross-validation with GridSearchCV was applied to tune Random Forest hyperparameters (n_estimators, max_depth, min_samples_split) to squeeze out maximum accuracy."
            },
            {
              icon: '🔵', name: 'KMeans Clustering', color: '#22c55e',
              desc: "Unsupervised KMeans (k=7) was used to find natural player groupings in the data. Clusters revealed distinct archetypes like 'Aggressive Opener' and 'Lower-Order Blocker'."
            },
            {
              icon: '🎭', name: 'Format Defiers', color: '#f59e0b',
              desc: "Hybrid players (e.g., high-SR Test batters or high-Avg T20 anchors) are detected and flagged with special notes. Examples: an aggressive Test player or a stable T20 anchor."
            }
          ].map(({ icon, name, color, desc }) => (
            <div key={name} className="glass-subtle rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: `${color}22` }}>
                  {icon}
                </div>
                <span className="text-sm font-bold text-white">{name}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </>
    )
  }
]

export default function ProjectInfo() {
  return (
    <div className="px-4 py-10 max-w-5xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-subtle text-xs text-brand-400 font-medium mb-6 border border-brand-500/20">
          <span>📘</span> Academic Project Report
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black mb-4">
          Cricket Classification{' '}
          <span className="gradient-text">Using ML</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          A complete breakdown of the Format DNA project — from problem statement to ensemble model.
          Subject: Machine Learning
        </p>

        {/* Quick stats */}
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          {[
            { label: 'Players Scraped', value: '1,481+', icon: '👥' },
            { label: 'Accuracy', value: '88.22%', icon: '🎯' },
            { label: 'Models Trained', value: '4 + Ensemble', icon: '🤖' },
            { label: 'Features', value: '7 Batting Stats', icon: '📊' }
          ].map(({ label, value, icon }) => (
            <div key={label} className="glass-subtle rounded-2xl px-5 py-3 border border-white/5">
              <div className="text-base font-black text-white">{icon} {value}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* System Architecture */}
      <div className="glass rounded-3xl p-6 mb-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center">⚙️</div>
          <div>
            <h2 className="font-display font-bold text-white text-lg">System Architecture</h2>
            <p className="text-xs text-slate-500">End-to-end data flow</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
          {[
            { step: '1', label: 'ESPN Scraping', icon: '🌐' },
            { step: '2', label: 'Data Cleaning', icon: '🧹' },
            { step: '3', label: 'Weighted Labeling', icon: '⚖️' },
            { step: '4', label: 'StandardScaler', icon: '📐' },
            { step: '5', label: 'Ensemble Training', icon: '🤖' },
            { step: '6', label: 'DNA Classification', icon: '🧬' }
          ].map(({ step, label, icon }, i, arr) => (
            <div key={step} className="flex items-center gap-2">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl glass-subtle border border-brand-500/20 flex items-center justify-center text-lg">
                  {icon}
                </div>
                <div className="text-xs text-slate-500 mt-1 text-center w-20 leading-tight">{label}</div>
              </div>
              {i < arr.length - 1 && (
                <div className="text-slate-600 text-lg mb-4">→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Report Sections */}
      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <div key={section.id} className="glass rounded-3xl overflow-hidden animate-slide-up card-hover">
            {/* Section header */}
            <div
              className="px-6 py-4 flex items-center gap-3 border-b border-white/5"
              style={{ background: `${section.color}0d` }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: `${section.color}22`, border: `1px solid ${section.color}44` }}
              >
                {section.icon}
              </div>
              <h2 className="font-display font-bold text-white text-xl">{section.title}</h2>
            </div>
            <div className="p-6">
              {section.content}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-10 text-center text-slate-600 text-sm">
        <div className="glass-subtle rounded-2xl p-4 inline-block">
          Built with Python 3.12 • Scikit-Learn • FastAPI • React • Vite • Tailwind CSS
        </div>
      </div>
    </div>
  )
}
