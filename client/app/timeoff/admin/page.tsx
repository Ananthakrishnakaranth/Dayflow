'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Check, X, Search, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react'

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

export default function AdminTimeOffPage() {
  const router = useRouter()
  const [checkedIn, setCheckedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Subtabs state
  const [activeTab, setActiveTab] = useState<'Time Off' | 'Allocation'>('Time Off')

  // Search state
  const [searchQuery, setSearchQuery] = useState('')

  // Requests state
  const [requests, setRequests] = useState<TimeOffRequest[]>([])

  // Load from localStorage or fallback to Seed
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

  // Filter requests by name or leave type
  const filteredRequests = useMemo(() => {
    return requests.filter(r => 
      r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.type.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [requests, searchQuery])

  // Count available totals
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

  // Handle Approve
  const handleApprove = (id: string) => {
    const updated = requests.map(r => {
      if (r.id === id) {
        return { ...r, status: 'Approved' }
      }
      return r
    })
    setRequests(updated)
    localStorage.setItem('timeoff_requests', JSON.stringify(updated))
  }

  // Handle Reject
  const handleReject = (id: string) => {
    const updated = requests.map(r => {
      if (r.id === id) {
        return { ...r, status: 'Rejected' }
      }
      return r
    })
    setRequests(updated)
    localStorage.setItem('timeoff_requests', JSON.stringify(updated))
  }

  // Format YYYY-MM-DD to DD/MM/YYYY
  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const parts = dateStr.split('-')
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`
    }
    return dateStr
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

      {/* Main content */}
      <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
        {/* Title */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Time Off</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Approve or reject employee leave requests</p>
        </div>

        {/* Subtabs bar */}
        <div className="flex items-center border-b border-border mb-6">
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
        </div>

        {/* Search bar and toolbar */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
          <button className="w-full md:w-auto rounded bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-neutral-800 transition">
            NEW
          </button>
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search applied leaves..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-border bg-card pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors shadow-sm"
            />
          </div>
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

        {/* Requests Table */}
        {activeTab === 'Time Off' ? (
          <div className="border border-border rounded-xl overflow-hidden bg-card flex-1 flex flex-col shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground text-xs font-semibold bg-secondary/20">
                    <th className="py-3 px-5">Name</th>
                    <th className="py-3 px-5">Start Date</th>
                    <th className="py-3 px-5">End Date</th>
                    <th className="py-3 px-5">Time off Type</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-secondary/10 transition-colors group">
                      {/* Name / Emp */}
                      <td className="py-4 px-5 flex items-center gap-3">
                        <img
                          src={request.employeeAvatar}
                          alt={request.employeeName}
                          className="h-9 w-9 rounded-full object-cover border border-border"
                        />
                        <div>
                          <div className="font-semibold text-foreground group-hover:text-black transition-colors">
                            {request.employeeName}
                          </div>
                        </div>
                      </td>

                      {/* Start Date */}
                      <td className="py-4 px-5 font-medium text-foreground">
                        {formatDate(request.startDate)}
                      </td>

                      {/* End Date */}
                      <td className="py-4 px-5 font-medium text-foreground">
                        {formatDate(request.endDate)}
                      </td>

                      {/* Time off Type */}
                      <td className="py-4 px-5 text-muted-foreground">
                        {request.type}
                        {request.attachment && (
                          <span className="ml-2 inline-flex items-center text-[10px] text-violet-600 bg-violet-50 border border-violet-100 rounded px-1.5 py-0.5">
                            📎 {request.attachment}
                          </span>
                        )}
                      </td>

                      {/* Status & Reject/Approve Controls */}
                      <td className="py-4 px-5">
                        {request.status === 'Pending' ? (
                          <div className="flex items-center gap-2">
                            {/* Reject Button (Red) */}
                            <button
                              onClick={() => handleReject(request.id)}
                              className="h-6 w-6 rounded bg-red-100 border border-red-200 hover:bg-red-500 hover:text-white flex items-center justify-center text-red-650 transition cursor-pointer"
                              title="Reject Request"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            {/* Approve Button (Green) */}
                            <button
                              onClick={() => handleApprove(request.id)}
                              className="h-6 w-6 rounded bg-green-100 border border-green-200 hover:bg-green-500 hover:text-white flex items-center justify-center text-green-700 transition cursor-pointer"
                              title="Approve Request"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : request.status === 'Approved' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-0.5 rounded border border-green-200">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-100 px-2.5 py-0.5 rounded border border-red-250">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Rejected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredRequests.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">
                        No time off requests found matching search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="border border-border rounded-xl bg-card p-10 text-center text-muted-foreground">
            No allocations defined. Select Time Off to view leave lists.
          </div>
        )}
      </main>
    </div>
  )
}
