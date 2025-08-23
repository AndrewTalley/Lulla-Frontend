import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { me } from '../lib/api'
import { API_BASE_URL, API_ENDPOINTS } from '../lib/constants'

interface User {
  id: string
  email: string
  name?: string
}

interface UserContextType {
  user: User | null
  hasAccess: boolean
  subscriptionTier: 'free' | 'basic' | 'premium' | null
  setUser: (user: User | null) => void
  setHasAccess: (hasAccess: boolean) => void
  setSubscriptionTier: (tier: 'free' | 'basic' | 'premium' | null) => void
  refreshSubscriptionStatus: () => Promise<void>
  login: (userData: User) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [hasAccess, setHasAccess] = useState(false)
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'basic' | 'premium' | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshSubscriptionStatus = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PLANS_CHECK}`, {
        credentials: 'include'
      })
      if (res.ok) {
        const data = await res.json()
        if (data.active) {
          const tier = data.tier || data.subscription_tier || data.plan || 'premium'
          setSubscriptionTier(tier)
        } else {
          setSubscriptionTier('free')
        }
      } else {
        setSubscriptionTier('free')
      }
    } catch (error) {
      console.error('Error refreshing subscription status:', error)
      setSubscriptionTier('free')
    }
  }

  const login = async (userData: User) => {
    try {
      setUser(userData)
      setHasAccess(true) // Set access to true when user logs in
      await refreshSubscriptionStatus()
    } catch (error) {
      console.error('Error in login function:', error)
      // Reset state on error
      setUser(null)
      setHasAccess(false)
      throw error
    }
  }

  const logout = async () => {
    try {
      // Call the logout API
      await fetch(`${API_BASE_URL}${API_ENDPOINTS.LOGOUT}`, {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Error during logout:', error)
    } finally {
      // Always reset state
      setUser(null)
      setHasAccess(false)
      setSubscriptionTier(null)
    }
  }

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if user is already authenticated
        const userData = await me()
        if (userData) {
          setUser(userData)
          
          // Check access status and subscription tier
          await refreshSubscriptionStatus()
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [])

  return (
    <UserContext.Provider value={{ 
      user, 
      hasAccess, 
      subscriptionTier,
      setUser, 
      setHasAccess, 
      setSubscriptionTier,
      refreshSubscriptionStatus,
      login,
      logout,
      isLoading 
    }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUserStore = (): UserContextType => {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUserStore must be used within a UserProvider')
  }
  return context
}
