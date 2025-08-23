
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { UserProvider } from './stores/user'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Schedule from './pages/Schedule'
import PaymentModel from './pages/PaymentModel'
import Success from './pages/Success'
import VerifyEmail from './pages/VerifyEmail'

function App() {
  return (
    <UserProvider>
      <Router>
        <div className="App">
          <Layout>
            <Routes>
              {/* Public routes (no auth required) */}
              <Route path="/login" element={
                <ProtectedRoute requireAuth={false}>
                  <Login />
                </ProtectedRoute>
              } />
              <Route path="/register" element={
                <ProtectedRoute requireAuth={false}>
                  <Register />
                </ProtectedRoute>
              } />
              <Route path="/verify-email/:token" element={<VerifyEmail />} />
              
              {/* Protected routes (auth required) */}
              <Route path="/" element={
                <ProtectedRoute requireAuth={true}>
                  <Home />
                </ProtectedRoute>
              } />
              <Route path="/dashboard" element={
                <ProtectedRoute requireAuth={true}>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/schedule" element={
                <ProtectedRoute requireAuth={true}>
                  <Schedule />
                </ProtectedRoute>
              } />
              <Route path="/payment-model" element={
                <ProtectedRoute requireAuth={true}>
                  <PaymentModel />
                </ProtectedRoute>
              } />
              <Route path="/success" element={
                <ProtectedRoute requireAuth={true}>
                  <Success />
                </ProtectedRoute>
              } />
              
              {/* Catch-all route - redirect to appropriate page */}
              <Route path="*" element={
                <ProtectedRoute requireAuth={true}>
                  <Home />
                </ProtectedRoute>
              } />
            </Routes>
          </Layout>
          <Toaster position="top-right" />
        </div>
      </Router>
    </UserProvider>
  )
}

export default App
