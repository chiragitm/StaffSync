
import { useEffect, useState } from 'react'
import {
  GraduationCap,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  CalendarDays,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const emptyForm = {
  title: '',
  description: '',
  startDate: '',
  endDate: '',
}

function TrainingPage() {
  const { user } = useAuth()
  const isHR = user?.role === 'HR'

  const [programs, setPrograms] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const fetchPrograms = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/training')
      setPrograms(
        response.data.trainingPrograms ||
        response.data.programs ||
        response.data ||
        []
      )
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load training programs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPrograms()
  }, [])

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }))
  }

  const openCreateForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setMessage('')
    setShowForm(true)
  }

  const openEditForm = (program) => {
    setEditingId(program._id)
    setForm({
      title: program.title || '',
      description: program.description || '',
      startDate: program.startDate?.slice(0, 10) || '',
      endDate: program.endDate?.slice(0, 10) || '',
    })
    setError('')
    setMessage('')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingId) {
        await api.put(`/training/${editingId}`, form)
        setMessage('Training program updated successfully.')
      } else {
        await api.post('/training', form)
        setMessage('Training program created successfully.')
      }

      setShowForm(false)
      setEditingId(null)
      setForm(emptyForm)
      await fetchPrograms()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save training program.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this training program?')) {
      return
    }

    setError('')
    setMessage('')

    try {
      await api.delete(`/training/${id}`)
      setMessage('Training program deleted successfully.')
      await fetchPrograms()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete training program.')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-7">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">
            Learning & Development
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Training Programs
          </h1>
          <p className="text-slate-500 mt-2">
            {isHR
              ? 'Create and manage employee training programs.'
              : 'Explore available organization training programs.'}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchPrograms}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {isHR && (
            <button
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2.5 text-sm font-semibold"
            >
              <Plus size={17} />
              Add Program
            </button>
          )}
        </div>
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

      {isHR && showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 mb-7"
        >
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-semibold text-slate-800">
              {editingId ? 'Edit Training Program' : 'Create Training Program'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Program Title
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={150}
                placeholder="e.g. Leadership Development"
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                minLength={5}
                maxLength={3000}
                rows={4}
                placeholder="Describe the training program..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Start Date
              </label>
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
              <label className="block text-sm font-medium text-slate-700 mb-2">
                End Date
              </label>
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
          </div>

          <div className="flex justify-end gap-3 mt-5">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="border border-slate-200 rounded-lg px-4 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Program'}
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-800">Available Programs</h2>
        <span className="text-xs text-slate-500">
          {programs.length} program(s)
        </span>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Loading training programs...
        </div>
      ) : programs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <GraduationCap size={36} className="mx-auto text-slate-300 mb-3" />
          <h3 className="font-semibold text-slate-700">No programs available</h3>
          <p className="text-sm text-slate-500 mt-1">
            Training programs will appear here when published by HR.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {programs.map((program) => (
            <article
              key={program._id}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-sm transition-shadow"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <GraduationCap size={23} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 text-lg">
                      {program.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Training Program
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-6 mt-5 whitespace-pre-wrap">
                {program.description}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-5">
                <CalendarDays size={15} />
                <span>{formatDate(program.startDate)}</span>
                <span>–</span>
                <span>{formatDate(program.endDate)}</span>
              </div>

              {isHR && (
                <div className="border-t border-slate-100 mt-5 pt-4 flex justify-end gap-2">
                  <button
                    onClick={() => openEditForm(program)}
                    className="inline-flex items-center gap-1.5 text-blue-600 hover:bg-blue-50 rounded-lg px-3 py-2 text-sm"
                  >
                    <Pencil size={15} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(program._id)}
                    className="inline-flex items-center gap-1.5 text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm"
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '—'
}

export default TrainingPage
