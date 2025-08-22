import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useUserStore } from '../stores/user'

const Success: React.FC = () => {
  const { refreshSubscriptionStatus } = useUserStore()

  useEffect(() => {
    // Refresh subscription status after successful payment
    refreshSubscriptionStatus()
  }, [refreshSubscriptionStatus])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-6">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment Successful!</h1>
        <p className="text-lg text-gray-600 mb-8">
          Thank you for your purchase. Your account has been upgraded and you now have access to all premium features.
        </p>
        
        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="block w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-md font-semibold transition-colors"
          >
            Go to Dashboard
          </Link>
          
          <Link
            to="/schedule"
            className="block w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-md font-semibold transition-colors"
          >
            View Schedule
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Success
