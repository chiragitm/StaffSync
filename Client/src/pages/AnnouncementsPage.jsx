
import { useEffect, useState } from 'react'
import {
  Megaphone,
  Plus,
  RefreshCw,
  CalendarDays,
  Send,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function AnnouncementsPage() {
  const { user } = useAuth()
  const isHR = user?.role === 'HR'

  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    title: '',
    content: '',
  })

  const fetchAnnouncements = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/announcements')
      setAnnouncements(
        response.data.announcements || response.data || []
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load announcements.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnouncements()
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
      const response = await api.post('/announcements', form)

      setMessage(
        response.data.message || 'Announcement published successfully.'
      )

      setForm({ title: '', content: '' })
      setShowForm(false)

      await fetchAnnouncements()
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to publish announcement.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">
            Communication
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Announcements
          </h1>

          <p className="text-slate-500 mt-2">
            {isHR
              ? 'Share important updates with your organization.'
              : 'Stay updated with the latest organization announcements.'}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchAnnouncements}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {isHR && (
            <button
              onClick={() => {
                setShowForm(!showForm)
                setError('')
                setMessage('')
              }}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2.5 text-sm font-semibold"
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? 'Close' : 'New Announcement'}
            </button>
          )}
        </div>
      </div>

      {/* Feedback */}
      {(error || message) && (
        <div
          className={`rounded-lg p-3 text-sm mb-5 ${
            error
              ? 'bg-red-50 border border-red-200 text-red-700'
              : 'bg-green-50 border border-green-200 text-green-700'
          }`}
        >
          {error || message}
        </div>
      )}

      {/* HR Create Form */}
      {isHR && showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 mb-7"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Megaphone size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Create Announcement
              </h2>
              <p className="text-xs text-slate-500">
                This will be visible to all StaffSync users.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Announcement Title
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                minLength={3}
                maxLength={150}
                required
                placeholder="e.g. Annual Team Meeting"
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Announcement Content
              </label>

              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                minLength={5}
                maxLength={3000}
                rows={5}
                required
                placeholder="Write the announcement details here..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                <Send size={16} />
                {submitting ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Announcement List */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">
          Latest Updates
        </h2>

        <span className="text-xs text-slate-500">
          {announcements.length} announcement(s)
        </span>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Loading announcements...
        </div>
      ) : announcements.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Megaphone size={35} className="mx-auto text-slate-300 mb-3" />
          <h3 className="font-semibold text-slate-700">
            No announcements yet
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            New organization updates will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {announcements.map((announcement) => (
            <article
              key={announcement._id}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Megaphone size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900 text-lg break-words">
                    {announcement.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                    <CalendarDays size={13} />
                    {announcement.publishedAt
                      ? new Date(announcement.publishedAt).toLocaleDateString()
                      : 'Recently published'}
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-6 mt-5 whitespace-pre-wrap break-words">
                {announcement.content}
              </p>

              <div className="border-t border-slate-100 mt-5 pt-4 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  StaffSync Announcement
                </span>

                <span className="text-xs font-medium text-blue-600">
                  Published
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default AnnouncementsPage
