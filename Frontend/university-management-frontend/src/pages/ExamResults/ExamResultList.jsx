import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { examResultService } from '../../services/examResultService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

function percentBadge(obtained, total) {
  if (!total) return null
  const pct = Math.round((obtained / total) * 100)
  const tone = pct >= 50 ? 'bg-[#1f6f4a]/12 text-[#1f6f4a]' : 'bg-red-100 text-red-700'
  return <span className={`badge ${tone}`}>{pct}%</span>
}

export default function ExamResultList() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setResults(await examResultService.getAll())
    } catch {
      toast.error('Could not load exam results.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(result) {
    const label = `${result.studentName || 'student'} — ${result.examName || 'exam'}`
    if (!(await confirmDelete(label))) return
    try {
      await examResultService.remove(result.resultId)
      toast.success('Result deleted.')
      setResults((prev) => prev.filter((r) => r.resultId !== result.resultId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the result.')
    }
  }

  if (loading) return <Loading label="Loading exam results…" />

  return (
    <div>
      <PageHeader title="Exam Results" subtitle={`${results.length} total`}>
        <Link to="/exam-results/add" className="btn-dark">
          <FiPlus size={16} />
          Add result
        </Link>
      </PageHeader>

      {results.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No results yet. Add your first one to begin.</p>
          <Link to="/exam-results/add" className="btn-primary">
            <FiPlus size={16} />
            Add result
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Result</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.resultId}>
                  <td className="font-medium text-slate-800">{r.studentName}</td>
                  <td>{r.examName}</td>
                  <td>
                    <span className="font-medium text-slate-800">{r.marksObtained}</span>
                    <span className="text-neutral"> / {r.totalMarks}</span>
                  </td>
                  <td>{percentBadge(r.marksObtained, r.totalMarks)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/exam-results/edit/${r.resultId}`)}
                        className="btn-ghost btn-sm"
                      >
                        <FiEdit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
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
