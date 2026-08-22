'use client'

import { useEffect, useMemo, useState } from 'react'
import { Upload, X } from 'lucide-react'
import { api, apiErrorMessage } from '@/lib/api'

type LeaveRequest = {
  id: string
  leaveType: string
  startDate: string
  endDate: string
  days: number
  status: string
  remarks: string | null
  attachmentUrl: string | null
}

type Balance = { leaveType: string; allocatedDays: number; usedDays: number; remainingDays: number }

const LEAVE_TYPES = ['PAID', 'SICK', 'UNPAID']
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function toISODate(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export default function EmployeeTimeOffPage() {
  const year = new Date().getFullYear()
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [balances, setBalances] = useState<Balance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [leaveType, setLeaveType] = useState('PAID')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [remarks, setRemarks] = useState('')
  const [attachment, setAttachment] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  function loadAll() {
    setLoading(true)
    setError('')
    Promise.all([api.get('/leave/requests'), api.get('/leave/balances')])
      .then(([reqRes, balRes]) => {
        setRequests(reqRes.data.data)
        setBalances(balRes.data.data)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load time off data.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadAll()
  }, [])

  const paidBalance = balances.find((b) => b.leaveType === 'PAID')
  const sickBalance = balances.find((b) => b.leaveType === 'SICK')

  const leaveDatesMap = useMemo(() => {
    const map: Record<string, LeaveRequest> = {}
    requests.forEach((r) => {
      const start = new Date(r.startDate)
      const end = new Date(r.endDate)
      const current = new Date(start)
      while (current <= end) {
        map[current.toISOString().split('T')[0]] = r
        current.setDate(current.getDate() + 1)
      }
    })
    return map
  }, [requests])

  const allocationDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    return diff > 0 ? diff : 0
  }, [startDate, endDate])

  function handleDateClick(y: number, m: number, d: number) {
    const dateStr = toISODate(y, m, d)
    setStartDate(dateStr)
    setEndDate(dateStr)
    setLeaveType('PAID')
    setAttachment(null)
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!startDate || !endDate) return
    setFormError('')
    setSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('leaveType', leaveType)
      formData.append('startDate', startDate)
      formData.append('endDate', endDate)
      if (remarks) formData.append('remarks', remarks)
      if (attachment) formData.append('attachment', attachment)

      await api.post('/leave/requests', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      setModalOpen(false)
      setRemarks('')
      loadAll()
    } catch (err) {
      setFormError(apiErrorMessage(err, 'Could not submit this request.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancel(id: string) {
    try {
      await api.delete(`/leave/requests/${id}`)
      loadAll()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not cancel this request.'))
    }
  }

  const yearCalendar = useMemo(
    () =>
      MONTH_NAMES.map((name, monthIdx) => ({
        name,
        monthIdx,
        firstDay: new Date(year, monthIdx, 1).getDay(),
        totalDays: new Date(year, monthIdx + 1, 0).getDate(),
      })),
    [year]
  )

  return (
    <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Time Off</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Apply for leaves and track your year schedule</p>
        </div>
        <button
          onClick={() => {
            const today = new Date()
            handleDateClick(today.getFullYear(), today.getMonth(), today.getDate())
          }}
          className="rounded bg-foreground px-4 py-1.5 text-xs font-semibold text-background hover:bg-neutral-800 transition"
        >
          NEW
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-xl w-full mb-6">
        <div className="border border-border rounded-lg bg-card p-4 shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Paid time Off</h3>
          <p className="text-xl font-bold text-foreground mt-1">{paidBalance?.remainingDays ?? '—'} Days Available</p>
        </div>
        <div className="border border-border rounded-lg bg-card p-4 shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Sick time off</h3>
          <p className="text-xl font-bold text-foreground mt-1">{sickBalance?.remainingDays ?? '—'} Days Available</p>
        </div>
      </div>

      <div className="flex items-center gap-6 text-xs text-muted-foreground mb-6">
        <Legend color="bg-amber-400" label="Pending" />
        <Legend color="bg-green-500" label="Approved" />
        <Legend color="bg-red-500" label="Rejected" />
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-sm text-gray-400">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 bg-card border border-border rounded-xl p-6 shadow-sm overflow-y-auto flex-1 max-h-[50vh]">
          {yearCalendar.map((month) => (
            <div key={month.name} className="flex flex-col border border-border/40 rounded-lg p-3 bg-secondary/15">
              <h4 className="text-xs font-bold text-foreground mb-2 text-center border-b border-border/30 pb-1.5">
                {month.name} {year}
              </h4>
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground font-bold mb-1">
                {WEEKDAYS.map((w, idx) => (
                  <span key={idx}>{w}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {Array.from({ length: month.firstDay }).map((_, idx) => (
                  <span key={`blank-${idx}`} className="h-6 w-6" />
                ))}
                {Array.from({ length: month.totalDays }).map((_, idx) => {
                  const dayNum = idx + 1
                  const dateKey = toISODate(year, month.monthIdx, dayNum)
                  const applied = leaveDatesMap[dateKey]

                  let style = 'text-foreground hover:bg-secondary'
                  if (applied) {
                    if (applied.status === 'PENDING') style = 'bg-amber-400 text-black font-semibold rounded'
                    else if (applied.status === 'APPROVED') style = 'bg-green-500 text-white font-semibold rounded'
                    else if (applied.status === 'REJECTED') style = 'bg-red-500 text-white font-semibold rounded'
                  }

                  return (
                    <button
                      key={dayNum}
                      onClick={() => handleDateClick(year, month.monthIdx, dayNum)}
                      className={`h-6 w-6 flex items-center justify-center text-[11px] transition duration-150 cursor-pointer ${style}`}
                    >
                      {dayNum}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Requests list */}
      <div className="mt-6 border border-border rounded-xl overflow-hidden bg-card shadow-sm">
        <div className="bg-secondary/60 px-5 py-3.5 border-b border-border text-sm font-semibold">My Requests</div>
        <div className="divide-y divide-border">
          {requests.length === 0 && <p className="px-5 py-6 text-sm text-muted-foreground">No requests yet.</p>}
          {requests.map((r) => (
            <div key={r.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <div>
                <span className="font-medium">{r.leaveType}</span>
                <span className="ml-2 text-muted-foreground">
                  {new Date(r.startDate).toLocaleDateString('en-GB')} - {new Date(r.endDate).toLocaleDateString('en-GB')} ({r.days}d)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase text-muted-foreground">{r.status}</span>
                {r.status === 'PENDING' && (
                  <button onClick={() => handleCancel(r.id)} className="text-xs text-red-600 hover:underline">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Request Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl relative">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h2 className="text-base font-bold text-foreground">Time off Type Request</h2>
              <button onClick={() => setModalOpen(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="leaveType" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Time off Type
                </label>
                <select
                  id="leaveType"
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-xs text-foreground outline-none focus:border-foreground cursor-pointer"
                >
                  {LEAVE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Validity Period</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-muted-foreground font-semibold">Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full bg-secondary border border-border rounded-md px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-foreground" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground font-semibold">End Date</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full bg-secondary border border-border rounded-md px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-foreground" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Allocation</label>
                <p className="text-xs font-semibold text-foreground bg-secondary px-3 py-2 rounded border border-border inline-block">
                  {allocationDays > 0 ? String(allocationDays).padStart(2, '0') : '--'} Days
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Remarks</label>
                <input
                  type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-xs text-foreground outline-none focus:border-foreground"
                />
              </div>

              {leaveType === 'SICK' && (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Attachment <span className="text-red-500">*</span>
                  </label>
                  <div className="relative border border-dashed border-border bg-secondary hover:bg-secondary/75 rounded-md p-4 text-center cursor-pointer transition">
                    <input
                      type="file"
                      onChange={(e) => setAttachment(e.target.files?.[0] ?? null)}
                      required
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Upload className="mx-auto h-5 w-5 text-muted-foreground mb-1.5" />
                    <span className="text-xs text-muted-foreground block">
                      {attachment ? attachment.name : 'Upload certificate (required for sick leave)'}
                    </span>
                  </div>
                </div>
              )}

              {formError && <p className="text-xs text-red-500">{formError}</p>}

              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 rounded-md bg-foreground py-2 text-xs font-semibold text-background transition hover:bg-neutral-800 disabled:opacity-60">
                  {submitting ? 'Submitting…' : 'Submit'}
                </button>
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 rounded-md border border-border py-2 text-xs font-semibold text-foreground hover:border-foreground transition">
                  Discard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-full ${color} border border-black/10`} />
      <span>{label}</span>
    </div>
  )
}
