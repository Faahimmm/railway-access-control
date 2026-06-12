import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, UserPlus,
  Shield, Users, Train, LogOut, ChevronRight
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/',            label: 'Dashboard',       icon: LayoutDashboard },
  { to: '/enroll',      label: 'Enrollment',       icon: UserPlus },
  { to: '/audit',       label: 'Audit Logs',       icon: ClipboardList },
  { to: '/access',      label: 'Access Control',   icon: Shield },
  { to: '/admin',       label: 'User Management',  icon: Users, adminOnly: true },
]

export default function Sidebar() {
  const { currentUser, logout, isAdmin } = useAuth()

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-900 min-h-screen fixed left-0 top-0 bottom-0 shadow-sidebar z-40">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-glow-green flex-shrink-0">
            <Train className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">RAILWAY</p>
            <p className="text-emerald-400 font-bold text-xs leading-tight tracking-widest">ACCESS CONTROL</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-xxs font-bold uppercase tracking-widest text-slate-600 px-3 mb-3">Navigation</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, adminOnly }) => {
          if (adminOnly && !isAdmin) return null
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* User info + Logout */}
      {currentUser && (
        <div className="px-3 py-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {currentUser.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">{currentUser.full_name}</p>
              <p className="text-slate-500 text-xxs truncate">{currentUser.employee_id}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-all duration-200 text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </aside>
  )
}
