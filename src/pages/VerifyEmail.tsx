import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { API_BASE_URL, API_ENDPOINTS } from '../lib/constants'

const VerifyEmail: React.FC = () => {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [isVerifying, setIsVerifying] = useState(true)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setError('No verification token provided')
        setIsVerifying(false)
        return
      }

      try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.VERIFY_EMAIL}/${token}`, {
          method: 'POST',
          credentials: 'include'
        })

        if (response.ok) {
          setIsSuccess(true)
        } else {
          const errorData = await response.json()
          setError(errorData.message || 'Verification failed')
        }
      } catch (err) {
        setError('An error occurred during verification')
      } finally {
        setIsVerifying(false)
      }
    }

    verifyEmail()
  }, [token])

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying your email...</p>
        </div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-6">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Email Verified!</h1>
          <p className="text-lg text-gray-600 mb-8">
            Your email has been successfully verified. You can now sign in to your account.
          </p>
          
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 px-4 rounded-md font-semibold transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-6">
          <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Verification Failed</h1>
        <p className="text-lg text-gray-600 mb-8">
          {error || 'We couldn\'t verify your email address. Please try again or contact support.'}
        </p>
        
        <div className="space-y-4">
          <button
            onClick={() => navigate('/register')}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 px-4 rounded-md font-semibold transition-colors"
          >
            Try Again
          </button>
          
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-gray-500 hover:bg-gray-600 text-white py-3 px-4 rounded-md font-semibold transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail
