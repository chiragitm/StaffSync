
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle, XCircle, ClipboardList } from 'lucide-react'
import api from '../services/api'
import { StatusBadge, formatDate } from './LeavesPage'

function LeaveDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [leave, setLeave] = useState(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchLeave = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(`/leaves/${id}`)
      setLeave(response.data.leaveRequest || response.data.leave)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load this leave request.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeave()
  }, [id])

  const handleReview = async (status) => {
    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      const response = await api.patch(`/leaves/${id}/review`, {
        status,
        reviewComment: comment,
      })

      setMessage(response.data.message || `Leave request ${status.toLowerCase()}.`)
      await fetchLeave()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to review this request.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="text-slate-500">Loading leave request...</p>
  }

  if (!leave) {
    return (
      <div>
        <p className="text-red-600">{error || 'Leave request not found.'}</p>
        <button onClick={() => navigate(-1)} className="text-blue-600 underline text-sm mt-3">
          Go back
        </button>
      </div>
    )
  }

  const employee = leave.employeeId
  const employeeName = employee?.userId?.name || employee?.name || 'Employee'
  const isPending = leave.status === 'PENDING'

  return (
    <div className="max-w-3xl">
      <Link to=".." relative="path" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-6">
        <ArrowLeft size={17} /> Back to leave requests
      </Link>

      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">Leave Management</p>
          <h1 className="text-3xl font-bold text-slate-900">Leave Application</h1>
          <p className="text-slate-500 mt-2">Review the employee's leave details.</p>
        </div>
        <StatusBadge status={leave.status} />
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

      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ClipboardList size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">{employeeName}</h2>
            <p className="text-sm text-slate-500">{employee?.employeeId || ''}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Info label="Leave Type" value={leave.leaveType} />
          <Info label="Current Status" value={leave.status} />
          <Info label="Start Date" value={formatDate(leave.startDate)} />
          <Info label="End Date" value={formatDate(leave.endDate)} />
          <Info label="Submitted" value={formatDate(leave.createdAt)} />
          <Info label="Reviewed At" value={formatDate(leave.reviewedAt)} />
        </div>

        <div className="mt-6">
          <p className="text-xs text-slate-400 mb-2">Reason for Leave</p>
          <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-4">
            {leave.reason}
          </p>
        </div>

        {leave.reviewComment && (
          <div className="mt-5">
            <p className="text-xs text-slate-400 mb-2">Review Comment</p>
            <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-4">
              {leave.reviewComment}
            </p>
          </div>
        )}

        {isPending && (
          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-800 mb-3">Review Application</h3>

            <label className="block text-sm font-medium text-slate-700 mb-2">
              Review Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Add a comment for the employee..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
            />

            <div className="flex flex-wrap gap-3 mt-4">
              <button
                onClick={() => handleReview('APPROVED')}
                disabled={submitting}
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                <CheckCircle size={17} />
                {submitting ? 'Processing...' : 'Approve'}
              </button>

              <button
                onClick={() => handleReview('REJECTED')}
                disabled={submitting}
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                <XCircle size={17} />
                {submitting ? 'Processing...' : 'Reject'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-medium text-slate-800 mt-1">{value || '—'}</p>
    </div>
  )
}

export default LeaveDetailsPage
