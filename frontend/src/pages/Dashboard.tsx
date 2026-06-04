import { useEffect, useState } from 'react'
import { api } from '../api/client'

interface Ticket { id: string; title: string; status: string; priority: string; created_at: string }
interface Asset  { id: string; name: string; status: string; asset_type: string }

const PRIORITY_COLOR: Record<string, string> = {
  p1_critical: 'text-red-400',
  p2_high:     'text-orange-400',
  p3_medium:   'text-yellow-400',
  p4_low:      'text-slate-400',
}

export default function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [assets, setAssets]   = useState<Asset[]>([])

  useEffect(() => {
    api.tickets.list().then((t) => setTickets(t as Ticket[])).catch(console.error)
    api.assets.list().then((a) => setAssets(a as Asset[])).catch(console.error)
  }, [])

  const open       = tickets.filter((t) => t.status === 'open').length
  const inProgress = tickets.filter((t) => t.status === 'in_progress').length
  const critical   = tickets.filter((t) => t.priority === 'p1_critical').length

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-blue-400 tracking-wide">// DASHBOARD</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'OPEN TICKETS',    value: open,       color: 'text-blue-400'   },
          { label: 'IN PROGRESS',     value: inProgress, color: 'text-yellow-400' },
          { label: 'P1 CRITICAL',     value: critical,   color: 'text-red-400'    },
          { label: 'TOTAL ASSETS',    value: assets.length, color: 'text-green-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="border border-slate-800 bg-slate-900 rounded-lg p-4">
            <p className="text-slate-600 text-xs tracking-widest">{label}</p>
            <p className={`${color} text-3xl font-bold font-mono mt-1`}>{value}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-sm text-slate-500 tracking-widest mb-3">RECENT TICKETS</h2>
        <div className="space-y-2">
          {tickets.slice(0, 8).map((t) => (
            <div key={t.id} className="flex items-center justify-between border border-slate-800 bg-slate-900 rounded px-4 py-2">
              <span className="text-sm text-white truncate max-w-xs">{t.title}</span>
              <div className="flex items-center gap-3 text-xs shrink-0">
                <span className={PRIORITY_COLOR[t.priority] ?? 'text-slate-400'}>{t.priority.toUpperCase()}</span>
                <span className="text-slate-600">{t.status.replace('_', ' ')}</span>
              </div>
            </div>
          ))}
          {tickets.length === 0 && <p className="text-slate-700 text-sm">No tickets yet.</p>}
        </div>
      </div>
    </div>
  )
}
