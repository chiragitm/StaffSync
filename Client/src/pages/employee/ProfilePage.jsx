
import { useEffect, useState } from 'react'
import { User, Mail, Briefcase, CalendarDays, Save } from 'lucide-react'
import api from '../../services/api'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await api.get('/employees')
      const employee = response.data.employees?.[0]

      if (!employee) {
        setError('Employee profile not found.')
        return
      }

      setProfile(employee)
      setPhone(employee.phone || '')
      setAddress(employee.address || '')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load profile.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      await api.put(`/employees/${profile._id}`, {
        phone,
        address,
      })

      setMessage('Profile updated successfully.')
      await fetchProfile()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="py-10 text-center text-gray-500">Loading profile...</p>
  }

  if (!profile) {
    return <p className="py-10 text-center text-red-500">{error || 'Profile unavailable.'}</p>
  }

  const user = profile.userId || {}

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          View your employment details and update your contact information.
        </p>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <User size={30} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {user.name}
            </h2>
            <p className="text-sm text-gray-500">{profile.designation}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-medium text-gray-500">Email</p>
            <p className="flex items-center gap-2 text-sm text-gray-800">
              <Mail size={16} className="text-gray-400" />
              {user.email}
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs font-medium text-gray-500">Employee ID</p>
            <p className="text-sm text-gray-800">{profile.employeeId}</p>
          </div>

          <div>
            <p className="mb-1 text-xs font-medium text-gray-500">Department</p>
            <p className="flex items-center gap-2 text-sm text-gray-800">
              <Briefcase size={16} className="text-gray-400" />
              {profile.department}
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs font-medium text-gray-500">Joining Date</p>
            <p className="flex items-center gap-2 text-sm text-gray-800">
              <CalendarDays size={16} className="text-gray-400" />
              {profile.joiningDate
                ? new Date(profile.joiningDate).toLocaleDateString('en-IN')
                : 'Not available'}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-gray-800">
          Contact Information
        </h2>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Phone Number
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Address
          </label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            placeholder="Enter your address"
          />
        </div>

        {message && (
          <p className="text-sm text-green-600">{message}</p>
        )}
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}
