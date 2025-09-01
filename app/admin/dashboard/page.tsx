'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../contexts/auth-context'
import { getAllCompanies, getAllWorkers } from '../../../lib/services'
import { Company, Worker } from '../../../lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Shield, Building2, Users, Star, LogOut } from 'lucide-react'

export default function AdminDashboard() {
  const { logout } = useAuth()
  const [companies, setCompanies] = useState<Company[]>([])
  const [workers, setWorkers] = useState<Worker[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [companiesData, workersData] = await Promise.all([
        getAllCompanies(),
        getAllWorkers()
      ])
      
      setCompanies(companiesData)
      setWorkers(workersData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-muted flex min-h-svh flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="mt-4 text-sm text-muted-foreground">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground">Keep Kaam Platform</p>
              </div>
            </div>
            <Button variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Building2 className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Companies</p>
                  <p className="text-2xl font-bold">{companies.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Workers</p>
                  <p className="text-2xl font-bold">{workers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-yellow-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Complete Profiles</p>
                  <p className="text-2xl font-bold">
                    {workers.filter(w => w.profile?.fullName && w.profile?.skills?.length > 0).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="companies" className="space-y-6">
          <TabsList>
            <TabsTrigger value="companies">Companies</TabsTrigger>
            <TabsTrigger value="workers">Workers</TabsTrigger>
          </TabsList>

          <TabsContent value="companies">
            <Card>
              <CardHeader>
                <CardTitle>Registered Companies</CardTitle>
                <CardDescription>All companies on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                {companies.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No companies registered yet</p>
                ) : (
                  <div className="space-y-4">
                    {companies.map((company) => (
                      <Card key={company.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-lg">{company.companyName}</h3>
                              <p className="text-sm text-muted-foreground">
                                Contact: {company.contactName} ({company.role})
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Phone: {company.whatsappNumber}
                              </p>
                              <a 
                                href={company.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                              >
                                {company.website}
                              </a>
                            </div>
                            <div className="text-right">
                              <Badge variant="secondary">
                                {company.workersNeeded || 0} workers needed
                              </Badge>
                            </div>
                          </div>
                          {company.requirements && (
                            <p className="text-sm text-muted-foreground mt-2">
                              Requirements: {company.requirements}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workers">
            <Card>
              <CardHeader>
                <CardTitle>Registered Workers</CardTitle>
                <CardDescription>All workers on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                {workers.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No workers registered yet</p>
                ) : (
                  <div className="space-y-4">
                    {workers.map((worker) => (
                      <Card key={worker.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center space-x-4">
                              <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                                {worker.profile?.fullName?.charAt(0) || worker.email.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h3 className="font-semibold">
                                  {worker.profile?.fullName || worker.email}
                                </h3>
                                <p className="text-sm text-muted-foreground">{worker.email}</p>
                                {worker.profile && (
                                  <div className="mt-1">
                                    <p className="text-sm">
                                      {worker.profile.location} • {worker.profile.experience || 0} years exp
                                    </p>
                                    {worker.profile.skills && worker.profile.skills.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-2">
                                        {worker.profile.skills.slice(0, 3).map((skill, index) => (
                                          <Badge key={index} variant="secondary" className="text-xs">
                                            {skill}
                                          </Badge>
                                        ))}
                                        {worker.profile.skills.length > 3 && (
                                          <Badge variant="secondary" className="text-xs">
                                            +{worker.profile.skills.length - 3} more
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              {worker.employabilityScore && (
                                <div className="flex items-center mb-2">
                                  <Star className="h-4 w-4 text-yellow-500 mr-1" />
                                  <span className="font-medium">
                                    {worker.employabilityScore}
                                  </span>
                                </div>
                              )}
                              <Badge 
                                variant={worker.profile?.fullName && worker.profile?.skills?.length > 0 ? "default" : "secondary"}
                              >
                                {worker.profile?.fullName && worker.profile?.skills?.length > 0 ? "Complete" : "Incomplete"}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
} 