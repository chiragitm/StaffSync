import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Users, Eye, RefreshCw } from 'lucide-react'
import api from '../../services/api'

function EmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')

  const fetchEmployees = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/employees')
      setEmployees(response.data.employees || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load employees.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const user = employee.userId || {}
      const role = user.role || 'EMPLOYEE'
      const searchText = [
        user.name,
        user.email,
        employee.employeeId,
        employee.department,
        employee.designation,
      ].join(' ').toLowerCase()

      const matchesSearch = searchText.includes(search.toLowerCase())
      const matchesRole = roleFilter === 'ALL' || role === roleFilter

      return matchesSearch && matchesRole
    })
  }, [employees, search, roleFilter])

  return (
    <div>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">People Management</p>
          <h1 className="text-3xl font-bold text-slate-900">Employees</h1>
          <p className="text-slate-500 mt-2">Manage employee and manager accounts.</p>
        </div>

        <Link
          to="/hr/employees/new"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold"
        >
          <Plus size={18} /> Add Account
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-5 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, ID or department..."
            className="w-full border border-slate-200 rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white"
        >
          <option value="ALL">All accounts</option>
          <option value="EMPLOYEE">Employees</option>
          <option value="MANAGER">Managers</option>
        </select>

        <button
          onClick={fetchEmployees}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 border border-slate-200 rounded-lg px-4 py-2.5 text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">Staff Directory</h2>
            <p className="text-xs text-slate-500">
              {filteredEmployees.length} account(s) shown
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading accounts...</p>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-red-600">{error}</p>
            <button onClick={fetchEmployees} className="text-blue-600 text-sm mt-3 underline">
              Try again
            </button>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No matching accounts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Employee ID</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((employee) => {
                  const user = employee.userId || {}
                  const role = user.role || 'EMPLOYEE'

                  return (
                    <tr key={employee._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{user.name || '—'}</p>
                        <p className="text-xs text-slate-400 mt-1">{user.email || ''}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{employee.employeeId}</td>
                      <td className="px-5 py-4 text-slate-600">{employee.department}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          role === 'MANAGER'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}>
                          {role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          user.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          to={`/hr/employees/${employee._id}`}
                          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-medium"
                        >
                          <Eye size={16} /> View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeesPage