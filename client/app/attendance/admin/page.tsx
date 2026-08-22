'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, Clock } from 'lucide-react'
import { api, apiErrorMessage } from '@/lib/api'

type AttendanceRow = {
  id: string
  userId: string
  employeeName: string
  date: string
  checkIn: string | null
  checkOut: string | null
  status: string
  workHours: number | null
  extraHours: number
}

function toISODate(d: Date) {
  return d.toISOString().split('T')[0]
}

function formatDateLabel(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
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

export default function AdminAttendancePage() {
  const [activeDate, setActiveDate] = useState(toISODate(new Date()))
  const [searchQuery, setSearchQuery] = useState('')
  const [records, setRecords] = useState<AttendanceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    api
      .get('/attendance', { params: { from: activeDate, to: activeDate } })
      .then((res) => setRecords(res.data.data))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load attendance.')))
      .finally(() => setLoading(false))
  }, [activeDate])

  const filteredRecords = useMemo(
    () => records.filter((r) => r.employeeName.toLowerCase().includes(searchQuery.toLowerCase())),
    [records, searchQuery]
  )

  function shiftDate(days: number) {
    const d = new Date(activeDate)
    d.setDate(d.getDate() + days)
    setActiveDate(toISODate(d))
  }

  return (
    <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Admin & HR list view dashboard</p>
        </div>

        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search employee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-border bg-card pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between border border-border rounded-lg bg-card/60 p-3 mb-6 gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => shiftDate(-1)} className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground transition" aria-label="Previous Day">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={() => shiftDate(1)} className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground transition" aria-label="Next Day">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <input
          type="date"
          value={activeDate}
          onChange={(e) => setActiveDate(e.target.value)}
          className="bg-secondary border border-border rounded px-3 py-1.5 text-xs text-foreground outline-none cursor-pointer focus:border-foreground"
        />
      </div>

      <div className="border border-border rounded-xl overflow-hidden bg-card flex-1 flex flex-col shadow-sm">
        <div className="bg-secondary/60 px-5 py-3.5 border-b border-border flex items-center justify-between">
          <span className="text-sm font-semibold tracking-wide text-foreground">{formatDateLabel(activeDate)}</span>
          <span className="text-xs text-muted-foreground">{filteredRecords.length} employees logged</span>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs font-semibold bg-secondary/20">
                <th className="py-3 px-5">Emp</th>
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
              ) : filteredRecords.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">No attendance logs found for this day.</td></tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-secondary/20 transition-colors group">
                    <td className="py-3 px-5">
                      <div className="font-semibold text-foreground group-hover:text-black transition-colors">{record.employeeName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{record.status}</div>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-xs">{formatTime(record.checkIn)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-xs">{formatTime(record.checkOut)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-5 font-mono text-foreground font-medium">{formatHours(record.workHours)}</td>
                    <td className="py-3 px-5 font-mono text-emerald-600 font-bold">
                      {record.extraHours > 0 ? `+${formatHours(record.extraHours)}` : '--:--'}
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
