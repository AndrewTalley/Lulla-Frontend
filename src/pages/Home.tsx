import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createSchedule } from '../lib/api'
import LazyImage from '../components/LazyImage'

const Home: React.FC = () => {
  const navigate = useNavigate()
  const [ageMonths, setAgeMonths] = useState(0)
  const [bedtime, setBedtime] = useState('')
  const [waketime, setWaketime] = useState('')
  const [napResistance, setNapResistance] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validate inputs
    if (ageMonths <= 0) {
      setError('Please enter a valid age in months')
      setLoading(false)
      return
    }

    if (!waketime) {
      setError('Please select a wake time')
      setLoading(false)
      return
    }

    if (!bedtime) {
      setError('Please select a bedtime')
      setLoading(false)
      return
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    if (!timeRegex.test(bedtime)) {
      setError('Please select a valid bedtime in HH:MM format')
      setLoading(false)
      return
    }

    try {


      const result = await createSchedule({
        ageMonths,
        wakeTime: waketime,
        bedtimeWindow: bedtime,
        napResistance
      })

      // Check if we have a successful response with schedule data
      if (!result || !result.success || !result.data || !result.data.schedule) {
        throw new Error('No schedule data received from server')
      }

      localStorage.setItem(
        'schedule',
        JSON.stringify({
          schedule: result.data.schedule,
          ageMonths
        })
      )
      
      navigate('/schedule')
    } catch (e) {
      console.error('Schedule generation error:', e)
      let errorMessage = 'Failed to generate schedule'
      
      if (e instanceof Error) {
        if (e.message.includes('Validation failed')) {
          errorMessage = 'Please check your input values and try again'
        } else if (e.message.includes('No schedule data')) {
          errorMessage = 'No schedule data received from server'
        } else {
          errorMessage = e.message
        }
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      {/* Compact Header */}
      <div className="bg-white shadow-sm border-b border-pink-100">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-rose-500 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-2xl">🌙</span>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                Lulla Sleep Schedules
              </h1>
            </div>
            <p className="text-gray-600">Create a personalized sleep plan for your baby</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Form Section - Main Focus */}
          <div className="order-2 lg:order-1">
            <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 p-8 lg:p-10">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-pink-600 mb-3">Create Your Sleep Schedule</h2>
                <p className="text-gray-600">Fill in your baby's details to get a personalized sleep plan</p>
              </div>

              {/* Form */}
              <form onSubmit={submitForm} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="ageMonths" className="block text-sm font-semibold text-gray-700 mb-2">
                      <span className="text-pink-500">👶</span> Age in Months
                    </label>
                    <input
                      id="ageMonths"
                      type="number"
                      value={ageMonths}
                      onChange={(e) => setAgeMonths(Number(e.target.value))}
                      min="0"
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-pink-200 focus:border-pink-500 transition-all duration-300 text-lg"
                      placeholder="e.g., 7"
                    />
                  </div>

                  <div>
                    <label htmlFor="wakeTime" className="block text-sm font-semibold text-gray-700 mb-2">
                      <span className="text-pink-500">🌅</span> Wake Time
                    </label>
                    <input
                      id="wakeTime"
                      type="time"
                      value={waketime}
                      onChange={(e) => setWaketime(e.target.value)}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-pink-200 focus:border-pink-500 transition-all duration-300 text-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bedtime" className="block text-sm font-semibold text-gray-700 mb-2">
                    <span className="text-pink-500">🌙</span> Bedtime
                  </label>
                  <input
                    id="bedtime"
                    type="time"
                    value={bedtime}
                    onChange={(e) => setBedtime(e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-pink-200 focus:border-pink-500 transition-all duration-300 text-lg"
                  />
                </div>

                <div className="flex items-center gap-3 p-4 bg-pink-50 rounded-xl border border-pink-200">
                  <input 
                    type="checkbox" 
                    checked={napResistance} 
                    onChange={(e) => setNapResistance(e.target.checked)}
                    className="h-5 w-5 text-pink-600 focus:ring-pink-500 border-gray-300 rounded" 
                    id="napResistance" 
                  />
                  <label htmlFor="napResistance" className="text-gray-700 font-medium">
                    <span className="text-pink-500">😴</span> Baby shows nap resistance?
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold py-4 px-6 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                      </svg>
                      <span>Creating Your Schedule...</span>
                    </div>
                  ) : (
                    <span>✨ Generate Sleep Schedule</span>
                  )}
                </button>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-center">
                    <span className="font-medium">⚠️</span> {error}
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Right Side: Image */}
          <div className="order-1 lg:order-2">
            <div className="relative">
              <LazyImage 
                src="/register-photo.webp" 
                alt="Sleeping baby" 
                className="w-full h-auto rounded-3xl shadow-2xl border-4 border-white" 
              />
            </div>
          </div>
        </div>

        {/* Benefits Section - Centered at bottom */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-12">
            Why Choose Our Sleep Schedules?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg border border-pink-100 p-8 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-xl mb-2">Personalized Plans</h3>
                  <p className="text-gray-600">Tailored to your baby's age & schedule</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-pink-100 p-8 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-xl mb-2">Easy to Follow</h3>
                  <p className="text-gray-600">Simple, actionable steps for success</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-pink-100 p-8 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-xl mb-2">Sleep Science</h3>
                  <p className="text-gray-600">Backed by research & expertise</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
