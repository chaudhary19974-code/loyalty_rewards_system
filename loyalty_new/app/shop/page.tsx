'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import PointsBadge from '@/components/PointsBadge'

interface Product {
  id: string
  name: string
  description: string | null
  pricePoints: number
  imageUrl: string | null
  isActive: boolean
}

export default function ShopPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [userBalance, setUserBalance] = useState(0)
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login?callbackUrl=/shop')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/shop/products')
        .then((r) => r.json())
        .then((data) => {
          setProducts(data.products ?? [])
          setUserBalance(data.userBalance ?? 0)
          setLoading(false)
        })
    }
  }, [status])

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  async function redeem(productId: string, pricePoints: number) {
    if (userBalance < pricePoints) {
      showToast(`You need ${pricePoints - userBalance} more points to redeem this.`, false)
      return
    }
    setRedeeming(productId)
    const res = await fetch('/api/shop/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    })
    const data = await res.json()
    setRedeeming(null)
    if (res.ok) {
      setUserBalance(data.newBalance)
      showToast(`Redeemed "${data.product.name}" successfully.`, true)
    } else {
      showToast(data.error ?? 'Redemption failed.', false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-sm text-slate-400">Loading shop...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
          toast.ok ? 'bg-emerald-600' : 'bg-red-600'
        }`}>
          {toast.msg}
        </div>
      )}

      <main className="flex-1 max-w-4xl mx-auto px-4 py-10 w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Rewards shop</h1>
            <p className="text-sm text-slate-500 mt-0.5">Use your points to claim rewards below.</p>
          </div>
          <PointsBadge points={userBalance} size="md" />
        </div>

        {products.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-slate-400 text-sm">No rewards available right now.</p>
            <p className="text-slate-400 text-xs mt-1">Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product) => {
              const canAfford = userBalance >= product.pricePoints
              return (
                <div key={product.id} className="card flex flex-col gap-4">
                  {/* Image placeholder */}
                  <div className="w-full h-36 bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{product.name}</h3>
                    {product.description && (
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{product.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className={`text-sm font-semibold ${canAfford ? 'text-indigo-600' : 'text-slate-400'}`}>
                      {product.pricePoints} pts
                    </span>
                    <button
                      onClick={() => redeem(product.id, product.pricePoints)}
                      disabled={!canAfford || redeeming === product.id}
                      className={`text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors ${
                        canAfford
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {redeeming === product.id ? 'Redeeming...' : canAfford ? 'Redeem' : 'Not enough pts'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
