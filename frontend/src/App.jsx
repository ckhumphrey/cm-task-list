import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import TasksPage from './pages/TasksPage'

function AppRoutes() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <TasksPage /> : <LoginPage />
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
