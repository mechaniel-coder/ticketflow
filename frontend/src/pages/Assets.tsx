import { useEffect, useState } from 'react'
import { api } from '../api/client'

interface Asset {
  id: string; name: string; asset_type: string; status: string
  manufacturer: string | null; model: string | null; serial_number: string | null
  warranty_expiry: string | null
}

const STATUS_COLOR: Record<string, string> = {
  active:    'bg-green-900 text-green-300',
  in_repair: 'bg-yellow-900 text-yellow-300',
  retired:   'bg-slate-800 text-slate-500',
  storage:   'bg-blue-900 text-blue-300',
}

export default function Assets() {
  const [assets, setAssets]   = useState<Asset[]>([])
  const [search, setSearch]   = useState('')

  useEffect(() => {
    api.assets.list().then((a) => setAssets(a as Asset[])).catch(console.error)
  }, [])

  const filtered = assets.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      (a.serial_number ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-blue-400 tracking-wide">// ASSETS</h1>
        <input
          placeholder="Search name or serial…" value={search} onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-white rounded px-3 py-1.5 text-sm focus:outline-none focus:border-blue-500 w-64"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-slate-800 rounded overflow-hidden">
          <thead className="bg-slate-900 text-slate-500 text-xs tracking-widest">
            <tr>
              {['NAME', 'TYPE', 'MANUFACTURER / MODEL', 'SERIAL', 'STATUS', 'WARRANTY'].map((h) => (
                <th key={h} className="text-left px-4 py-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-t border-slate-800 hover:bg-slate-900 transition-colors">
                <td className="px-4 py-2 text-white">{a.name}</td>
                <td className="px-4 py-2 text-slate-400">{a.asset_type}</td>
                <td className="px-4 py-2 text-slate-400">{[a.manufacturer, a.model].filter(Boolean).join(' ') || '—'}</td>
                <td className="px-4 py-2 text-slate-600 font-mono text-xs">{a.serial_number ?? '—'}</td>
                <td className="px-4 py-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLOR[a.status] ?? ''}`}>{a.status}</span>
                </td>
                <td className="px-4 py-2 text-slate-600 text-xs">{a.warranty_expiry ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && <p className="text-slate-700 text-sm">No assets found.</p>}
    </div>
  )
}
