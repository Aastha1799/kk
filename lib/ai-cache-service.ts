import { AISlabPrediction, JobParameters, salarySlabService } from './salary-slab-service'

/**
 * Cache entry interface
 */
interface CacheEntry<T> {
  data: T
  timestamp: number
}

/**
 * Rate limit entry interface
 */
interface RateLimitEntry {
  count: number
  resetTime: number
}

/**
 * AI Cache Service
 * Provides caching and rate limiting for AI API calls
 */
export class AICacheService {
  private cache: Map<string, CacheEntry<AISlabPrediction>> = new Map()
  private rateLimits: Map<string, RateLimitEntry> = new Map()
  
  // Cache configuration
  private cacheTTL: number = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
  
  // Rate limiting configuration
  private rateLimit: number = 50 // requests per window
  private rateLimitWindow: number = 60 * 60 * 1000 // 1 hour in milliseconds
  private rateLimitKey: string = 'global' // Default global rate limit key
  
  /**
   * Constructor
   * @param options Configuration options
   */
  constructor(options?: {
    cacheTTL?: number
    rateLimit?: number
    rateLimitWindow?: number
  }) {
    if (options?.cacheTTL) {
      this.cacheTTL = options.cacheTTL
    }
    
    if (options?.rateLimit) {
      this.rateLimit = options.rateLimit
    }
    
    if (options?.rateLimitWindow) {
      this.rateLimitWindow = options.rateLimitWindow
    }
  }
  
  /**
   * Get a cached prediction or generate a new one
   * @param params Job parameters
   * @returns AI-generated salary slab prediction
   */
  async getPrediction(params: JobParameters): Promise<AISlabPrediction> {
    // Create a hash for the job parameters
    const hash = salarySlabService.createJobParamsHash(params)
    
    // Check if we have a cached prediction
    const cachedPrediction = this.getCachedPrediction(hash)
    if (cachedPrediction) {
      console.log('Using cached prediction for job parameters')
      return cachedPrediction
    }
    
    // Check rate limits
    this.checkRateLimit()
    
    try {
      // Call the server-side API endpoint instead of directly using the salary slab service
      const response = await fetch('/api/ai/salary-prediction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get salary prediction');
      }
      
      const data = await response.json();
      const prediction = data.prediction;
      
      // Cache the prediction
      this.cachePrediction(hash, prediction);
      
      // Update rate limit counter
      this.updateRateLimit();
      
      return prediction;
    } catch (error) {
      console.error('Error getting AI prediction:', error)
      throw error
    }
  }
  
  /**
   * Get a cached prediction if it exists and is not expired
   * @param hash Job parameters hash
   * @returns Cached prediction or null
   */
  private getCachedPrediction(hash: string): AISlabPrediction | null {
    const cached = this.cache.get(hash)
    
    if (!cached) {
      return null
    }
    
    // Check if the cache entry is expired
    const now = Date.now()
    if (now - cached.timestamp > this.cacheTTL) {
      // Remove expired cache entry
      this.cache.delete(hash)
      return null
    }
    
    return cached.data
  }
  
  /**
   * Cache a prediction
   * @param hash Job parameters hash
   * @param prediction AI-generated prediction
   */
  private cachePrediction(hash: string, prediction: AISlabPrediction): void {
    this.cache.set(hash, {
      data: prediction,
      timestamp: Date.now()
    })
  }
  
  /**
   * Check if we've hit the rate limit
   * @throws Error if rate limit is exceeded
   */
  private checkRateLimit(): void {
    const rateLimit = this.rateLimits.get(this.rateLimitKey)
    
    if (!rateLimit) {
      return
    }
    
    const now = Date.now()
    
    // If the rate limit window has passed, reset the counter
    if (now > rateLimit.resetTime) {
      this.rateLimits.delete(this.rateLimitKey)
      return
    }
    
    // Check if we've hit the rate limit
    if (rateLimit.count >= this.rateLimit) {
      const resetInMinutes = Math.ceil((rateLimit.resetTime - now) / (60 * 1000))
      throw new Error(`AI API rate limit exceeded. Try again in ${resetInMinutes} minutes.`)
    }
  }
  
  /**
   * Update the rate limit counter
   */
  private updateRateLimit(): void {
    const now = Date.now()
    const rateLimit = this.rateLimits.get(this.rateLimitKey)
    
    if (!rateLimit) {
      // Create a new rate limit entry
      this.rateLimits.set(this.rateLimitKey, {
        count: 1,
        resetTime: now + this.rateLimitWindow
      })
      return
    }
    
    // If the rate limit window has passed, reset the counter
    if (now > rateLimit.resetTime) {
      this.rateLimits.set(this.rateLimitKey, {
        count: 1,
        resetTime: now + this.rateLimitWindow
      })
      return
    }
    
    // Increment the counter
    rateLimit.count++
  }
  
  /**
   * Clear the cache
   */
  clearCache(): void {
    this.cache.clear()
  }
  
  /**
   * Get the current cache size
   * @returns Number of cached entries
   */
  getCacheSize(): number {
    return this.cache.size
  }
  
  /**
   * Get the current rate limit status
   * @returns Rate limit status
   */
  getRateLimitStatus(): { 
    remaining: number
    total: number
    resetsIn: number
  } {
    const rateLimit = this.rateLimits.get(this.rateLimitKey)
    
    if (!rateLimit) {
      return {
        remaining: this.rateLimit,
        total: this.rateLimit,
        resetsIn: 0
      }
    }
    
    const now = Date.now()
    
    // If the rate limit window has passed, return full capacity
    if (now > rateLimit.resetTime) {
      return {
        remaining: this.rateLimit,
        total: this.rateLimit,
        resetsIn: 0
      }
    }
    
    return {
      remaining: Math.max(0, this.rateLimit - rateLimit.count),
      total: this.rateLimit,
      resetsIn: Math.ceil((rateLimit.resetTime - now) / 1000) // seconds
    }
  }
  
  /**
   * Create a fallback prediction when AI API is unavailable
   * @param params Job parameters
   * @returns Fallback prediction
   */
  createFallbackPrediction(params: JobParameters): AISlabPrediction {
    const { title, experience, location } = params
    
    // Base salary ranges by tier (in INR)
    const baseSalaryByTier = {
      'tier-1': { min: 800000, max: 1500000 },
      'tier-2': { min: 600000, max: 1200000 },
      'tier-3': { min: 500000, max: 1000000 }
    }
    
    // Experience multipliers
    const getExperienceMultiplier = (years: number) => {
      if (years < 2) return 1.0
      if (years < 5) return 1.5
      if (years < 8) return 2.0
      if (years < 12) return 2.5
      return 3.0
    }
    
    // Calculate salary range based on tier and experience
    const tierBase = baseSalaryByTier[location.tier]
    const multiplier = getExperienceMultiplier(experience)
    
    const salaryRange = {
      min: Math.round(tierBase.min * multiplier),
      max: Math.round(tierBase.max * multiplier),
      currency: 'INR'
    }
    
    // Create a fallback prediction
    return {
      recommendedSlab: {
        slabId: 'fallback',
        slabName: `${experience}+ Years ${title}`,
        confidence: 0.7,
        salaryRange
      },
      salaryRange,
      marketInsights: [
        {
          insight: `Fallback prediction based on ${location.tier.replace('tier-', 'Tier ')} city and ${experience} years of experience`,
          impact: 'medium'
        }
      ],
      reasoning: [
        'This is a fallback prediction generated when AI API is unavailable',
        `Based on standard salary ranges for ${location.tier.replace('tier-', 'Tier ')} cities in India`,
        `Adjusted for ${experience} years of experience`
      ]
    }
  }
  
  /**
   * Get a prediction with fallback mechanism
   * @param params Job parameters
   * @returns AI-generated or fallback prediction
   */
  async getPredictionWithFallback(params: JobParameters): Promise<{
    prediction: AISlabPrediction
    source: 'ai' | 'fallback'
  }> {
    try {
      // Try to get an AI prediction
      const prediction = await this.getPrediction(params)
      return { prediction, source: 'ai' }
    } catch (error) {
      console.warn('Falling back to standard prediction due to error:', error)
      
      // Use fallback prediction
      const fallbackPrediction = this.createFallbackPrediction(params)
      return { prediction: fallbackPrediction, source: 'fallback' }
    }
  }
}

// Export singleton instance
export const aiCacheService = new AICacheService({
  cacheTTL: 24 * 60 * 60 * 1000, // 24 hours
  rateLimit: parseInt(process.env.AI_RATE_LIMIT || '50', 10),
  rateLimitWindow: 60 * 60 * 1000 // 1 hour
})