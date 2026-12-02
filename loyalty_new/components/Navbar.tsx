'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const navLink = (href: string, label: string) => {
    const active = pathname === href
    return (
      <Link
        href={href}
        className={`text-sm font-medium transition-colors ${
          active ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-display font-700 text-xl text-slate-900">
          Loyalty<span className="text-indigo-600">Rewards</span>
        </Link>

        {/* Desktop */}
        <div className="hidden sm:flex items-center gap-6">
          {navLink('/shop', 'Shop')}
          {navLink('/wallet', 'Wallet')}
          {session ? (
            <>
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full">
                {(session.user as any).pointsBalance ?? 0} pts
              </span>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-sm text-slate-400 hover:text-slate-700 transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-primary text-sm py-1.5 px-4">
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden text-slate-500 p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white px-4 py-4 flex flex-col gap-4">
          <Link href="/shop" className="text-sm text-slate-700" onClick={() => setMenuOpen(false)}>Shop</Link>
          <Link href="/wallet" className="text-sm text-slate-700" onClick={() => setMenuOpen(false)}>Wallet</Link>
          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="text-sm text-slate-500 text-left"
            >
              Sign out
            </button>
          ) : (
            <Link href="/login" className="btn-primary text-sm text-center" onClick={() => setMenuOpen(false)}>
              Sign in
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}
