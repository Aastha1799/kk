import { NextRequest, NextResponse } from 'next/server'
import { getWorker, updateEnhancedWorkerProfile } from '@/lib/services'
import { profileInsightsService } from '@/lib/profile-insights-service'
import { ProfileInsightsError } from '@/lib/profile-insights-service'

export async function POST(req: NextRequest) {
  try {
    const { workerId } = await req.json()

    if (!workerId) {
      return NextResponse.json({ error: 'Worker ID is required' }, { status: 400 })
    }

    const worker = await getWorker(workerId)

    if (!worker || !worker.enhancedProfile) {
      return NextResponse.json({ error: 'Worker profile not found or incomplete' }, { status: 404 })
    }

    // Generate insights and growth plan
    const { insights, growthPlan } = await profileInsightsService.generateCompleteAnalysis(worker.enhancedProfile)

    // Update the worker's enhanced profile with the new insights and growth plan
    const updatedEnhancedProfile = {
      ...worker.enhancedProfile,
      profileInsights: insights,
      growthPlan: growthPlan,
      employabilityScore: insights.employabilityScore, // Update employability score from insights
    }

    await updateEnhancedWorkerProfile(workerId, updatedEnhancedProfile)

    return NextResponse.json({ message: 'Insights and growth plan generated and updated successfully', insights, growthPlan }, { status: 200 })
  } catch (error) {
    console.error('Error generating worker insights:', error)

    if (error instanceof ProfileInsightsError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 500 })
    }

    return NextResponse.json({ error: 'Failed to generate worker insights' }, { status: 500 })
  }
}