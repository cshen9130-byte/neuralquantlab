"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle, CheckCircle } from "lucide-react"
import { useChinaAuth } from "./china-auth-provider"

export function ChinaSignupForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    displayName: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  const { signUpWithEmail } = useChinaAuth()

  const validateForm = () => {
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      return "请填写所有必填字段"
    }
    
    if (formData.password.length < 6) {
      return "密码长度至少6位"
    }
    
    if (formData.password !== formData.confirmPassword) {
      return "两次密码输入不一致"
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      return "请输入有效的邮箱地址"
    }
    
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }
    
    setIsLoading(true)
    setError("")
    setSuccess("")
    
    try {
      await signUpWithEmail(
        formData.email, 
        formData.password, 
        formData.displayName || undefined
      )
      setSuccess("注册成功！正在为您登录...")
    } catch (error) {
      setError(error instanceof Error ? error.message : "注册失败，请稍后重试")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError("") // Clear error when user starts typing
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          注册 QuantAI Lab
        </CardTitle>
        <CardDescription className="text-center">
          创建您的量化交易分析账户
        </CardDescription>
      </CardHeader>
      
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              🇨🇳 中国用户专用注册系统 - 针对中国网络环境优化，无需翻墙即可注册使用
            </AlertDescription>
          </Alert>
          
          <div className="space-y-2">
            <Label htmlFor="displayName">姓名 (可选)</Label>
            <Input
              id="displayName"
              type="text"
              placeholder="请输入您的姓名"
              value={formData.displayName}
              onChange={(e) => handleInputChange("displayName", e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">邮箱 *</Label>
            <Input
              id="email"
              type="email"
              placeholder="请输入您的邮箱"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">密码 *</Label>
            <Input
              id="password"
              type="password"
              placeholder="密码长度至少6位"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">确认密码 *</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
              required
            />
          </div>
          
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
          
          <div className="text-xs text-gray-600 space-y-1">
            <p>注册即表示您同意我们的服务条款和隐私政策</p>
            <p>• 支持国内主流邮箱: QQ邮箱、163邮箱、126邮箱等</p>
            <p>• 数据安全加密，符合中国数据保护法规</p>
          </div>
        </CardContent>
        
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            创建账户
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}