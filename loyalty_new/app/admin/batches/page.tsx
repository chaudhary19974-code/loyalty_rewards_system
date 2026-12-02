'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Product { id: string; name: string }
interface Batch {
  id: string
  productId: string
  pointsPerCode: number
  totalCodes: number
  isActive: boolean
  createdAt: string
  greetingMsg: string
  product: { name: string }
  _count: { codes: number }
}

export default function AdminBatchesPage() {
  const { status } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  const [form, setForm] = useState({
    productId: '',
    quantity: '20',
    pointsPerCode: '10',
    greetingMsg: 'Thanks for your purchase. Scan this code to earn loyalty points.',
  })

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/admin/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      loadBatches()
      fetch('/api/admin/products')
        .then((r) => r.json())
        .then((d) => setProducts(d.products?.filter((p: any) => p.isActive) ?? []))
    }
  }, [status])

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  async function loadBatches() {
    setLoading(true)
    const res = await fetch('/api/admin/batches')
    const data = await res.json()
    setBatches(data.batches ?? [])
    setLoading(false)
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setGenerating(true)

    const res = await fetch('/api/admin/batches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: form.productId,
        quantity: Number(form.quantity),
        pointsPerCode: Number(form.pointsPerCode),
        greetingMsg: form.greetingMsg,
      }),
    })

    setGenerating(false)

    if (res.ok) {
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'qr-batch.pdf'
      a.click()
      URL.revokeObjectURL(url)
      showToast('Batch generated and PDF downloaded.', true)
      loadBatches()
    } else {
      const d = await res.json().catch(() => ({}))
      showToast(d.error ?? 'Failed to generate batch.', false)
    }
  }

  async function toggleBatch(batchId: string, current: boolean) {
    await fetch('/api/admin/batches', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batchId, isActive: !current }),
    })
    loadBatches()
  }

  return (
    <div className="max-w-5xl mx-auto">
      {toast && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
          toast.ok ? 'bg-emerald-600' : 'bg-red-600'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-slate-900">QR Batches</h1>
        <p className="text-sm text-slate-500 mt-0.5">Generate and manage QR code batches for product boxes.</p>
      </div>

      {/* Generate form */}
      <div className="card mb-8">
        <h2 className="font-semibold text-slate-900 mb-4">Generate a new batch</h2>
        <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Product</label>
            <select
              required
              className="input-field"
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select a product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Quantity (1–1000)</label>
            <input className="input-field" type="number" min="1" max="1000" required
              value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Points per code</label>
            <input className="input-field" type="number" min="1" required
              value={form.pointsPerCode} onChange={(e) => setForm({ ...form, pointsPerCode: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Greeting message</label>
            <input className="input-field" value={form.greetingMsg}
              onChange={(e) => setForm({ ...form, greetingMsg: e.target.value })} />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={generating} className="btn-primary">
              {generating ? 'Generating PDF...' : 'Generate & download PDF'}
            </button>
          </div>
        </form>
      </div>

      {/* Batches table */}
      <div className="card">
        <h2 className="font-semibold text-slate-900 mb-4">All batches</h2>
        {loading ? (
          <p className="text-sm text-slate-400 text-center py-8">Loading...</p>
        ) : batches.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No batches yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="table-th">Batch ID</th>
                  <th className="table-th">Product</th>
                  <th className="table-th">Codes</th>
                  <th className="table-th">Pts / code</th>
                  <th className="table-th">Created</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="table-td font-mono text-xs text-slate-400">{b.id.slice(0, 8)}…</td>
                    <td className="table-td font-medium text-slate-800">{b.product.name}</td>
                    <td className="table-td text-slate-600">{b._count.codes}</td>
                    <td className="table-td">
                      <span className="badge-indigo">{b.pointsPerCode} pts</span>
                    </td>
                    <td className="table-td text-slate-400 text-xs whitespace-nowrap">
                      {new Date(b.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                    <td className="table-td">
                      {b.isActive
                        ? <span className="badge-green">Active</span>
                        : <span className="badge-red">Inactive</span>}
                    </td>
                    <td className="table-td">
                      <button
                        onClick={() => toggleBatch(b.id, b.isActive)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                          b.isActive
                            ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                      >
                        {b.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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
