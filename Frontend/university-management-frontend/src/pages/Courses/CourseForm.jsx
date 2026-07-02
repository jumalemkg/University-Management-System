import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { courseService } from '../../services/courseService'
import { departmentService } from '../../services/departmentService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function CourseForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ courseTitle: '', creditHours: '', departmentId: '' })
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const depts = await departmentService.getAll()
        setDepartments(depts)
        if (isEdit) {
          const c = await courseService.getById(id)
          setForm({
            courseTitle: c.courseTitle || '',
            creditHours: c.creditHours != null ? String(c.creditHours) : '',
            departmentId: c.departmentId ? String(c.departmentId) : '',
          })
        }
      } catch {
        toast.error('Could not load the form.')
        navigate('/courses')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [id, isEdit, navigate])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.courseTitle.trim()) return toast.error('Course title is required.')
    if (!form.departmentId) return toast.error('Select a department.')

    setSaving(true)
    try {
      const payload = {
        courseTitle: form.courseTitle.trim(),
        creditHours: Number(form.creditHours) || 0,
        departmentId: Number(form.departmentId),
      }
      if (isEdit) {
        await courseService.update(id, payload)
        toast.success('Course updated.')
      } else {
        await courseService.add(payload)
        toast.success('Course added.')
      }
      navigate('/courses')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the course.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/courses" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to courses
      </Link>

      <PageHeader title={isEdit ? 'Edit course' : 'Add course'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
        <div>
          <label htmlFor="courseTitle" className="label">
            Course title
          </label>
          <input
            id="courseTitle"
            type="text"
            className="input"
            placeholder="e.g. Introduction to Programming"
            value={form.courseTitle}
            onChange={(e) => update('courseTitle', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="creditHours" className="label">
            Credit hours
          </label>
          <input
            id="creditHours"
            type="number"
            min="0"
            max="50"
            className="input"
            placeholder="3"
            value={form.creditHours}
            onChange={(e) => update('creditHours', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="departmentId" className="label">
            Department
          </label>
          <select
            id="departmentId"
            className="input"
            value={form.departmentId}
            onChange={(e) => update('departmentId', e.target.value)}
          >
            <option value="">Select a department</option>
            {departments.map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.departmentName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-dark" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add course'}
          </button>
          <Link to="/courses" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
