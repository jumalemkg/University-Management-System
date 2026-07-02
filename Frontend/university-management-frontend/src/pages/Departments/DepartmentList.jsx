import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { departmentService } from '../../services/departmentService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function DepartmentList() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setDepartments(await departmentService.getAll())
    } catch {
      toast.error('Could not load departments.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(dept) {
    if (!(await confirmDelete(dept.departmentName))) return
    try {
      await departmentService.remove(dept.departmentId)
      toast.success('Department deleted.')
      setDepartments((prev) => prev.filter((d) => d.departmentId !== dept.departmentId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the department.')
    }
  }

  if (loading) return <Loading label="Loading departments…" />

  return (
    <div>
      <PageHeader title="Departments" subtitle={`${departments.length} total`}>
        <Link to="/departments/add" className="btn-dark">
          <FiPlus size={16} />
          Add department
        </Link>
      </PageHeader>

      {departments.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No departments yet. Add your first one to begin.</p>
          <Link to="/departments/add" className="btn-primary">
            <FiPlus size={16} />
            Add department
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Students</th>
                <th>Courses</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.departmentId}>
                  <td className="font-medium text-slate-800">{d.departmentName}</td>
                  <td>{d.studentCount}</td>
                  <td>{d.courseCount}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/departments/edit/${d.departmentId}`)}
                        className="btn-ghost btn-sm"
                      >
                        <FiEdit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(d)}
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
