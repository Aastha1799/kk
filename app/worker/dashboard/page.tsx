'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../../contexts/auth-context'
import { getWorker } from '../../../lib/services'
import { Worker } from '../../../lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Users, Star, LogOut, Edit } from 'lucide-react'
import { ProfileOverview } from '@/components/worker-dashboard/profile-overview'
import { InsightsPanel } from '@/components/worker-dashboard/insights-panel'
import { GrowthPlanPanel } from '@/components/worker-dashboard/growth-plan-panel'
import Link from 'next/link'

export default function WorkerDashboard() {
  const { user, logout } = useAuth()
  const [worker, setWorker] = useState<Worker | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (user?.id) {
      setLoading(true)
      setError(null)
      try {
        const workerData = await getWorker(user.id)
        setWorker(workerData)
      } catch (error) {
        console.error('Error loading worker data:', error)
        setError('Failed to load your profile. Please try again later.')
      } finally {
        setLoading(false)
      }
    }
  }, [user?.id])

  useEffect(() => {
    loadData()
  }, [user, loadData])

  const handleGenerateInsights = async () => {
    if (!user?.id) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/worker/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workerId: user.id }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate insights')
      }

      // Reload data to get the updated worker profile with insights and growth plan
      await loadData()
    } catch (err: unknown) {
      console.error('Error generating insights:', err)
      setError((err as Error).message || 'Failed to generate insights. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Alert variant="destructive" className="max-w-lg">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  const hasEnhancedProfile = worker?.enhancedProfile && worker.enhancedProfile.completedAt

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Users className="h-8 w-8 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Worker Dashboard</h1>
                <p className="text-gray-600">
                  Welcome back, {worker?.enhancedProfile?.fullName || user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {hasEnhancedProfile && worker?.enhancedProfile?.employabilityScore && (
                <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                  <Star className="h-4 w-4 text-yellow-500 mr-1" />
                  <span className="text-sm font-medium">Score: {worker.enhancedProfile.employabilityScore}</span>
                </div>
              )}
              <Button variant="outline" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {!hasEnhancedProfile ? (
          <Card className="text-center">
            <CardHeader>
              <CardTitle>Complete Your Profile</CardTitle>
              <CardDescription>
                Fill out our enhanced profile to unlock AI-powered insights and better job matches.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/worker/profile">
                <Button>
                  <Edit className="mr-2 h-4 w-4" />
                  Complete Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Profile Overview */}
            <div className="lg:col-span-1">
              {worker.enhancedProfile && <ProfileOverview profile={worker.enhancedProfile} />}
            </div>

            {/* Right Column: Insights and Growth Plan */}
            <div className="lg:col-span-2 space-y-6">
              {/* Employability Score and Overview */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="relative w-24 h-24">
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                          <circle
                            className="text-gray-200 stroke-current"
                            strokeWidth="10"
                            cx="50"
                            cy="50"
                            r="40"
                            fill="transparent"
                          ></circle>
                          <circle
                            className="text-green-500 progress-ring__circle stroke-current"
                            strokeWidth="10"
                            strokeLinecap="round"
                            cx="50"
                            cy="50"
                            r="40"
                            fill="transparent"
                            strokeDasharray={`${(worker.enhancedProfile?.employabilityScore || 0) * 2.51}, 251`}
                            strokeDashoffset="0"
                          ></circle>
                          <text
                            x="50"
                            y="50"
                            fontFamily="Arial"
                            fontSize="20"
                            fontWeight="bold"
                            textAnchor="middle"
                            alignmentBaseline="middle"
                            className="text-gray-800"
                          >
                            {worker.enhancedProfile?.employabilityScore || 'N/A'}
                          </text>
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Employability Score</h3>
                        <p className="text-sm text-muted-foreground">Based on your skills and experience</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="bg-green-100 text-green-800 mb-2">✓ Slab 2</Badge>
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">INR 10K - 15K</Badge>
                      <p className="text-sm mt-2">Best fit role: <strong>{worker.enhancedProfile?.profileInsights?.bestFitRole || 'N/A'}</strong></p>
                      <p className="text-sm">Score Tier: <strong>{worker.enhancedProfile?.profileInsights?.scoreTier || 'N/A'}</strong></p>
                      <p className="text-sm">Attrition risk: <strong className="text-green-600">{worker.enhancedProfile?.profileInsights?.attritionRisk || 'N/A'}</strong></p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-2">Overview</h3>
                    <p className="text-muted-foreground">
                      {worker.enhancedProfile?.profileInsights?.overview || 'No overview available.'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Growth Plan Panel */}
              {worker.enhancedProfile?.growthPlan ? (
                <GrowthPlanPanel growthPlan={worker.enhancedProfile.growthPlan} />
              ) : (
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle>Generate Growth Plan</CardTitle>
                    <CardDescription>
                      Generate your personalized growth plan after generating insights.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleGenerateInsights} disabled={!worker.enhancedProfile?.profileInsights}>
                      Generate Growth Plan
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Insights Panel (Optional, if needed separately or condensed) */}
              {worker.enhancedProfile?.profileInsights ? (
                <InsightsPanel insights={worker.enhancedProfile.profileInsights} />
              ) : (
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle>Generate Employment Insights</CardTitle>
                    <CardDescription>
                      Click the button to generate AI-powered insights based on your profile.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleGenerateInsights}>Generate Insights</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}  