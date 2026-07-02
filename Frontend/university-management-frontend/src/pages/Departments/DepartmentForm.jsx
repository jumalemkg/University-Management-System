import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { departmentService } from '../../services/departmentService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function DepartmentForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [departmentName, setDepartmentName] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    departmentService
      .getById(id)
      .then((d) => setDepartmentName(d.departmentName))
      .catch(() => {
        toast.error('Could not load the department.')
        navigate('/departments')
      })
      .finally(() => setLoading(false))
  }, [id, isEdit, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!departmentName.trim()) {
      toast.error('Department name is required.')
      return
    }
    setSaving(true)
    try {
      const payload = { departmentName: departmentName.trim() }
      if (isEdit) {
        await departmentService.update(id, payload)
        toast.success('Department updated.')
      } else {
        await departmentService.add(payload)
        toast.success('Department added.')
      }
      navigate('/departments')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the department.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/departments" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to departments
      </Link>

      <PageHeader title={isEdit ? 'Edit department' : 'Add department'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
        <div>
          <label htmlFor="departmentName" className="label">
            Department name
          </label>
          <input
            id="departmentName"
            type="text"
            className="input"
            placeholder="e.g. Computer Science"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-dark" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add department'}
          </button>
          <Link to="/departments" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
