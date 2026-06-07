import { useState, useRef } from 'react'
import PredictionResult from './PredictionResult'
import ExplanationPanel from './ExplanationPanel'
import CareerAggregator from './CareerAggregator'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState(null)
  const resultRef = useRef(null)

  const handlePredict = async (aggregatedStats) => {
    setStats(aggregatedStats)
    setApiError(null)
    setLoading(true)
    setResult(null)

    try {
      const payload = {
        matches: Number(aggregatedStats.matches),
        batting_average: Number(aggregatedStats.batting_average),
        strike_rate: Number(aggregatedStats.strike_rate),
        centuries: Number(aggregatedStats.centuries),
        fifties: Number(aggregatedStats.fifties),
        ducks: Number(aggregatedStats.ducks),
        runs: Number(aggregatedStats.runs)
      }

      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || `Server error: ${res.status}`)
      }

      const data = await res.json()
      setResult(data)

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 300)
    } catch (err) {
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto">

      {/* ── Hero Header ── */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-subtle text-xs text-brand-400 font-medium mb-6 border border-brand-500/20">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse"></span>
          Ensemble AI • MLP + SVM + Random Forest
        </div>
        <h1 className="font-display text-5xl sm:text-6xl font-black mb-4 leading-tight">
          Discover Your{' '}
          <span className="gradient-text">Format DNA</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
          Enter a player's per-format career stats and our ensemble AI will classify
          their primary cricket format with <strong className="text-white">88%+ accuracy</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">

        {/* ── Left: Career Aggregator ── */}
        <div className="xl:col-span-2 animate-slide-up">
          <CareerAggregator
            onPredict={handlePredict}
            loading={loading}
          />

          {/* API Error */}
          {apiError && (
            <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in">
              <span className="font-semibold">⚠️ Error: </span>{apiError}
              <p className="mt-1 text-red-500/70 text-xs">
                Make sure the backend is running: <code>uvicorn backend.main:app --reload</code>
              </p>
            </div>
          )}
        </div>

        {/* ── Right: Results ── */}
        <div className="xl:col-span-3" ref={resultRef}>
          {!result && !loading && (
            <div className="glass rounded-3xl p-12 text-center h-full flex flex-col items-center justify-center min-h-[400px]">
              <div className="text-6xl mb-6 animate-bounce-subtle">🏏</div>
              <h3 className="text-xl font-semibold text-slate-300 mb-2">Ready to Predict</h3>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Enter Test, ODI, and T20 stats on the left, click <strong className="text-brand-400">Aggregate</strong>, then <strong className="text-brand-400">Predict Format DNA</strong>.
              </p>
            </div>
          )}

          {loading && (
            <div className="glass rounded-3xl p-12 text-center h-full flex flex-col items-center justify-center min-h-[400px]">
              <div className="relative mb-8">
                <div className="w-20 h-20 rounded-full border-2 border-brand-500/20 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full border-2 border-transparent border-t-brand-400 animate-spin"></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-2xl">🔬</div>
              </div>
              <div className="text-white font-semibold text-lg mb-2">Analyzing batting DNA...</div>
              <p className="text-slate-500 text-sm">Ensemble model processing stats</p>
            </div>
          )}

          {result && stats && (
            <div className="space-y-6 animate-slide-up">
              <PredictionResult result={result} stats={stats} />
              <ExplanationPanel result={result} stats={stats} />
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
