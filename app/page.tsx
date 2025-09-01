'use client'

import { useAuth } from "../contexts/auth-context"
import { LoginForm } from "@/components/login-form"
import { Users } from "lucide-react"
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && !loading) {
      if (user.role === 'company') {
        router.push('/company/dashboard')
      } else if (user.role === 'worker') {
        router.push('/worker/dashboard')
      } else if (user.role === 'admin') {
        router.push('/admin/dashboard')
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="bg-muted flex min-h-svh flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (user) {
    return (
      <div className="bg-muted flex min-h-svh flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="mt-4 text-sm text-muted-foreground">Redirecting...</p>
      </div>
    )
  }

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <a href="#" className="flex items-center gap-2 self-center font-medium">
          <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
            <Users className="size-4" />
          </div>
          Keep Kaam
        </a>
        <LoginForm />
      </div>
    </div>
  )
}
