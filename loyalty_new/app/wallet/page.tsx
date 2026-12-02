'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import PointsBadge from '@/components/PointsBadge'

interface Transaction {
  id: string
  points: number
  type: 'EARNED' | 'REDEEMED'
  note: string | null
  createdAt: string
}

export default function WalletPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [pointsBalance, setPointsBalance] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/wallet')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/wallet')
        .then((r) => r.json())
        .then((data) => {
          setPointsBalance(data.pointsBalance ?? 0)
          setTransactions(data.transactions ?? [])
          setLoading(false)
        })
    }
  }, [status])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-sm text-slate-400">Loading wallet...</div>
        </div>
      </div>
    )
  }

  const rupeeValue = (pointsBalance / 2).toFixed(2)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto px-4 py-10 w-full">
        {/* Balance card */}
        <div className="bg-indigo-600 rounded-2xl p-7 text-white mb-8 shadow-lg">
          <p className="text-indigo-200 text-sm font-medium mb-1">Your balance</p>
          <p className="font-display text-5xl font-bold mb-1">
            {pointsBalance.toLocaleString()}
            <span className="text-2xl font-normal text-indigo-200 ml-2">pts</span>
          </p>
          <p className="text-indigo-200 text-sm">≈ ₹{rupeeValue} in rewards</p>

          <div className="mt-6 flex gap-3">
            <a
              href="/shop"
              className="bg-white text-indigo-600 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              Redeem in shop
            </a>
          </div>
        </div>

        {/* Transactions */}
        <div className="card">
          <h2 className="font-display font-semibold text-slate-900 mb-4">Transaction history</h2>

          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400 text-sm">No transactions yet.</p>
              <p className="text-slate-400 text-xs mt-1">Scan a QR code from a product box to earn your first points.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {tx.note ?? (tx.type === 'EARNED' ? 'Points earned' : 'Points redeemed')}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      tx.type === 'EARNED' ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {tx.type === 'EARNED' ? '+' : '-'}{tx.points} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
