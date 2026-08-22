'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'

type DailyLog = {
  date: string
  checkIn: string
  checkOut: string
  isLeave?: boolean
}

const MONTHLY_LOGS: Record<string, DailyLog[]> = {
  'Oct 2025': [
    { date: '22/10/2025', checkIn: '10:00', checkOut: '19:00' },
    { date: '23/10/2025', checkIn: '10:00', checkOut: '19:00' },
    { date: '24/10/2025', checkIn: '09:45', checkOut: '18:45' },
    { date: '27/10/2025', checkIn: '10:00', checkOut: '18:00' },
    { date: '28/10/2025', checkIn: '10:00', checkOut: '19:00' },
    { date: '29/10/2025', checkIn: '10:00', checkOut: '19:00' },
    { date: '30/10/2025', checkIn: '--:--', checkOut: '--:--', isLeave: true },
    { date: '31/10/2025', checkIn: '10:00', checkOut: '17:00' },
  ],
  'Nov 2025': [
    { date: '03/11/2025', checkIn: '10:00', checkOut: '19:00' },
    { date: '04/11/2025', checkIn: '09:30', checkOut: '18:30' },
    { date: '05/11/2025', checkIn: '10:00', checkOut: '18:00' },
    { date: '06/11/2025', checkIn: '--:--', checkOut: '--:--', isLeave: true },
    { date: '07/11/2025', checkIn: '--:--', checkOut: '--:--', isLeave: true },
    { date: '10/11/2025', checkIn: '10:00', checkOut: '19:00' },
  ]
}

const MONTHS = ['Oct 2025', 'Nov 2025']

export default function EmployeeAttendancePage() {
  const router = useRouter()
  const [checkedIn, setCheckedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Monthly State
  const [monthIndex, setMonthIndex] = useState(0)
  const activeMonth = MONTHS[monthIndex]

  // Logs state
  const [monthlyLogs, setMonthlyLogs] = useState<Record<string, DailyLog[]>>(MONTHLY_LOGS)

  // Dynamic values based on active month
  const activeLogs = useMemo(() => {
    return monthlyLogs[activeMonth] || []
  }, [monthlyLogs, activeMonth])

  // Statistics calculation
  const stats = useMemo(() => {
    let present = 0
    let leaves = 0
    
    activeLogs.forEach(log => {
      if (log.isLeave) {
        leaves++
      } else if (log.checkIn !== '--:--' && log.checkOut !== '--:--') {
        present++
      }
    })

    return {
      presentCount: present,
      leaveCount: leaves,
      totalWorkingDays: activeLogs.length
    }
  }, [activeLogs])

  const calculateHours = (checkIn: string, checkOut: string, isLeave?: boolean) => {
    if (isLeave || !checkIn || !checkOut || checkIn === '--:--' || checkOut === '--:--') {
      return { work: '--:--', extra: '--:--' }
    }
    try {
      const [inH, inM] = checkIn.split(':').map(Number)
      const [outH, outM] = checkOut.split(':').map(Number)
      
      let diffMinutes = (outH * 60 + outM) - (inH * 60 + inM)
      if (diffMinutes < 0) diffMinutes += 24 * 60

      const workHrs = Math.floor(diffMinutes / 60)
      const workMins = diffMinutes % 60
      const workStr = `${String(workHrs).padStart(2, '0')}:${String(workMins).padStart(2, '0')}`

      let extraMinutes = diffMinutes - 8 * 60
      if (extraMinutes < 0) extraMinutes = 0
      
      const extraHrs = Math.floor(extraMinutes / 60)
      const extraMins = extraMinutes % 60
      const extraStr = `${String(extraHrs).padStart(2, '0')}:${String(extraMins).padStart(2, '0')}`

      return { work: workStr, extra: extraStr }
    } catch {
      return { work: '--:--', extra: '--:--' }
    }
  }

  const handlePrevMonth = () => {
    if (monthIndex > 0) {
      setMonthIndex(monthIndex - 1)
    }
  }

  const handleNextMonth = () => {
    if (monthIndex < MONTHS.length - 1) {
      setMonthIndex(monthIndex + 1)
    }
  }

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const idx = MONTHS.indexOf(e.target.value)
    if (idx !== -1) {
      setMonthIndex(idx)
    }
  }

  const handleHeaderCheckInToggle = () => {
    const nextCheckIn = !checkedIn
    setCheckedIn(nextCheckIn)

    const todayLabel = activeMonth === 'Oct 2025' ? '29/10/2025' : '10/11/2025'

    setMonthlyLogs(prev => {
      const logs = prev[activeMonth] || []
      const index = logs.findIndex(log => log.date === todayLabel)

      if (index !== -1) {
        const updatedLogs = [...logs]
        if (nextCheckIn) {
          updatedLogs[index] = { ...updatedLogs[index], checkIn: '09:00', checkOut: '--:--', isLeave: false }
        } else {
          updatedLogs[index] = { ...updatedLogs[index], checkOut: '18:00' }
        }
        return { ...prev, [activeMonth]: updatedLogs }
      } else {
        const newLog: DailyLog = nextCheckIn 
          ? { date: todayLabel, checkIn: '09:00', checkOut: '--:--' } 
          : { date: todayLabel, checkIn: '09:00', checkOut: '18:00' }
        return {
          ...prev,
          [activeMonth]: [...logs, newLog]
        }
      }
    })
  }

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
            <Link href="/attendance" className="border-b-2 border-foreground pb-3 pt-3 text-foreground font-semibold">
              Attendance
            </Link>
            <Link href="/timeoff" className="text-muted-foreground hover:text-foreground">
              Time off
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleHeaderCheckInToggle}
            className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:border-foreground transition"
          >
            {checkedIn ? 'Check out' : 'Check in'}
          </button>

          <div className="relative">
            <button
              onClick={handleHeaderCheckInToggle}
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Personal attendance logs & history</p>
          </div>
        </div>

        {/* Action / Statistics Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Calendar Selectors */}
          <div className="flex items-center gap-3 border border-border rounded-lg bg-card p-3 shrink-0 justify-between lg:justify-start shadow-sm">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevMonth}
                disabled={monthIndex === 0}
                className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground disabled:opacity-30 disabled:pointer-events-none transition"
                aria-label="Previous Month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNextMonth}
                disabled={monthIndex === MONTHS.length - 1}
                className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground disabled:opacity-30 disabled:pointer-events-none transition"
                aria-label="Next Month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Month Select */}
            <div className="relative">
              <select
                value={activeMonth}
                onChange={handleMonthChange}
                className="appearance-none bg-secondary border border-border rounded px-4 py-1.5 text-xs text-foreground outline-none pr-8 cursor-pointer focus:border-foreground"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m.replace(' ', ', ')}
                  </option>
                ))}
              </select>
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-[10px]">
                ▼
              </span>
            </div>
          </div>

          {/* Counts metrics */}
          <div className="grid grid-cols-3 gap-3 flex-1">
            {/* Days Present Card */}
            <div className="border border-border rounded-lg bg-card p-3 text-center flex flex-col justify-center shadow-sm">
              <span className="text-xs text-muted-foreground font-semibold">Count of days present</span>
              <span className="text-xl font-bold text-foreground mt-1">{stats.presentCount}</span>
            </div>

            {/* Leaves count Card */}
            <div className="border border-border rounded-lg bg-card p-3 text-center flex flex-col justify-center shadow-sm">
              <span className="text-xs text-muted-foreground font-semibold">Leaves count</span>
              <span className="text-xl font-bold text-amber-600 mt-1">{stats.leaveCount}</span>
            </div>

            {/* Total working days Card */}
            <div className="border border-border rounded-lg bg-card p-3 text-center flex flex-col justify-center shadow-sm">
              <span className="text-xs text-muted-foreground font-semibold">Total working days</span>
              <span className="text-xl font-bold text-foreground mt-1">{stats.totalWorkingDays}</span>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="border border-border rounded-xl overflow-hidden bg-card flex-1 flex flex-col shadow-sm">
          {/* Table Header Section */}
          <div className="bg-secondary/60 px-5 py-3.5 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold tracking-wide text-foreground">
              {activeMonth === 'Oct 2025' ? '22, October 2025' : '03, November 2025'} (Month Start)
            </span>
            <span className="text-xs text-muted-foreground">
              Personal timesheet
            </span>
          </div>

          {/* Table Element */}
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
                {activeLogs.map((log, index) => {
                  const hours = calculateHours(log.checkIn, log.checkOut, log.isLeave)
                  return (
                    <tr key={index} className="hover:bg-secondary/20 transition-colors">
                      {/* Date */}
                      <td className="py-3.5 px-5 font-semibold text-foreground">
                        {log.date}
                      </td>

                      {/* Check In */}
                      <td className="py-3.5 px-5 font-mono">
                        {log.isLeave ? (
                          <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                            LEAVE
                          </span>
                        ) : (
                          <span className="text-foreground">{log.checkIn}</span>
                        )}
                      </td>

                      {/* Check Out */}
                      <td className="py-3.5 px-5 font-mono text-foreground">
                        {log.isLeave ? '--:--' : log.checkOut}
                      </td>

                      {/* Work Hours */}
                      <td className="py-3.5 px-5 font-mono text-foreground font-medium">
                        {hours.work}
                      </td>

                      {/* Extra Hours */}
                      <td className="py-3.5 px-5 font-mono">
                        {log.isLeave ? (
                          <span className="text-muted-foreground">--:--</span>
                        ) : hours.extra !== '00:00' && hours.extra !== '--:--' ? (
                          <span className="text-emerald-650 font-bold">+{hours.extra}</span>
                        ) : (
                          <span className="text-muted-foreground">00:00</span>
                        )}
                      </td>
                    </tr>
                  )
                })}

                {activeLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">
                      No logs found for the selected period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
