import { Menu, LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth()

  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-5 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden text-slate-600 hover:text-blue-600"
        >
          <Menu size={23} />
        </button>

        <div>
          <p className="text-sm text-slate-400">
            StaffSync Workspace
          </p>
          <p className="text-sm font-semibold text-slate-800">
            Welcome, {user?.name}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:block text-right">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name}
          </p>
          <p className="text-xs text-slate-400">
            {user?.role}
          </p>
        </div>

        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-sm">
          {initials}
        </div>

        <button
          onClick={logout}
          title="Logout"
          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  )
}

export default Topbar