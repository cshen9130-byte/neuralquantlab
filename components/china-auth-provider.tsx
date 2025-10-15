"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface ChinaUser {
  id: string
  email: string
  displayName?: string
  subscription?: {
    plan: string
    expiresAt: Date
  }
}

interface ChinaAuthContextType {
  user: ChinaUser | null
  isLoading: boolean
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

const ChinaAuthContext = createContext<ChinaAuthContextType | undefined>(undefined)

export function ChinaAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ChinaUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session in localStorage
    const savedUser = localStorage.getItem('quantai-china-user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (error) {
        console.error('Error parsing saved user:', error)
        localStorage.removeItem('quantai-china-user')
      }
    }
    setIsLoading(false)
  }, [])

  const signInWithEmail = async (email: string, password: string) => {
    // TODO: Replace with your own authentication API
    // For now, simulate authentication
    const response = await simulateAuth('signin', { email, password })
    
    if (response.success) {
      const newUser: ChinaUser = {
        id: response.user.id,
        email: response.user.email,
        displayName: response.user.displayName,
        subscription: response.user.subscription
      }
      setUser(newUser)
      localStorage.setItem('quantai-china-user', JSON.stringify(newUser))
    } else {
      throw new Error(response.message || 'Authentication failed')
    }
  }

  const signUpWithEmail = async (email: string, password: string, displayName?: string) => {
    // TODO: Replace with your own authentication API
    const response = await simulateAuth('signup', { email, password, displayName })
    
    if (response.success) {
      const newUser: ChinaUser = {
        id: response.user.id,
        email: response.user.email,
        displayName: response.user.displayName,
        subscription: response.user.subscription
      }
      setUser(newUser)
      localStorage.setItem('quantai-china-user', JSON.stringify(newUser))
    } else {
      throw new Error(response.message || 'Registration failed')
    }
  }

  const signOut = async () => {
    setUser(null)
    localStorage.removeItem('quantai-china-user')
  }

  const resetPassword = async (email: string) => {
    // TODO: Implement password reset
    console.log('Password reset requested for:', email)
    // For now, just simulate success
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  return (
    <ChinaAuthContext.Provider value={{
      user,
      isLoading,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      resetPassword
    }}>
      {children}
    </ChinaAuthContext.Provider>
  )
}

export function useChinaAuth() {
  const context = useContext(ChinaAuthContext)
  if (context === undefined) {
    throw new Error('useChinaAuth must be used within a ChinaAuthProvider')
  }
  return context
}

// Simulate authentication - Replace with real API calls
async function simulateAuth(action: string, data: any): Promise<any> {
  await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate network delay
  
  if (action === 'signin') {
    // Simulate checking credentials
    const storedUsers = JSON.parse(localStorage.getItem('quantai-china-users') || '[]')
    const user = storedUsers.find((u: any) => u.email === data.email && u.password === data.password)
    
    if (user) {
      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          subscription: user.subscription || { plan: 'free', expiresAt: null }
        }
      }
    } else {
      return { success: false, message: 'Invalid email or password' }
    }
  }
  
  if (action === 'signup') {
    // Simulate user creation
    const storedUsers = JSON.parse(localStorage.getItem('quantai-china-users') || '[]')
    const existingUser = storedUsers.find((u: any) => u.email === data.email)
    
    if (existingUser) {
      return { success: false, message: 'Email already registered' }
    }
    
    const newUser = {
      id: Date.now().toString(),
      email: data.email,
      password: data.password, // In real app, this would be hashed
      displayName: data.displayName,
      subscription: { plan: 'free', expiresAt: null }
    }
    
    storedUsers.push(newUser)
    localStorage.setItem('quantai-china-users', JSON.stringify(storedUsers))
    
    return {
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        displayName: newUser.displayName,
        subscription: newUser.subscription
      }
    }
  }
  
  return { success: false, message: 'Unknown action' }
}