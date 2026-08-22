'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'

export default function TimeOffPortal() {
  const router = useRouter()
  const [checkedIn, setCheckedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top nav */}
      <header className="flex items-center justify-between border-b border-border px-6 py-3 shrink-0">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-sm font-semibold text-foreground hover:text-black">
            Dayflow
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/" className="text-muted-foreground hover:text-foreground">
              Employees
            </Link>
            <Link href="/attendance" className="text-muted-foreground hover:text-foreground">
              Attendance
            </Link>
            <Link href="/timeoff" className="border-b-2 border-foreground pb-3 pt-3 text-foreground font-semibold">
              Time off
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCheckedIn((v) => !v)}
            className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:border-foreground transition"
          >
            {checkedIn ? 'Check out' : 'Check in'}
          </button>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-sm font-medium text-background"
            >
              J
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background ${
                  checkedIn ? 'bg-green-500' : 'bg-red-500'
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 overflow-hidden rounded-md border border-border bg-card shadow-lg z-50">
                <button className="block w-full px-4 py-2.5 text-left text-sm text-foreground hover:bg-secondary">
                  My profile
                </button>
                <button onClick={() => router.push('/signup')} className="block w-full px-4 py-2.5 text-left text-sm text-foreground hover:bg-secondary">
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Portal Selection Cards */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full text-center mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Time Off Management
          </h1>
          <p className="text-muted-foreground text-sm">
            Select the portal below to request leaves or manage team allocations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
          {/* Admin card */}
          <Link
            href="/timeoff/admin"
            className="flex flex-col rounded-xl border border-border bg-card p-6 hover:border-foreground hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-foreground bg-secondary px-2.5 py-1 rounded-md border border-border">
                Admin
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              HR / Admin View
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed flex-1">
              Review and manage time off requests from employees. Approve or reject validity periods, verify attachments, and monitor leaf allocations.
            </p>
          </Link>

          {/* Employee card */}
          <Link
            href="/timeoff/employee"
            className="flex flex-col rounded-xl border border-border bg-card p-6 hover:border-foreground hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-green-750 bg-green-100 px-2.5 py-1 rounded-md border border-green-200">
                Employee
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              Personal View
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed flex-1">
              Check your available paid/sick leave balances. Click dates on the calendar to apply for time off, attach sick certificates, and review your status.
            </p>
          </Link>
        </div>
      </main>
    </div>
  )
}
