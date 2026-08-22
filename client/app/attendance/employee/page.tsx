'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { api, apiErrorMessage } from '@/lib/api'

type AttendanceRow = {
  id: string
  date: string
  checkIn: string | null
  checkOut: string | null
  status: string
  workHours: number | null
  extraHours: number
}

type Summary = {
  month: string
  presentDays: number
  halfDays: number
  absentDays: number
  leaveDays: number
  totalWorkingHours: number
}

function monthLabel(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB')
}

function formatTime(iso: string | null) {
  if (!iso) return '--:--'
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

function formatHours(hours: number | null) {
  if (hours === null || hours === undefined) return '--:--'
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export default function EmployeeAttendancePage() {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  const [logs, setLogs] = useState<AttendanceRow[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    const from = `${month}-01`
    const to = `${month}-31`

    Promise.all([
      api.get('/attendance', { params: { from, to } }),
      api.get('/attendance/summary', { params: { month } }),
    ])
      .then(([recordsRes, summaryRes]) => {
        setLogs(recordsRes.data.data)
        setSummary(summaryRes.data.data)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load attendance.')))
      .finally(() => setLoading(false))
  }, [month])

  return (
    <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Personal attendance logs & history</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex items-center gap-3 border border-border rounded-lg bg-card p-3 shrink-0 justify-between lg:justify-start shadow-sm">
          <div className="flex items-center gap-2">
            <button onClick={() => setMonth((m) => shiftMonth(m, -1))} className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground transition" aria-label="Previous Month">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setMonth((m) => shiftMonth(m, 1))} className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground transition" aria-label="Next Month">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs font-semibold text-foreground px-2">{monthLabel(month)}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <StatCard label="Days present" value={summary?.presentDays ?? '—'} />
          <StatCard label="Half days" value={summary?.halfDays ?? '—'} />
          <StatCard label="Leaves" value={summary?.leaveDays ?? '—'} accent="text-amber-600" />
          <StatCard label="Total hours" value={summary ? formatHours(summary.totalWorkingHours) : '—'} />
        </div>
      </div>

      <div className="border border-border rounded-xl overflow-hidden bg-card flex-1 flex flex-col shadow-sm">
        <div className="bg-secondary/60 px-5 py-3.5 border-b border-border flex items-center justify-between">
          <span className="text-sm font-semibold tracking-wide text-foreground">{monthLabel(month)}</span>
          <span className="text-xs text-muted-foreground">Personal timesheet</span>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs font-semibold bg-secondary/20">
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5">Check In</th>
                <th className="py-3 px-5">Check Out</th>
                <th className="py-3 px-5">Work Hours</th>
                <th className="py-3 px-5">Extra hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">Loading…</td></tr>
              ) : error ? (
                <tr><td colSpan={5} className="py-12 text-center text-red-500 text-sm">{error}</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">No logs found for this month.</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-foreground">{formatDate(log.date)}</td>
                    <td className="py-3.5 px-5 font-mono text-foreground">{formatTime(log.checkIn)}</td>
                    <td className="py-3.5 px-5 font-mono text-foreground">{formatTime(log.checkOut)}</td>
                    <td className="py-3.5 px-5 font-mono text-foreground font-medium">{formatHours(log.workHours)}</td>
                    <td className="py-3.5 px-5 font-mono">
                      {log.extraHours > 0 ? (
                        <span className="text-emerald-600 font-bold">+{formatHours(log.extraHours)}</span>
                      ) : (
                        <span className="text-muted-foreground">00:00</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="border border-border rounded-lg bg-card p-3 text-center flex flex-col justify-center shadow-sm">
      <span className="text-xs text-muted-foreground font-semibold">{label}</span>
      <span className={`text-xl font-bold mt-1 ${accent ?? 'text-foreground'}`}>{value}</span>
    </div>
  )
}
