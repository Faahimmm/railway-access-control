import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ClipboardList, UserPlus, Shield, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import clsx from 'clsx'

const TABS = [
  { to: '/',       label: 'Status',  icon: LayoutDashboard },
  { to: '/audit',  label: 'Logs',    icon: ClipboardList },
  { to: '/enroll', label: 'Enroll',  icon: UserPlus },
  { to: '/access', label: 'Access',  icon: Shield },
  { to: '/admin',  label: 'Admin',   icon: Users, adminOnly: true },
]

export default function BottomTabBar() {
  const { isAdmin } = useAuth()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 flex items-center justify-around px-2 pb-safe">
      {TABS.map(({ to, label, icon: Icon, adminOnly }) => {
        if (adminOnly && !isAdmin) return null
        return (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-0',
                isActive ? 'text-emerald-400' : 'text-slate-500'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className={clsx(
                  'p-1.5 rounded-lg transition-all',
                  isActive && 'bg-emerald-600/20'
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xxs font-semibold">{label}</span>
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}
