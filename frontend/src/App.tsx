import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import RoleProtectedRoute from './components/RoleProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'
import AcademicStructure from './pages/registrar/AcademicStructure'
import ProgramCurriculum from './pages/registrar/ProgramCurriculum'
import RoomAllocation from './pages/registrar/RoomAllocation'
import Schedules from './pages/registrar/Schedules'

function DashboardPlaceholder({ title }: { title: string }) {
  return <h1>{title}</h1>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Require authentication */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>

            {/* Registrar routes */}
            <Route element={
              <RoleProtectedRoute allowedRoles={['REGISTRAR']} />
            }>
              <Route
                path="/registrar/academic-structure"
                element={<AcademicStructure />}
              />
              <Route
                path="/registrar/program-curriculum"
                element={<ProgramCurriculum />}
              />
              <Route
                path="/registrar/room-allocation"
                element={<RoomAllocation />}
              />
              <Route
                path="/registrar/schedules"
                element={<Schedules />}
              />
            </Route>

            {/* Executive Director routes */}
            <Route element={
              <RoleProtectedRoute allowedRoles={['EXECUTIVE_DIRECTOR']} />
            }>
              <Route
                path="/executive-director/schedules"
                element={<DashboardPlaceholder title="Schedules" />}
              />
              <Route
                path="/executive-director/program-curriculum"
                element={<DashboardPlaceholder title="Program Curriculum" />}
              />
              <Route
                path="/executive-director/rooms"
                element={<DashboardPlaceholder title="Rooms" />}
              />
              <Route
                path="/executive-director/faculty"
                element={<DashboardPlaceholder title="Faculty" />}
              />
            </Route>

            {/* Shared Faculty routes */}
            <Route element={
              <RoleProtectedRoute allowedRoles={['SHARED_FACULTY']} />
            }>
              <Route
                path="/shared-faculty/schedules"
                element={<DashboardPlaceholder title="Schedules" />}
              />
              <Route
                path="/shared-faculty/faculty"
                element={<DashboardPlaceholder title="Faculty" />}
              />
            </Route>

          </Route>
        </Route>

        {/* Default route */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Fallback for unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
