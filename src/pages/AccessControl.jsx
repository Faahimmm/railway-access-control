import { useState } from 'react'
import { Shield, DoorOpen, Lightbulb, Cog, Monitor, Activity } from 'lucide-react'
import { MOCK_DEVICES, ROOMS_BY_DEPT, DEPARTMENTS } from '../lib/mockData'
import Sidebar from '../components/layout/Sidebar'
import MobileHeader from '../components/layout/MobileHeader'
import BottomTabBar from '../components/layout/BottomTabBar'
import Badge from '../components/ui/Badge'
import { formatDistanceToNow } from 'date-fns'
import clsx from 'clsx'

const DEVICE_ICONS = {
  'Room Light': Lightbulb,
  'Room Motor': Cog,
  'Room Door': DoorOpen,
}

export default function AccessControl() {
  const [filterDept, setFilterDept] = useState('All')
  const [filterType, setFilterType] = useState('All')

  const depts = ['All', ...DEPARTMENTS]
  const types = ['All', 'Room Light', 'Room Motor', 'Room Door']

  const filtered = MOCK_DEVICES.filter(d => {
    if (filterDept !== 'All' && d.department !== filterDept) return false
    if (filterType !== 'All' && d.name !== filterType) return false
    return true
  })

  const totalActive   = MOCK_DEVICES.filter(d => d.status === 'on' || d.status === 'running' || d.status === 'unlocked').length
  const doorsUnlocked = MOCK_DEVICES.filter(d => d.name === 'Room Door' && d.status === 'unlocked').length
  const lightsOn      = MOCK_DEVICES.filter(d => d.name === 'Room Light' && d.status === 'on').length
  const motorsRunning = MOCK_DEVICES.filter(d => d.name === 'Room Motor' && d.status === 'running').length

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <MobileHeader title="Access Control" />

      <main className="lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="page-content">

          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Access Control</h1>
            <p className="text-slate-400 text-sm mt-0.5">Live overview of all zone devices</p>
          </div>

          {/* Summary row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Active Devices',    value: totalActive,    icon: Monitor,   color: 'emerald' },
              { label: 'Doors Unlocked',    value: doorsUnlocked,  icon: DoorOpen,  color: 'blue' },
              { label: 'Lights On',         value: lightsOn,       icon: Lightbulb, color: 'amber' },
              { label: 'Motors Running',    value: motorsRunning,  icon: Cog,       color: 'slate' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card p-4 flex items-center gap-3 card-hover">
                <div className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                  color === 'emerald' && 'bg-emerald-50 text-emerald-600',
                  color === 'blue'    && 'bg-blue-50 text-blue-600',
                  color === 'amber'   && 'bg-amber-50 text-amber-600',
                  color === 'slate'   && 'bg-slate-100 text-slate-600',
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-800">{value}</p>
                  <p className="text-xxs font-bold uppercase tracking-wider text-slate-400">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex gap-2 flex-wrap">
              <span className="label self-center mb-0 text-slate-500">Department:</span>
              {depts.map(d => (
                <button
                  key={d}
                  onClick={() => setFilterDept(d)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                    filterDept === d ? 'bg-emerald-600 text-white' : 'bg-white text-slate-500 border border-slate-200 hover:border-emerald-300'
                  )}
                >{d}</button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <span className="label self-center mb-0 text-slate-500">Type:</span>
              {types.map(t => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                    filterType === t ? 'bg-slate-800 text-white' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'
                  )}
                >{t}</button>
              ))}
            </div>
          </div>

          {/* Device table */}
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <p className="font-bold text-slate-700">All Devices</p>
              <span className="badge-gray badge">{filtered.length} devices</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {['Device', 'Room', 'Department', 'Status', 'Usage', 'Last Changed'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xxs font-bold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map(device => {
                    const Icon = DEVICE_ICONS[device.name] ?? Monitor
                    const ago  = formatDistanceToNow(new Date(device.last_changed_at), { addSuffix: true })
                    return (
                      <tr key={device.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Icon className="w-3.5 h-3.5 text-slate-500" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-slate-700">{device.name}</p>
                              <p className="text-xxs text-slate-400 font-mono">{device.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 font-medium">{device.room}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">{device.department}</td>
                        <td className="px-4 py-3.5"><Badge variant={device.status} /></td>
                        <td className="px-4 py-3.5 text-xs font-bold text-slate-700">{device.usage_hours}h</td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs text-slate-500">{device.last_changed_by}</p>
                          <p className="text-xxs text-slate-400">{ago}</p>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>

      <BottomTabBar />
    </div>
  )
}
