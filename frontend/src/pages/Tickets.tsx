import { useEffect, useState } from 'react'
import { api } from '../api/client'

interface Ticket {
  id: string; title: string; description: string
  status: string; priority: string; created_at: string
}

const STATUSES  = ['open', 'in_progress', 'pending_customer', 'resolved', 'closed']
const PRIORITY_COLOR: Record<string, string> = {
  p1_critical: 'bg-red-900 text-red-300',
  p2_high:     'bg-orange-900 text-orange-300',
  p3_medium:   'bg-yellow-900 text-yellow-300',
  p4_low:      'bg-slate-800 text-slate-400',
}

export default function Tickets() {
  const [tickets, setTickets]     = useState<Ticket[]>([])
  const [filter, setFilter]       = useState('all')
  const [showForm, setShowForm]   = useState(false)
  const [title, setTitle]         = useState('')
  const [desc, setDesc]           = useState('')

  useEffect(() => {
    api.tickets.list().then((t) => setTickets(t as Ticket[])).catch(console.error)
  }, [])

  const filtered = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const created = await api.tickets.create({ title, description: desc })
    setTickets((prev) => [created as Ticket, ...prev])
    setTitle(''); setDesc(''); setShowForm(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-blue-400 tracking-wide">// TICKETS</h1>
        <button onClick={() => setShowForm((v) => !v)} className="bg-blue-600 hover:bg-blue-500 text-white text-sm rounded px-4 py-1.5 transition-colors">
          + New Ticket
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="border border-slate-700 bg-slate-900 rounded-lg p-4 space-y-3">
          <input
            placeholder="Title" required value={title} onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-white rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
          <textarea
            placeholder="Description" required value={desc} onChange={(e) => setDesc(e.target.value)} rows={3}
            className="w-full bg-slate-950 border border-slate-700 text-white rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
          />
          <div className="flex gap-2">
            <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-sm rounded px-4 py-1.5 transition-colors">Submit</button>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white text-sm transition-colors">Cancel</button>
          </div>
        </form>
      )}

      <div className="flex gap-2 flex-wrap">
        {['all', ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${filter === s ? 'border-blue-500 text-blue-400 bg-blue-950' : 'border-slate-700 text-slate-500 hover:border-slate-500'}`}
          >
            {s.replace('_', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((t) => (
          <div key={t.id} className="border border-slate-800 bg-slate-900 rounded-lg px-4 py-3 flex items-start justify-between gap-4">
            <div>
              <p className="text-white text-sm font-medium">{t.title}</p>
              <p className="text-slate-600 text-xs mt-1 line-clamp-1">{t.description}</p>
            </div>
            <div className="flex items-center gap-2 text-xs shrink-0">
              <span className={`px-2 py-0.5 rounded-full ${PRIORITY_COLOR[t.priority] ?? ''}`}>{t.priority.replace('_', ' ')}</span>
              <span className="text-slate-600">{t.status.replace('_', ' ')}</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-slate-700 text-sm">No tickets match this filter.</p>}
      </div>
    </div>
  )
}
