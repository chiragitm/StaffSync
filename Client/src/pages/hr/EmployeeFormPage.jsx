import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, UserPlus } from 'lucide-react'
import api from '../../services/api'

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'EMPLOYEE',
  employeeId: '',
  department: '',
  designation: '',
  joiningDate: new Date().toISOString().slice(0, 10),
  phone: '',
  address: '',
  managerId: '',
}

function EmployeeFormPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [managers, setManagers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchManagers = async () => {
      try {
        const response = await api.get('/employees')
        const accounts = response.data.employees || []
        setManagers(accounts.filter(
          (item) => item.userId?.role === 'MANAGER' && item.userId?.isActive
        ))
      } catch {
        // The form remains usable; manager options can be refreshed later.
      }
    }

    fetchManagers()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'role' && value === 'MANAGER' ? { managerId: '' } : {}),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = { ...form }
    if (payload.role === 'MANAGER' || !payload.managerId) {
      delete payload.managerId
    }

    try {
      await api.post('/employees', payload)
      navigate('/hr/employees', {
        state: { message: `${form.role === 'MANAGER' ? 'Manager' : 'Employee'} account created successfully.` },
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create this account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl">
      <Link to="/hr/employees" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-6">
        <ArrowLeft size={17} /> Back to directory
      </Link>

      <div className="mb-7">
        <p className="text-sm text-blue-600 font-medium mb-2">People Management</p>
        <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
        <p className="text-slate-500 mt-2">Add a new manager or employee to StaffSync.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Account Type</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
          >
            <option value="EMPLOYEE">Employee</option>
            <option value="MANAGER">Manager</option>
          </select>
        </div>

        <div>
          <h2 className="font-semibold text-slate-800 mb-4">Account Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Full Name" name="name" value={form.name} onChange={handleChange} required />
            <Field label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} required />
            <Field label="Initial Password" name="password" type="password" value={form.password} onChange={handleChange} required minLength={8} />
            <Field label="Employee ID" name="employeeId" value={form.employeeId} onChange={handleChange} required />
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-slate-800 mb-4">Work Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Department" name="department" value={form.department} onChange={handleChange} required />
            <Field label="Designation" name="designation" value={form.designation} onChange={handleChange} required />
            <Field label="Joining Date" name="joiningDate" type="date" value={form.joiningDate} onChange={handleChange} required />
            <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} />
          </div>
        </div>

        {form.role === 'EMPLOYEE' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Assign Manager</label>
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

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
          >
            <UserPlus size={17} />
            {loading ? 'Creating...' : 'Create Account'}
          </button>
          <Link to="/hr/employees" className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text', required = false, minLength }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        className="w-full border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-100"
      />
    </div>
  )
}

export default EmployeeFormPage