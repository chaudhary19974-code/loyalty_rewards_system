'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface QrCode {
  id: string
  uniqueCode: string
  isUsed: boolean
  usedAt: string | null
  usedBy: { email: string; name: string | null } | null
  batch: {
    id: string
    pointsPerCode: number
    product: { name: string }
  }
}

export default function AdminCodesPage() {
  const { status } = useSession()
  const router = useRouter()
  const [codes, setCodes] = useState<QrCode[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [batchFilter, setBatchFilter] = useState('')
  const limit = 25

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/admin/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') loadCodes()
  }, [status, page, batchFilter])

  async function loadCodes() {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    if (batchFilter) params.set('batchId', batchFilter)
    const res = await fetch(`/api/admin/codes?${params}`)
    const data = await res.json()
    setCodes(data.codes ?? [])
    setTotal(data.total ?? 0)
    setLoading(false)
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-slate-900">QR Codes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Browse all individual codes across batches.</p>
      </div>

      {/* Filter */}
      <div className="card mb-6">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Filter by Batch ID</label>
            <input
              className="input-field"
              placeholder="Paste a batch ID..."
              value={batchFilter}
              onChange={(e) => { setBatchFilter(e.target.value); setPage(1) }}
            />
          </div>
          {batchFilter && (
            <button
              onClick={() => { setBatchFilter(''); setPage(1) }}
              className="btn-secondary text-sm"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Codes table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">
            {total.toLocaleString()} code{total !== 1 ? 's' : ''}
          </h2>
          <div className="text-xs text-slate-400">
            Page {page} of {totalPages || 1}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400 text-center py-8">Loading...</p>
        ) : codes.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No codes found.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="table-th">Code</th>
                    <th className="table-th">Product</th>
                    <th className="table-th">Points</th>
                    <th className="table-th">Status</th>
                    <th className="table-th">Used by</th>
                    <th className="table-th">Used at</th>
                  </tr>
                </thead>
                <tbody>
                  {codes.map((c) => (
                    <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="table-td font-mono text-xs text-slate-500">{c.uniqueCode}</td>
                      <td className="table-td text-slate-700">{c.batch.product.name}</td>
                      <td className="table-td">
                        <span className="badge-indigo">{c.batch.pointsPerCode} pts</span>
                      </td>
                      <td className="table-td">
                        {c.isUsed
                          ? <span className="badge-red">Used</span>
                          : <span className="badge-green">Available</span>}
                      </td>
                      <td className="table-td text-slate-500 text-xs">
                        {c.usedBy ? (
                          <span>{c.usedBy.name ?? c.usedBy.email}</span>
                        ) : '—'}
                      </td>
                      <td className="table-td text-slate-400 text-xs whitespace-nowrap">
                        {c.usedAt
                          ? new Date(c.usedAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                            })
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-slate-400">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
