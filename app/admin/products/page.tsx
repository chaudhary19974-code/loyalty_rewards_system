'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Product {
  id: string
  name: string
  description: string | null
  pricePoints: number
  imageUrl: string | null
  isActive: boolean
  createdAt: string
}

export default function AdminProductsPage() {
  const { status } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  const [form, setForm] = useState({
    name: '',
    description: '',
    pricePoints: '',
    imageUrl: '',
  })

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/admin/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') loadProducts()
  }, [status])

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  async function loadProducts() {
    setLoading(true)
    const res = await fetch('/api/admin/products')
    const data = await res.json()
    setProducts(data.products ?? [])
    setLoading(false)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        description: form.description || null,
        pricePoints: Number(form.pricePoints),
        imageUrl: form.imageUrl || null,
      }),
    })
    setSubmitting(false)
    if (res.ok) {
      setForm({ name: '', description: '', pricePoints: '', imageUrl: '' })
      showToast('Product created.', true)
      loadProducts()
    } else {
      const d = await res.json()
      showToast(d.error ?? 'Failed to create product.', false)
    }
  }

  async function toggleActive(id: string, current: boolean) {
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isActive: !current }),
    })
    if (res.ok) loadProducts()
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
          toast.ok ? 'bg-emerald-600' : 'bg-red-600'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-slate-900">Products</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage the rewards available in the shop.</p>
      </div>

      {/* Create form */}
      <div className="card mb-8">
        <h2 className="font-semibold text-slate-900 mb-4">Add a product</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Name</label>
            <input className="input-field" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product name" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Price (points)</label>
            <input className="input-field" required type="number" min="1" value={form.pricePoints}
              onChange={(e) => setForm({ ...form, pricePoints: e.target.value })} placeholder="e.g. 100" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Description</label>
            <input className="input-field" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Image URL</label>
            <input className="input-field" value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Creating...' : 'Create product'}
            </button>
          </div>
        </form>
      </div>

      {/* Products table */}
      <div className="card">
        <h2 className="font-semibold text-slate-900 mb-4">All products</h2>
        {loading ? (
          <p className="text-sm text-slate-400 text-center py-8">Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No products yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="table-th">Name</th>
                  <th className="table-th">Points</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="table-td">
                      <p className="font-medium text-slate-800">{p.name}</p>
                      {p.description && <p className="text-xs text-slate-400 mt-0.5">{p.description}</p>}
                    </td>
                    <td className="table-td font-semibold text-indigo-600">{p.pricePoints}</td>
                    <td className="table-td">
                      {p.isActive
                        ? <span className="badge-green">Active</span>
                        : <span className="badge-red">Inactive</span>}
                    </td>
                    <td className="table-td">
                      <button
                        onClick={() => toggleActive(p.id, p.isActive)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                          p.isActive
                            ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                      >
                        {p.isActive ? 'Deactivate' : 'Activate'}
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
