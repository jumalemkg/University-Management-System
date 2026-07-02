import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { courseService } from '../../services/courseService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function CourseList() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setCourses(await courseService.getAll())
    } catch {
      toast.error('Could not load courses.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(course) {
    if (!(await confirmDelete(course.courseTitle))) return
    try {
      await courseService.remove(course.courseId)
      toast.success('Course deleted.')
      setCourses((prev) => prev.filter((c) => c.courseId !== course.courseId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the course.')
    }
  }

  if (loading) return <Loading label="Loading courses…" />

  return (
    <div>
      <PageHeader title="Courses" subtitle={`${courses.length} total`}>
        <Link to="/courses/add" className="btn-dark">
          <FiPlus size={16} />
          Add course
        </Link>
      </PageHeader>

      {courses.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No courses yet. Add your first one to begin.</p>
          <Link to="/courses/add" className="btn-primary">
            <FiPlus size={16} />
            Add course
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Course title</th>
                <th>Credit hours</th>
                <th>Department</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.courseId}>
                  <td className="font-medium text-slate-800">{c.courseTitle}</td>
                  <td>{c.creditHours}</td>
                  <td>
                    <span className="badge bg-secondary/10 text-secondary">
                      {c.departmentName || 'Unassigned'}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/courses/edit/${c.courseId}`)}
                        className="btn-ghost btn-sm"
                      >
                        <FiEdit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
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
