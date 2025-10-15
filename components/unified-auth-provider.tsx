"use client"

import { createContext, useContext, ReactNode } from "react"
import { useRegion } from "./region-provider"
import { useFirebaseAuth } from "./firebase-auth-provider"
import { useChinaAuth } from "./china-auth-provider"

interface UnifiedUser {
  id: string
  email: string | null
  displayName: string | null
  photoURL?: string | null
  subscription?: {
    plan: string
    expiresAt: Date | null
  }
}

interface UnifiedAuthContextType {
  user: UnifiedUser | null
  isLoading: boolean
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>
  signInWithGoogle?: () => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  authProvider: 'firebase' | 'china'
}

const UnifiedAuthContext = createContext<UnifiedAuthContextType | undefined>(undefined)

export function UnifiedAuthProvider({ children }: { children: ReactNode }) {
  const { region } = useRegion()
  const firebaseAuth = useFirebaseAuth()
  const chinaAuth = useChinaAuth()
  
  // Choose authentication provider based on region
  const isChina = region === 'china'
  const authProvider: 'firebase' | 'china' = isChina ? 'china' : 'firebase'
  
  // Use appropriate auth provider
  const currentAuth = isChina ? chinaAuth : firebaseAuth
  
  // Transform user object to unified format
  const transformedUser: UnifiedUser | null = currentAuth.user ? {
    id: (currentAuth.user as any).uid || (currentAuth.user as any).id || '',
    email: currentAuth.user.email,
    displayName: currentAuth.user.displayName || null,
    photoURL: (currentAuth.user as any).photoURL || null,
    subscription: (currentAuth.user as any).subscription || { plan: 'free', expiresAt: null }
  } : null
  
  const contextValue: UnifiedAuthContextType = {
    user: transformedUser,
    isLoading: currentAuth.isLoading,
    signInWithEmail: currentAuth.signInWithEmail,
    signUpWithEmail: currentAuth.signUpWithEmail,
    signInWithGoogle: isChina ? undefined : (firebaseAuth as any).signInWithGoogle,
    signOut: currentAuth.signOut,
    resetPassword: currentAuth.resetPassword,
    authProvider
  }

  return (
    <UnifiedAuthContext.Provider value={contextValue}>
      {children}
    </UnifiedAuthContext.Provider>
  )
}

export function useUnifiedAuth() {
  const context = useContext(UnifiedAuthContext)
  if (context === undefined) {
    throw new Error('useUnifiedAuth must be used within a UnifiedAuthProvider')
  }
  return context
}