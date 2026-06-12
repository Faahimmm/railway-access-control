import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X, Train, Bell, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/',       label: 'Dashboard'     },
  { to: '/enroll', label: 'Enrollment'    },
  { to: '/audit',  label: 'Audit Logs'   },
  { to: '/access', label: 'Access Control'},
  { to: '/admin',  label: 'Admin Panel', adminOnly: true },
]

export default function MobileHeader({ title = 'Dashboard' }) {
  const [open, setOpen] = useState(false)
  const { currentUser, logout, isAdmin } = useAuth()

  return (
    <>
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(true)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Train className="w-4 h-4 text-emerald-400" />
            <span className="text-white font-bold text-sm tracking-wide">{title}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
          </button>
          {currentUser && (
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
              {currentUser.avatar}
            </div>
          )}
        </div>
      </header>

      {/* Drawer overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <nav className="relative bg-slate-900 w-72 h-full flex flex-col shadow-2xl animate-slide-in-left">
            {/* Drawer header */}
            <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center">
                  <Train className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">RAILWAY</p>
                  <p className="text-emerald-400 text-xxs font-bold tracking-widest">ACCESS CONTROL</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Links */}
            <div className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map(({ to, label, adminOnly }) => {
                if (adminOnly && !isAdmin) return null
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        'block px-4 py-3 rounded-xl text-sm font-medium transition-all',
                        isActive
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      )
                    }
                  >
                    {label}
                  </NavLink>
                )
              })}
            </div>

            {/* User + logout */}
            {currentUser && (
              <div className="px-4 py-4 border-t border-slate-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
                    {currentUser.avatar}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{currentUser.full_name}</p>
                    <p className="text-slate-500 text-xxs">{currentUser.employee_id}</p>
                  </div>
                </div>
                <button
                  onClick={() => { logout(); setOpen(false) }}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-red-400 hover:bg-red-950/30 transition-all text-sm font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  )
}
