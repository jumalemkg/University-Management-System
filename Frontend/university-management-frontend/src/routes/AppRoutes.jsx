import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from '../components/PrivateRoute.jsx'
import Layout from '../components/Layout.jsx'

import Login from '../pages/Auth/Login.jsx'
import Dashboard from '../pages/Dashboard/Dashboard.jsx'

import DepartmentList from '../pages/Departments/DepartmentList.jsx'
import DepartmentForm from '../pages/Departments/DepartmentForm.jsx'

import StudentList from '../pages/Students/StudentList.jsx'
import StudentForm from '../pages/Students/StudentForm.jsx'

import CourseList from '../pages/Courses/CourseList.jsx'
import CourseForm from '../pages/Courses/CourseForm.jsx'

import EnrollmentList from '../pages/Enrollments/EnrollmentList.jsx'
import EnrollmentForm from '../pages/Enrollments/EnrollmentForm.jsx'

import ExamList from '../pages/Exams/ExamList.jsx'
import ExamForm from '../pages/Exams/ExamForm.jsx'

import ExamResultList from '../pages/ExamResults/ExamResultList.jsx'
import ExamResultForm from '../pages/ExamResults/ExamResultForm.jsx'

import UserList from '../pages/Users/UserList.jsx'
import UserForm from '../pages/Users/UserForm.jsx'

import ReportList from '../pages/Reports/ReportList.jsx'
import ReportForm from '../pages/Reports/ReportForm.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/departments" element={<DepartmentList />} />
        <Route path="/departments/add" element={<DepartmentForm />} />
        <Route path="/departments/edit/:id" element={<DepartmentForm />} />

        <Route path="/students" element={<StudentList />} />
        <Route path="/students/add" element={<StudentForm />} />
        <Route path="/students/edit/:id" element={<StudentForm />} />

        <Route path="/courses" element={<CourseList />} />
        <Route path="/courses/add" element={<CourseForm />} />
        <Route path="/courses/edit/:id" element={<CourseForm />} />

        <Route path="/enrollments" element={<EnrollmentList />} />
        <Route path="/enrollments/add" element={<EnrollmentForm />} />
        <Route path="/enrollments/edit/:id" element={<EnrollmentForm />} />

        <Route path="/exams" element={<ExamList />} />
        <Route path="/exams/add" element={<ExamForm />} />
        <Route path="/exams/edit/:id" element={<ExamForm />} />

        <Route path="/exam-results" element={<ExamResultList />} />
        <Route path="/exam-results/add" element={<ExamResultForm />} />
        <Route path="/exam-results/edit/:id" element={<ExamResultForm />} />

        <Route path="/users" element={<UserList />} />
        <Route path="/users/add" element={<UserForm />} />
        <Route path="/users/edit/:id" element={<UserForm />} />

        <Route path="/reports" element={<ReportList />} />
        <Route path="/reports/add" element={<ReportForm />} />
        <Route path="/reports/edit/:id" element={<ReportForm />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
