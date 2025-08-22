
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { UserProvider } from './stores/user'
import Layout from './components/Layout'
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
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/payment-model" element={<PaymentModel />} />
              <Route path="/success" element={<Success />} />
              <Route path="/verify-email/:token" element={<VerifyEmail />} />
            </Routes>
          </Layout>
          <Toaster position="top-right" />
        </div>
      </Router>
    </UserProvider>
  )
}

export default App
