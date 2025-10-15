"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Globe, MapPin, Wifi, WifiOff } from "lucide-react"
import { useRegion } from "./region-provider"

export function RegionSelector() {
  const { region, isLoading, forceRegion } = useRegion()
  const [isChanging, setIsChanging] = useState(false)

  const handleRegionChange = async (newRegion: 'china' | 'global') => {
    if (newRegion === region) return
    
    setIsChanging(true)
    forceRegion(newRegion)
    
    // Simulate loading time for UI feedback
    setTimeout(() => {
      setIsChanging(false)
      // Refresh the page to apply changes
      window.location.reload()
    }, 1500)
  }

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <MapPin className="h-4 w-4 animate-pulse" />
            <span>检测地区中...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Globe className="h-5 w-5" />
          <span>选择地区</span>
        </CardTitle>
        <CardDescription>
          选择最适合您网络环境的登录方式
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Alert>
          <MapPin className="h-4 w-4" />
          <AlertDescription>
            当前检测地区: {region === 'china' ? '🇨🇳 中国大陆' : '🌍 海外'}
          </AlertDescription>
        </Alert>
        
        <div className="space-y-3">
          <Button
            variant={region === 'china' ? 'default' : 'outline'}
            onClick={() => handleRegionChange('china')}
            disabled={isChanging}
            className="w-full justify-start"
          >
            <div className="flex items-center space-x-3">
              <WifiOff className="h-4 w-4" />
              <div className="text-left">
                <div className="font-medium">🇨🇳 中国大陆</div>
                <div className="text-xs text-muted-foreground">
                  使用中国专用认证系统
                </div>
              </div>
            </div>
          </Button>
          
          <Button
            variant={region === 'global' ? 'default' : 'outline'}
            onClick={() => handleRegionChange('global')}
            disabled={isChanging}
            className="w-full justify-start"
          >
            <div className="flex items-center space-x-3">
              <Wifi className="h-4 w-4" />
              <div className="text-left">
                <div className="font-medium">🌍 海外地区</div>
                <div className="text-xs text-muted-foreground">
                  使用Firebase + Google登录
                </div>
              </div>
            </div>
          </Button>
        </div>
        
        {isChanging && (
          <Alert>
            <MapPin className="h-4 w-4 animate-pulse" />
            <AlertDescription>
              正在切换地区设置，请稍候...
            </AlertDescription>
          </Alert>
        )}
        
        <div className="text-xs text-gray-500 space-y-1">
          <p>• 中国大陆：针对国内网络环境优化，无需翻墙</p>
          <p>• 海外地区：支持Google快速登录，功能更完整</p>
          <p>• 您可以随时切换登录方式</p>
        </div>
      </CardContent>
    </Card>
  )
}