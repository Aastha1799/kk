import { z } from 'zod'
import { azureOpenAIService } from './azure-openai-service'
import { 
  EnhancedWorkerProfile, 
  ProfileInsights, 
  GrowthPlan,
  profileInsightsSchema,
  growthPlanSchema
} from './schemas'

/**
 * Error types for Profile Insights Service
 */
export class ProfileInsightsError extends Error {
  constructor(message: string, public code: string, public retryable: boolean = false) {
    super(message)
    this.name = 'ProfileInsightsError'
  }
}

export class RateLimitError extends ProfileInsightsError {
  constructor(message: string) {
    super(message, 'RATE_LIMIT', true)
  }
}

export class ValidationError extends ProfileInsightsError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', false)
  }
}

export class AIServiceError extends ProfileInsightsError {
  constructor(message: string) {
    super(message, 'AI_SERVICE_ERROR', true)
  }
}

/**
 * Profile Insights Service
 * Provides AI-powered analysis of worker profiles to generate employment insights and growth plans
 */
export class ProfileInsightsService {
  private cache: Map<string, { data: unknown, timestamp: number }> = new Map()
  private cacheTTL: number = 3600000 // 1 hour in ms
  private maxRetries: number = 3
  private retryDelay: number = 1000 // 1 second

  /**
   * Generate employment insights for a worker profile
   * @param profile The enhanced worker profile
   * @returns AI-generated employment insights
   */
  async generateInsights(profile: EnhancedWorkerProfile): Promise<ProfileInsights> {
    try {
      // Check cache first
      const cacheKey = this.generateInsightsCacheKey(profile)
      const cachedInsights = this.getCachedResponse<ProfileInsights>(cacheKey)
      if (cachedInsights) {
        return cachedInsights
      }

      // Generate the prompt
      const prompt = this.generateInsightsPrompt(profile)
      
      // Call Azure OpenAI API with retry logic
      const response = await this.callAIServiceWithRetry(
        prompt,
        profileInsightsSchema,
        {
          maxTokens: 2000,
          temperature: 0.3,
          systemPrompt: 'You are an expert employment analyst specializing in the Indian job market. Analyze worker profiles and provide detailed employment insights with specific recommendations.'
        }
      )

      // Cache the response
      this.cacheResponse(cacheKey, response)

      return response
    } catch (error) {
      console.error('Error generating insights:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Generate a personalized growth plan based on profile and insights
   * @param profile The enhanced worker profile
   * @param insights The generated employment insights
   * @returns AI-generated growth plan
   */
  async generateGrowthPlan(profile: EnhancedWorkerProfile, insights: ProfileInsights): Promise<GrowthPlan> {
    try {
      // Check cache first
      const cacheKey = this.generateGrowthPlanCacheKey(profile, insights)
      const cachedPlan = this.getCachedResponse<GrowthPlan>(cacheKey)
      if (cachedPlan) {
        return cachedPlan
      }

      // Generate the prompt
      const prompt = this.generateGrowthPlanPrompt(profile, insights)
      
      // Call Azure OpenAI API with retry logic
      const response = await this.callAIServiceWithRetry(
        prompt,
        growthPlanSchema,
        {
          maxTokens: 2500,
          temperature: 0.4,
          systemPrompt: 'You are a career development expert specializing in the Indian job market. Create personalized growth plans with actionable steps and realistic timelines.'
        }
      )

      // Cache the response
      this.cacheResponse(cacheKey, response)

      return response
    } catch (error) {
      console.error('Error generating growth plan:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Generate both insights and growth plan in a single call
   * @param profile The enhanced worker profile
   * @returns Object containing both insights and growth plan
   */
  async generateCompleteAnalysis(profile: EnhancedWorkerProfile): Promise<{
    insights: ProfileInsights
    growthPlan: GrowthPlan
  }> {
    try {
      // Generate insights first
      const insights = await this.generateInsights(profile)
      
      // Generate growth plan based on insights
      const growthPlan = await this.generateGrowthPlan(profile, insights)
      
      return { insights, growthPlan }
    } catch (error) {
      console.error('Error generating complete analysis:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Calculate a basic employability score without AI
   * @param profile The enhanced worker profile
   * @returns Basic employability score (0-100)
   */
  calculateBasicEmployabilityScore(profile: EnhancedWorkerProfile): number {
    let score = 0
    let maxScore = 0

    // Education scoring (30 points max)
    maxScore += 30
    if (profile.education.length > 0) {
      const highestEducation = profile.education[0]
      const currentYear = new Date().getFullYear()
      const yearsSinceGraduation = currentYear - highestEducation.yearOfPassing
      
      // Base education score
      score += 20
      
      // Recent graduation bonus (graduated within 5 years)
      if (yearsSinceGraduation <= 5) {
        score += 10
      }
    }

    // Work experience scoring (25 points max)
    maxScore += 25
    if (profile.workExperience && profile.workExperience.length > 0) {
      const totalExperience = profile.workExperience.reduce((total, exp) => {
        const start = new Date(exp.startDate)
        const end = exp.isCurrentJob ? new Date() : new Date(exp.endDate!)
        const years = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365)
        return total + Math.max(0, years)
      }, 0)
      
      score += Math.min(25, totalExperience * 5) // 5 points per year, max 25
    }

    // Skills assessment scoring (25 points max)
    maxScore += 25
    const skillScores = {
      'dont-know': 0,
      'learned-practiced': 1,
      'used-in-job': 2
    }
    
    const skillsScore = Object.values(profile.skillsAssessment).reduce((total, skill) => {
      return total + skillScores[skill]
    }, 0)
    
    score += Math.min(25, skillsScore * 3) // 3 points per skill level, max 25

    // Tools proficiency scoring (20 points max)
    maxScore += 20
    score += Math.min(20, profile.toolsProficiency.length * 1.5) // 1.5 points per tool, max 20

    return Math.round((score / maxScore) * 100)
  }

  /**
   * Generate insights prompt for Azure OpenAI
   * @param profile The enhanced worker profile
   * @returns Formatted prompt string
   */
  private generateInsightsPrompt(profile: EnhancedWorkerProfile): string {
    const profileData = this.formatProfileForPrompt(profile)
    
    return `Analyze the following worker profile and provide comprehensive employment insights:

Profile Data:
${profileData}

Generate detailed insights including:

1. Employability Score (0-100): Calculate a score based on education, experience, skills, and market demand
2. Strength Areas: Identify 3-5 key strengths based on their profile
3. Improvement Areas: Identify 3-5 areas where they can improve
4. Market Compatibility: Analyze their fit for their preferred location and job type
5. Skills Analysis: Evaluate their current skills and recommend additional skills
6. Experience Analysis: Assess their work experience and career progression

Consider the Indian job market context, current industry trends, and the specific requirements of their preferred job type and location.

Respond with a structured analysis that provides actionable insights for both the worker and potential employers.`
  }

  /**
   * Generate growth plan prompt for Azure OpenAI
   * @param profile The enhanced worker profile
   * @param insights The generated employment insights
   * @returns Formatted prompt string
   */
  private generateGrowthPlanPrompt(profile: EnhancedWorkerProfile, insights: ProfileInsights): string {
    const profileData = this.formatProfileForPrompt(profile)
    const insightsData = JSON.stringify(insights, null, 2)
    
    return `Based on the worker profile and employment insights, create a personalized growth plan:

Profile Data:
${profileData}

Employment Insights:
${insightsData}

Generate a comprehensive growth plan including:

1. Short-term Goals (3-6 months): 3-5 specific, achievable goals with clear action steps
2. Long-term Goals (1-2 years): 3-5 career advancement goals with realistic timelines
3. Skill Development Roadmap: Specific skills to develop with resources and timelines
4. Career Path Progression: Current role, next role, and future career trajectory
5. Action Steps: Detailed, actionable steps for each goal with priorities

Focus on practical, achievable goals that align with the Indian job market and the worker's current situation. Provide specific resources, courses, or activities they can pursue.

Consider their preferred job type, location, current skills, and market demand when creating recommendations.`
  }

  /**
   * Format profile data for AI prompt
   * @param profile The enhanced worker profile
   * @returns Formatted string for AI prompt
   */
  private formatProfileForPrompt(profile: EnhancedWorkerProfile): string {
    const formatSkillsAssessment = (assessment: Record<string, 'dont-know' | 'learned-practiced' | 'used-in-job'>) => {
      return Object.entries(assessment)
        .map(([skill, level]) => `${skill}: ${level}`)
        .join(', ')
    }

    const formatEducation = (education: EnhancedWorkerProfile['education']) => {
      return education.map(edu => 
        `${edu.qualification} in ${edu.fieldOfStudy} from ${edu.instituteName} (${edu.yearOfPassing})`
      ).join('; ')
    }

    const formatWorkExperience = (experience: EnhancedWorkerProfile['workExperience']) => {
      if (!experience) return 'No work experience';
      return experience.map(exp => 
        `${exp.jobRole} at ${exp.companyName} (${exp.employmentType}) - ${exp.responsibilities}`
      ).join('; ')
    }

    return `
Personal Information:
- Name: ${profile.fullName}
- Age: ${profile.age}
- Gender: ${profile.gender}
- Location: ${profile.location.city}, ${profile.location.state} (${profile.location.tier})
- Languages: ${profile.languages.join(', ')}

Education:
${formatEducation(profile.education)}

Work Experience:
${profile.workExperience ? formatWorkExperience(profile.workExperience) : 'No work experience'}

Skills Assessment:
${formatSkillsAssessment(profile.skillsAssessment)}

Tools Proficiency:
${profile.toolsProficiency.join(', ')}

Job Preferences:
- Preferred City: ${profile.jobPreferences.preferredCity}
- Job Type: ${profile.jobPreferences.jobType}
- Work Mode: ${profile.jobPreferences.workMode}
- Available Resources: ${profile.jobPreferences.availableResources.join(', ')}
- Start Date: ${profile.jobPreferences.startDate.toDateString()}

Additional Information:
${profile.additionalInfo || 'None provided'}
`
  }

  /**
   * Call AI service with retry logic
   * @param prompt The prompt to send
   * @param schema The Zod schema for validation
   * @param options Request options
   * @returns Validated response
   */
  private async callAIServiceWithRetry<T>(
    prompt: string,
    schema: z.ZodType<T>,
    options: {
      maxTokens?: number
      temperature?: number
      systemPrompt?: string
      timeout?: number
    } = {}
  ): Promise<T> {
    let lastError: Error | null = null

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        return await azureOpenAIService.getStructuredResponse(prompt, schema, options)
      } catch (error: unknown) {
        lastError = error as Error
        
        // Don't retry validation errors
        if (error instanceof z.ZodError) {
          throw new ValidationError(`Response validation failed: ${error.message}`)
        }

        // Don't retry rate limit errors immediately
        if (error.message?.includes('rate limit') || error.status === 429) {
          const waitTime = attempt * this.retryDelay * 2 // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, waitTime))
          continue
        }

        // For other errors, wait before retrying
        if (attempt < this.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, this.retryDelay))
        }
      }
    }

    throw new AIServiceError(`Failed after ${this.maxRetries} attempts: ${lastError?.message}`)
  }

  /**
   * Handle and transform errors
   * @param error The original error
   * @returns Transformed error
   */
  private handleError(error: unknown): ProfileInsightsError {
    if (error instanceof ProfileInsightsError) {
      return error
    }

    if ((error as Error).message?.includes('rate limit') || (error as { status?: number }).status === 429) {
      return new RateLimitError('Service temporarily unavailable due to rate limits')
    }

    if (error instanceof z.ZodError) {
      return new ValidationError(`Invalid response format: ${error.message}`)
    }

    return new AIServiceError(`AI service error: ${(error as Error).message || String(error)}`)
  }

  /**
   * Generate cache key for insights
   * @param profile The worker profile
   * @returns Cache key string
   */
  private generateInsightsCacheKey(profile: EnhancedWorkerProfile): string {
    const keyData = {
      fullName: profile.fullName,
      education: profile.education.map(e => `${e.qualification}-${e.yearOfPassing}`),
      skills: profile.skillsAssessment,
      tools: profile.toolsProficiency,
      preferences: profile.jobPreferences
    }
    return `insights:${JSON.stringify(keyData)}`
  }

  /**
   * Generate cache key for growth plan
   * @param profile The worker profile
   * @param insights The employment insights
   * @returns Cache key string
   */
  private generateGrowthPlanCacheKey(profile: EnhancedWorkerProfile, insights: ProfileInsights): string {
    const keyData = {
      profile: this.generateInsightsCacheKey(profile),
      insights: {
        score: insights.employabilityScore,
        strengths: insights.strengthAreas,
        improvements: insights.improvementAreas
      }
    }
    return `growth-plan:${JSON.stringify(keyData)}`
  }

  /**
   * Get cached response
   * @param key Cache key
   * @returns Cached response or null
   */
  private getCachedResponse<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return cached.data as T
    }
    return null
  }

  /**
   * Cache response
   * @param key Cache key
   * @param data Response data
   */
  private cacheResponse(key: string, data: unknown): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number, keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    }
  }
}

/**
 * Create and export a singleton instance of ProfileInsightsService
 */
export const profileInsightsService = new ProfileInsightsService() 