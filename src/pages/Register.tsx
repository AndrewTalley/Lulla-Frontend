import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { register } from '../lib/api'
import LazyImage from '../components/LazyImage'

const Register: React.FC = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setIsLoading(false)
      return
    }

    try {
      console.log('Attempting registration with:', { email, password: '***' })
      
      const result = await register(email, password)
      console.log('Registration result:', result)
      
      if (result.success) {
        navigate('/verify-email')
      } else {
        console.error('Registration failed:', result.error)
        setError(result.error || 'Registration failed. Please try again.')
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError('An error occurred during registration. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Side: Form */}
      <div className="flex items-center justify-center bg-white px-8 h-full">
        <div className="flex bg-white px-8 h-full md:pt-28">
          <div className="w-full max-w-md space-y-6">
            <div className="flex flex-col items-center mb-6">
              <LazyImage src="/logo.png" alt="logo" className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 mb-4" />
              <h1 className="text-2xl font-bold text-pink-600">Join Lulla</h1>
            </div>
            <p className="text-center text-gray-500 text-sm">Create your account to get started</p>

            {/* Google Button */}
            <button className="w-full flex items-center justify-center bg-blue-500 text-white py-2 rounded-lg hover:bg-red-600 transition">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path
                  d="M21.35 11.1h-9.16v2.92h5.59c-.24 1.43-1.61 4.19-5.59 4.19-3.36 0-6.11-2.79-6.11-6.23s2.75-6.23 6.11-6.23c1.91 0 3.2.82 3.93 1.53l2.68-2.63C17.74 3.51 15.7 2.5 13 2.5 7.75 2.5 3.5 6.79 3.5 12s4.25 9.5 9.5 9.5c5.48 0 9.09-3.85 9.09-9.26 0-.62-.07-1.08-.16-1.64z"
                />
              </svg>
              Sign up with Google
            </button>

            <div className="flex items-center gap-2">
              <hr className="flex-grow border-gray-300" />
              <span className="text-gray-400 text-sm">Or</span>
              <hr className="flex-grow border-gray-300" />
            </div>

            {/* Email Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-pink-600"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-pink-600"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                required
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-pink-600"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-pink-300 text-white py-2 rounded-lg hover:bg-pink-500 transition disabled:opacity-50"
              >
                {isLoading ? 'Creating account...' : 'Create account'}
              </button>

              {error && (
                <p className="text-red-500 text-sm text-center mt-2">{error}</p>
              )}
            </form>

            <p className="text-sm text-center mt-4">
              Already have an account?{' '}
              <a href="/login" className="text-pink-600 font-medium hover:underline">
                Log in
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side: Image */}
      <div className="hidden lg:block">
        <LazyImage src="/register-photo.webp" alt="Mother and baby" className="w-full h-full object-cover" />
      </div>
    </div>
  )
}

export default Register
