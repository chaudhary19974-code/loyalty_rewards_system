'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Stats {
  totalCodes: number
  usedCodes: number
  totalCustomers: number
  totalPointsIssued: number
  recentScans: RecentScan[]
}

interface RecentScan {
  id: string
  uniqueCode: string
  usedAt: string | null
  pointsEarned: number
  user: { email: string; name: string | null }
  batch: { product: { name: string } }
}

const statCards = (s: Stats) => [
  { label: 'Total codes', value: s.totalCodes.toLocaleString() },
  { label: 'Codes scanned', value: s.usedCodes.toLocaleString() },
  { label: 'Customers', value: s.totalCustomers.toLocaleString() },
  { label: 'Points issued', value: s.totalPointsIssued.toLocaleString() },
]

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/admin/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/admin/stats')
        .then((r) => r.json())
        .then((data) => { setStats(data); setLoading(false) })
    }
  }, [status])

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-sm text-slate-400">Loading dashboard...</p>
      </div>
    )
  }

  const scanRate = stats.totalCodes > 0
    ? Math.round((stats.usedCodes / stats.totalCodes) * 100)
    : 0

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">Overview of your loyalty programme</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards(stats).map((card) => (
          <div key={card.label} className="stat-card">
            <p className="text-xs font-semibold text-slate-400 mb-1">{card.label}</p>
            <p className="font-display text-2xl font-bold text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Scan rate bar */}
      <div className="card mb-8">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-slate-700">Scan rate</p>
          <p className="text-sm font-bold text-indigo-600">{scanRate}%</p>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${scanRate}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-2">{stats.usedCodes} of {stats.totalCodes} codes scanned</p>
      </div>

      {/* Recent scans */}
      <div className="card">
        <h2 className="font-display font-semibold text-slate-900 mb-4">Recent scans</h2>
        {stats.recentScans.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No scans yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="table-th">Code</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Product</th>
                  <th className="table-th">Points</th>
                  <th className="table-th">When</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentScans.map((scan) => (
                  <tr key={scan.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="table-td font-mono text-xs text-slate-500">{scan.uniqueCode}</td>
                    <td className="table-td">
                      <p className="font-medium text-slate-800">{scan.user.name ?? '—'}</p>
                      <p className="text-xs text-slate-400">{scan.user.email}</p>
                    </td>
                    <td className="table-td text-slate-600">{scan.batch.product.name}</td>
                    <td className="table-td">
                      <span className="badge-indigo">+{scan.pointsEarned}</span>
                    </td>
                    <td className="table-td text-slate-400 text-xs whitespace-nowrap">
                      {scan.usedAt
                        ? new Date(scan.usedAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                          })
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
