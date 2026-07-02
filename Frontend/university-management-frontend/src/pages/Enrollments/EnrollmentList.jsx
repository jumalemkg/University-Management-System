import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { enrollmentService } from '../../services/enrollmentService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function EnrollmentList() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setEnrollments(await enrollmentService.getAll())
    } catch {
      toast.error('Could not load enrollments.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(enr) {
    const label = `${enr.studentName || 'student'} — ${enr.courseTitle || 'course'}`
    if (!(await confirmDelete(label))) return
    try {
      await enrollmentService.remove(enr.enrollmentId)
      toast.success('Enrollment deleted.')
      setEnrollments((prev) => prev.filter((e) => e.enrollmentId !== enr.enrollmentId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the enrollment.')
    }
  }

  if (loading) return <Loading label="Loading enrollments…" />

  return (
    <div>
      <PageHeader title="Enrollments" subtitle={`${enrollments.length} total`}>
        <Link to="/enrollments/add" className="btn-dark">
          <FiPlus size={16} />
          Add enrollment
        </Link>
      </PageHeader>

      {enrollments.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No enrollments yet. Add your first one to begin.</p>
          <Link to="/enrollments/add" className="btn-primary">
            <FiPlus size={16} />
            Add enrollment
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Grade</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e) => (
                <tr key={e.enrollmentId}>
                  <td className="font-medium text-slate-800">{e.studentName}</td>
                  <td>{e.courseTitle}</td>
                  <td>
                    {e.grade ? (
                      <span className="badge bg-gold/15 text-[#8a6d12]">{e.grade}</span>
                    ) : (
                      <span className="text-slate-400">Not graded</span>
                    )}
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/enrollments/edit/${e.enrollmentId}`)}
                        className="btn-ghost btn-sm"
                      >
                        <FiEdit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(e)}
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
