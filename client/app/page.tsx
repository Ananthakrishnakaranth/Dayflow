'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

type AttendanceStatus = 'present' | 'leave' | 'absent'

type Employee = {
  id: string
  name: string
  status: AttendanceStatus
}

const MOCK_EMPLOYEES: Employee[] = [
  { id: '1', name: 'Ava Thompson', status: 'present' },
  { id: '2', name: 'Liam Chen', status: 'leave' },
  { id: '3', name: 'Sofia Patel', status: 'present' },
  { id: '4', name: 'Noah Rivera', status: 'absent' },
  { id: '5', name: 'Mia Johnson', status: 'present' },
  { id: '6', name: 'Ethan Brooks', status: 'leave' },
  { id: '7', name: 'Zara Malik', status: 'present' },
  { id: '8', name: 'Oscar Lindqvist', status: 'absent' },
  { id: '9', name: 'Priya Nair', status: 'present' },
]

const CURRENT_USER = { name: 'Jo Doe' }

export default function DashboardPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'employees' | 'attendance' | 'timeoff'>('employees')
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [checkedIn, setCheckedIn] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [employees, setEmployees] = useState(MOCK_EMPLOYEES)
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false)
  const [newEmployee, setNewEmployee] = useState({ name: '', status: 'present' as AttendanceStatus })

  const filteredEmployees = useMemo(
    () => employees.filter((e) => e.name.toLowerCase().includes(search.toLowerCase())),
    [search, employees]
  )

  function handleAddEmployee() {
    if (!newEmployee.name.trim()) return
    
    const employee: Employee = {
      id: String(employees.length + 1),
      name: newEmployee.name,
      status: newEmployee.status,
    }
    
    setEmployees([...employees, employee])
    setNewEmployee({ name: '', status: 'present' })
    setShowNewEmployeeModal(false)
  }

  return (
    <div className="min-h-screen bg-black text-neutral-100">
      {/* Top nav */}
      <header className="flex items-center justify-between border-b border-neutral-800 px-6 py-3">
        <div className="flex items-center gap-8">
          <span className="text-sm font-medium text-neutral-400">Company logo</span>
          <nav className="flex items-center gap-6 text-sm">
            <TabButton label="Employees" active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} />
            <TabButton label="Attendance" active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} />
            <TabButton label="Time off" active={activeTab === 'timeoff'} onClick={() => setActiveTab('timeoff')} />
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCheckedIn((v) => !v)}
            className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-violet-500"
          >
            {checkedIn ? 'Check out' : 'Check in'}
          </button>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="true"
              aria-expanded={menuOpen}
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-medium"
            >
              {CURRENT_USER.name.charAt(0)}
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-black ${
                  checkedIn ? 'bg-green-500' : 'bg-red-500'
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 overflow-hidden rounded-md border border-neutral-800 bg-neutral-950 shadow-lg">
                <button className="block w-full px-4 py-2.5 text-left text-sm text-neutral-200 hover:bg-neutral-900">
                  My profile
                </button>
                <button onClick={() => router.push('/signup')} className="block w-full px-4 py-2.5 text-left text-sm text-neutral-200 hover:bg-neutral-900">
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-4">
        <button onClick={() => setShowNewEmployeeModal(true)} className="rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500">
          New
        </button>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search"
          className="w-full max-w-md rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-violet-500"
        />
      </div>

      {/* Employee card grid */}
      <div className="grid grid-cols-1 gap-4 px-6 pb-10 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEmployees.map((employee) => (
          <button
            key={employee.id}
            onClick={() => setSelectedEmployee(employee)}
            className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-4 text-left transition hover:border-violet-500"
          >
            <div className="relative shrink-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-neutral-800 text-sm font-medium text-neutral-300">
                {employee.name.charAt(0)}
              </div>
              <StatusIndicator status={employee.status} />
            </div>
            <span className="text-sm text-neutral-200">{employee.name}</span>
          </button>
        ))}

        {filteredEmployees.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-neutral-500">No employees match your search.</p>
        )}
      </div>

      {/* View-only profile modal */}
      {selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setSelectedEmployee(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border border-neutral-800 bg-neutral-950 p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-md bg-neutral-800 text-lg font-medium text-neutral-300">
                {selectedEmployee.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-100">{selectedEmployee.name}</p>
                <p className="text-xs capitalize text-neutral-500">{selectedEmployee.status}</p>
              </div>
            </div>
            <p className="text-xs text-neutral-500">
              View-only mode — details load here from the employee's profile record.
            </p>
            <button
              onClick={() => setSelectedEmployee(null)}
              className="mt-5 w-full rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:border-violet-500"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* New employee modal */}
      {showNewEmployeeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setShowNewEmployeeModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border border-neutral-800 bg-neutral-950 p-6"
          >
            <h2 className="mb-4 text-lg font-medium text-neutral-100">Add New Employee</h2>
            
            <label htmlFor="empName" className="mb-2 block text-sm text-neutral-300">
              Employee Name
            </label>
            <input
              id="empName"
              type="text"
              value={newEmployee.name}
              onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
              className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 outline-none focus:border-violet-500"
              placeholder="Enter employee name"
            />

            <label htmlFor="empStatus" className="mb-2 block text-sm text-neutral-300">
              Status
            </label>
            <select
              id="empStatus"
              value={newEmployee.status}
              onChange={(e) => setNewEmployee({ ...newEmployee, status: e.target.value as AttendanceStatus })}
              className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 outline-none focus:border-violet-500"
            >
              <option value="present">Present</option>
              <option value="leave">Leave</option>
              <option value="absent">Absent</option>
            </select>

            <div className="flex gap-2">
              <button
                onClick={handleAddEmployee}
                className="flex-1 rounded-md bg-violet-600 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
              >
                Add Employee
              </button>
              <button
                onClick={() => setShowNewEmployeeModal(false)}
                className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:border-violet-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function TabButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`border-b-2 pb-3 pt-3 transition ${
        active ? 'border-violet-500 text-neutral-100' : 'border-transparent text-neutral-500 hover:text-neutral-300'
      }`}
    >
      {label}
    </button>
  )
}

// Status dot legend:
// green  = present in the office
// yellow = absent (no time off applied)
// plane  = on leave
function StatusIndicator({ status }: { status: AttendanceStatus }) {
  if (status === 'leave') {
    return (
      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-black bg-neutral-800 text-[9px]">
        <PlaneIcon />
      </span>
    )
  }
  return (
    <span
      className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-black ${
        status === 'present' ? 'bg-green-500' : 'bg-yellow-500'
      }`}
    />
  )
}

function PlaneIcon() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" className="text-neutral-300">
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2.5 1.5V22l4-1 4 1v-1.5L13 19v-5.5l8 2.5Z" />
    </svg>
  )
}
