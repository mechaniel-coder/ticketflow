import { NavLink, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Tickets from './pages/Tickets'
import Assets from './pages/Assets'

export default function App() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  if (!user) return <Login />

  const nav = 'text-sm px-3 py-1 rounded transition-colors hover:bg-slate-700'
  const active = 'bg-slate-700 text-white'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold tracking-widest text-blue-400">TICKETFLOW</span>
          <nav className="flex gap-1">
            <NavLink to="/" end className={({ isActive }) => `${nav} ${isActive ? active : 'text-slate-400'}`}>Dashboard</NavLink>
            <NavLink to="/tickets"  className={({ isActive }) => `${nav} ${isActive ? active : 'text-slate-400'}`}>Tickets</NavLink>
            <NavLink to="/assets"   className={({ isActive }) => `${nav} ${isActive ? active : 'text-slate-400'}`}>Assets</NavLink>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span>{user.full_name}</span>
          <span className="text-xs bg-blue-900 text-blue-300 px-2 py-0.5 rounded-full uppercase">{user.role}</span>
          <button onClick={logout} className="text-slate-500 hover:text-white transition-colors">Sign out</button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        <Routes>
          <Route path="/"        element={<Dashboard />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/assets"  element={<Assets />} />
          <Route path="*"        element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
