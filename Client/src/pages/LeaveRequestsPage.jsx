
import { useEffect, useState } from 'react'
import { ClipboardList, RefreshCw, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { StatusBadge, formatDate } from './LeavesPage'
import { useAuth } from '../context/AuthContext'

function LeaveRequestsPage() {
    const { user } = useAuth()
    const basePath = user.role === 'HR' ? '/hr' : '/manager'
    const [leaves, setLeaves] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [filter, setFilter] = useState('ALL')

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

    const filteredLeaves = leaves.filter((leave) => (
        filter === 'ALL' || leave.status === filter
    ))

    const employeeName = (leave) => {
        return leave.employeeId?.userId?.name
            || leave.employeeId?.name
            || 'Employee'
    }

    return (
        <div>
            <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
                <div>
                    <p className="text-sm text-blue-600 font-medium mb-2">Leave Management</p>
                    <h1 className="text-3xl font-bold text-slate-900">Leave Requests</h1>
                    <p className="text-slate-500 mt-2">Review and manage employee leave applications.</p>
                </div>
                <button
                    onClick={fetchLeaves}
                    disabled={loading}
                    className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm hover:bg-slate-50"
                >
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <SummaryCard title="Total Requests" value={leaves.length} />
                <SummaryCard title="Pending" value={leaves.filter((l) => l.status === 'PENDING').length} />
                <SummaryCard title="Approved" value={leaves.filter((l) => l.status === 'APPROVED').length} />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                        <ClipboardList className="text-blue-600" size={21} />
                        <h2 className="font-semibold text-slate-800">Applications</h2>
                    </div>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                        <option value="ALL">All statuses</option>
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                </div>

                {error && <p className="p-5 text-red-600 text-sm">{error}</p>}

                {loading ? (
                    <p className="p-8 text-center text-slate-500">Loading requests...</p>
                ) : filteredLeaves.length === 0 ? (
                    <p className="p-8 text-center text-slate-500">No leave requests found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Employee</th>
                                    <th className="px-5 py-3 font-medium">Leave Type</th>
                                    <th className="px-5 py-3 font-medium">Dates</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 font-medium">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredLeaves.map((leave) => (
                                    <tr key={leave._id} className="hover:bg-slate-50">
                                        <td className="px-5 py-4 font-medium text-slate-800">
                                            {employeeName(leave)}
                                        </td>
                                        <td className="px-5 py-4 text-slate-600">{leave.leaveType}</td>
                                        <td className="px-5 py-4 text-slate-600">
                                            {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                                        </td>
                                        <td className="px-5 py-4"><StatusBadge status={leave.status} /></td>
                                        <td className="px-5 py-4">
                                            <Link
                                                to={`${basePath}/leaves/${leave._id}`}
                                                className="inline-flex items-center gap-1.5 text-blue-600 font-medium hover:text-blue-800"
                                            >
                                                <Eye size={16} /> Review
                                            </Link>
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

function SummaryCard({ title, value }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
        </div>
    )
}

export default LeaveRequestsPage
