import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { examService } from '../../services/examService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

function formatDate(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ExamList() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setExams(await examService.getAll())
    } catch {
      toast.error('Could not load exams.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(exam) {
    if (!(await confirmDelete(exam.examName))) return
    try {
      await examService.remove(exam.examId)
      toast.success('Exam deleted.')
      setExams((prev) => prev.filter((e) => e.examId !== exam.examId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the exam.')
    }
  }

  if (loading) return <Loading label="Loading exams…" />

  return (
    <div>
      <PageHeader title="Exams" subtitle={`${exams.length} total`}>
        <Link to="/exams/add" className="btn-dark">
          <FiPlus size={16} />
          Add exam
        </Link>
      </PageHeader>

      {exams.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No exams yet. Add your first one to begin.</p>
          <Link to="/exams/add" className="btn-primary">
            <FiPlus size={16} />
            Add exam
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Course</th>
                <th>Date</th>
                <th>Total marks</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e.examId}>
                  <td className="font-medium text-slate-800">{e.examName}</td>
                  <td>{e.courseTitle}</td>
                  <td>{formatDate(e.examDate) || <span className="text-slate-400">—</span>}</td>
                  <td>{e.totalMarks}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/exams/edit/${e.examId}`)}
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
