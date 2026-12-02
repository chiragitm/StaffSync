import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, UserX } from 'lucide-react'
import api from '../../services/api'

function EmployeeDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [managers, setManagers] = useState([])
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchEmployee = async () => {
    setLoading(true)
    setError('')
    try {
      const [employeeResponse, listResponse] = await Promise.all([
        api.get(`/employees/${id}`),
        api.get('/employees'),
      ])

      const record = employeeResponse.data.employee
      setEmployee(record)
      setForm({
        name: record.userId?.name || '',
        employeeId: record.employeeId || '',
        department: record.department || '',
        designation: record.designation || '',
        joiningDate: record.joiningDate ? record.joiningDate.slice(0, 10) : '',
        phone: record.phone || '',
        address: record.address || '',
        managerId: record.managerId?._id || '',
      })

      const accounts = listResponse.data.employees || []
      setManagers(accounts.filter(
        (item) => item.userId?.role === 'MANAGER'
          && item.userId?.isActive
          && item._id !== id
      ))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load this account.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployee()
  }, [id])

  const handleChange = (e) => {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const payload = {
      name: form.name,
      employeeId: form.employeeId,
      department: form.department,
      designation: form.designation,
      joiningDate: form.joiningDate,
      phone: form.phone,
      address: form.address,
      managerId: form.managerId || null,
    }

    try {
      await api.put(`/employees/${id}`, payload)
      setMessage('Account information updated successfully.')
      await fetchEmployee()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update this account.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async () => {
    const confirmed = window.confirm(
      `Deactivate ${employee?.userId?.name || 'this account'}? They will no longer be able to log in.`
    )
    if (!confirmed) return

    setError('')
    setMessage('')
    try {
      await api.patch(`/employees/${id}/deactivate`)
      setMessage('Account deactivated successfully.')
      await fetchEmployee()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to deactivate this account.')
    }
  }

  if (loading) return <p className="text-slate-500">Loading account...</p>

  if (!employee) {
    return (
      <div>
        <p className="text-red-600">{error || 'Account not found.'}</p>
        <Link to="/hr/employees" className="text-blue-600 underline text-sm mt-3 inline-block">Back to directory</Link>
      </div>
    )
  }

  const isManager = employee.userId?.role === 'MANAGER'
  const isActive = employee.userId?.isActive

  return (
    <div className="max-w-4xl">
      <Link to="/hr/employees" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-6">
        <ArrowLeft size={17} /> Back to directory
      </Link>

      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">Account Details</p>
          <h1 className="text-3xl font-bold text-slate-900">{employee.userId?.name}</h1>
          <p className="text-slate-500 mt-2">{employee.userId?.email}</p>
        </div>
        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
          isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
        }`}>
          {isActive ? 'ACTIVE' : 'INACTIVE'}
        </span>
      </div>

      {(error || message) && (
        <div className={`rounded-lg p-3 text-sm mb-5 ${
          error ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'
        }`}>
          {error || message}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Full Name" name="name" value={form.name} onChange={handleChange} />
          <Field label="Employee ID" name="employeeId" value={form.employeeId} onChange={handleChange} />
          <Field label="Department" name="department" value={form.department} onChange={handleChange} />
          <Field label="Designation" name="designation" value={form.designation} onChange={handleChange} />
          <Field label="Joining Date" name="joiningDate" type="date" value={form.joiningDate} onChange={handleChange} />
          <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} />
        </div>

        {!isManager && (
          <div className="mt-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">Assigned Manager</label>
            <select
              name="managerId"
              value={form.managerId}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
            >
              <option value="">No manager assigned</option>
              {managers.map((manager) => (
                <option key={manager._id} value={manager._id}>
                  {manager.userId?.name} — {manager.employeeId}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-5">
          <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
          />
        </div>

        <div className="flex flex-wrap gap-3 mt-7">
          <button
            type="submit"
            disabled={saving || !isActive}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
          >
            <Save size={17} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>

          {isActive && (
            <button
              type="button"
              onClick={handleDeactivate}
              className="inline-flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 px-5 py-2.5 rounded-lg text-sm font-semibold"
            >
              <UserX size={17} /> Deactivate Account
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text' }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value || ''}
        onChange={onChange}
        className="w-full border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-100"
      />
    </div>
  )
}

export default EmployeeDetailsPage