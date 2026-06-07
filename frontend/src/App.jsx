import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import ProjectInfo from './components/ProjectInfo'
import VisualizationPanel from './components/VisualizationPanel'

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-500 flex items-center justify-center text-lg font-black text-white shadow-lg group-hover:scale-110 transition-transform">
            🏏
          </div>
          <div>
            <div className="font-display font-bold text-white text-sm leading-none">Format DNA</div>
            <div className="text-xs text-slate-400 leading-none mt-0.5">Cricket AI</div>
          </div>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-brand-500/10 text-brand-400' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            🎯 Predictor
          </NavLink>
          <NavLink
            to="/visualizations"
            className={({ isActive }) =>
              `nav-link px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-brand-500/10 text-brand-400' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            📊 Insights
          </NavLink>
          <NavLink
            to="/project"
            className={({ isActive }) =>
              `nav-link px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-brand-500/10 text-brand-400' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            📘 About
          </NavLink>
        </div>

        {/* Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass-subtle text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow"></span>
          88.22% Accuracy
        </div>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface bg-grid">
        <Navbar />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/visualizations" element={<VisualizationPanel />} />
            <Route path="/project" element={<ProjectInfo />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
