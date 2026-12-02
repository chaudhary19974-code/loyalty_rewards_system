'use client'

import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

const steps = [
  {
    num: '1',
    title: 'Find the code',
    body: 'Every product box contains a unique QR code printed inside the packaging.',
  },
  {
    num: '2',
    title: 'Scan and earn',
    body: 'Sign in with Google and scan the code. Points are credited to your wallet instantly.',
  },
  {
    num: '3',
    title: 'Redeem rewards',
    body: 'Use your points in the shop. 50 points = ₹25 off your next purchase.',
  },
]

export default function HomePage() {
  const { data: session } = useSession()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-block bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full mb-6">
            Scan. Earn. Redeem.
          </div>
          <h1 className="font-display text-5xl font-bold text-slate-900 leading-tight mb-5">
            Every purchase earns<br />
            <span className="text-indigo-600">real rewards</span>
          </h1>
          <p className="text-slate-500 text-lg mb-10 max-w-lg mx-auto leading-relaxed">
            Find the QR code inside your product box, scan it, and watch points appear in your wallet. Redeem them anytime.
          </p>
          <div className="flex items-center justify-center gap-3">
            {session ? (
              <>
                <Link href="/wallet" className="btn-primary">
                  View wallet
                </Link>
                <Link href="/shop" className="btn-secondary">
                  Browse shop
                </Link>
              </>
            ) : (
              <>
                <button
                  onClick={() => signIn('google', { callbackUrl: '/wallet' })}
                  className="btn-primary"
                >
                  Get started
                </button>
                <Link href="/shop" className="btn-secondary">
                  Browse shop
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-t border-slate-200 py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-slate-900 text-center mb-12">
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="flex flex-col gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white text-sm font-bold flex items-center justify-center shrink-0">
                  {step.num}
                </div>
                <h3 className="font-display font-semibold text-slate-900">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Points info strip */}
      <section className="bg-indigo-600 py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-display text-2xl font-bold text-white mb-1">
            50 points = ₹25
          </p>
          <p className="text-indigo-200 text-sm">
            Points never expire. Redeem whenever you're ready.
          </p>
        </div>
      </section>

      <footer className="bg-white border-t border-slate-200 py-6 px-4">
        <p className="text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} LoyaltyRewards. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
