import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { enrollmentService } from '../../services/enrollmentService'
import { studentService } from '../../services/studentService'
import { courseService } from '../../services/courseService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

export default function EnrollmentForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ studentId: '', courseId: '', grade: '' })
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const [st, co] = await Promise.all([studentService.getAll(), courseService.getAll()])
        setStudents(st)
        setCourses(co)
        if (isEdit) {
          const e = await enrollmentService.getById(id)
          setForm({
            studentId: e.studentId ? String(e.studentId) : '',
            courseId: e.courseId ? String(e.courseId) : '',
            grade: e.grade || '',
          })
        }
      } catch {
        toast.error('Could not load the form.')
        navigate('/enrollments')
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
    if (!form.studentId) return toast.error('Select a student.')
    if (!form.courseId) return toast.error('Select a course.')

    setSaving(true)
    try {
      const payload = {
        studentId: Number(form.studentId),
        courseId: Number(form.courseId),
        grade: form.grade.trim() || null,
      }
      if (isEdit) {
        await enrollmentService.update(id, payload)
        toast.success('Enrollment updated.')
      } else {
        await enrollmentService.add(payload)
        toast.success('Enrollment added.')
      }
      navigate('/enrollments')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the enrollment.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div>
      <Link to="/enrollments" className="mb-4 inline-flex items-center gap-2 text-sm text-neutral hover:text-secondary">
        <FiArrowLeft size={15} />
        Back to enrollments
      </Link>

      <PageHeader title={isEdit ? 'Edit enrollment' : 'Add enrollment'} />

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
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

        <div>
          <label htmlFor="grade" className="label">
            Grade <span className="font-normal text-neutral">(optional)</span>
          </label>
          <input
            id="grade"
            type="text"
            maxLength={5}
            className="input"
            placeholder="e.g. A, B+, 85"
            value={form.grade}
            onChange={(e) => update('grade', e.target.value)}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-dark" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add enrollment'}
          </button>
          <Link to="/enrollments" className="btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
