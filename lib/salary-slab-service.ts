import { z } from 'zod'
import { azureOpenAIService } from './azure-openai-service'
import { LocationData } from './indian-cities-service'

/**
 * Salary range interface
 */
export interface SalaryRange {
  min: number
  max: number
  currency: string
}

/**
 * Market insight interface
 */
export interface MarketInsight {
  insight: string
  impact: 'high' | 'medium' | 'low'
}

/**
 * Slab recommendation interface
 */
export interface SlabRecommendation {
  slabId: string
  slabName: string
  confidence: number
  salaryRange: SalaryRange
}

/**
 * AI Slab prediction interface
 */
export interface AISlabPrediction {
  recommendedSlab: SlabRecommendation
  salaryRange: SalaryRange
  marketInsights: MarketInsight[]
  reasoning: string[]
}

/**
 * Job parameters interface
 */
export interface JobParameters {
  title: string
  skills: string[]
  experience: number
  location: LocationData
  education?: string
  workersNeeded?: number
  industryContext?: string
}

/**
 * AI Slab Response Schema
 */
export const AISlabResponseSchema = z.object({
  recommendedSlabs: z.array(
    z.object({
      slabId: z.string(),
      slabName: z.string(),
      confidence: z.number().min(0).max(1),
      salaryRange: z.object({
        min: z.number().positive(),
        max: z.number().positive(),
        currency: z.string().default('INR')
      })
    })
  ).min(1),
  salaryRanges: z.object({
    tier1: z.object({
      min: z.number().positive(),
      max: z.number().positive(),
      currency: z.string().default('INR')
    }),
    tier2: z.object({
      min: z.number().positive(),
      max: z.number().positive(),
      currency: z.string().default('INR')
    }),
    tier3: z.object({
      min: z.number().positive(),
      max: z.number().positive(),
      currency: z.string().default('INR')
    })
  }),
  marketAnalysis: z.object({
    demandLevel: z.enum(['high', 'medium', 'low']),
    competitionLevel: z.enum(['high', 'medium', 'low']),
    growthTrend: z.enum(['increasing', 'stable', 'decreasing'])
  }),
  marketInsights: z.array(
    z.object({
      insight: z.string(),
      impact: z.enum(['high', 'medium', 'low'])
    })
  ).min(1).max(5),
  reasoning: z.array(z.string()).min(1)
})

/**
 * Type for AI Slab Response
 */
export type AISlabResponse = z.infer<typeof AISlabResponseSchema>

/**
 * Salary Slab Service
 */
export class SalarySlabService {
  /**
   * Generate a prompt for salary slab analysis
   * @param params Job parameters
   * @returns Structured prompt for GPT
   */
  private generatePrompt(params: JobParameters): string {
    const { title, skills, experience, location, education, workersNeeded, industryContext } = params
    
    // Format skills as a comma-separated list
    const skillsList = skills.join(', ')
    
    // Get tier information
    const tierLevel = location.tier.replace('tier-', '')
    const tierDisplay = `Tier ${tierLevel}`
    
    // Create a structured prompt with enhanced context and instructions
    return `
You are an expert salary analyst for the Indian job market with deep knowledge of compensation trends across different cities, industries, and experience levels. Your task is to provide accurate salary slab recommendations based on job parameters and location tier classification.

# Job Details
- Title: ${title}
- Required Skills: ${skillsList}
- Experience Required: ${experience} years
- Location: ${location.city}, ${location.state} (${tierDisplay})
${education ? `- Education Level: ${education}` : ''}
${workersNeeded ? `- Number of Workers Needed: ${workersNeeded}` : ''}
${industryContext ? `- Industry Context: ${industryContext}` : ''}

# Location Tier Context
- ${location.city} is classified as a ${tierDisplay} city in India
- Tier 1 cities: Major metropolitan areas with highest cost of living and highest salaries (e.g., Mumbai, Delhi, Bangalore)
- Tier 2 cities: Growing urban centers with moderate cost of living and competitive salaries (e.g., Pune, Jaipur, Lucknow)
- Tier 3 cities: Smaller cities with lower cost of living and generally lower salary ranges (e.g., Coimbatore, Kota, Vijayawada)

# Analysis Instructions
Analyze the job details and provide a comprehensive salary slab recommendation for this position in ${location.city}, ${location.state}. Consider the following factors:

1. The job title, required skills, and their current market value in India
2. The years of experience required and how it affects compensation
3. The location tier classification (${tierDisplay}) and its impact on salary ranges
4. Current market trends in India for this role as of 2025
5. Supply and demand dynamics for these skills in ${location.city} and similar ${tierDisplay} cities
6. Cost of living adjustments based on the city tier
7. Industry-specific salary trends ${industryContext ? `for the ${industryContext} industry` : ''}
8. Education requirements and their impact on compensation
9. Comparison with similar roles in different tier cities

# Response Format Requirements
Provide your analysis in a structured JSON format with the following sections:

1. recommendedSlabs: An array of recommended salary slabs with:
   - slabId: A unique identifier for the slab (e.g., "senior-dev-t1")
   - slabName: A descriptive name for the slab (e.g., "Senior Developer - Tier 1")
   - confidence: A confidence score between 0 and 1 indicating certainty of recommendation
   - salaryRange: Object with min, max (in INR), and currency (always "INR")

2. salaryRanges: Adjusted salary ranges for each tier:
   - tier1: Object with min, max (in INR), and currency
   - tier2: Object with min, max (in INR), and currency
   - tier3: Object with min, max (in INR), and currency

3. marketAnalysis: Assessment containing:
   - demandLevel: "high", "medium", or "low"
   - competitionLevel: "high", "medium", or "low"
   - growthTrend: "increasing", "stable", or "decreasing"

4. marketInsights: Array of insights with:
   - insight: String describing a key market insight
   - impact: "high", "medium", or "low" indicating importance

5. reasoning: Array of strings explaining your salary recommendation rationale

# Important Considerations
- Provide realistic salary ranges in INR that reflect the current Indian job market in 2025
- Account for inflation and market trends since 2023
- Ensure the primary salary range is appropriate for ${location.city}, ${location.state} as a ${tierDisplay} city
- Consider how the required experience level (${experience} years) impacts the salary range
- Factor in the specific skills required (${skillsList}) and their current market value
- Provide at least 3 detailed reasoning points explaining your recommendations
- Ensure all salary ranges are realistic and market-appropriate for Indian job market
- Consider how location tier affects compensation (typically 15-30% difference between tiers)
`
  }

  /**
   * Process the AI response to create a standardized AISlabPrediction
   * @param response The raw AI response
   * @param locationTier The tier of the location
   * @returns Standardized AISlabPrediction
   */
  private processResponse(response: AISlabResponse, locationTier: 'tier-1' | 'tier-2' | 'tier-3'): AISlabPrediction {
    // Get the highest confidence slab recommendation
    const recommendedSlab = [...response.recommendedSlabs].sort((a, b) => b.confidence - a.confidence)[0]
    
    // Map location tier to the corresponding salary range from the response
    const tierSalaryMap = {
      'tier-1': response.salaryRanges.tier1,
      'tier-2': response.salaryRanges.tier2,
      'tier-3': response.salaryRanges.tier3
    }
    
    // Get the appropriate tier-specific salary range
    const tierAdjustedSalaryRange = tierSalaryMap[locationTier]
    
    // Create enhanced reasoning that includes tier-specific context
    const enhancedReasoning = [
      ...response.reasoning,
      `This salary recommendation is specifically adjusted for ${locationTier.replace('tier-', 'Tier ')} cities in India.`
    ]
    
    // Return the standardized prediction with tier-specific information
    return {
      recommendedSlab,
      // Use the tier-adjusted salary range if available, otherwise use the slab's range
      salaryRange: tierAdjustedSalaryRange || recommendedSlab.salaryRange,
      marketInsights: response.marketInsights,
      reasoning: enhancedReasoning
    }
  }

  /**
   * Get salary slab prediction for a job
   * @param params Job parameters
   * @returns AI-generated salary slab prediction
   */
  async predictSalarySlabs(params: JobParameters): Promise<AISlabPrediction> {
    try {
      // Generate the prompt
      const prompt = this.generatePrompt(params)
      
      // Call Azure OpenAI API with the prompt
      const response = await azureOpenAIService.getStructuredResponse<AISlabResponse>(
        prompt,
        AISlabResponseSchema,
        {
          maxTokens: 1500,
          temperature: 0.4,
          systemPrompt: 'You are an expert salary analyst for the Indian job market with deep knowledge of compensation trends across different cities, industries, and experience levels.'
        }
      )
      
      // Process the response with the location tier
      return this.processResponse(response, params.location.tier)
    } catch (error) {
      console.error('Error predicting salary slabs:', error)
      throw error
    }
  }

  /**
   * Create a hash for job parameters to use for caching
   * @param params Job parameters
   * @returns Hash string
   */
  createJobParamsHash(params: JobParameters): string {
    const { title, skills, experience, location, education } = params
    
    // Create a string representation of the job parameters
    const paramsString = JSON.stringify({
      title: title.toLowerCase().trim(),
      skills: skills.map(s => s.toLowerCase().trim()).sort(),
      experience,
      location: {
        city: location.city.toLowerCase().trim(),
        state: location.state.toLowerCase().trim(),
        tier: location.tier
      },
      education: education?.toLowerCase().trim()
    })
    
    // Create a simple hash
    let hash = 0
    for (let i = 0; i < paramsString.length; i++) {
      const char = paramsString.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32bit integer
    }
    
    return hash.toString(16)
  }
}

// Export singleton instance
export const salarySlabService = new SalarySlabService()