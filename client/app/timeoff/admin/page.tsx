'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, X, Search, CheckCircle, AlertTriangle } from 'lucide-react'
import { api, apiErrorMessage, fileUrl } from '@/lib/api'

type LeaveRequest = {
  id: string
  userId: string
  employeeName: string
  leaveType: string
  startDate: string
  endDate: string
  days: number
  status: string
  remarks: string | null
  hrComments: string | null
  attachmentUrl: string | null
}

type Allocation = {
  id: string
  leaveType: string
  allocatedDays: number
  usedDays: number
  user: { id: string; firstName: string; lastName: string; employeeId: string }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-GB')
}

export default function AdminTimeOffPage() {
  const [activeTab, setActiveTab] = useState<'Time Off' | 'Allocation'>('Time Off')
  const [searchQuery, setSearchQuery] = useState('')
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [allocations, setAllocations] = useState<Allocation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actioningId, setActioningId] = useState<string | null>(null)

  function loadRequests() {
    setLoading(true)
    setError('')
    api
      .get('/leave/requests')
      .then((res) => setRequests(res.data.data))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load time off requests.')))
      .finally(() => setLoading(false))
  }

  function loadAllocations() {
    setLoading(true)
    setError('')
    api
      .get('/leave/allocations')
      .then((res) => setAllocations(res.data.data))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load allocations.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (activeTab === 'Time Off') loadRequests()
    else loadAllocations()
  }, [activeTab])

  const filteredRequests = useMemo(
    () =>
      requests.filter(
        (r) =>
          r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.leaveType.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [requests, searchQuery]
  )

  async function handleReview(id: string, action: 'approve' | 'reject') {
    setActioningId(id)
    try {
      await api.patch(`/leave/requests/${id}/${action}`, {})
      loadRequests()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not update this request.'))
    } finally {
      setActioningId(null)
    }
  }

  async function handleAllocationChange(userId: string, leaveType: string, allocatedDays: number) {
    try {
      await api.put(`/leave/allocations/${userId}`, { leaveType, allocatedDays })
      loadAllocations()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not update allocation.'))
    }
  }

  return (
    <main className="flex-1 flex flex-col px-6 py-6 max-w-7xl w-full mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Time Off</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Approve or reject employee leave requests</p>
      </div>

      <div className="flex items-center border-b border-border mb-6">
        <div className="flex gap-6 text-sm">
          {(['Time Off', 'Allocation'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 pb-3 pt-2 font-semibold transition ${
                activeTab === tab ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'Time Off' && (
        <div className="relative w-full md:max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search employee or leave type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-border bg-card pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors shadow-sm"
          />
        </div>
      )}

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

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
                {loading ? (
                  <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">Loading…</td></tr>
                ) : filteredRequests.length === 0 ? (
                  <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">No time off requests found.</td></tr>
                ) : (
                  filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-secondary/10 transition-colors group">
                      <td className="py-4 px-5 font-semibold text-foreground">{request.employeeName}</td>
                      <td className="py-4 px-5 font-medium text-foreground">{formatDate(request.startDate)}</td>
                      <td className="py-4 px-5 font-medium text-foreground">{formatDate(request.endDate)}</td>
                      <td className="py-4 px-5 text-muted-foreground">
                        {request.leaveType}
                        {request.attachmentUrl && (
                          <a
                            href={fileUrl(request.attachmentUrl) ?? '#'}
                            target="_blank"
                            className="ml-2 inline-flex items-center text-[10px] text-violet-600 bg-violet-50 border border-violet-100 rounded px-1.5 py-0.5"
                          >
                            📎 attachment
                          </a>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        {request.status === 'PENDING' ? (
                          <div className="flex items-center gap-2">
                            <button
                              disabled={actioningId === request.id}
                              onClick={() => handleReview(request.id, 'reject')}
                              className="h-6 w-6 rounded bg-red-100 border border-red-200 hover:bg-red-500 hover:text-white flex items-center justify-center text-red-600 transition cursor-pointer disabled:opacity-50"
                              title="Reject Request"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={actioningId === request.id}
                              onClick={() => handleReview(request.id, 'approve')}
                              className="h-6 w-6 rounded bg-green-100 border border-green-200 hover:bg-green-500 hover:text-white flex items-center justify-center text-green-700 transition cursor-pointer disabled:opacity-50"
                              title="Approve Request"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : request.status === 'APPROVED' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-0.5 rounded border border-green-200">
                            <CheckCircle className="h-3.5 w-3.5" /> Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-100 px-2.5 py-0.5 rounded border border-red-200">
                            <AlertTriangle className="h-3.5 w-3.5" /> Rejected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden bg-card flex-1 flex flex-col shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs font-semibold bg-secondary/20">
                  <th className="py-3 px-5">Employee</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5">Allocated Days</th>
                  <th className="py-3 px-5">Used</th>
                  <th className="py-3 px-5">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">Loading…</td></tr>
                ) : allocations.length === 0 ? (
                  <tr><td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">No allocations defined yet.</td></tr>
                ) : (
                  allocations.map((a) => (
                    <tr key={a.id} className="hover:bg-secondary/10 transition-colors">
                      <td className="py-3 px-5 font-semibold text-foreground">{a.user.firstName} {a.user.lastName}</td>
                      <td className="py-3 px-5 text-muted-foreground">{a.leaveType}</td>
                      <td className="py-3 px-5">
                        <input
                          type="number"
                          defaultValue={a.allocatedDays}
                          onBlur={(e) => {
                            const v = Number(e.target.value)
                            if (!Number.isNaN(v) && v !== a.allocatedDays) handleAllocationChange(a.user.id, a.leaveType, v)
                          }}
                          className="w-20 rounded border border-border bg-secondary px-2 py-1 text-xs outline-none focus:border-foreground"
                        />
                      </td>
                      <td className="py-3 px-5">{a.usedDays}</td>
                      <td className="py-3 px-5 font-semibold">{a.allocatedDays - a.usedDays}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  )
}
