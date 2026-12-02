import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserRound,
  CalendarCheck,
  ClipboardList,
  Megaphone,
  GraduationCap,
  X,
} from 'lucide-react'

const navigation = {
  HR: [
    { label: 'Overview', path: '/hr', icon: LayoutDashboard },
    { label: 'Employees', path: '/hr/employees', icon: Users },
    { label: 'Attendance', path: '/hr/attendance', icon: CalendarCheck },
    { label: 'Leave Requests', path: '/hr/leaves', icon: ClipboardList },
    { label: 'Announcements', path: '/hr/announcements', icon: Megaphone },
    { label: 'Training Programs', path: '/hr/training', icon: GraduationCap },
  ],

  MANAGER: [
    { label: 'Overview', path: '/manager', icon: LayoutDashboard },
    { label: 'My Team', path: '/manager/team', icon: Users },
    { label: 'Team Attendance', path: '/manager/attendance', icon: CalendarCheck },
    { label: 'Leave Requests', path: '/manager/leaves', icon: ClipboardList },
    { label: 'Announcements', path: '/manager/announcements', icon: Megaphone },
    { label: 'Training Programs', path: '/manager/training', icon: GraduationCap },
  ],

  EMPLOYEE: [
    { label: 'Overview', path: '/employee', icon: LayoutDashboard },
    { label: 'My Profile', path: '/employee/profile', icon: UserRound },
    { label: 'Attendance', path: '/employee/attendance', icon: CalendarCheck },
    { label: 'Leave Applications', path: '/employee/leaves', icon: ClipboardList },
    { label: 'Announcements', path: '/employee/announcements', icon: Megaphone },
    { label: 'Training Programs', path: '/employee/training', icon: GraduationCap },
  ],
}

function Sidebar({ role, mobileOpen, onClose }) {
  const items = navigation[role] || []

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Users size={22} />
            </div>

            <div>
              <h1 className="font-bold text-xl text-slate-900">
                StaffSync
              </h1>
              <p className="text-xs text-slate-400">
                HR Management
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="md:hidden text-slate-500"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 py-6 flex-1 overflow-y-auto">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-4">
            Workspace
          </p>

          <nav className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === `/${role.toLowerCase()}`}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Role label */}
        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-xs text-slate-400">Signed in as</p>
            <p className="text-sm font-semibold text-slate-700 mt-1">
              {role}
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar