import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { userService } from '../../services/userService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

function roleBadge(role) {
  const map = {
    Admin: 'bg-primary/10 text-primary',
    Instructor: 'bg-secondary/10 text-secondary',
    Student: 'bg-gold/15 text-[#8a6d12]',
  }
  return <span className={`badge ${map[role] || 'bg-slate-100 text-slate-600'}`}>{role}</span>
}

export default function UserList() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setUsers(await userService.getAll())
    } catch {
      toast.error('Could not load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(user) {
    if (!(await confirmDelete(user.username))) return
    try {
      await userService.remove(user.userId)
      toast.success('User deleted.')
      setUsers((prev) => prev.filter((u) => u.userId !== user.userId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the user.')
    }
  }

  if (loading) return <Loading label="Loading users…" />

  return (
    <div>
      <PageHeader title="Users" subtitle={`${users.length} total`}>
        <Link to="/users/add" className="btn-dark">
          <FiPlus size={16} />
          Add user
        </Link>
      </PageHeader>

      {users.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No users yet. Add your first one to begin.</p>
          <Link to="/users/add" className="btn-primary">
            <FiPlus size={16} />
            Add user
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Role</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.userId}>
                  <td className="font-medium text-slate-800">{u.username}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/users/edit/${u.userId}`)}
                        className="btn-ghost btn-sm"
                      >
                        <FiEdit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="btn-danger btn-sm"
                      >
                        <FiTrash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
