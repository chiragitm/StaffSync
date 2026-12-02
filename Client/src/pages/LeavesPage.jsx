
import { useEffect, useState } from 'react'
import { Plus, CalendarDays, RefreshCw } from 'lucide-react'
import api from '../services/api'

function LeavesPage() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    startDate: '',
    endDate: '',
    leaveType: 'CASUAL',
    reason: '',
  })

  const fetchLeaves = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/leaves')
      setLeaves(response.data.leaveRequests || response.data.leaves || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load leave requests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaves()
  }, [])

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      const response = await api.post('/leaves', form)
      setMessage(response.data.message || 'Leave application submitted successfully.')
      setForm({
        startDate: '',
        endDate: '',
        leaveType: 'CASUAL',
        reason: '',
      })
      await fetchLeaves()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit leave application.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">Leave Management</p>
          <h1 className="text-3xl font-bold text-slate-900">My Leaves</h1>
          <p className="text-slate-500 mt-2">Apply for leave and track your requests.</p>
        </div>
        <button
          onClick={fetchLeaves}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {(error || message) && (
        <div className={`rounded-lg p-3 text-sm mb-5 ${
          error
            ? 'bg-red-50 border border-red-200 text-red-700'
            : 'bg-green-50 border border-green-200 text-green-700'
        }`}>
          {error || message}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="xl:col-span-1 bg-white border border-slate-200 rounded-xl p-6 h-fit">
          <div className="flex items-center gap-2 mb-5">
            <Plus className="text-blue-600" size={20} />
            <h2 className="font-semibold text-slate-800">New Application</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Leave Type</label>
              <select
                name="leaveType"
                value={form.leaveType}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
              >
                <option value="CASUAL">Casual Leave</option>
                <option value="SICK">Sick Leave</option>
                <option value="EARNED">Earned Leave</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate || undefined}
                required
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Reason</label>
              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                required
                minLength={5}
                maxLength={500}
                rows={4}
                placeholder="Briefly explain your reason..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>

        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3">
            <CalendarDays className="text-blue-600" size={21} />
            <div>
              <h2 className="font-semibold text-slate-800">Application History</h2>
              <p className="text-xs text-slate-500">{leaves.length} request(s)</p>
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">Loading applications...</p>
          ) : leaves.length === 0 ? (
            <p className="p-8 text-center text-slate-500">You haven't submitted any leave requests yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaves.map((leave) => (
                <div key={leave._id} className="p-5">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-800">{leave.leaveType} Leave</h3>
                      <p className="text-sm text-slate-500 mt-1">
                        {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                      </p>
                    </div>
                    <StatusBadge status={leave.status} />
                  </div>
                  <p className="text-sm text-slate-600 mt-3">{leave.reason}</p>
                  {leave.reviewComment && (
                    <p className="text-xs text-slate-500 mt-3 bg-slate-50 rounded-lg p-3">
                      <strong>Review comment:</strong> {leave.reviewComment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function StatusBadge({ status }) {
  const styles = {
    PENDING: 'bg-orange-50 text-orange-700',
    APPROVED: 'bg-green-50 text-green-700',
    REJECTED: 'bg-red-50 text-red-700',
  }

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
      {status || 'UNKNOWN'}
    </span>
  )
}

export function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '—'
}

export default LeavesPage
