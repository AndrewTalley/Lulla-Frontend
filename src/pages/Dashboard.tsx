import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Chart from 'chart.js/auto'
import { me } from '../lib/api'
import { parseSchedule } from '../lib/helper'
import { useUserStore } from '../stores/user'
import { API_BASE_URL, API_ENDPOINTS, SUBSCRIPTION_TIERS } from '../lib/constants'

interface Plan {
  id: string
  markdown: string
  createdAt: string
  baby_age_months?: number
  ageMonths?: number
  parsed: any
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const { subscriptionTier, refreshSubscriptionStatus, setSubscriptionTier } = useUserStore()
  const [user, setUser] = useState<any>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)

  const [napStats, setNapStats] = useState<Array<{ date: string; naps: number }>>([])
  const [sleepStats, setSleepStats] = useState<Array<{ date: string; duration: number }>>([])
  const [wakeTimeStats, setWakeTimeStats] = useState<Array<{ time: string; count: number }>>([])
  const [avgNaps, setAvgNaps] = useState(0)
  const [avgSleepDuration, setAvgSleepDuration] = useState(0)
  const [sleepQualityScore, setSleepQualityScore] = useState(0)
  const [affirmation, setAffirmation] = useState('')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  
  // Chart refs
  const napChartRef = useRef<HTMLCanvasElement>(null)
  const sleepChartRef = useRef<HTMLCanvasElement>(null)
  const wakeTimeChartRef = useRef<HTMLCanvasElement>(null)
  
  // Chart instances to prevent multiple creations
  const napChartInstance = useRef<any>(null)
  const sleepChartInstance = useRef<any>(null)
  const wakeTimeChartInstance = useRef<any>(null)

  const affirmations = [
    "You're doing an amazing job, Mama",
    'One nap at a time—you\'ve got this!',
    'Your love is what matters most',
    'Rest when you can—you deserve it',
    'Even superheroes need sleep',
    'Every schedule is progress!',
    'You\'re building healthy sleep habits',
    'Consistency is key to success'
  ]

  const getRandomAffirmation = () => {
    return affirmations[Math.floor(Math.random() * affirmations.length)]
  }

  const getPreview = (markdown: string) => {
    const parsed = parseSchedule(markdown)
    const previewLines = []

    if (parsed.title) {
      previewLines.push(parsed.title)
    }

    for (const section of parsed.sections.slice(0, 1)) {
      if (section.heading) previewLines.push(section.heading)
      if (section.time) previewLines.push(section.time)
      if (section.body.length > 0) previewLines.push(section.body[0])
      break // just show one section
    }

    return previewLines.join(' – ') + '...'
  }

  const extractAgeFromMarkdown = (markdown: string): number => {
    // Try to find age patterns in the markdown
    const agePatterns = [
      /(\d+)-month-old/i,
      /(\d+)\s*month/i,
      /age:\s*(\d+)/i,
      /(\d+)\s*months?/i
    ]
    
    for (const pattern of agePatterns) {
      const match = markdown.match(pattern)
      if (match && match[1]) {
        return parseInt(match[1], 10)
      }
    }
    
    return 0
  }

  const subscribe = async () => {
    // For free users, show the payment model page to choose a tier
    navigate('/payment-model')
  }

  const subscribeToTier = async (tier: 'basic' | 'premium') => {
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
  }

  const goToBillingPortal = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.STRIPE_PORTAL}`, {
        method: 'POST',
        credentials: 'include'
      })
      if (res.ok) {
        const { url } = await res.json()
        window.location.href = url
      } else {
        alert('Could not load billing portal.')
      }
    } catch (err) {
      console.error('Error opening billing portal:', err)
      alert('Something went wrong.')
    }
  }

  const handleSubscriptionAction = () => {
    if (subscriptionTier === 'basic') {
      subscribeToTier('premium')
    } else if (subscriptionTier === 'premium') {
      goToBillingPortal()
    } else if (subscriptionTier === 'free' || subscriptionTier === null) {
      subscribe()
    }
  }

  const getSubscriptionButtonText = () => {
    if (subscriptionTier === 'basic') {
      return '🚀 Upgrade to Premium'
    } else if (subscriptionTier === 'premium') {
      return '⚙️ Manage Subscription'
    } else {
      return '🚀 Get Basic Plan'
    }
  }

  const refreshCharts = () => {
    // Force chart recreation by clearing instances
    if (napChartInstance.current) {
      napChartInstance.current.destroy()
      napChartInstance.current = null
    }
    if (sleepChartInstance.current) {
      sleepChartInstance.current.destroy()
      sleepChartInstance.current = null
    }
    if (wakeTimeChartInstance.current) {
      wakeTimeChartInstance.current.destroy()
      wakeTimeChartInstance.current = null
    }
    
    // Trigger chart creation
    if (napStats.length > 0 && sleepStats.length > 0 && wakeTimeStats.length > 0) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const createCharts = () => {
            // Create nap chart
            if (napChartRef.current && napStats.length > 0) {
              const ctx = napChartRef.current.getContext('2d')
              if (ctx) {
                try {
                  napChartInstance.current = new Chart(ctx, {
                    type: 'line',
                    data: {
                      labels: napStats.map((n) => n.date),
                      datasets: [{
                        label: 'Nap Count',
                        data: napStats.map((n) => n.naps),
                        borderColor: '#ec4899',
                        backgroundColor: 'rgba(236,72,153,0.1)',
                        fill: true,
                        tension: 0.3,
                        pointBackgroundColor: '#ec4899',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2
                      }]
                    },
                    options: {
                      responsive: true,
                      maintainAspectRatio: true,
                      plugins: {
                        legend: {
                          display: true,
                          position: 'top'
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            stepSize: 1
                          }
                        }
                      }
                    }
                  })
                } catch (error) {
                  console.error('Error creating nap chart:', error)
                }
              }
            }

            // Create sleep chart
            if (sleepChartRef.current && sleepStats.length > 0) {
              const ctx = sleepChartRef.current.getContext('2d')
              if (ctx) {
                try {
                  sleepChartInstance.current = new Chart(ctx, {
                    type: 'bar',
                    data: {
                      labels: sleepStats.map((s) => s.date),
                      datasets: [{
                        label: 'Sleep Duration (hours)',
                        data: sleepStats.map((s) => s.duration),
                        backgroundColor: 'rgba(59,130,246,0.8)',
                        borderColor: '#3b82f6',
                        borderWidth: 1,
                        borderRadius: 4
                      }]
                    },
                    options: {
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: true,
                          position: 'top'
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            stepSize: 1
                          }
                        }
                      }
                    }
                  })
                } catch (error) {
                  console.error('Error creating sleep chart:', error)
                }
              }
            }

            // Create wake time chart
            if (wakeTimeChartRef.current && wakeTimeStats.length > 0) {
              const ctx = wakeTimeChartRef.current.getContext('2d')
              if (ctx) {
                try {
                  wakeTimeChartInstance.current = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                      labels: wakeTimeStats.map((w) => w.time),
                      datasets: [{
                        data: wakeTimeStats.map((w) => w.count),
                        backgroundColor: [
                          '#ec4899',
                          '#8b5cf6',
                          '#06b6d4',
                          '#10b981',
                          '#f59e0b',
                          '#ef4444'
                        ],
                        borderWidth: 2,
                        borderColor: '#ffffff'
                      }]
                    },
                    options: {
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: true,
                          position: 'right'
                        }
                      }
                    }
                  })
                } catch (error) {
                  console.error('Error creating wake time chart:', error)
                }
              }
            }
          }
          createCharts()
        }, 50)
      })
    }
  }

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedIds)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedIds(newExpanded)
  }

  const calculateSleepQuality = (plans: Plan[]) => {
    if (plans.length === 0) return 0
    
    // Calculate consistency (how many days in a row)
    let maxStreak = 0
    let currentStreak = 0
    const sortedPlans = [...plans].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    
    for (let i = 1; i < sortedPlans.length; i++) {
      const prevDate = new Date(sortedPlans[i-1].createdAt)
      const currDate = new Date(sortedPlans[i].createdAt)
      const dayDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (dayDiff <= 1) {
        currentStreak++
        maxStreak = Math.max(maxStreak, currentStreak)
      } else {
        currentStreak = 0
      }
    }
    
    // Calculate variety (different types of schedules)
    const uniqueTypes = new Set(plans.map(p => p.parsed.title)).size
    
    // Calculate completeness (how many sections per plan)
    const avgSections = plans.reduce((sum, p) => sum + (p.parsed.sections?.length || 0), 0) / plans.length
    
    // Weighted score (0-100)
    const consistencyScore = Math.min(maxStreak * 10, 40)
    const varietyScore = Math.min(uniqueTypes * 5, 30)
    const completenessScore = Math.min(avgSections * 3, 30)
    
    return Math.round(consistencyScore + varietyScore + completenessScore)
  }

  const exportDashboardData = () => {
    const data = {
      user: user?.email,
      exportDate: new Date().toISOString(),
      stats: {
        totalPlans: plans.length,
        avgNaps,
        avgSleepDuration,
        sleepQualityScore
      },
      plans: plans.map(p => ({
        id: p.id,
        title: p.parsed.title,
        createdAt: p.createdAt,
        sections: p.parsed.sections?.length || 0
      }))
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'dashboard-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    const initializeDashboard = async () => {
      setLoading(true)
      setAffirmation(getRandomAffirmation())

      try {
        // Refresh subscription status to ensure we have the latest data
        await refreshSubscriptionStatus()
        
        const planRes = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PLANS_CHECK}`, {
          credentials: 'include'
        })
        if (planRes.ok) {
          const planJson = await planRes.json()
          if (planJson.active) {
            const tier = planJson.tier || planJson.subscription_tier || planJson.plan || SUBSCRIPTION_TIERS.PREMIUM
            setSubscriptionTier(tier)
          } else {
            setSubscriptionTier(SUBSCRIPTION_TIERS.FREE)
          }
        } else {
          setSubscriptionTier(SUBSCRIPTION_TIERS.FREE)
        }

        const userData = await me()
        if (!userData) {
          navigate('/login')
          return
        }
        setUser(userData)

        const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PLANS}`, { credentials: 'include' })
        if (res.ok) {
          const data = await res.json()
          
          const plansWithParsed = data.plans.map((plan: any) => ({
            ...plan,
            parsed: parseSchedule(plan.markdown)
          }))
          setPlans(plansWithParsed)

          // Build nap frequency data - improved pattern matching
          const napStatsData = plansWithParsed.map((plan: Plan) => {
            // Look for various nap patterns in the markdown
            const napPatterns = [
              /### 💤 Nap:/g,
              /### Nap:/g,
              /## Nap:/g,
              /Nap:/g
            ]
            
            let napCount = 0
            for (const pattern of napPatterns) {
              const matches = plan.markdown.match(pattern)
              if (matches) {
                napCount += matches.length
                break // Use the first pattern that finds matches
              }
            }
            
            // Fallback: count sections that mention naps
            if (napCount === 0) {
              const sections = plan.parsed.sections || []
              napCount = sections.filter((section: any) => 
                section.heading?.toLowerCase().includes('nap')
              ).length
            }
            
            return {
              date: new Date(plan.createdAt).toLocaleDateString(),
              naps: napCount || 1 // Default to 1 if no naps found
            }
          })
          setNapStats(napStatsData)

          // Build sleep duration data - improved time calculation
          const sleepStatsData = plansWithParsed.map((plan: Plan) => {
            const sections = plan.parsed.sections || []
            let totalDuration = 0
            
            sections.forEach((section: { time?: string; heading?: string }) => {
              if (section.time) {
                // Look for time ranges (e.g., "7:00 AM - 8:00 AM")
                const timeRangeMatch = section.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*[-–]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/)
                if (timeRangeMatch) {
                  totalDuration += 1 // Count as 1 hour for time ranges
                } else {
                  // Single time (e.g., "7:00 AM")
                  const singleTimeMatch = section.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/)
                  if (singleTimeMatch) {
                    totalDuration += 0.5 // Count as 30 minutes for single times
                  }
                }
              }
            })
            
            // If no time data, estimate based on section count
            if (totalDuration === 0) {
              totalDuration = Math.max(1, Math.floor(sections.length / 2))
            }
            
            return {
              date: new Date(plan.createdAt).toLocaleDateString(),
              duration: Math.round(totalDuration)
            }
          })
          setSleepStats(sleepStatsData)

          // Build wake time distribution - improved pattern matching
          const wakeTimeData = plansWithParsed.reduce((acc: Record<string, number>, plan: Plan) => {
            const sections = plan.parsed.sections || []
            sections.forEach((section: { time?: string; heading?: string }) => {
              // Look for wake-related sections
              const isWakeSection = section.heading?.toLowerCase().includes('wake') ||
                                  section.heading?.toLowerCase().includes('morning') ||
                                  section.heading?.toLowerCase().includes('start')
              
              if (isWakeSection && section.time) {
                const timeMatch = section.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/)
                if (timeMatch) {
                  const time = timeMatch[0]
                  acc[time] = (acc[time] || 0) + 1
                }
              }
            })
            return acc
          }, {})
          
          // If no wake time data, create sample data for demonstration
          if (Object.keys(wakeTimeData).length === 0) {
            wakeTimeData['6:00 AM'] = 1
            wakeTimeData['7:00 AM'] = 1
          }
          
          const wakeTimeArray = Object.entries(wakeTimeData).map(([time, count]) => ({
            time,
            count: count as number
          }))
          setWakeTimeStats(wakeTimeArray)
          
          // Ensure we have at least some data for charts
          if (napStatsData.length === 0) {
            napStatsData.push({
              date: new Date().toLocaleDateString(),
              naps: 3
            })
          }
          
          if (sleepStatsData.length === 0) {
            sleepStatsData.push({
              date: new Date().toLocaleDateString(),
              duration: 5
            })
          }
          


          // Calculate averages
          const avg = napStatsData.length > 0
            ? Math.round(napStatsData.reduce((sum: number, n: { naps: number }) => sum + n.naps, 0) / napStatsData.length)
            : 0
          setAvgNaps(avg)

          const avgSleep = sleepStatsData.length > 0
            ? Math.round(sleepStatsData.reduce((sum: number, s: { duration: number }) => sum + s.duration, 0) / sleepStatsData.length)
            : 0
          setAvgSleepDuration(avgSleep)

          // Calculate sleep quality score
          const qualityScore = calculateSleepQuality(plansWithParsed)
          setSleepQualityScore(qualityScore)
        }
      } catch (error) {
        console.error('Dashboard initialization error:', error)
      } finally {
        setLoading(false)
      }
    }

    initializeDashboard()
  }, [navigate, refreshSubscriptionStatus, setSubscriptionTier])

  // Create charts when data is available
  useEffect(() => {
    refreshCharts()
  }, [napStats, sleepStats, wakeTimeStats])

  // Cleanup charts on unmount
  useEffect(() => {
    return () => {
      if (napChartInstance.current) {
        napChartInstance.current.destroy()
      }
      if (sleepChartInstance.current) {
        sleepChartInstance.current.destroy()
      }
      if (wakeTimeChartInstance.current) {
        wakeTimeChartInstance.current.destroy()
      }
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-spin">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-700">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-gray-700">Please log in to view your dashboard</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header Section */}
      <div className="bg-gradient-to-r from-white via-pink-50/30 to-rose-50/30 backdrop-blur border-b border-gray-100/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-pink-800 to-rose-700 bg-clip-text text-transparent">
                    Welcome back, {user?.email?.split('@')[0]}!
                  </h1>
                  <p className="text-lg text-gray-600 mt-1">Your baby's sleep journey continues here</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/70 backdrop-blur rounded-2xl px-4 py-3 border border-white/50 shadow-sm">
                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                <p className="text-base font-medium text-gray-700">
                  {affirmation}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={exportDashboardData}
                className="px-6 py-3 rounded-2xl text-sm font-semibold text-gray-700 bg-white/80 backdrop-blur border border-gray-200/50 shadow-lg hover:bg-white hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Export Data
              </button>

              {/* Debug: Refresh Charts Button */}
              <button
                onClick={refreshCharts}
                className="px-4 py-3 rounded-2xl text-sm font-semibold text-gray-600 bg-gray-100/80 backdrop-blur border border-gray-200/50 shadow-lg hover:bg-gray-200 hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
                title="Refresh charts if they're not loading properly"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh Charts
              </button>
              
              {/* Subscription Tier Display */}
              <div className="px-4 py-3 rounded-2xl bg-white/80 backdrop-blur border border-gray-200/50 shadow-lg flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  subscriptionTier === 'premium' ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                  subscriptionTier === 'basic' ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                  'bg-gradient-to-r from-gray-400 to-gray-600'
                }`}></div>
                <span className="text-sm font-semibold text-gray-700 capitalize flex items-center gap-2">
                  {subscriptionTier === 'premium' ? (
                    <>
                      <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      Premium
                    </>
                  ) : subscriptionTier === 'basic' ? (
                    <>
                      <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                      </svg>
                      Basic
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Free
                    </>
                  )}
                </span>
              </div>
              
              {/* Action Buttons based on subscription tier */}
              {subscriptionTier === 'free' && (
                <button
                  onClick={subscribe}
                  className="px-8 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Upgrade
                </button>
              )}
              
              {subscriptionTier === 'basic' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => subscribeToTier('premium')}
                    className="px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-blue-500 via-indigo-600 to-blue-700 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    Upgrade to Premium
                  </button>
                  <button
                    onClick={goToBillingPortal}
                    className="px-6 py-3 rounded-2xl text-sm font-semibold text-gray-700 bg-white/80 backdrop-blur border border-gray-200/50 shadow-lg hover:bg-white hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Manage Subscription
                  </button>
                </div>
              )}
              
              {subscriptionTier === 'premium' && (
                <button
                  onClick={goToBillingPortal}
                  className="px-6 py-3 rounded-2xl text-sm font-semibold text-gray-700 bg-white/80 backdrop-blur border border-gray-200/50 shadow-lg hover:bg-white hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Manage Subscription
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Subscription Tier Notice */}
        {subscriptionTier === 'free' && (
          <div className="bg-gradient-to-br from-pink-50 via-white to-rose-50 border border-pink-200/50 rounded-3xl p-8 mb-10 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-pink-100/30 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                    <span className="text-3xl">✨</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-pink-800">
                      Choose Your Perfect Plan
                    </h3>
                    <p className="text-pink-700 text-lg leading-relaxed max-w-2xl">
                      Start with <span className="font-semibold">Basic ($3/month)</span> for unlimited schedules & exports, or unlock <span className="font-semibold">Premium ($10/month)</span> for advanced analytics and personalized insights
                    </p>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-pink-600 text-sm mb-2">Use the Upgrade button above to get started</p>
                  <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">👆</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Basic Plan Upgrade Notice */}
        {subscriptionTier === 'basic' && (
          <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 border border-blue-200/50 rounded-3xl p-8 mb-10 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-28 h-28 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full -translate-y-14 -translate-x-14"></div>
            <div className="absolute bottom-0 right-0 w-20 h-20 bg-gradient-to-tl from-blue-100/30 to-transparent rounded-full translate-y-10 translate-x-10"></div>
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                    <span className="text-3xl">📊</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-blue-800">
                      Unlock Advanced Analytics
                    </h3>
                    <p className="text-blue-700 text-lg leading-relaxed max-w-2xl">
                      Upgrade to <span className="font-semibold">Premium ($10/month)</span> to access progress tracking, sleep insights, interactive charts, and personalized recommendations
                    </p>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-blue-600 text-sm mb-2">Use the buttons above to upgrade or manage</p>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">👆</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards - Free Tier */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-gradient-to-br from-white to-blue-50/30 rounded-3xl shadow-xl border border-blue-100/50 p-8 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-wider text-blue-600 font-semibold">Total Plans</p>
                <p className="text-4xl font-bold text-gray-900">{plans.length}</p>
                <p className="text-sm text-blue-600">Schedules created</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-emerald-50/30 rounded-3xl shadow-xl border border-emerald-100/50 p-8 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </div>
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-wider text-emerald-600 font-semibold">Avg Naps</p>
                <p className="text-4xl font-bold text-gray-900">{avgNaps}</p>
                <p className="text-sm text-emerald-600">Per schedule</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-violet-50/30 rounded-3xl shadow-xl border border-violet-100/50 p-8 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-br from-violet-400 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-wider text-violet-600 font-semibold">Sleep Duration</p>
                <p className="text-4xl font-bold text-gray-900">{avgSleepDuration}h</p>
                <p className="text-sm text-violet-600">Average hours</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Tracking - Premium Only */}
        <div className="bg-gradient-to-br from-white to-gray-50/50 rounded-3xl shadow-xl border border-gray-100/50 p-8 mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-pink-200/10 to-rose-200/10 rounded-full -translate-y-20 translate-x-20"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-200/10 to-transparent rounded-full translate-y-16 -translate-x-16"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Progress Tracking</h2>
                <p className="text-gray-600 text-lg">Monitor your baby's sleep journey</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center group">
                <div className="w-24 h-24 mx-auto mb-4 relative group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#ec4899"
                      strokeWidth="3"
                      strokeDasharray={`${sleepQualityScore}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-gray-900">{sleepQualityScore}%</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Sleep Quality</h3>
                <p className="text-gray-600">Overall consistency score</p>
              </div>

              <div className="text-center group">
                <div className="w-24 h-24 mx-auto mb-4 relative group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeDasharray={`${Math.min(plans.length * 10, 100)}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-gray-900">{plans.length}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Plans Created</h3>
                <p className="text-gray-600">Total schedules made</p>
              </div>

              <div className="text-center group">
                <div className="w-24 h-24 mx-auto mb-4 relative group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                      strokeDasharray={`${Math.min(avgNaps * 20, 100)}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-gray-900">{avgNaps}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Avg Naps</h3>
                <p className="text-gray-600">Per schedule</p>
              </div>
            </div>
          </div>

          {/* Premium Overlay - Analytics locked behind premium */}
          {subscriptionTier !== 'premium' && (
            <div className="absolute inset-0 bg-gradient-to-r from-gray-50/95 to-gray-100/95 backdrop-blur-sm rounded-3xl flex items-center justify-center z-50">
              <div className="text-center p-10">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-4xl text-gray-400">🔒</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-700 mb-4">
                  {subscriptionTier === 'basic' ? 'Unlock Advanced Analytics' : 'Unlock Progress Tracking'}
                </h3>
                <p className="text-gray-600 mb-8 max-w-lg text-lg leading-relaxed">
                  {subscriptionTier === 'basic' 
                    ? 'Upgrade to Premium to access detailed insights into your baby\'s sleep patterns with interactive charts and trend analysis'
                    : 'Get a Basic plan to start tracking your baby\'s sleep progress and unlock unlimited schedules'
                  }
                </p>
                <button
                  onClick={handleSubscriptionAction}
                  className="px-10 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                >
                  {getSubscriptionButtonText()}
                </button>
              </div>
            </div>
          )}
        </div>

                 {/* Charts and Analytics - Premium Only */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12 relative">
           {/* Always render the charts, but conditionally show content */}
           <div className="bg-gradient-to-br from-white to-rose-50/30 rounded-3xl shadow-xl border border-rose-100/50 p-6 hover:shadow-2xl transition-all duration-300 group">
             <div className="flex items-center gap-3 mb-6">
               <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                 <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                 </svg>
               </div>
               <div>
                 <h2 className="text-lg font-bold text-gray-900">Nap Frequency</h2>
                 <p className="text-sm text-rose-600">Daily nap patterns</p>
               </div>
             </div>
             <div className="relative w-full h-80">
               <canvas ref={napChartRef}></canvas>
             </div>
           </div>

           <div className="bg-gradient-to-br from-white to-blue-50/30 rounded-3xl shadow-xl border border-blue-100/50 p-6 hover:shadow-2xl transition-all duration-300 group">
             <div className="flex items-center gap-3 mb-6">
               <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                 <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                 </svg>
               </div>
               <div>
                 <h2 className="text-lg font-bold text-gray-900">Sleep Duration</h2>
                 <p className="text-sm text-blue-600">Hours of sleep per day</p>
               </div>
             </div>
             <div className="relative w-full h-80">
               <canvas ref={sleepChartRef}></canvas>
             </div>
           </div>

           <div className="bg-gradient-to-br from-white to-violet-50/30 rounded-3xl shadow-xl border border-violet-100/50 p-6 hover:shadow-2xl transition-all duration-300 group">
             <div className="flex items-center gap-3 mb-6">
               <div className="w-12 h-12 bg-gradient-to-br from-violet-400 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                 <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                 </svg>
               </div>
               <div>
                 <h2 className="text-lg font-bold text-gray-900">Wake Times</h2>
                 <p className="text-sm text-violet-600">Morning wake patterns</p>
               </div>
             </div>
             <div className="relative w-full h-80">
               <canvas ref={wakeTimeChartRef}></canvas>
             </div>
           </div>

                                               {/* Premium Overlay - Charts locked behind premium */}
             {subscriptionTier !== 'premium' && (
               <div className="absolute inset-0 bg-gradient-to-r from-gray-50/95 to-gray-100/95 backdrop-blur-sm rounded-3xl flex items-center justify-center z-50">
                 <div className="text-center p-10">
                   <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center shadow-lg">
                     <span className="text-4xl text-gray-400">🔒</span>
                   </div>
                   <h3 className="text-2xl font-bold text-gray-700 mb-4">
                     {subscriptionTier === 'basic' ? 'Unlock Advanced Analytics' : 'Unlock Charts & Analytics'}
                   </h3>
                   <p className="text-gray-600 mb-8 max-w-lg text-lg leading-relaxed">
                     {subscriptionTier === 'basic' 
                       ? 'Upgrade to Premium to access detailed insights into your baby\'s sleep patterns with interactive charts and trend analysis'
                       : 'Get a Basic plan to start creating unlimited schedules and unlock basic features'
                     }
                   </p>
                   <button
                     onClick={handleSubscriptionAction}
                     className="px-10 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                   >
                     {getSubscriptionButtonText()}
                   </button>
                 </div>
               </div>
             )}
         </div>

        {/* Recent Activity & Insights - Premium Only */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 relative">
          {/* Always render the content, but conditionally show it */}
          <div className="bg-gradient-to-br from-white to-emerald-50/30 rounded-3xl shadow-xl border border-emerald-100/50 p-6 hover:shadow-2xl transition-all duration-300 group">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
                <p className="text-sm text-emerald-600">Latest schedule updates</p>
              </div>
            </div>
            <div className="space-y-4">
              {plans.slice(0, 5).map((plan, index) => (
                <div key={plan.id} className="flex items-center gap-4 p-4 bg-white/60 backdrop-blur rounded-2xl border border-emerald-100/50 hover:bg-white/80 hover:shadow-lg transition-all duration-200 group/item">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md group-hover/item:scale-110 transition-transform">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 group-hover/item:text-emerald-700 transition-colors">{plan.parsed.title || 'Sleep Schedule'}</p>
                    <p className="text-sm text-gray-600">{new Date(plan.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200 font-medium">
                      {plan.parsed.sections?.length || 0} sections
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 rounded-3xl shadow-xl border border-rose-200/50 p-6 text-white relative overflow-hidden group hover:shadow-2xl transition-all duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold">Sleep Insights</h2>
                  <p className="text-pink-100 text-sm">Personalized recommendations</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-white/10 backdrop-blur rounded-2xl border border-white/20 hover:bg-white/20 transition-colors">
                  <span className="text-pink-100 font-medium">Most Active Time:</span>
                  <span className="font-bold">Morning</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/10 backdrop-blur rounded-2xl border border-white/20 hover:bg-white/20 transition-colors">
                  <span className="text-pink-100 font-medium">Sleep Quality:</span>
                  <span className="font-bold">
                    {sleepQualityScore >= 80 ? 'Excellent' : 
                     sleepQualityScore >= 60 ? 'Good' : 
                     sleepQualityScore >= 40 ? 'Fair' : 'New'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/10 backdrop-blur rounded-2xl border border-white/20 hover:bg-white/20 transition-colors">
                  <span className="text-pink-100 font-medium">Consistency:</span>
                  <span className="font-bold">
                    {plans.length >= 5 ? 'High' : 
                     plans.length >= 2 ? 'Medium' : 'New'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/10 backdrop-blur rounded-2xl border border-white/20 hover:bg-white/20 transition-colors">
                  <span className="text-pink-100 font-medium">Trend:</span>
                  <span className="font-bold">
                    {plans.length > 0 ? '📈 Improving' : '🚀 Starting'}
                  </span>
                </div>
              </div>
            </div>
          </div>

                                           {/* Premium Overlay - Insights locked behind premium */}
            {subscriptionTier !== 'premium' && (
              <div className="absolute inset-0 bg-gradient-to-r from-gray-50/95 to-gray-100/95 backdrop-blur-sm rounded-3xl flex items-center justify-center z-50">
                <div className="text-center p-10">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-4xl text-gray-400">🔒</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-700 mb-4">
                    {subscriptionTier === 'basic' ? 'Unlock Sleep Insights' : 'Unlock Sleep Analytics'}
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-lg text-lg leading-relaxed">
                    {subscriptionTier === 'basic' 
                      ? 'Upgrade to Premium to get personalized sleep insights and recommendations to improve your baby\'s sleep routine'
                      : 'Get a Basic plan to start creating unlimited schedules and unlock basic features'
                    }
                  </p>
                  <button
                    onClick={handleSubscriptionAction}
                    className="px-10 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                  >
                    {getSubscriptionButtonText()}
                  </button>
                </div>
              </div>
            )}
        </div>

        {/* Saved Plans - Free users see limited preview */}
        <div className="bg-gradient-to-br from-white to-gray-50/30 rounded-3xl shadow-xl border border-gray-100/50 p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-rose-400 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Your Saved Sleep Plans</h2>
                <p className="text-gray-600 text-lg">Manage and view your schedules</p>
              </div>
            </div>
                                                   {(subscriptionTier === 'free' || subscriptionTier === 'basic') && plans.length > 0 && (
                <button
                  onClick={subscriptionTier === 'free' ? subscribe : () => subscribeToTier('premium')}
                  className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-lg rounded-2xl hover:from-pink-600 hover:to-rose-600 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                >
                  {subscriptionTier === 'free' ? 'View All Plans' : 'Unlock All Plans'}
                </button>
              )}
          </div>
          
          {plans.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center shadow-lg">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No saved plans yet</h3>
              <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">Create your first sleep schedule to get started on your baby's sleep journey.</p>
              <button
                onClick={() => navigate('/')}
                className="px-8 py-4 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-pink-500 to-rose-500 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200"
              >
                <svg className="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create New Schedule
              </button>
            </div>
          ) : (
            <div className="grid gap-6">
                                                           {/* Free users see only first 2 plans, basic users see first 5, premium see all */}
                {(subscriptionTier === 'premium' ? plans : 
                  subscriptionTier === 'basic' ? plans.slice(0, 5) : 
                  plans.slice(0, 2)).map((plan) => (
                <div key={plan.id} className="bg-gradient-to-br from-white to-gray-50/50 rounded-3xl border border-gray-100/50 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 group">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-4">
                    <div className="flex-1 space-y-3">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-rose-700 transition-colors">
                        {plan.parsed.title || 'Sleep Schedule'}
                      </h3>
                      <p className="text-gray-600 text-lg leading-relaxed">{getPreview(plan.markdown)}</p>
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-rose-400 rounded-full"></span>
                          {new Date(plan.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                          {plan.parsed.sections?.length || 0} sections
                        </span>
                      </div>
                    </div>
                    
                                         <div className="flex flex-col sm:flex-row gap-3">
                       {subscriptionTier !== 'free' && (
                         <button
                           onClick={() => toggleExpanded(plan.id)}
                           className="flex items-center gap-2 px-4 py-3 text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-2xl transition-all duration-200 font-semibold hover:shadow-lg"
                         >
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={expandedIds.has(plan.id) ? "M6 18L18 6M6 6l12 12" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z"} />
                           </svg>
                           {expandedIds.has(plan.id) ? 'Show Less' : 'Show More'}
                         </button>
                       )}
                                              <button
                          onClick={async () => {
                            // Try to fetch the full plan details to get baby_age_months
                            try {
                              const planRes = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PLANS}/${plan.id}`, {
                                credentials: 'include'
                              })
                              if (planRes.ok) {
                                const fullPlan = await planRes.json()
                                
                                localStorage.setItem('schedule', JSON.stringify({
                                  schedule: plan.markdown,
                                  ageMonths: fullPlan.baby_age_months || fullPlan.ageMonths || plan.baby_age_months || plan.ageMonths || extractAgeFromMarkdown(plan.markdown)
                                }))
                              } else {
                                // Fallback to what we have
                                localStorage.setItem('schedule', JSON.stringify({
                                  schedule: plan.markdown,
                                  ageMonths: plan.baby_age_months || plan.ageMonths || extractAgeFromMarkdown(plan.markdown)
                                }))
                              }
                            } catch (error) {
                              console.error('Error fetching full plan details:', error)
                              // Fallback to what we have
                              localStorage.setItem('schedule', JSON.stringify({
                                schedule: plan.markdown,
                                ageMonths: plan.baby_age_months || plan.ageMonths || extractAgeFromMarkdown(plan.markdown)
                              }))
                            }
                            
                            navigate('/schedule')
                          }}
                          className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-2xl transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
                        >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        View Full
                      </button>
                    </div>
                  </div>

                                     {subscriptionTier !== 'free' && expandedIds.has(plan.id) && (
                    <div className="mt-6 pt-6 border-t border-gray-100/50">
                      <div className="grid gap-4">
                        {plan.parsed.sections?.map((section: any, index: number) => (
                          <div key={index} className="bg-white/80 backdrop-blur p-5 rounded-2xl border border-gray-100/50 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex items-center gap-4 mb-4">
                              <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-md">
                                {index + 1}
                              </div>
                              <h4 className="font-bold text-gray-900 text-lg">{section.heading}</h4>
                            </div>
                            {section.time && (
                              <p className="text-sm text-gray-500 mb-3 italic font-medium">{section.time}</p>
                            )}
                            <ul className="space-y-3">
                              {section.body.slice(0, 3).map((bullet: string, bulletIndex: number) => (
                                <li key={bulletIndex} className="flex items-start gap-4 text-gray-700">
                                  <span className="text-rose-400 text-xl mt-0.5">•</span>
                                  <span className="text-base leading-7">{bullet}</span>
                                </li>
                              ))}
                              {section.body.length > 3 && (
                                <li className="text-sm text-gray-500 italic ml-8">
                                  +{section.body.length - 3} more items...
                                </li>
                              )}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
                                                           {/* Show upgrade prompt if user has more plans than their tier allows */}
                                {/* Show upgrade prompt for free users with more than 2 plans */}
                {subscriptionTier === 'free' && plans.length > 2 && (
                 <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl border-2 border-dashed border-gray-300 p-10 text-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-gray-300/20 rounded-full -translate-y-16 translate-x-16"></div>
                   <div className="absolute bottom-0 left-0 w-24 h-24 bg-gray-300/20 rounded-full translate-y-12 -translate-x-12"></div>
                   <div className="relative z-10">
                     <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center shadow-lg">
                       <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                       </svg>
                     </div>
                     <h3 className="text-2xl font-bold text-gray-700 mb-3">
                       {plans.length - 2} More Plans Available
                     </h3>
                     <p className="text-gray-600 mb-8 text-lg leading-relaxed max-w-lg mx-auto">
                       Get a Basic plan to view more plans and unlock unlimited schedules for your baby's sleep journey
                     </p>
                     <button
                       onClick={subscribe}
                       className="px-8 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-lg rounded-2xl hover:from-pink-600 hover:to-rose-600 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                     >
                       <svg className="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                       </svg>
                       Get Basic Plan
                     </button>
                   </div>
                 </div>
               )}

               {/* Show upgrade prompt for basic users with more than 5 plans */}
               {subscriptionTier === 'basic' && plans.length > 5 && (
                 <div className="bg-gradient-to-br from-blue-100 to-indigo-200 rounded-3xl border-2 border-dashed border-blue-300 p-10 text-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-32 h-32 bg-blue-300/20 rounded-full -translate-y-16 -translate-x-16"></div>
                   <div className="absolute bottom-0 right-0 w-24 h-24 bg-blue-300/20 rounded-full translate-y-12 translate-x-12"></div>
                   <div className="relative z-10">
                     <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-300 to-blue-400 rounded-full flex items-center justify-center shadow-lg">
                       <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                       </svg>
                     </div>
                     <h3 className="text-2xl font-bold text-blue-700 mb-3">
                       {plans.length - 5} More Plans Available
                     </h3>
                     <p className="text-blue-600 mb-8 text-lg leading-relaxed max-w-lg mx-auto">
                       Upgrade to Premium to view all your plans and unlock advanced analytics and sleep insights
                     </p>
                     <button
                       onClick={() => subscribeToTier('premium')}
                       className="px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                     >
                       <svg className="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                       </svg>
                       Upgrade to Premium
                     </button>
                   </div>
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
