import { useState, useMemo } from 'react'
import {
  Monitor, Cpu, DoorOpen, Clock, Users, RefreshCw, SlidersHorizontal
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import {
  MOCK_DEVICES, MOCK_LOGS, DEPARTMENTS, ROOMS_BY_DEPT, getMockStats
} from '../lib/mockData'
import Sidebar from '../components/layout/Sidebar'
import MobileHeader from '../components/layout/MobileHeader'
import BottomTabBar from '../components/layout/BottomTabBar'
import StatCard from '../components/ui/StatCard'
import DeviceCard from '../components/ui/DeviceCard'
import ActivityFeed from '../components/ui/ActivityFeed'
import WeatherWidget from '../components/ui/WeatherWidget'

export default function Dashboard() {
  const { currentUser } = useAuth()
  const [devices, setDevices] = useState(MOCK_DEVICES)

  // Department/Room selectors
  const [selectedDept, setSelectedDept]   = useState(currentUser?.department ?? DEPARTMENTS[0])
  const [selectedRoom, setSelectedRoom]   = useState('')
  const [viewDept, setViewDept]           = useState(currentUser?.department ?? DEPARTMENTS[0])
  const [viewRoom, setViewRoom]           = useState('')

  const roomsForDept = ROOMS_BY_DEPT[selectedDept] ?? []

  const handleSwitchView = () => {
    setViewDept(selectedDept)
    setViewRoom(selectedRoom || roomsForDept[0])
  }

  const effectiveRoom = viewRoom || (ROOMS_BY_DEPT[viewDept]?.[0] ?? '')

  // Filter devices for current view
  const roomDevices = useMemo(() =>
    devices.filter(d => d.department === viewDept && d.room === effectiveRoom),
    [devices, viewDept, effectiveRoom]
  )

  // Stats
  const stats = useMemo(() => getMockStats(devices), [devices])

  // Toggle handler
  const handleToggle = (deviceId, newStatus, changedBy) => {
    setDevices(prev => prev.map(d =>
      d.id === deviceId
        ? { ...d, status: newStatus, last_changed_by: changedBy, last_changed_at: new Date().toISOString() }
        : d
    ))
  }

  const lastLogin = currentUser?.last_login
    ? formatDistanceToNow(new Date(currentUser.last_login), { addSuffix: true })
    : 'Just now'

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <MobileHeader title="Dashboard" />

      <main className="lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="page-content">

          {/* Page header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Access Dashboard</h1>
              <p className="text-slate-400 text-sm mt-0.5">
                Welcome back, <span className="text-slate-600 font-semibold">{currentUser?.full_name}</span>
              </p>
            </div>
            <button
              onClick={() => setDevices([...MOCK_DEVICES])}
              className="btn-icon flex-shrink-0 mt-1"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* ── Stat cards ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Monitor}
              label="Total Devices"
              value={stats.total}
              sub={`Across ${stats.rooms} rooms`}
              color="blue"
              trend="up"
            />
            <StatCard
              icon={Cpu}
              label="Active Devices"
              value={stats.active}
              sub={`${stats.pct}% operational`}
              color="emerald"
              trend={stats.pct > 60 ? 'up' : 'flat'}
            />
            <StatCard
              icon={Clock}
              label="Your Last Login"
              value={lastLogin}
              color="amber"
            />
            <StatCard
              icon={DoorOpen}
              label="Total Rooms"
              value={stats.rooms}
              sub="Workshop zones"
              color="slate"
            />
          </div>

          {/* ── Department / Room selector ──────────────────────────────────── */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              <p className="section-title text-base">Zone Selection</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1">
                <label className="label">Department Selection</label>
                <select
                  value={selectedDept}
                  onChange={e => { setSelectedDept(e.target.value); setSelectedRoom('') }}
                  className="select"
                >
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="flex-1">
                <label className="label">Assigned Room</label>
                <select
                  value={selectedRoom}
                  onChange={e => setSelectedRoom(e.target.value)}
                  className="select"
                >
                  <option value="">Select room...</option>
                  {roomsForDept.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <button onClick={handleSwitchView} className="btn-primary flex-shrink-0">
                Switch View
              </button>
            </div>
          </div>

          {/* ── Zone device cards ───────────────────────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="section-title">{effectiveRoom}</p>
                <p className="section-subtitle">{viewDept} · Zone Devices</p>
              </div>
              <span className="badge-blue badge text-xxs">{roomDevices.length} devices</span>
            </div>

            {roomDevices.length === 0 ? (
              <div className="card p-10 text-center text-slate-400">
                <Monitor className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No devices in this zone</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {roomDevices.map(device => (
                  <DeviceCard key={device.id} device={device} onToggle={handleToggle} />
                ))}
              </div>
            )}
          </div>

          {/* ── Bottom row: Activity + Weather ─────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Activity feed */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <p className="section-title">Recent Access Activity</p>
                <span className="text-xxs text-slate-400 font-medium">Live</span>
              </div>
              <ActivityFeed logs={MOCK_LOGS} />
            </div>

            {/* Weather widget */}
            <div>
              <p className="section-title mb-3">Environment</p>
              <WeatherWidget />
            </div>
          </div>

        </div>
      </main>

      <BottomTabBar />
    </div>
  )
}
