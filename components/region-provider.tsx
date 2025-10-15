"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface RegionContextType {
  isChina: boolean
  region: 'china' | 'global'
  isLoading: boolean
  forceRegion: (region: 'china' | 'global') => void
}

const RegionContext = createContext<RegionContextType | undefined>(undefined)

export function RegionProvider({ children }: { children: ReactNode }) {
  const [isChina, setIsChina] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is in China
    const detectRegion = async () => {
      try {
        // Method 1: Check if Firebase is accessible
        const firebaseTest = fetch('https://firebaseapp.com', { 
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-cache'
        })

        // Method 2: IP-based detection (backup)
        const ipTest = fetch('https://ipapi.co/json/').then(res => res.json())

        // Test with timeout
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('timeout')), 3000)
        )

        try {
          // Try to access Firebase (blocked in China)
          await Promise.race([firebaseTest, timeoutPromise])
          
          // If successful, likely not in China, but double-check with IP
          try {
            const ipData = await ipTest
            if (ipData.country_code === 'CN') {
              setIsChina(true)
            } else {
              setIsChina(false)
            }
          } catch {
            // IP detection failed, assume not in China since Firebase worked
            setIsChina(false)
          }
        } catch {
          // Firebase access failed, likely in China
          setIsChina(true)
        }
      } catch (error) {
        // Default to global if detection fails
        setIsChina(false)
      } finally {
        setIsLoading(false)
      }
    }

    // Check localStorage for manual override
    const manualRegion = localStorage.getItem('quantai-region')
    if (manualRegion === 'china') {
      setIsChina(true)
      setIsLoading(false)
    } else if (manualRegion === 'global') {
      setIsChina(false)
      setIsLoading(false)
    } else {
      detectRegion()
    }
  }, [])

  const forceRegion = (region: 'china' | 'global') => {
    localStorage.setItem('quantai-region', region)
    setIsChina(region === 'china')
  }

  return (
    <RegionContext.Provider value={{ 
      isChina, 
      region: isChina ? 'china' : 'global',
      isLoading, 
      forceRegion 
    }}>
      {children}
    </RegionContext.Provider>
  )
}

export function useRegion() {
  const context = useContext(RegionContext)
  if (context === undefined) {
    throw new Error('useRegion must be used within a RegionProvider')
  }
  return context
}