import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom'

import { useAuth } from './context/AuthContext'
import ProtectedRoute, {
  getDashboardPath,
} from './components/ProtectedRoute'

import LoginPage from './pages/LoginPage'
import DashboardLayout from './layouts/DashboardLayout'
import DashboardHome from './pages/DashboardHome'
import EmployeesPage from './pages/hr/EmployeesPage'
import EmployeeFormPage from './pages/hr/EmployeeFormPage'
import EmployeeDetailsPage from './pages/hr/EmployeeDetailsPage'
import AttendancePage from './pages/AttendancePage'
import LeavesPage from './pages/LeavesPage'
import LeaveRequestsPage from './pages/LeaveRequestsPage'
import LeaveDetailsPage from './pages/LeaveDetailsPage'
import AnnouncementsPage from './pages/AnnouncementsPage'
import TrainingPage from './pages/TrainingPage'
import TeamPage from './pages/manager/TeamPage'
import ProfilePage from './pages/employee/ProfilePage'

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={getDashboardPath(user.role)} replace />
}

function ComingSoon({ title }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8">
      <h1 className="text-2xl font-bold text-slate-900">
        {title}
      </h1>
      <p className="text-slate-500 mt-2">
        This section is under development.
      </p>
    </div>
  )
}

function RoleLayout({ allowedRoles }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <DashboardLayout />
    </ProtectedRoute>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* HR Workspace */}
      <Route
        path="/hr"
        element={<RoleLayout allowedRoles={['HR']} />}
      >
        <Route index element={<DashboardHome />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="employees/new" element={<EmployeeFormPage />} />
        <Route path="employees/:id" element={<EmployeeDetailsPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="leaves" element={<LeaveRequestsPage />} />
        <Route path="leaves/:id" element={<LeaveDetailsPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="training" element={<TrainingPage />} />
      </Route>

      {/* Manager Workspace */}
      <Route
        path="/manager"
        element={<RoleLayout allowedRoles={['MANAGER']} />}
      >
        <Route index element={<DashboardHome />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="leaves" element={<LeaveRequestsPage />} />
        <Route path="leaves/:id" element={<LeaveDetailsPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="training" element={<TrainingPage />} />
      </Route>

      {/* Employee Workspace */}
      <Route
        path="/employee"
        element={<RoleLayout allowedRoles={['EMPLOYEE']} />}
      >
        <Route index element={<DashboardHome />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="leaves" element={<LeavesPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="training" element={<TrainingPage />} />
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

export default App