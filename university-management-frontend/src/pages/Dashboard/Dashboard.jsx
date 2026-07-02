import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  FiLayers,
  FiUsers,
  FiBookOpen,
  FiClipboard,
  FiEdit3,
  FiShield,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { dashboardService } from '../../services/dashboardService'
import Loading from '../../components/Loading.jsx'
import PageHeader from '../../components/PageHeader.jsx'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const cardMeta = [
  { key: 'totalDepartments', label: 'Departments', icon: FiLayers, tone: 'bg-primary' },
  { key: 'totalStudents', label: 'Students', icon: FiUsers, tone: 'bg-secondary' },
  { key: 'totalCourses', label: 'Courses', icon: FiBookOpen, tone: 'bg-[#1f6f4a]' },
  { key: 'totalEnrollments', label: 'Enrollments', icon: FiClipboard, tone: 'bg-[#9c5a1c]' },
  { key: 'totalExams', label: 'Exams', icon: FiEdit3, tone: 'bg-[#6b3fa0]' },
  { key: 'totalUsers', label: 'Users', icon: FiShield, tone: 'bg-neutral' },
]

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    dashboardService
      .getSummary()
      .then((data) => {
        if (active) setSummary(data)
      })
      .catch(() => toast.error('Could not load the dashboard.'))
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) return <Loading label="Loading dashboard…" />
  if (!summary) return null

  const cards = summary.cards || {}
  const studentsPer = summary.studentsPerDepartment || []
  const usersByRole = summary.usersByRole || []

  const barData = {
    labels: studentsPer.map((x) => x.label),
    datasets: [
      {
        label: 'Students',
        data: studentsPer.map((x) => x.total),
        backgroundColor: '#0056b3',
        borderRadius: 6,
        maxBarThickness: 46,
      },
    ],
  }

  const doughnutData = {
    labels: usersByRole.map((x) => x.label),
    datasets: [
      {
        data: usersByRole.map((x) => x.total),
        backgroundColor: ['#002147', '#0056b3', '#d4af37', '#77777a', '#1f6f4a'],
        borderWidth: 0,
      },
    ],
  }

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="A live overview of your university records." />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cardMeta.map(({ key, label, icon: Icon, tone }) => (
          <div key={key} className="card p-4">
            <span
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-white ${tone}`}
            >
              <Icon size={18} />
            </span>
            <p className="text-2xl font-bold text-primary">{cards[key] ?? 0}</p>
            <p className="text-xs text-neutral">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-serif text-lg font-bold text-primary">Students per department</h2>
          <p className="mb-4 text-xs text-neutral">Distribution of enrolled students.</p>
          <div className="h-72">
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { precision: 0 } },
                },
              }}
            />
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-serif text-lg font-bold text-primary">Users by role</h2>
          <p className="mb-4 text-xs text-neutral">Accounts grouped by access level.</p>
          <div className="flex h-72 items-center justify-center">
            {usersByRole.length ? (
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            ) : (
              <p className="text-sm text-neutral">No users yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
