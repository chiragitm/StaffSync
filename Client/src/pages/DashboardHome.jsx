
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  UserRound,
  UserCheck,
  CalendarCheck,
  ClipboardList,
  Clock,
  CheckCircle,
  RefreshCw,
  Megaphone,
  GraduationCap,
  ArrowRight,
  PlusCircle,
  UserPlus,
  CalendarDays,
  FileText,
  UsersRound,
  BookOpen,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import StatCard from '../components/StatCard'

function getList(data, possibleKeys) {
  if (Array.isArray(data)) return data

  for (const key of possibleKeys) {
    if (Array.isArray(data?.[key])) return data[key]
  }

  return []
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function DashboardHome() {
  const { user } = useAuth()

  const [dashboard, setDashboard] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [trainingPrograms, setTrainingPrograms] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [contentErrors, setContentErrors] = useState([])

  const fetchDashboard = async () => {
    setLoading(true)
    setError('')
    setContentErrors([])

    const results = await Promise.allSettled([
      api.get('/dashboard'),
      api.get('/announcements'),
      api.get('/training'),
    ])

    const [dashboardResult, announcementResult, trainingResult] = results

    if (dashboardResult.status === 'fulfilled') {
      setDashboard(dashboardResult.value.data.dashboard)
    } else {
      setDashboard(null)
      setError(
        dashboardResult.reason.response?.data?.message ||
        'Unable to load dashboard information.'
      )
    }

    if (announcementResult.status === 'fulfilled') {
      setAnnouncements(
        getList(announcementResult.value.data, ['announcements'])
      )
    } else {
      setAnnouncements([])
      setContentErrors((previous) => [...previous, 'Announcements'])
    }

    if (trainingResult.status === 'fulfilled') {
      setTrainingPrograms(
        getList(trainingResult.value.data, [
          'programs',
          'trainingPrograms',
          'trainings',
        ])
      )
    } else {
      setTrainingPrograms([])
      setContentErrors((previous) => [...previous, 'Training programs'])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const roleTitles = {
    HR: 'HR Dashboard',
    MANAGER: 'Manager Dashboard',
    EMPLOYEE: 'Employee Dashboard',
  }

  const getCards = () => {
    if (!dashboard) return []

    if (user.role === 'HR') {
      return [
        {
          title: 'Total Employees',
          value: dashboard.totalEmployees,
          icon: Users,
          color: 'blue',
        },
        {
          title: 'Total Managers',
          value: dashboard.totalManagers,
          icon: UserRound,
          color: 'purple',
        },
        {
          title: 'Active Employees',
          value: dashboard.activeEmployees,
          icon: UserCheck,
          color: 'green',
        },
        {
          title: 'Present Today',
          value: dashboard.presentToday,
          icon: CalendarCheck,
          color: 'orange',
        },
        {
          title: 'Pending Leaves',
          value: dashboard.pendingLeaves,
          icon: ClipboardList,
          color: 'red',
        },
      ]
    }

    if (user.role === 'MANAGER') {
      return [
        {
          title: 'Team Size',
          value: dashboard.teamSize,
          icon: Users,
          color: 'blue',
        },
        {
          title: 'Present Today',
          value: dashboard.presentToday,
          icon: CalendarCheck,
          color: 'green',
        },
        {
          title: 'Pending Leaves',
          value: dashboard.pendingLeaves,
          icon: ClipboardList,
          color: 'orange',
        },
      ]
    }

    return [
      {
        title: 'Pending Leaves',
        value: dashboard.pendingLeaves,
        icon: Clock,
        color: 'orange',
      },
      {
        title: 'Approved Leaves',
        value: dashboard.approvedLeaves,
        icon: CheckCircle,
        color: 'green',
      },
    ]
  }

  const getQuickActions = () => {
    if (user.role === 'HR') {
      return [
        {
          title: 'Add Employee',
          description: 'Create a new employee or manager account',
          path: '/hr/employees/new',
          icon: UserPlus,
          color: 'blue',
        },
        {
          title: 'Review Leaves',
          description: 'Review pending leave applications',
          path: '/hr/leaves',
          icon: ClipboardList,
          color: 'orange',
        },
        {
          title: 'Create Announcement',
          description: 'Share an update with the organization',
          path: '/hr/announcements',
          icon: Megaphone,
          color: 'purple',
        },
      ]
    }

    if (user.role === 'MANAGER') {
      return [
        {
          title: 'View My Team',
          description: 'See your assigned team members',
          path: '/manager/team',
          icon: UsersRound,
          color: 'blue',
        },
        {
          title: 'Review Leaves',
          description: 'Manage your team leave requests',
          path: '/manager/leaves',
          icon: ClipboardList,
          color: 'orange',
        },
        {
          title: 'Team Attendance',
          description: 'Check attendance records',
          path: '/manager/attendance',
          icon: CalendarCheck,
          color: 'green',
        },
      ]
    }

    return [
      {
        title: 'Mark Attendance',
        description: 'Check in or check out for today',
        path: '/employee/attendance',
        icon: CalendarCheck,
        color: 'green',
      },
      {
        title: 'Apply for Leave',
        description: 'Submit a new leave application',
        path: '/employee/leaves',
        icon: PlusCircle,
        color: 'orange',
      },
      {
        title: 'My Profile',
        description: 'View and update contact information',
        path: '/employee/profile',
        icon: UserRound,
        color: 'purple',
      },
    ]
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const relevantTraining = trainingPrograms
    .filter((program) => {
      if (!program.startDate || !program.endDate) return false

      const start = new Date(program.startDate)
      const end = new Date(program.endDate)

      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)

      return end >= today
    })
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    .slice(0, 3)

  const announcementsSorted = [...announcements]
    .sort(
      (a, b) =>
        new Date(b.publishedAt || b.createdAt) -
        new Date(a.publishedAt || a.createdAt)
    )
    .slice(0, 3)

  const cards = getCards()
  const quickActions = getQuickActions()

  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-blue-600">
            Overview
          </p>

          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            {roleTitles[user.role]}
          </h1>

          <p className="mt-2 text-slate-500">
            Welcome back, {user.name}. Here's your workspace summary.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          Loading dashboard information...
        </div>
      )}

      {/* Main Dashboard Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="font-medium text-red-700">{error}</p>

          <button
            onClick={fetchDashboard}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Dashboard Content */}
      {!loading && !error && dashboard && (
        <>
          {/* Statistics */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              At a Glance
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((card) => (
                <StatCard key={card.title} {...card} />
              ))}
            </div>
          </section>

          {/* Employee Information */}
          {user.role === 'EMPLOYEE' && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-800">
                My Work Information
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-400">Employee ID</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {dashboard.employeeId || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Department</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {dashboard.department || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Designation</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {dashboard.designation || '—'}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Manager Information */}
          {user.role === 'MANAGER' && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-800">
                Team Overview
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                You currently have {dashboard.teamSize ?? 0} assigned team members.
              </p>
            </section>
          )}

          {/* Quick Actions */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              Quick Actions
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {quickActions.map((action) => {
                const Icon = action.icon

                return (
                  <Link
                    key={action.title}
                    to={action.path}
                    className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md"
                  >
                    <div className={`rounded-lg p-3 ${colorStyles[action.color]}`}>
                      <Icon size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-slate-800">
                        {action.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {action.description}
                      </p>
                    </div>

                    <ArrowRight
                      size={17}
                      className="mt-1 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                    />
                  </Link>
                )
              })}
            </div>
          </section>

          {/* Announcements and Training */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Announcements */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Megaphone size={20} className="text-blue-600" />
                  <h2 className="text-lg font-semibold text-slate-800">
                    Latest Announcements
                  </h2>
                </div>

                <Link
                  to={`/${user.role.toLowerCase()}/announcements`}
                  className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  View all <ArrowRight size={15} />
                </Link>
              </div>

              {announcementsSorted.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No announcements available yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {announcementsSorted.map((announcement) => (
                    <div
                      key={announcement._id}
                      className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                    >
                      <h3 className="font-semibold text-slate-800">
                        {announcement.title}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {announcement.content}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Published: {formatDate(
                          announcement.publishedAt || announcement.createdAt
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Training Programs */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GraduationCap size={21} className="text-purple-600" />
                  <h2 className="text-lg font-semibold text-slate-800">
                    Training Programs
                  </h2>
                </div>

                <Link
                  to={`/${user.role.toLowerCase()}/training`}
                  className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  View all <ArrowRight size={15} />
                </Link>
              </div>

              {relevantTraining.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No ongoing or upcoming training programs.
                </p>
              ) : (
                <div className="space-y-4">
                  {relevantTraining.map((program) => {
                    const start = new Date(program.startDate)
                    const end = new Date(program.endDate)
                    const isOngoing = start <= today && end >= today

                    return (
                      <div
                        key={program._id}
                        className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold text-slate-800">
                            {program.title}
                          </h3>

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              isOngoing
                                ? 'bg-green-50 text-green-700'
                                : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {isOngoing ? 'Ongoing' : 'Upcoming'}
                          </span>
                        </div>

                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {program.description}
                        </p>

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={14} />
                          {formatDate(program.startDate)} – {formatDate(program.endDate)}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Secondary Content Errors */}
          {contentErrors.length > 0 && (
            <p className="text-xs text-slate-400">
              Some information could not be loaded: {contentErrors.join(', ')}.
              You can still use the rest of your dashboard.
            </p>
          )}
        </>
      )}
    </div>
  )
}

export default DashboardHome
