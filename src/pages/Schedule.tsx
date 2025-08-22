import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUserStore } from '../stores/user'
import { parseSchedule } from '../lib/helper'
import { API_BASE_URL, API_ENDPOINTS } from '../lib/constants'

interface ScheduleSection {
  heading: string
  time?: string
  body: string[]
}

interface ParsedSchedule {
  title: string
  sections: ScheduleSection[]
}

const Schedule: React.FC = () => {
  const navigate = useNavigate()
  const { subscriptionTier, refreshSubscriptionStatus } = useUserStore()
  const [schedule, setSchedule] = useState<string>('')
  const [parsedSchedule, setParsedSchedule] = useState<ParsedSchedule | null>(null)
  const [babyAgeMonths, setBabyAgeMonths] = useState<number>(0)
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false)
  const [pdfPreviewData, setPdfPreviewData] = useState<{ schedule: string; ageMonths: number } | null>(null)



  useEffect(() => {
    // Check for post-purchase action
    const postPurchaseAction = localStorage.getItem('postPurchaseAction')
    if (postPurchaseAction === 'downloadPDF' && subscriptionTier !== 'free') {
      localStorage.removeItem('postPurchaseAction')
      downloadPDF()
    }
  }, [subscriptionTier])

  useEffect(() => {
    const initializeSchedule = async () => {
      // Refresh subscription status to ensure we have the latest data
      await refreshSubscriptionStatus()
      
      const savedSchedule = localStorage.getItem('schedule')
              if (savedSchedule) {
          try {
            const data = JSON.parse(savedSchedule)
            setSchedule(data.schedule)
            setBabyAgeMonths(data.ageMonths)
            setParsedSchedule(parseSchedule(data.schedule))
          } catch (e) {
            console.error('Error parsing saved schedule:', e)
          }
        }
    }

    initializeSchedule()
  }, [refreshSubscriptionStatus])

  const downloadPDF = async () => {
    if (!schedule) return

    try {
      const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PDF}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          schedule,
          ageMonths: babyAgeMonths
        })
      })

      if (!res.ok) {
        alert('Failed to generate PDF')
        return
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'sleep-schedule.pdf'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading PDF:', error)
      alert('Failed to download PDF')
    }
  }

  const handleShowPdfPreview = () => {
    setPdfPreviewData({ schedule, ageMonths: babyAgeMonths })
    setShowPdfPreview(true)
  }

  const closePdfPreview = () => {
    setShowPdfPreview(false)
    setPdfPreviewData(null)
  }

  const handleUpgrade = async (tier: 'basic' | 'premium') => {
    try {
      const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.STRIPE_CHECKOUT}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier })
      })

      if (res.ok) {
        const { url } = await res.json()
        window.location.href = url
      } else {
        alert('Could not start checkout.')
      }
    } catch (error) {
      console.error('Error starting checkout:', error)
      alert('Could not start checkout.')
    }
  }

  const saveSchedule = async () => {
    if (!schedule) return

    try {
      const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PLANS}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schedule,
          ageMonths: babyAgeMonths
        })
      })

      if (res.ok) {
        const { planId } = await res.json()
        localStorage.setItem('schedule', JSON.stringify({
          schedule,
          ageMonths: babyAgeMonths,
          planId
        }))
        alert('Schedule saved successfully!')
      } else {
        alert('Failed to save schedule')
      }
    } catch (error) {
      console.error('Error saving schedule:', error)
      alert('Failed to save schedule')
    }
  }

  if (!schedule) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 py-16 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <div className="w-24 h-24 mx-auto mb-6 bg-pink-200 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </div>
            <h2 className="text-4xl font-bold text-pink-600 mb-4">No Schedule Found</h2>
            <p className="text-lg text-gray-600 mb-8">
              It looks like no sleep schedule has been generated yet. Let's create a personalized sleep plan for your little one!
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-4 px-8 rounded-full text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create New Schedule
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-pink-100">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Sleep Schedule</h1>
            <p className="text-gray-600 text-lg">Your personalized baby sleep plan</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Free User Banner */}
        {subscriptionTier === 'free' && parsedSchedule && parsedSchedule.sections.length > 2 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800">
                    Schedule Preview - {parsedSchedule.sections.length - 2} More Sections Available
                  </h3>
                  <p className="text-yellow-700 text-sm">
                    You're viewing the first 2 sections. Get a Basic plan to see your complete personalized schedule.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/payment-model')}
                className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-lg hover:from-pink-600 hover:to-rose-600 transition-colors whitespace-nowrap"
              >
                Get Basic Plan
              </button>
            </div>
          </div>
        )}

        {/* Basic User Banner */}
        {subscriptionTier === 'basic' && parsedSchedule && parsedSchedule.sections.length > 2 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-blue-800">
                    Full Schedule Access - Premium Features Available
                  </h3>
                  <p className="text-blue-700 text-sm">
                    You have full schedule access including PDF exports! Upgrade to Premium for advanced analytics and sleep insights.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleUpgrade('premium')}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-colors whitespace-nowrap"
              >
                Upgrade to Premium
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Schedule Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl shadow-xl border border-pink-100 overflow-hidden">
              {/* Schedule Header */}
              {parsedSchedule && (
                <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-8 text-center">
                  <h2 className="text-3xl font-bold mb-2">{parsedSchedule.title}</h2>
                  <p className="text-pink-100 text-lg">Personalized for your baby's development</p>
                </div>
              )}

              {/* Schedule Sections */}
              <div className="p-8 relative">
                {parsedSchedule && parsedSchedule.sections.length > 0 ? (
                  <div className="space-y-8">
                    {/* Show first 2 sections for free users, all for subscribers */}
                    {parsedSchedule.sections.slice(0, subscriptionTier !== 'free' ? parsedSchedule.sections.length : 2).map((section, index) => (
                      <div key={index} className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 border border-pink-200 shadow-lg hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            {index + 1}
                          </div>
                          <h3 className="text-xl font-bold text-pink-700">{section.heading}</h3>
                        </div>
                        
                        {section.time && (
                          <div className="mb-4">
                            <span className="inline-flex items-center gap-2 bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm font-medium">
                              <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                              {section.time}
                            </span>
                          </div>
                        )}
                        
                        <div className="space-y-3">
                          {section.body.map((bullet, bulletIndex) => (
                            <div key={bulletIndex} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-pink-100">
                              <span className="text-pink-400 text-lg mt-0.5">•</span>
                              <span className="text-gray-700 leading-relaxed">{bullet}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Show locked sections preview for free users */}
                    {subscriptionTier === 'free' && parsedSchedule.sections.length > 2 && (
                      <div className="relative">
                        {/* Show blurred previews of remaining sections */}
                        <div className="space-y-8 opacity-50 blur-sm pointer-events-none">
                          {parsedSchedule.sections.slice(2, Math.min(parsedSchedule.sections.length, 4)).map((section, index) => (
                            <div key={index + 2} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                              <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                  {index + 3}
                                </div>
                                <h3 className="text-xl font-bold text-gray-600">{section.heading}</h3>
                              </div>
                              
                              {section.time && (
                                <div className="mb-4">
                                  <span className="inline-flex items-center gap-2 bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                                    {section.time}
                                  </span>
                                </div>
                              )}
                              
                              <div className="space-y-3">
                                {section.body.slice(0, 2).map((bullet, bulletIndex) => (
                                  <div key={bulletIndex} className="flex items-start gap-3 p-3 bg-gray-100 rounded-lg border border-gray-200">
                                    <span className="text-gray-400 text-lg mt-0.5">•</span>
                                    <span className="text-gray-500 leading-relaxed">{bullet}</span>
                                  </div>
                                ))}
                                {section.body.length > 2 && (
                                  <div className="text-center text-gray-400 text-sm">
                                    ... and {section.body.length - 2} more items
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Paywall Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/95 to-transparent flex items-center justify-center pt-8">
                          <div className="text-center bg-white rounded-2xl shadow-2xl border border-gray-200 p-8 max-w-md mx-auto">
                            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
                              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                            </div>
                            
                            <h3 className="text-2xl font-bold text-gray-800 mb-3">
                              Unlock Your Complete Schedule
                            </h3>
                            
                            <p className="text-gray-600 mb-6 leading-relaxed">
                              You're viewing a preview! Get access to your complete personalized sleep schedule with 
                              <strong> {parsedSchedule.sections.length - 2} more detailed sections</strong> including 
                              naptime routines, bedtime preparations, and troubleshooting tips.
                            </p>

                            <div className="space-y-3 mb-6">
                              <div className="flex items-center gap-3 text-left">
                                <span className="text-green-500">✓</span>
                                <span className="text-gray-700">Complete daily schedule breakdown</span>
                              </div>
                              <div className="flex items-center gap-3 text-left">
                                <span className="text-green-500">✓</span>
                                <span className="text-gray-700">Age-specific sleep guidance</span>
                              </div>
                              <div className="flex items-center gap-3 text-left">
                                <span className="text-green-500">✓</span>
                                <span className="text-gray-700">Troubleshooting & adjustment tips</span>
                              </div>
                              <div className="flex items-center gap-3 text-left">
                                <span className="text-green-500">✓</span>
                                <span className="text-gray-700">PDF download & save to account</span>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => navigate('/payment-model')}
                              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg text-lg flex items-center justify-center gap-2"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              View Plans
                            </button>
                            
                            <p className="text-sm text-gray-500 mt-4">
                              Join thousands of parents who've improved their baby's sleep
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Schedule Content</h3>
                    <p className="text-gray-500">Your personalized sleep schedule will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl border border-pink-100 p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Actions</h3>
              
              <div className="space-y-4">
                {subscriptionTier === 'free' ? (
                  // Free User Actions - Limited
                  <>
                    {/* Locked PDF Preview */}
                    <button
                      onClick={() => navigate('/payment-model')}
                      className="w-full bg-gradient-to-r from-gray-400 to-gray-500 text-white font-semibold py-3 px-4 rounded-xl relative overflow-hidden"
                      disabled
                    >
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span>PDF Preview - Subscribe</span>
                      </div>
                    </button>

                    {/* Locked Download */}
                    <button
                      onClick={() => navigate('/payment-model')}
                      className="w-full bg-gradient-to-r from-gray-400 to-gray-500 text-white font-semibold py-3 px-4 rounded-xl relative overflow-hidden"
                      disabled
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span>Download PDF - Subscribe</span>
                      </div>
                    </button>

                    {/* Locked Save Schedule */}
                    <button
                      onClick={() => navigate('/payment-model')}
                      className="w-full bg-gradient-to-r from-gray-400 to-gray-500 text-white font-semibold py-3 px-4 rounded-xl relative overflow-hidden"
                      disabled
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span>Save Schedule - Subscribe</span>
                      </div>
                    </button>

                    {/* Subscription Upgrade */}
                    <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200 p-4">
                      <div className="text-center mb-4">
                        <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <h4 className="font-semibold text-gray-800 mb-2">Choose Your Plan</h4>
                        <p className="text-xs text-pink-700 mb-3">
                          Basic ($3/month) or Premium ($10/month)
                        </p>
                      </div>
                      
                      <button
                        onClick={() => navigate('/payment-model')}
                        className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        View Plans
                      </button>
                    </div>
                  </>
                ) : (
                  // Basic and Premium User Actions - Full Access
                  <>
                    {/* PDF Preview Button */}
                    <button
                      onClick={handleShowPdfPreview}
                      className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Preview PDF
                    </button>

                    {/* Download PDF Button */}
                    <button
                      onClick={downloadPDF}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download PDF
                    </button>

                    {/* Save Schedule Button */}
                    <button
                      onClick={saveSchedule}
                      className="w-full bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      Save Schedule
                    </button>

                    <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-700 font-medium flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {subscriptionTier === 'premium' ? 'Premium' : 'Basic'} Plan Active
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {showPdfPreview && pdfPreviewData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">PDF Preview</h2>
                <p className="text-pink-100">How your schedule will look when downloaded</p>
              </div>
              <button
                onClick={closePdfPreview}
                className="text-white hover:text-pink-200 text-2xl font-bold transition-colors"
              >
                ×
              </button>
            </div>

            {/* Preview Content */}
            <div className="p-8 max-h-[60vh] overflow-y-auto">
              <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300">
                {/* PDF Header */}
                <div className="text-center mb-8 pb-6 border-b-2 border-gray-200">
                  <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-pink-400 to-rose-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  </div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    {pdfPreviewData.ageMonths}-Month-Old Sleep Schedule
                  </h1>
                  <p className="text-lg text-gray-600">Personalized Sleep Plan</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Generated on {new Date().toLocaleDateString()}
                  </p>
                </div>

                {/* Schedule Content Preview */}
                <div className="space-y-6">
                  {parseSchedule(pdfPreviewData.schedule).sections.map((section, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {index + 1}
                        </div>
                        <h3 className="text-lg font-bold text-gray-800">{section.heading}</h3>
                      </div>
                      
                      {section.time && (
                        <div className="mb-3">
                          <span className="inline-flex items-center gap-2 bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm font-medium">
                            <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                            {section.time}
                          </span>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        {section.body.map((bullet, bulletIndex) => (
                          <div key={bulletIndex} className="flex items-start gap-3 text-gray-700">
                            <span className="text-pink-400 text-lg mt-0.5">•</span>
                            <span className="leading-relaxed">{bullet}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* PDF Footer */}
                <div className="text-center mt-8 pt-6 border-t-2 border-gray-200">
                  <p className="text-sm text-gray-500">
                    Created with Lulla Sleep Schedules • Professional sleep consulting for your family
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-gray-50 p-6 flex gap-4 justify-end">
              <button
                onClick={closePdfPreview}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  closePdfPreview()
                  downloadPDF()
                }}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Schedule
