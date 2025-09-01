'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/auth-context'
import { getCompany } from '../../lib/services'
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Company } from '@/lib/types'
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

export default function CompanyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user } = useAuth()
  const [company, setCompany] = useState<Company | null>(null)

  useEffect(() => {
    const loadCompanyData = async () => {
      if (!user?.id) return
      
      try {
        const companyData = await getCompany(user.id)
        setCompany(companyData)
      } catch (error) {
        console.error('Error loading company data:', error)
      }
    }

    loadCompanyData()
  }, [user?.id])

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <AppSidebar 
            user={user ? { name: company?.contactName || user.email, email: user.email } : undefined}
            companyName={company?.companyName || "Keep Kaam"}
          />
          <SidebarInset className="flex flex-1 flex-col">
            <SiteHeader />
            <main className="flex-1 overflow-auto">
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
} 