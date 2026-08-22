'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'

export default function AttendancePortal() {
  const router = useRouter()
  const { user } = useAuth()

  useEffect(() => {
    if (user && !user.isAdmin) {
      router.replace('/attendance/employee')
    }
  }, [user, router])

  if (user && !user.isAdmin) return null

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 min-h-[calc(100vh-4rem)]">
      <div className="max-w-2xl w-full text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
          Attendance Dashboard
        </h1>
        <p className="text-muted-foreground text-sm">
          Select the view mode below to access attendance records.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
        <Link
          href="/attendance/admin"
          className="flex flex-col rounded-xl border border-border bg-card p-6 hover:border-foreground hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground bg-secondary px-2.5 py-1 rounded-md border border-border">
              Admin
            </span>
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">HR / Admin View</h2>
          <p className="text-muted-foreground text-sm leading-relaxed flex-1">
            View day-by-day attendance list for all employees. Search, filter records, and track work/extra hours.
          </p>
        </Link>

        <Link
          href="/attendance/employee"
          className="flex flex-col rounded-xl border border-border bg-card p-6 hover:border-foreground hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-green-700 bg-green-100 px-2.5 py-1 rounded-md border border-green-200">
              Employee
            </span>
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Personal View</h2>
          <p className="text-muted-foreground text-sm leading-relaxed flex-1">
            Track your individual attendance history. View total present days, leave counts, and total working hours.
          </p>
        </Link>
      </div>
    </main>
  )
}
