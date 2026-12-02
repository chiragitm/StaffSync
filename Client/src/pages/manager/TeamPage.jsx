
import { useEffect, useState } from 'react'
import { Users, Search, Mail, Phone } from 'lucide-react'
import api from '../../services/api'

export default function TeamPage() {
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTeam()
  }, [])

  const fetchTeam = async () => {
    try {
      setLoading(true)
      const response = await api.get('/employees')
      setEmployees(response.data.employees || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your team.')
    } finally {
      setLoading(false)
    }
  }

  const filteredEmployees = employees.filter((employee) => {
    const name = employee.userId?.name || ''
    const email = employee.userId?.email || ''

    return `${name} ${email} ${employee.employeeId} ${employee.department} ${employee.designation}`
      .toLowerCase()
      .includes(search.toLowerCase())
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Team</h1>
        <p className="mt-1 text-sm text-gray-500">
          View employees assigned to you.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Team Members</p>
              <p className="text-2xl font-bold text-gray-800">
                {employees.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold text-gray-800">
            Team Directory
          </h2>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team members..."
              className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">Loading team...</p>
        ) : error ? (
          <p className="py-8 text-center text-red-500">{error}</p>
        ) : filteredEmployees.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No team members found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredEmployees.map((employee) => (
              <div
                key={employee._id}
                className="rounded-xl border border-gray-100 p-4 transition hover:border-blue-200 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                    {(employee.userId?.name || 'E')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-gray-800">
                      {employee.userId?.name || 'Unknown'}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {employee.employeeId}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-gray-700">
                      Designation:
                    </span>{' '}
                    {employee.designation}
                  </p>
                  <p>
                    <span className="font-medium text-gray-700">
                      Department:
                    </span>{' '}
                    {employee.department}
                  </p>
                  <p className="flex items-center gap-2 break-all">
                    <Mail size={15} />
                    {employee.userId?.email || 'No email'}
                  </p>
                  {employee.phone && (
                    <p className="flex items-center gap-2">
                      <Phone size={15} />
                      {employee.phone}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
