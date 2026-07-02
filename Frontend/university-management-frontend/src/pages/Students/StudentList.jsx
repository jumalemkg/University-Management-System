import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { studentService } from '../../services/studentService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function StudentList() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setStudents(await studentService.getAll())
    } catch {
      toast.error('Could not load students.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(student) {
    if (!(await confirmDelete(student.fullName))) return
    try {
      await studentService.remove(student.studentId)
      toast.success('Student deleted.')
      setStudents((prev) => prev.filter((s) => s.studentId !== student.studentId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the student.')
    }
  }

  if (loading) return <Loading label="Loading students…" />

  return (
    <div>
      <PageHeader title="Students" subtitle={`${students.length} total`}>
        <Link to="/students/add" className="btn-dark">
          <FiPlus size={16} />
          Add student
        </Link>
      </PageHeader>

      {students.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No students yet. Add your first one to begin.</p>
          <Link to="/students/add" className="btn-primary">
            <FiPlus size={16} />
            Add student
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Full name</th>
                <th>Email</th>
                <th>Department</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.studentId}>
                  <td className="font-medium text-slate-800">{s.fullName}</td>
                  <td>{s.email || <span className="text-slate-400">—</span>}</td>
                  <td>
                    <span className="badge bg-secondary/10 text-secondary">
                      {s.departmentName || 'Unassigned'}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/students/edit/${s.studentId}`)}
                        className="btn-ghost btn-sm"
                      >
                        <FiEdit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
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
