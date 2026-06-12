import { useState } from 'react'
import { Users, Clock, CheckCircle, XCircle, Pencil, Ban, UserCheck } from 'lucide-react'
import { format } from 'date-fns'
import { MOCK_USERS } from '../lib/mockData'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/layout/Sidebar'
import MobileHeader from '../components/layout/MobileHeader'
import BottomTabBar from '../components/layout/BottomTabBar'
import Badge from '../components/ui/Badge'
import clsx from 'clsx'

export default function AdminPanel() {
  const { approveUser, rejectUser } = useAuth()
  const [activeTab, setActiveTab] = useState('pending')
  const [users, setUsers] = useState(MOCK_USERS)

  const pending  = users.filter(u => u.status === 'pending')
  const allUsers = users.filter(u => u.status !== 'pending')

  const handleApprove = (userId) => {
    approveUser(userId)
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'approved' } : u))
  }

  const handleReject = (userId) => {
    rejectUser(userId)
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'rejected' } : u))
  }

  const handleDisable = (userId) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'rejected' } : u))
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <MobileHeader title="Admin Panel" />

      <main className="lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="page-content">

          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
            <p className="text-slate-400 text-sm mt-0.5">Manage worker enrollment and access</p>
          </div>

          {/* Summary row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Pending Approvals', value: pending.length,  color: 'amber',   icon: Clock },
              { label: 'Active Workers',    value: users.filter(u => u.status === 'approved').length, color: 'emerald', icon: UserCheck },
              { label: 'Total Enrolled',   value: users.length,    color: 'blue',    icon: Users },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="card p-4 flex items-center gap-3 card-hover">
                <div className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                  color === 'amber'   && 'bg-amber-50 text-amber-600',
                  color === 'emerald' && 'bg-emerald-50 text-emerald-600',
                  color === 'blue'    && 'bg-blue-50 text-blue-600',
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{value}</p>
                  <p className="text-xxs font-bold uppercase tracking-wider text-slate-400">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
            {[
              { key: 'pending', label: 'Pending Approvals', count: pending.length },
              { key: 'all',     label: 'All Users',         count: allUsers.length },
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={clsx(
                  'px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-2',
                  activeTab === key
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                {label}
                <span className={clsx(
                  'text-xxs font-bold px-1.5 py-0.5 rounded-full',
                  activeTab === key
                    ? key === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                    : 'bg-slate-200 text-slate-500'
                )}>{count}</span>
              </button>
            ))}
          </div>

          {/* ── Pending Approvals ─────────────────────────────────────────── */}
          {activeTab === 'pending' && (
            <div className="animate-fade-in">
              {pending.length === 0 ? (
                <div className="card p-12 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto text-emerald-400 mb-3" />
                  <p className="font-bold text-slate-700 text-lg">All caught up!</p>
                  <p className="text-slate-400 text-sm">No pending enrollment requests.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pending.map(user => (
                    <div key={user.id} className="card p-5 flex flex-col gap-4 card-hover">
                      {/* User info */}
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {user.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 text-sm">{user.full_name}</p>
                          <p className="text-xxs font-mono text-slate-500 mt-0.5">{user.employee_id}</p>
                          <span className="badge-amber badge text-xxs mt-1">{user.department}</span>
                        </div>
                      </div>

                      {/* Request date */}
                      <div className="bg-slate-50 rounded-xl px-3 py-2 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <p className="text-xxs text-slate-500">
                          Requested: <span className="font-semibold text-slate-600">
                            {format(new Date(user.created_at), 'MMM d, yyyy · HH:mm')}
                          </span>
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(user.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 rounded-xl transition-all"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(user.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 border border-red-400 text-red-500 hover:bg-red-500 hover:text-white text-xs font-bold py-2.5 rounded-xl transition-all"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── All Users table ───────────────────────────────────────────── */}
          {activeTab === 'all' && (
            <div className="card overflow-hidden animate-fade-in">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {['Name', 'Employee ID', 'Department', 'Status', 'Role', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xxs font-bold uppercase tracking-wider text-slate-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {allUsers.map(user => (
                      <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white text-xxs font-bold flex-shrink-0">
                              {user.avatar}
                            </div>
                            <p className="text-xs font-semibold text-slate-700">{user.full_name}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono text-slate-500">{user.employee_id}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">{user.department}</td>
                        <td className="px-4 py-3.5"><Badge variant={user.status} /></td>
                        <td className="px-4 py-3.5"><Badge variant={user.role} /></td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1">
                            <button className="btn-icon" title="Edit">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {user.status === 'approved' && (
                              <button
                                onClick={() => handleDisable(user.id)}
                                className="btn-icon text-red-400 hover:text-red-600 hover:bg-red-50"
                                title="Disable"
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>

      <BottomTabBar />
    </div>
  )
}
