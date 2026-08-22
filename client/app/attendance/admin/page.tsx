'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Search, Clock } from 'lucide-react'

type AttendanceRecord = {
  id: string
  name: string
  avatar: string
  position: string
  checkIn: string
  checkOut: string
}

const INITIAL_ATTENDANCE_DATA: Record<string, AttendanceRecord[]> = {
  '2025-10-22': [
    { id: '1', name: 'John Doe', avatar: 'https://i.pravatar.cc/150?img=12', position: 'Software Engineer', checkIn: '10:00', checkOut: '19:00' },
    { id: '2', name: 'Jane Smith', avatar: 'https://i.pravatar.cc/150?img=47', position: 'UI/UX Designer', checkIn: '09:30', checkOut: '18:30' },
    { id: '3', name: 'Alex Johnson', avatar: 'https://i.pravatar.cc/150?img=33', position: 'Backend Developer', checkIn: '10:00', checkOut: '19:00' },
    { id: '4', name: 'Ava Thompson', avatar: 'https://i.pravatar.cc/150?img=18', position: 'HR Manager', checkIn: '09:00', checkOut: '17:00' },
    { id: '5', name: 'Liam Chen', avatar: 'https://i.pravatar.cc/150?img=15', position: 'DevOps Engineer', checkIn: '10:30', checkOut: '20:00' },
  ],
  '2025-10-23': [
    { id: '1', name: 'John Doe', avatar: 'https://i.pravatar.cc/150?img=12', position: 'Software Engineer', checkIn: '10:00', checkOut: '19:00' },
    { id: '2', name: 'Jane Smith', avatar: 'https://i.pravatar.cc/150?img=47', position: 'UI/UX Designer', checkIn: '09:00', checkOut: '17:00' },
    { id: '3', name: 'Alex Johnson', avatar: 'https://i.pravatar.cc/150?img=33', position: 'Backend Developer', checkIn: '10:00', checkOut: '19:30' },
    { id: '4', name: 'Ava Thompson', avatar: 'https://i.pravatar.cc/150?img=18', position: 'HR Manager', checkIn: '09:15', checkOut: '17:45' },
    { id: '5', name: 'Liam Chen', avatar: 'https://i.pravatar.cc/150?img=15', position: 'DevOps Engineer', checkIn: '11:00', checkOut: '19:00' },
  ],
  '2025-10-24': [
    { id: '1', name: 'John Doe', avatar: 'https://i.pravatar.cc/150?img=12', position: 'Software Engineer', checkIn: '09:45', checkOut: '18:45' },
    { id: '2', name: 'Jane Smith', avatar: 'https://i.pravatar.cc/150?img=47', position: 'UI/UX Designer', checkIn: '09:15', checkOut: '18:15' },
    { id: '3', name: 'Alex Johnson', avatar: 'https://i.pravatar.cc/150?img=33', position: 'Backend Developer', checkIn: '10:00', checkOut: '19:00' },
    { id: '4', name: 'Ava Thompson', avatar: 'https://i.pravatar.cc/150?img=18', position: 'HR Manager', checkIn: '09:00', checkOut: '18:30' },
    { id: '5', name: 'Liam Chen', avatar: 'https://i.pravatar.cc/150?img=15', position: 'DevOps Engineer', checkIn: '10:15', checkOut: '19:15' },
  ]
}

const AVAILABLE_DATES = ['2025-10-22', '2025-10-23', '2025-10-24']

export default function AdminAttendancePage() {
  const router = useRouter()
  const [checkedIn, setCheckedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  
  // Date States
  const [selectedDateIndex, setSelectedDateIndex] = useState(0)
  const activeDate = AVAILABLE_DATES[selectedDateIndex]

  // Search state
  const [searchQuery, setSearchQuery] = useState('')

  // View state
  const [viewType, setViewType] = useState<'Day' | 'Week' | 'Month'>('Day')

  // Attendance Records state
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceRecord[]>>(INITIAL_ATTENDANCE_DATA)

  const activeRecords = useMemo(() => {
    return attendanceData[activeDate] || []
  }, [attendanceData, activeDate])

  const filteredRecords = useMemo(() => {
    return activeRecords.filter(r => 
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.position.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [activeRecords, searchQuery])

  const formatDateLabel = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-')
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]
    const monthName = months[parseInt(month, 10) - 1]
    return `${parseInt(day, 10)}, ${monthName} ${year}`
  }

  const calculateHours = (checkIn: string, checkOut: string) => {
    if (!checkIn || !checkOut) return { work: '00:00', extra: '00:00' }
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

  const handleTimeChange = (recordId: string, field: 'checkIn' | 'checkOut', value: string) => {
    setAttendanceData(prev => {
      const currentList = prev[activeDate] || []
      const updatedList = currentList.map(item => {
        if (item.id === recordId) {
          return { ...item, [field]: value }
        }
        return item
      })
      return {
        ...prev,
        [activeDate]: updatedList
      }
    })
  }

  const handlePrevDate = () => {
    if (selectedDateIndex > 0) {
      setSelectedDateIndex(selectedDateIndex - 1)
    }
  }

  const handleNextDate = () => {
    if (selectedDateIndex < AVAILABLE_DATES.length - 1) {
      setSelectedDateIndex(selectedDateIndex + 1)
    }
  }

  const handleDateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const idx = AVAILABLE_DATES.indexOf(e.target.value)
    if (idx !== -1) {
      setSelectedDateIndex(idx)
    }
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
              A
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

      {/* Main Container */}
      <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
        {/* Header Title & Searchbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Admin & HR List view dashboard</p>
          </div>

          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search employee, role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-border bg-card pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors"
            />
          </div>
        </div>

        {/* Controls Section */}
        <div className="flex flex-wrap items-center justify-between border border-border rounded-lg bg-card/60 p-3 mb-6 gap-3">
          <div className="flex items-center gap-2">
            {/* Arrows */}
            <button
              onClick={handlePrevDate}
              disabled={selectedDateIndex === 0}
              className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground disabled:opacity-30 disabled:pointer-events-none transition"
              aria-label="Previous Day"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextDate}
              disabled={selectedDateIndex === AVAILABLE_DATES.length - 1}
              className="p-1.5 rounded border border-border hover:border-foreground bg-secondary text-foreground disabled:opacity-30 disabled:pointer-events-none transition"
              aria-label="Next Day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Date Select Dropdown */}
            <div className="relative">
              <select
                value={activeDate}
                onChange={handleDateSelect}
                className="appearance-none bg-secondary border border-border rounded px-3 py-1.5 text-xs text-foreground outline-none pr-8 cursor-pointer focus:border-foreground"
              >
                {AVAILABLE_DATES.map((d) => (
                  <option key={d} value={d}>
                    {formatDateLabel(d)}
                  </option>
                ))}
              </select>
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-[10px]">
                ▼
              </span>
            </div>

            {/* View Select Toggle */}
            <div className="flex items-center rounded border border-border bg-secondary overflow-hidden">
              <button
                onClick={() => setViewType('Day')}
                className={`px-3 py-1.5 text-xs font-semibold transition ${
                  viewType === 'Day' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Day
              </button>
              <button
                onClick={() => setViewType('Week')}
                className={`px-3 py-1.5 text-xs font-semibold transition ${
                  viewType === 'Week' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewType('Month')}
                className={`px-3 py-1.5 text-xs font-semibold transition ${
                  viewType === 'Month' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Month
              </button>
            </div>
          </div>
        </div>

        {/* Date Section Header & Table */}
        <div className="border border-border rounded-xl overflow-hidden bg-card flex-1 flex flex-col shadow-sm">
          {/* Table Header Section */}
          <div className="bg-secondary/60 px-5 py-3.5 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold tracking-wide text-foreground">
              {formatDateLabel(activeDate)}
            </span>
            <span className="text-xs text-muted-foreground">
              {filteredRecords.length} employees logged
            </span>
          </div>

          {/* Table Element */}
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
                {filteredRecords.map((record) => {
                  const hours = calculateHours(record.checkIn, record.checkOut)
                  return (
                    <tr key={record.id} className="hover:bg-secondary/20 transition-colors group">
                      {/* Employee Info */}
                      <td className="py-3 px-5 flex items-center gap-3">
                        <img
                          src={record.avatar}
                          alt={record.name}
                          className="h-9 w-9 rounded-full object-cover border border-border"
                        />
                        <div>
                          <div className="font-semibold text-foreground group-hover:text-black transition-colors">
                            {record.name}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {record.position}
                          </div>
                        </div>
                      </td>

                      {/* Check In */}
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                          <input
                            type="text"
                            value={record.checkIn}
                            onChange={(e) => handleTimeChange(record.id, 'checkIn', e.target.value)}
                            placeholder="hh:mm"
                            className="bg-card border border-border rounded px-2 py-1 w-16 text-center text-xs text-foreground outline-none focus:border-foreground transition-colors"
                          />
                        </div>
                      </td>

                      {/* Check Out */}
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                          <input
                            type="text"
                            value={record.checkOut}
                            onChange={(e) => handleTimeChange(record.id, 'checkOut', e.target.value)}
                            placeholder="hh:mm"
                            className="bg-card border border-border rounded px-2 py-1 w-16 text-center text-xs text-foreground outline-none focus:border-foreground transition-colors"
                          />
                        </div>
                      </td>

                      {/* Work Hours */}
                      <td className="py-3 px-5 font-mono text-foreground font-medium">
                        {hours.work}
                      </td>

                      {/* Extra Hours */}
                      <td className="py-3 px-5 font-mono text-emerald-650 font-bold">
                        {hours.extra !== '00:00' ? `+${hours.extra}` : '--:--'}
                      </td>
                    </tr>
                  )
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">
                      No attendance logs found matching search query.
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
