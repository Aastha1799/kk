'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../contexts/auth-context'
import { getCompany, getCompanyDashboardStats } from '../../../lib/services'
import { Company, DashboardStats } from '../../../lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Briefcase, MapPin, Users, Eye } from 'lucide-react'

import Link from 'next/link'

export default function CompanyDashboardPage() {
  const { user } = useAuth()
  const [company, setCompany] = useState<Company | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    activeJobs: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalMatchedCandidates: 0,
    totalShortlisted: 0,
    jobs: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!user?.id) return
      
      try {
        const [companyData, dashboardStats] = await Promise.all([
          getCompany(user.id),
          getCompanyDashboardStats(user.id)
        ])
        
        setCompany(companyData)
        setStats(dashboardStats)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [user?.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-8 p-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">
          Welcome, {company?.contactName || 'Company'}!
        </h1>
        <p className="text-lg text-muted-foreground">
          Manage your job postings and find the perfect candidates for {company?.companyName || 'your company'}
        </p>
      </div>

      {/* Main Actions Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Post Job CTA */}
        <Card className="border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-xl">Post New Job</CardTitle>
            <CardDescription className="text-base">
              Create a new job posting to start finding candidates
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/company/post-role">
              <Button size="lg" className="w-full">
                <Plus className="h-5 w-5 mr-2" />
                Post Your Job
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Active Jobs Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Active Job Openings
              <Badge variant="secondary" className="ml-auto">
                {stats.activeJobs} Active
              </Badge>
            </CardTitle>
            <CardDescription>
              Click on any job to view candidates and manage applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.jobs.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No active jobs</h3>
                <p className="text-muted-foreground mb-4">
                  Start by posting your first job requirement
                </p>
                <Link href="/company/post-role">
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Post Your First Role
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.jobs.slice(0, 3).map((job) => (
                  <Link href={`/company/job/${job.id}`} key={job.id}>
                    <div className="p-4 rounded-lg border hover:bg-muted/50 hover:border-primary/50 transition-colors cursor-pointer">
                      <div className="flex items-start justify-between mb-3">
                        <div className="space-y-1">
                          <h4 className="font-semibold text-lg">{job.title}</h4>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {job.workersNeeded} positions
                            </span>
                          </div>
                        </div>
                        <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
                          {job.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex gap-4">
                          <span className="text-sm">
                            <span className="font-medium">{job.matchedCandidates || 0}</span> Matched
                          </span>
                          <span className="text-sm">
                            <span className="font-medium">{job.applications || 0}</span> Applied
                          </span>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Link>
                ))}
                
                {stats.jobs.length > 3 && (
                  <div className="text-center pt-4 border-t">
                    <p className="text-sm text-muted-foreground mb-3">
                      {stats.jobs.length - 3} more active jobs
                    </p>
                    <Button variant="outline" size="sm">
                      View All Jobs
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      {stats.activeJobs > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.totalMatchedCandidates}</div>
                <p className="text-sm text-muted-foreground">Total Matched Candidates</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.totalShortlisted}</div>
                <p className="text-sm text-muted-foreground">Total Shortlisted</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">{stats.totalApplications}</div>
                <p className="text-sm text-muted-foreground">Total Applications</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 