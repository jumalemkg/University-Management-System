import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { userService } from '../../services/userService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

const roles = ['Admin', 'Instructor', 'Student']

export default function UserForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', role: 'Student', password: '' })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    userService
      .getById(id)
      .then((u) => setForm({ username: u.username || '', role: u.role || 'Student', password: '' }))
      .catch(() => {
        toast.error('Could not load the user.')
        navigate('/users')
      })
      .finally(() => setLoading(false))
  }, [id, isEdit, navigate])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.username.trim()) return toast.error('Username is required.')
    if (!isEdit && form.password.length < 6)
      return toast.error('Password must be at least 6 characters.')
    if (isEdit && form.password && form.password.length < 6)
      return toast.error('Password must be at least 6 characters.')

    setSaving(true)
    try {
      if (isEdit) {
        const payload = {
          username: form.username.trim(),
          role: form.role,
          password: form.password ? form.password : null,
        }
        await userService.update(id, payload)
        toast.success('User updated.')
      } else {
        const payload = {
          username: form.username.trim(),
          password: form.password,
          role: form.role,
        }
        await userService.add(payload)
        toast.success('User added.')
      }
      navigate('/users')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the user.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/users" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to users
      </Link>

      <PageHeader title={isEdit ? 'Edit user' : 'Add user'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
        <div>
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="off"
            className="input"
            placeholder="e.g. registrar"
            value={form.username}
            onChange={(e) => update('username', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="role" className="label">
            Role
          </label>
          <select
            id="role"
            className="input"
            value={form.role}
            onChange={(e) => update('role', e.target.value)}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
            {isEdit && (
              <span className="font-normal text-neutral"> (leave blank to keep current)</span>
            )}
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            className="input"
            placeholder={isEdit ? '••••••••' : 'At least 6 characters'}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-dark" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add user'}
          </button>
          <Link to="/users" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
