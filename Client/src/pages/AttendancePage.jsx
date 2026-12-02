
import { useEffect, useState } from 'react'
import { Clock, CalendarDays, LogIn, LogOut, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function AttendancePage() {
  const { user } = useAuth()
  const isEmployee = user.role === 'EMPLOYEE'

  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchAttendance = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(
        isEmployee ? '/attendance/my' : '/attendance'
      )

      const data = response.data.attendance
        || response.data.records
        || []

      setRecords(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load attendance.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAttendance()
  }, [])

  const todayKey = new Date().toISOString().slice(0, 10)

  const todayRecord = records.find((record) => {
    return new Date(record.date).toISOString().slice(0, 10) === todayKey
  })

  const hasCheckedIn = Boolean(todayRecord?.checkIn)
  const hasCheckedOut = Boolean(todayRecord?.checkOut)

  const handleAttendanceAction = async (action) => {
    setActionLoading(true)
    setError('')
    setMessage('')

    try {
      const response = action === 'check-in'
        ? await api.post('/attendance/check-in')
        : await api.patch('/attendance/check-out')

      setMessage(response.data.message || 'Attendance updated successfully.')
      await fetchAttendance()
    } catch (err) {
      setError(err.response?.data?.message || 'Attendance action failed.')
    } finally {
      setActionLoading(false)
    }
  }

  const formatTime = (value) => {
    if (!value) return '—'
    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatDate = (value) => {
    if (!value) return '—'
    return new Date(value).toLocaleDateString()
  }

  const getEmployeeName = (record) => {
    const employee = record.employeeId
    return employee?.userId?.name
      || employee?.name
      || record.employeeName
      || 'Employee'
  }

  const title = isEmployee
    ? 'My Attendance'
    : user.role === 'MANAGER'
      ? 'Team Attendance'
      : 'Organization Attendance'

  return (
    <div>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">
            Attendance Management
          </p>
          <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
          <p className="text-slate-500 mt-2">
            {isEmployee
              ? 'Record your working hours and view your attendance history.'
              : 'Monitor attendance records and daily check-in information.'}
          </p>
        </div>

        <button
          onClick={fetchAttendance}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {isEmployee && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Today's Attendance</h2>
              <p className="text-sm text-slate-500">
                {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <TimeCard label="Check-in" value={formatTime(todayRecord?.checkIn)} />
            <TimeCard label="Check-out" value={formatTime(todayRecord?.checkOut)} />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleAttendanceAction('check-in')}
              disabled={actionLoading || hasCheckedIn}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              <LogIn size={17} />
              {hasCheckedIn ? 'Checked In' : 'Check In'}
            </button>

            <button
              onClick={() => handleAttendanceAction('check-out')}
              disabled={actionLoading || !hasCheckedIn || hasCheckedOut}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              <LogOut size={17} />
              {hasCheckedOut ? 'Checked Out' : 'Check Out'}
            </button>
          </div>

          {actionLoading && (
            <p className="text-sm text-slate-500 mt-3">Updating attendance...</p>
          )}
        </div>
      )}

      {(error || message) && (
        <div className={`rounded-lg p-3 text-sm mb-5 ${
          error
            ? 'bg-red-50 border border-red-200 text-red-700'
            : 'bg-green-50 border border-green-200 text-green-700'
        }`}>
          {error || message}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <CalendarDays className="text-blue-600" size={21} />
          <div>
            <h2 className="font-semibold text-slate-800">Attendance History</h2>
            <p className="text-xs text-slate-500">
              {records.length} record(s)
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading attendance...</p>
        ) : error && records.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            Attendance records could not be loaded.
          </p>
        ) : records.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No attendance records found yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {!isEmployee && <th className="px-5 py-3 font-medium">Employee</th>}
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Check-in</th>
                  <th className="px-5 py-3 font-medium">Check-out</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50">
                    {!isEmployee && (
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {getEmployeeName(record)}
                      </td>
                    )}
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(record.date)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatTime(record.checkIn)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatTime(record.checkOut)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        record.status === 'PRESENT'
                          ? 'bg-green-50 text-green-700'
                          : record.status === 'HALF_DAY'
                            ? 'bg-orange-50 text-orange-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}>
                        {record.status || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function TimeCard({ label, value }) {
  return (
    <div className="bg-slate-50 rounded-lg p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-semibold text-slate-800 mt-2">{value}</p>
    </div>
  )
}

export default AttendancePage
