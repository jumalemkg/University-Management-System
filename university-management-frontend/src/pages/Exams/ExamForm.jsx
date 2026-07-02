import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { examService } from '../../services/examService'
import { courseService } from '../../services/courseService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

function toDateInput(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

export default function ExamForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ courseId: '', examName: '', examDate: '', totalMarks: '' })
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const co = await courseService.getAll()
        setCourses(co)
        if (isEdit) {
          const e = await examService.getById(id)
          setForm({
            courseId: e.courseId ? String(e.courseId) : '',
            examName: e.examName || '',
            examDate: toDateInput(e.examDate),
            totalMarks: e.totalMarks != null ? String(e.totalMarks) : '',
          })
        }
      } catch {
        toast.error('Could not load the form.')
        navigate('/exams')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [id, isEdit, navigate])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.courseId) return toast.error('Select a course.')
    if (!form.examName.trim()) return toast.error('Exam name is required.')

    setSaving(true)
    try {
      const payload = {
        courseId: Number(form.courseId),
        examName: form.examName.trim(),
        examDate: form.examDate ? form.examDate : null,
        totalMarks: Number(form.totalMarks) || 0,
      }
      if (isEdit) {
        await examService.update(id, payload)
        toast.success('Exam updated.')
      } else {
        await examService.add(payload)
        toast.success('Exam added.')
      }
      navigate('/exams')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the exam.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/exams" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to exams
      </Link>

      <PageHeader title={isEdit ? 'Edit exam' : 'Add exam'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
        <div>
          <label htmlFor="examName" className="label">
            Exam name
          </label>
          <input
            id="examName"
            type="text"
            className="input"
            placeholder="e.g. Midterm"
            value={form.examName}
            onChange={(e) => update('examName', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="courseId" className="label">
            Course
          </label>
          <select
            id="courseId"
            className="input"
            value={form.courseId}
            onChange={(e) => update('courseId', e.target.value)}
          >
            <option value="">Select a course</option>
            {courses.map((c) => (
              <option key={c.courseId} value={c.courseId}>
                {c.courseTitle}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="examDate" className="label">
              Exam date <span className="font-normal text-neutral">(optional)</span>
            </label>
            <input
              id="examDate"
              type="date"
              className="input"
              value={form.examDate}
              onChange={(e) => update('examDate', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="totalMarks" className="label">
              Total marks
            </label>
            <input
              id="totalMarks"
              type="number"
              min="0"
              max="1000"
              className="input"
              placeholder="100"
              value={form.totalMarks}
              onChange={(e) => update('totalMarks', e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-dark" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add exam'}
          </button>
          <Link to="/exams" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
