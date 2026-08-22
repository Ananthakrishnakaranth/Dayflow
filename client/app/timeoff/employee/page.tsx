'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Calendar as CalendarIcon, Upload, X } from 'lucide-react'

type TimeOffRequest = {
  id: string
  employeeName: string
  employeeAvatar: string
  type: string // 'Paid time off' | 'Sick Leave' | 'Unpaid Leaves'
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
  days: number
  status: string // 'Pending' | 'Approved' | 'Rejected'
  attachment?: string
}

const SEED_REQUESTS: TimeOffRequest[] = [
  {
    id: '1',
    employeeName: 'John Doe',
    employeeAvatar: 'https://i.pravatar.cc/150?img=12',
    type: 'Paid time off',
    startDate: '2025-10-28',
    endDate: '2025-10-28',
    days: 1,
    status: 'Pending'
  },
  {
    id: '2',
    employeeName: 'Jane Smith',
    employeeAvatar: 'https://i.pravatar.cc/150?img=47',
    type: 'Sick Leave',
    startDate: '2025-11-05',
    endDate: '2025-11-05',
    days: 1,
    status: 'Approved'
  },
  {
    id: '3',
    employeeName: 'Alex Johnson',
    employeeAvatar: 'https://i.pravatar.cc/150?img=33',
    type: 'Unpaid Leaves',
    startDate: '2025-11-12',
    endDate: '2025-11-14',
    days: 3,
    status: 'Rejected'
  }
]

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function EmployeeTimeOffPage() {
  const router = useRouter()
  const [checkedIn, setCheckedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  
  // Tab selector
  const [activeTab, setActiveTab] = useState<'Time Off' | 'Allocation'>('Time Off')

  // Requests state
  const [requests, setRequests] = useState<TimeOffRequest[]>([])

  // Modal states
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState('') // YYYY-MM-DD
  const [timeOffType, setTimeOffType] = useState('Paid time off')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [attachment, setAttachment] = useState('')
  const [fileName, setFileName] = useState('')

  // Load state from LocalStorage or seed data
  useEffect(() => {
    const localData = localStorage.getItem('timeoff_requests')
    if (localData) {
      try {
        setRequests(JSON.parse(localData))
      } catch {
        setRequests(SEED_REQUESTS)
        localStorage.setItem('timeoff_requests', JSON.stringify(SEED_REQUESTS))
      }
    } else {
      setRequests(SEED_REQUESTS)
      localStorage.setItem('timeoff_requests', JSON.stringify(SEED_REQUESTS))
    }
  }, [])

  // Balance calculation (e.g. subtracting approved leaves from 24 Paid / 7 Sick)
  const balances = useMemo(() => {
    let paidUsed = 0
    let sickUsed = 0
    
    requests.forEach(r => {
      if (r.employeeName === 'John Doe' && r.status === 'Approved') {
        if (r.type === 'Paid time off') {
          paidUsed += r.days
        } else if (r.type === 'Sick Leave') {
          sickUsed += r.days
        }
      }
    })

    return {
      paid: Math.max(0, 24 - paidUsed),
      sick: Math.max(0, 7 - sickUsed)
    }
  }, [requests])

  // Map requests to a fast lookup map for calendar highlighting: YYYY-MM-DD -> TimeOffRequest
  const leaveDatesMap = useMemo(() => {
    const map: Record<string, TimeOffRequest> = {}
    
    // Only map requests for logged-in user John Doe in calendar
    requests.forEach(r => {
      if (r.employeeName === 'John Doe') {
        const start = new Date(r.startDate)
        const end = new Date(r.endDate)
        
        // Loop through all dates in range
        const current = new Date(start)
        while (current <= end) {
          const dateStr = current.toISOString().split('T')[0]
          map[dateStr] = r
          current.setDate(current.getDate() + 1)
        }
      }
    })
    
    return map
  }, [requests])

  // Calculation for allocation count in modal
  const allocationDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0
    
    const diffTime = end.getTime() - start.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays > 0 ? diffDays : 0
  }, [startDate, endDate])

  // Handle clicking a calendar cell
  const handleDateClick = (year: number, month: number, day: number) => {
    const formattedMonth = String(month + 1).padStart(2, '0')
    const formattedDay = String(day).padStart(2, '0')
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`
    
    setSelectedDate(dateStr)
    setStartDate(dateStr)
    setEndDate(dateStr)
    setTimeOffType('Paid time off')
    setFileName('')
    setAttachment('')
    setModalOpen(true)
  }

  // Handle submission of time off request
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!startDate || !endDate) return

    const newRequest: TimeOffRequest = {
      id: String(Date.now()),
      employeeName: 'John Doe',
      employeeAvatar: 'https://i.pravatar.cc/150?img=12',
      type: timeOffType,
      startDate,
      endDate,
      days: allocationDays,
      status: 'Pending',
      attachment: timeOffType === 'Sick Leave' ? fileName || 'certificate.pdf' : undefined
    }

    const updated = [...requests, newRequest]
    setRequests(updated)
    localStorage.setItem('timeoff_requests', JSON.stringify(updated))
    setModalOpen(false)
  }

  // Generate Year Calendar grid data (for year 2025)
  const year2025Calendar = useMemo(() => {
    const year = 2025
    return MONTH_NAMES.map((name, monthIdx) => {
      const firstDay = new Date(year, monthIdx, 1).getDay()
      const totalDays = new Date(year, monthIdx + 1, 0).getDate()
      
      return {
        name,
        monthIdx,
        firstDay,
        totalDays
      }
    })
  }, [])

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

      {/* Main content */}
      <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
        {/* Title */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Time Off</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Apply for leaves and track your year schedule</p>
        </div>

        {/* Subtabs bar */}
        <div className="flex items-center justify-between border-b border-border mb-6">
          <div className="flex gap-6 text-sm">
            <button
              onClick={() => setActiveTab('Time Off')}
              className={`border-b-2 pb-3 pt-2 font-semibold transition ${
                activeTab === 'Time Off' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Time Off
            </button>
            <button
              onClick={() => setActiveTab('Allocation')}
              className={`border-b-2 pb-3 pt-2 font-semibold transition ${
                activeTab === 'Allocation' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Allocation
            </button>
          </div>

          <button 
            onClick={() => {
              const today = new Date().toISOString().split('T')[0]
              handleDateClick(2025, 9, 22) // default to Oct 22, 2025
            }} 
            className="rounded bg-foreground px-4 py-1.5 text-xs font-semibold text-background hover:bg-neutral-800 transition mb-2"
          >
            NEW
          </button>
        </div>

        {/* Balance Metrics */}
        <div className="grid grid-cols-2 gap-4 max-w-xl w-full mb-6">
          <div className="border border-border rounded-lg bg-card p-4 shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Paid time Off</h3>
            <p className="text-xl font-bold text-foreground mt-1">{balances.paid} Days Available</p>
          </div>
          <div className="border border-border rounded-lg bg-card p-4 shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Sick time off</h3>
            <p className="text-xl font-bold text-foreground mt-1">{balances.sick} Days Available</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 text-xs text-muted-foreground mb-6">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-400 border border-amber-500/20" />
            <span>Pending</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-green-500 border border-green-600/20" />
            <span>Approved</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-500 border border-red-600/20" />
            <span>Rejected</span>
          </div>
        </div>

        {/* Calendar Year Grid */}
        {activeTab === 'Time Off' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 bg-card border border-border rounded-xl p-6 shadow-sm overflow-y-auto flex-1 max-h-[60vh]">
            {year2025Calendar.map((month) => (
              <div key={month.name} className="flex flex-col border border-border/40 rounded-lg p-3 bg-secondary/15">
                <h4 className="text-xs font-bold text-foreground mb-2 text-center border-b border-border/30 pb-1.5">
                  {month.name} 2025
                </h4>
                
                {/* Weekday Initials */}
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground font-bold mb-1">
                  {WEEKDAYS.map((w, idx) => (
                    <span key={idx}>{w}</span>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {/* Offset blanks */}
                  {Array.from({ length: month.firstDay }).map((_, idx) => (
                    <span key={`blank-${idx}`} className="h-6 w-6" />
                  ))}

                  {/* Days */}
                  {Array.from({ length: month.totalDays }).map((_, idx) => {
                    const dayNum = idx + 1
                    const formattedMonth = String(month.monthIdx + 1).padStart(2, '0')
                    const formattedDay = String(dayNum).padStart(2, '0')
                    const dateKey = `2025-${formattedMonth}-${formattedDay}`
                    
                    const appliedLeave = leaveDatesMap[dateKey]
                    
                    let leaveStyle = 'text-foreground hover:bg-secondary'
                    if (appliedLeave) {
                      if (appliedLeave.status === 'Pending') {
                        leaveStyle = 'bg-amber-400 text-black font-semibold rounded'
                      } else if (appliedLeave.status === 'Approved') {
                        leaveStyle = 'bg-green-500 text-white font-semibold rounded'
                      } else if (appliedLeave.status === 'Rejected') {
                        leaveStyle = 'bg-red-500 text-white font-semibold rounded'
                      }
                    }

                    return (
                      <button
                        key={dayNum}
                        onClick={() => handleDateClick(2025, month.monthIdx, dayNum)}
                        className={`h-6 w-6 flex items-center justify-center text-[11px] transition duration-150 cursor-pointer ${leaveStyle}`}
                      >
                        {dayNum}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-border rounded-xl bg-card p-10 text-center text-muted-foreground">
            No allocations defined. Select Time Off to request leave.
          </div>
        )}
      </main>

      {/* Time off Request Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h2 className="text-base font-bold text-foreground">Time off Type Request</h2>
              <button 
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Employee */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Employee
                </label>
                <div className="flex items-center gap-2.5 bg-secondary px-3 py-2 rounded-md border border-border">
                  <div className="h-6 w-6 rounded-full bg-violet-600 flex items-center justify-center text-white text-[10px] font-semibold">
                    JD
                  </div>
                  <span className="text-xs font-medium text-foreground">John Doe</span>
                </div>
              </div>

              {/* Time off Type */}
              <div>
                <label htmlFor="leaveType" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Time off Type
                </label>
                <select
                  id="leaveType"
                  value={timeOffType}
                  onChange={(e) => setTimeOffType(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-xs text-foreground outline-none focus:border-foreground cursor-pointer"
                >
                  <option value="Paid time off">Paid time off</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Unpaid Leaves">Unpaid Leaves</option>
                </select>
              </div>

              {/* Validity Period */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Validity Period
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="startDateInput" className="text-[10px] text-muted-foreground font-semibold">Start Date</label>
                    <input
                      id="startDateInput"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-md px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-foreground"
                    />
                  </div>
                  <div>
                    <label htmlFor="endDateInput" className="text-[10px] text-muted-foreground font-semibold">End Date</label>
                    <input
                      id="endDateInput"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-md px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-foreground"
                    />
                  </div>
                </div>
              </div>

              {/* Allocation */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                  Allocation
                </label>
                <p className="text-xs font-semibold text-foreground bg-secondary px-3 py-2 rounded border border-border inline-block">
                  {allocationDays > 0 ? String(allocationDays).padStart(2, '0') : '--'} Days
                </p>
              </div>

              {/* Attachment */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Attachment {timeOffType === 'Sick Leave' && <span className="text-red-500">*</span>}
                </label>
                <div className="relative border border-dashed border-border bg-secondary hover:bg-secondary/75 rounded-md p-4 text-center cursor-pointer transition">
                  <input
                    type="file"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setFileName(file.name)
                      }
                    }}
                    required={timeOffType === 'Sick Leave'}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="mx-auto h-5 w-5 text-muted-foreground mb-1.5" />
                  <span className="text-xs text-muted-foreground block">
                    {fileName ? fileName : 'Upload certificate (required for sick leave)'}
                  </span>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-md bg-foreground py-2 text-xs font-semibold text-background transition hover:bg-neutral-800"
                >
                  Submit
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-md border border-border py-2 text-xs font-semibold text-foreground hover:border-foreground transition"
                >
                  Discard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
