'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'

export default function TimeOffPortal() {
  const router = useRouter()
  const { user } = useAuth()

  useEffect(() => {
    if (user && !user.isAdmin) {
      router.replace('/timeoff/employee')
    }
  }, [user, router])

  if (user && !user.isAdmin) return null

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 min-h-[calc(100vh-4rem)]">
      <div className="max-w-2xl w-full text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Time Off Management</h1>
        <p className="text-muted-foreground text-sm">
          Select the portal below to request leaves or manage team allocations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
        <Link
          href="/timeoff/admin"
          className="flex flex-col rounded-xl border border-border bg-card p-6 hover:border-foreground hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground bg-secondary px-2.5 py-1 rounded-md border border-border">
              Admin
            </span>
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">HR / Admin View</h2>
          <p className="text-muted-foreground text-sm leading-relaxed flex-1">
            Review and manage time off requests from employees. Approve or reject requests and monitor leave allocations.
          </p>
        </Link>

        <Link
          href="/timeoff/employee"
          className="flex flex-col rounded-xl border border-border bg-card p-6 hover:border-foreground hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-green-700 bg-green-100 px-2.5 py-1 rounded-md border border-green-200">
              Employee
            </span>
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Personal View</h2>
          <p className="text-muted-foreground text-sm leading-relaxed flex-1">
            Check your available paid/sick leave balances and apply for time off.
          </p>
        </Link>
      </div>
    </main>
  )
}
