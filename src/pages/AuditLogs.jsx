import { useState, useMemo } from 'react'
import {
  Search, Download, Printer, Filter, ChevronLeft, ChevronRight,
  CheckCircle, XCircle, Users, Activity, AlertTriangle, MoreVertical
} from 'lucide-react'
import { format } from 'date-fns'
import { MOCK_LOGS, MOCK_USERS } from '../lib/mockData'
import Sidebar from '../components/layout/Sidebar'
import MobileHeader from '../components/layout/MobileHeader'
import BottomTabBar from '../components/layout/BottomTabBar'
import Badge from '../components/ui/Badge'
import clsx from 'clsx'

const PER_PAGE = 10
const ACTION_TYPES = [
  'All Actions',
  'Login Success', 'Login Failed',
  'Door Unlocked', 'Door Locked',
  'Light Turned On', 'Light Turned Off',
  'Motor Started', 'Motor Stopped',
  'Unauthorized Access Attempt',
  'User Approved', 'System Restart',
]

export default function AuditLogs() {
  const [search,     setSearch]     = useState('')
  const [userFilter, setUserFilter] = useState('All Users')
  const [actionType, setActionType] = useState('All Actions')
  const [dateFrom,   setDateFrom]   = useState('')
  const [dateTo,     setDateTo]     = useState('')
  const [page,       setPage]       = useState(1)

  const userOptions = ['All Users', ...MOCK_USERS.filter(u => u.status !== 'pending').map(u => u.full_name)]

  const filtered = useMemo(() => {
    return MOCK_LOGS.filter(log => {
      if (userFilter !== 'All Users' && log.user_name !== userFilter) return false
      if (actionType !== 'All Actions' && log.action !== actionType) return false
      if (dateFrom && new Date(log.timestamp) < new Date(dateFrom)) return false
      if (dateTo   && new Date(log.timestamp) > new Date(dateTo + 'T23:59:59')) return false
      if (search) {
        const q = search.toLowerCase()
        if (!log.user_name?.toLowerCase().includes(q) &&
            !log.action?.toLowerCase().includes(q) &&
            !log.employee_id?.toLowerCase().includes(q) &&
            !log.device_name?.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [search, userFilter, actionType, dateFrom, dateTo])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const pageData   = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const activeAlerts  = MOCK_LOGS.filter(l => l.result === 'failed').length
  const loggedStaff   = new Set(MOCK_LOGS.filter(l => l.user_id).map(l => l.user_id)).size
  const velocity      = (MOCK_LOGS.length / 60).toFixed(1)

  const handleExport = () => {
    const csv = [
      ['Timestamp', 'User', 'Employee ID', 'Action', 'Device', 'Result', 'Details'].join(','),
      ...filtered.map(l => [
        `"${format(new Date(l.timestamp), 'yyyy-MM-dd HH:mm:ss')}"`,
        `"${l.user_name}"`, `"${l.employee_id}"`, `"${l.action}"`,
        `"${l.device_name ?? ''}"`, `"${l.result}"`, `"${l.details ?? ''}"`
      ].join(','))
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a'); a.href = url
    a.download = `audit-log-${format(new Date(), 'yyyyMMdd')}.csv`
    a.click(); URL.revokeObjectURL(url)
  }

  const handlePrint = () => window.print()

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <MobileHeader title="Audit Logs" />

      <main className="lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="page-content">

          {/* Header */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Audit Logs</h1>
              <p className="text-slate-400 text-sm mt-0.5">Complete access and event history</p>
            </div>
            <div className="flex gap-2">
              <button onClick={handleExport} className="btn-secondary text-sm">
                <Download className="w-4 h-4" /> Export
              </button>
              <button onClick={handlePrint} className="btn-secondary text-sm">
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-slate-400" />
              <p className="text-sm font-bold text-slate-600">Filters</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text" placeholder="Search logs..."
                  value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="input pl-9"
                />
              </div>
              {/* User dropdown */}
              <select
                value={userFilter} onChange={e => { setUserFilter(e.target.value); setPage(1) }}
                className="select"
              >
                {userOptions.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
              {/* Action type */}
              <select
                value={actionType} onChange={e => { setActionType(e.target.value); setPage(1) }}
                className="select"
              >
                {ACTION_TYPES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              {/* Date from */}
              <div className="flex gap-2">
                <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }} className="input flex-1" />
                <input type="date" value={dateTo}   onChange={e => { setDateTo(e.target.value);   setPage(1) }} className="input flex-1" />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {['Timestamp', 'User', 'Action', 'Device', 'Result', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xxs font-bold uppercase tracking-wider text-slate-400">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {pageData.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-slate-400 text-sm">
                        No log entries match your filters
                      </td>
                    </tr>
                  ) : pageData.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      {/* Timestamp */}
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-slate-700 font-mono whitespace-nowrap">
                          {format(new Date(log.timestamp), 'MMM d, HH:mm')}
                        </p>
                        <p className="text-xxs text-slate-400">
                          {format(new Date(log.timestamp), 'yyyy')}
                        </p>
                      </td>

                      {/* User */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white text-xxs font-bold flex-shrink-0">
                            {log.avatar}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-700">{log.user_name}</p>
                            <p className="text-xxs text-slate-400 font-mono">{log.employee_id}</p>
                          </div>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-slate-700">{log.action}</p>
                        {log.device_name && (
                          <p className="text-xxs text-slate-400 mt-0.5">{log.device_name}</p>
                        )}
                      </td>

                      {/* Device */}
                      <td className="px-4 py-3.5">
                        <p className="text-xs text-slate-500">
                          {log.device_name ? log.device_name.split('—')[0].trim() : '—'}
                        </p>
                      </td>

                      {/* Result */}
                      <td className="px-4 py-3.5">
                        <Badge variant={log.result} />
                      </td>

                      {/* Details menu */}
                      <td className="px-4 py-3.5">
                        <div className="relative group">
                          <button className="btn-icon">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          <div className="absolute right-0 top-8 bg-white border border-slate-100 rounded-xl shadow-card-hover p-3 w-56 z-10 hidden group-hover:block animate-fade-in">
                            <p className="text-xxs font-bold text-slate-400 uppercase mb-1">Details</p>
                            <p className="text-xs text-slate-600 leading-relaxed">{log.details ?? '—'}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
              <p className="text-xs text-slate-400 font-medium">
                Showing {filtered.length === 0 ? 0 : (page - 1) * PER_PAGE + 1} to {Math.min(page * PER_PAGE, filtered.length)} of{' '}
                <span className="font-bold text-slate-600">{filtered.length}</span> entries
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className={clsx('btn-icon', page === 1 && 'opacity-30 cursor-not-allowed')}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                  const pg = i + 1
                  return (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={clsx(
                        'w-7 h-7 rounded-lg text-xs font-bold transition-all',
                        pg === page ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:bg-slate-100'
                      )}
                    >{pg}</button>
                  )
                })}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className={clsx('btn-icon', page === totalPages && 'opacity-30 cursor-not-allowed')}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800">{activeAlerts}</p>
                <p className="text-xxs font-bold uppercase tracking-wider text-slate-400">Active Alerts</p>
              </div>
            </div>
            <div className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800">{loggedStaff}</p>
                <p className="text-xxs font-bold uppercase tracking-wider text-slate-400">Logged Staff</p>
              </div>
            </div>
            <div className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800">{velocity}</p>
                <p className="text-xxs font-bold uppercase tracking-wider text-slate-400">Events / min</p>
              </div>
            </div>
          </div>

        </div>
      </main>

      <BottomTabBar />
    </div>
  )
}
