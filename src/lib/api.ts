import { API_BASE_URL, API_ENDPOINTS } from './constants'

export const login = async (email: string, password: string): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LOGIN}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })
    
    if (response.ok) {
      const data = await response.json()
      return { success: true, data }
    } else {
      const errorData = await response.json().catch(() => ({}))
      return { 
        success: false, 
        error: errorData.error || errorData.message || `HTTP ${response.status}: ${response.statusText}` 
      }
    }
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: 'Network error occurred' }
  }
}

export const register = async (email: string, password: string): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.REGISTER}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })
    
    if (response.ok) {
      const data = await response.json()
      return { success: true, data }
    } else {
      const errorData = await response.json().catch(() => ({}))
      return { 
        success: false, 
        error: errorData.error || errorData.message || `HTTP ${response.status}: ${response.statusText}` 
      }
    }
  } catch (error) {
    console.error('Registration error:', error)
    return { success: false, error: 'Network error occurred' }
  }
}

export const logout = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LOGOUT}`, {
      method: 'POST',
      credentials: 'include',
    })
    return response.ok
  } catch (error) {
    console.error('Logout error:', error)
    return false
  }
}

export const me = async (): Promise<any> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ME}`, {
      credentials: 'include',
    })
    if (response.ok) {
      return await response.json()
    }
    return null
  } catch (error) {
    console.error('Me error:', error)
    return null
  }
}

export const createSchedule = async (scheduleData: any): Promise<any> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SCHEDULE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(scheduleData),
    })
    if (response.ok) {
      return await response.json()
    }
    return null
  } catch (error) {
    console.error('Schedule creation error:', error)
    return null
  }
}


