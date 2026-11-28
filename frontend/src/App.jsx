import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Analytics from './pages/Analytics'
import Budgets from './pages/Budgets'
import Categories from './pages/Categories'
import GuestRoute from './components/GuestRoute'
import Settings from './pages/Settings'
import AddTransaction from './pages/AddTransaction'
import Goals from './pages/Goals'
import GoalDetail from './pages/GoalDetail'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/new" element={<AddTransaction />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/goals/:id" element={<GoalDetail />} />
      </Route>
        
      
      <Route
        path="*"
        element={<h1 className="p-6 text-xl">Halaman tidak ditemukan</h1>}
      />
    </Routes>
  )
}

export default App