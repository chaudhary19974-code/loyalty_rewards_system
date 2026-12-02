'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

type State = 'loading' | 'success' | 'already_used' | 'batch_deactivated' | 'not_found' | 'error'

export default function ScanPage() {
  const { data: session, status } = useSession()
  const params = useParams()
  const router = useRouter()
  const code = params.code as string

  const [state, setState] = useState<State>('loading')
  const [pointsEarned, setPointsEarned] = useState(0)
  const [newBalance, setNewBalance] = useState(0)
  const [usedByYou, setUsedByYou] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/login?callbackUrl=/scan/${code}`)
      return
    }
    if (status === 'authenticated') {
      fetch(`/api/scan/${code}`, { method: 'POST' })
        .then((r) => r.json().then((data) => ({ status: r.status, data })))
        .then(({ status: s, data }) => {
          if (s === 200) {
            setPointsEarned(data.pointsEarned)
            setNewBalance(data.newBalance)
            setState('success')
          } else if (data.error === 'already_used') {
            setUsedByYou(data.usedByYou)
            setState('already_used')
          } else if (data.error === 'batch_deactivated') {
            setState('batch_deactivated')
          } else if (data.error === 'not_found') {
            setState('not_found')
          } else {
            setState('error')
          }
        })
        .catch(() => setState('error'))
    }
  }, [status, code])

  if (status === 'loading' || state === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-400">Processing code...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {state === 'success' && (
          <div className="card text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 mb-1">Points added</h1>
            <p className="text-sm text-slate-500 mb-6">Code scanned successfully</p>
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl py-5 mb-6">
              <p className="text-4xl font-display font-bold text-indigo-600">+{pointsEarned}</p>
              <p className="text-sm text-indigo-400 mt-1">points earned</p>
              <p className="text-xs text-slate-400 mt-3">New balance: <strong className="text-slate-700">{newBalance} pts</strong></p>
            </div>
            <div className="flex flex-col gap-2">
              <Link href="/wallet" className="btn-primary text-center">View wallet</Link>
              <Link href="/shop" className="btn-secondary text-center">Go to shop</Link>
            </div>
          </div>
        )}

        {state === 'already_used' && (
          <div className="card text-center">
            <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 mb-2">Already redeemed</h1>
            <p className="text-sm text-slate-500 mb-6">
              {usedByYou
                ? 'You already scanned this code and earned points from it.'
                : 'This code has already been used by another account.'}
            </p>
            <Link href="/" className="btn-secondary text-center block">Back to home</Link>
          </div>
        )}

        {state === 'batch_deactivated' && (
          <div className="card text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 mb-2">Code deactivated</h1>
            <p className="text-sm text-slate-500 mb-6">This QR batch has been deactivated. Please contact support.</p>
            <Link href="/" className="btn-secondary text-center block">Back to home</Link>
          </div>
        )}

        {(state === 'not_found' || state === 'error') && (
          <div className="card text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 mb-2">
              {state === 'not_found' ? 'Code not found' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-slate-500 mb-6">
              {state === 'not_found'
                ? 'This QR code does not exist in our system.'
                : 'An unexpected error occurred. Please try again.'}
            </p>
            <Link href="/" className="btn-secondary text-center block">Back to home</Link>
          </div>
        )}
      </div>
    </div>
  )
}
