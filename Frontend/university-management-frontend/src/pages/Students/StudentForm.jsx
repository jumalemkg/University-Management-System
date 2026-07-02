import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { studentService } from '../../services/studentService'
import { departmentService } from '../../services/departmentService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function StudentForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ fullName: '', email: '', departmentId: '' })
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const depts = await departmentService.getAll()
        setDepartments(depts)
        if (isEdit) {
          const s = await studentService.getById(id)
          setForm({
            fullName: s.fullName || '',
            email: s.email || '',
            departmentId: s.departmentId ? String(s.departmentId) : '',
          })
        }
      } catch {
        toast.error('Could not load the form.')
        navigate('/students')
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
    if (!form.fullName.trim()) return toast.error('Full name is required.')
    if (!form.departmentId) return toast.error('Select a department.')

    setSaving(true)
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim() || null,
        departmentId: Number(form.departmentId),
      }
      if (isEdit) {
        await studentService.update(id, payload)
        toast.success('Student updated.')
      } else {
        await studentService.add(payload)
        toast.success('Student added.')
      }
      navigate('/students')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the student.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/students" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to students
      </Link>

      <PageHeader title={isEdit ? 'Edit student' : 'Add student'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
        <div>
          <label htmlFor="fullName" className="label">
            Full name
          </label>
          <input
            id="fullName"
            type="text"
            className="input"
            placeholder="e.g. Amina Yusuf"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email <span className="font-normal text-neutral">(optional)</span>
          </label>
          <input
            id="email"
            type="email"
            className="input"
            placeholder="student@example.com"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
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
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add student'}
          </button>
          <Link to="/students" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
