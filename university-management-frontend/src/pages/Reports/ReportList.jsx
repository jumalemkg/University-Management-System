import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { reportService } from '../../services/reportService'
import { confirmDelete } from '../../components/confirmDelete'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

function formatDate(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ReportList() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function load() {
    try {
      setReports(await reportService.getAll())
    } catch {
      toast.error('Could not load reports.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(report) {
    if (!(await confirmDelete(report.title))) return
    try {
      await reportService.remove(report.reportId)
      toast.success('Report deleted.')
      setReports((prev) => prev.filter((r) => r.reportId !== report.reportId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete the report.')
    }
  }

  if (loading) return <Loading label="Loading reports…" />

  return (
    <div>
      <PageHeader title="Reports" subtitle={`${reports.length} total`}>
        <Link to="/reports/add" className="btn-dark">
          <FiPlus size={16} />
          Add report
        </Link>
      </PageHeader>

      {reports.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-sm text-neutral">No reports yet. Add your first one to begin.</p>
          <Link to="/reports/add" className="btn-primary">
            <FiPlus size={16} />
            Add report
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Generated</th>
                <th>By</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.reportId}>
                  <td className="font-medium text-slate-800">{r.title}</td>
                  <td>
                    {r.reportType ? (
                      <span className="badge bg-secondary/10 text-secondary">{r.reportType}</span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td>{formatDate(r.generatedDate) || <span className="text-slate-400">—</span>}</td>
                  <td>{r.generatedByUsername || <span className="text-slate-400">—</span>}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/reports/edit/${r.reportId}`)}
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
