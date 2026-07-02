import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { examResultService } from '../../services/examResultService'
import { examService } from '../../services/examService'
import { studentService } from '../../services/studentService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function ExamResultForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ examId: '', studentId: '', marksObtained: '' })
  const [exams, setExams] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const [ex, st] = await Promise.all([examService.getAll(), studentService.getAll()])
        setExams(ex)
        setStudents(st)
        if (isEdit) {
          const r = await examResultService.getById(id)
          setForm({
            examId: r.examId ? String(r.examId) : '',
            studentId: r.studentId ? String(r.studentId) : '',
            marksObtained: r.marksObtained != null ? String(r.marksObtained) : '',
          })
        }
      } catch {
        toast.error('Could not load the form.')
        navigate('/exam-results')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [id, isEdit, navigate])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const selectedExam = exams.find((e) => String(e.examId) === form.examId)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.examId) return toast.error('Select an exam.')
    if (!form.studentId) return toast.error('Select a student.')

    setSaving(true)
    try {
      const payload = {
        examId: Number(form.examId),
        studentId: Number(form.studentId),
        marksObtained: Number(form.marksObtained) || 0,
      }
      if (isEdit) {
        await examResultService.update(id, payload)
        toast.success('Result updated.')
      } else {
        await examResultService.add(payload)
        toast.success('Result added.')
      }
      navigate('/exam-results')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the result.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/exam-results" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to exam results
      </Link>

      <PageHeader title={isEdit ? 'Edit result' : 'Add result'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
        <div>
          <label htmlFor="examId" className="label">
            Exam
          </label>
          <select
            id="examId"
            className="input"
            value={form.examId}
            onChange={(e) => update('examId', e.target.value)}
          >
            <option value="">Select an exam</option>
            {exams.map((ex) => (
              <option key={ex.examId} value={ex.examId}>
                {ex.examName}
                {ex.courseTitle ? ` · ${ex.courseTitle}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="studentId" className="label">
            Student
          </label>
          <select
            id="studentId"
            className="input"
            value={form.studentId}
            onChange={(e) => update('studentId', e.target.value)}
          >
            <option value="">Select a student</option>
            {students.map((s) => (
              <option key={s.studentId} value={s.studentId}>
                {s.fullName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="marksObtained" className="label">
            Marks obtained
            {selectedExam ? (
              <span className="font-normal text-neutral"> (out of {selectedExam.totalMarks})</span>
            ) : null}
          </label>
          <input
            id="marksObtained"
            type="number"
            min="0"
            max={selectedExam ? selectedExam.totalMarks : 1000}
            className="input"
            placeholder="e.g. 78"
            value={form.marksObtained}
            onChange={(e) => update('marksObtained', e.target.value)}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-dark" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add result'}
          </button>
          <Link to="/exam-results" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
