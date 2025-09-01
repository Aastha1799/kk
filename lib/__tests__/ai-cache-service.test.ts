import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AICacheService } from '../ai-cache-service'
import { salarySlabService, JobParameters, AISlabPrediction } from '../salary-slab-service'
import { LocationData } from '../indian-cities-service'

// Mock the salary slab service
vi.mock('../salary-slab-service', () => ({
  salarySlabService: {
    predictSalarySlabs: vi.fn(),
    createJobParamsHash: vi.fn()
  }
}))

describe('AICacheService', () => {
  let service: AICacheService
  let mockJobParams: JobParameters
  let mockLocation: LocationData
  let mockPrediction: AISlabPrediction
  
  beforeEach(() => {
    // Create service with small TTL for testing
    service = new AICacheService({
      cacheTTL: 1000, // 1 second
      rateLimit: 5,
      rateLimitWindow: 1000 // 1 second
    })
    
    // Create mock location data
    mockLocation = {
      city: 'Mumbai',
      state: 'Maharashtra',
      tier: 'tier-1',
      displayName: 'Mumbai, Maharashtra'
    }
    
    // Create mock job parameters
    mockJobParams = {
      title: 'Senior Software Engineer',
      skills: ['JavaScript', 'React', 'Node.js', 'TypeScript'],
      experience: 5,
      location: mockLocation,
      education: 'bachelors'
    }
    
    // Create mock prediction
    mockPrediction = {
      recommendedSlab: {
        slabId: 'slab-1',
        slabName: 'Senior Developer',
        confidence: 0.9,
        salaryRange: {
          min: 1800000,
          max: 2500000,
          currency: 'INR'
        }
      },
      salaryRange: {
        min: 1800000,
        max: 2500000,
        currency: 'INR'
      },
      marketInsights: [
        {
          insight: 'High demand for React developers in Mumbai',
          impact: 'high'
        }
      ],
      reasoning: [
        'Senior Software Engineers with 5+ years of experience are in high demand'
      ]
    }
    
    // Reset mocks
    vi.clearAllMocks()
    
    // Mock the createJobParamsHash method
    vi.mocked(salarySlabService.createJobParamsHash).mockReturnValue('test-hash')
    
    // Mock the predictSalarySlabs method
    vi.mocked(salarySlabService.predictSalarySlabs).mockResolvedValue(mockPrediction)
  })
  
  describe('getPrediction', () => {
    it('should call the salary slab service and cache the result', async () => {
      // First call should use the service
      const result1 = await service.getPrediction(mockJobParams)
      
      // Verify the service was called
      expect(salarySlabService.createJobParamsHash).toHaveBeenCalledWith(mockJobParams)
      expect(salarySlabService.predictSalarySlabs).toHaveBeenCalledWith(mockJobParams)
      expect(result1).toEqual(mockPrediction)
      
      // Second call should use the cache
      const result2 = await service.getPrediction(mockJobParams)
      
      // Verify the service was not called again
      expect(salarySlabService.predictSalarySlabs).toHaveBeenCalledTimes(1)
      expect(result2).toEqual(mockPrediction)
    })
    
    it('should expire cache entries after TTL', async () => {
      // First call should use the service
      await service.getPrediction(mockJobParams)
      
      // Wait for cache to expire
      await new Promise(resolve => setTimeout(resolve, 1100))
      
      // Second call should use the service again
      await service.getPrediction(mockJobParams)
      
      // Verify the service was called twice
      expect(salarySlabService.predictSalarySlabs).toHaveBeenCalledTimes(2)
    })
    
    it('should enforce rate limits', async () => {
      // Mock the cache to be empty for each call
      vi.spyOn(service as unknown as { getCachedPrediction: () => null }, 'getCachedPrediction').mockReturnValue(null)
      
      // Make multiple calls to hit the rate limit
      for (let i = 0; i < 5; i++) {
        await service.getPrediction(mockJobParams)
      }
      
      // Next call should throw a rate limit error
      await expect(service.getPrediction(mockJobParams)).rejects.toThrow('AI API rate limit exceeded')
      
      // Wait for rate limit to reset
      await new Promise(resolve => setTimeout(resolve, 1100))
      
      // Should be able to make calls again
      await service.getPrediction(mockJobParams)
      expect(salarySlabService.predictSalarySlabs).toHaveBeenCalledTimes(6)
    })
  })
  
  describe('getPredictionWithFallback', () => {
    it('should return AI prediction when available', async () => {
      const result = await service.getPredictionWithFallback(mockJobParams)
      
      expect(result.prediction).toEqual(mockPrediction)
      expect(result.source).toBe('ai')
    })
    
    it('should return fallback prediction when AI fails', async () => {
      // Mock the predictSalarySlabs method to throw an error
      vi.mocked(salarySlabService.predictSalarySlabs).mockRejectedValueOnce(new Error('API error'))
      
      const result = await service.getPredictionWithFallback(mockJobParams)
      
      expect(result.prediction).toBeDefined()
      expect(result.source).toBe('fallback')
      expect(result.prediction.recommendedSlab).toBeDefined()
      expect(result.prediction.salaryRange).toBeDefined()
      expect(result.prediction.marketInsights).toBeDefined()
      expect(result.prediction.reasoning).toBeDefined()
      expect(result.prediction.reasoning[0]).toContain('fallback')
    })
    
    it('should create appropriate fallback predictions based on tier and experience', async () => {
      // Mock the predictSalarySlabs method to throw an error
      vi.mocked(salarySlabService.predictSalarySlabs).mockRejectedValueOnce(new Error('API error'))
      
      // Test with tier-1 location
      const tier1Result = await service.getPredictionWithFallback(mockJobParams)
      expect(tier1Result.prediction.salaryRange.min).toBeGreaterThan(1000000) // Higher for tier-1
      
      // Test with tier-3 location
      const tier3JobParams = {
        ...mockJobParams,
        location: {
          ...mockLocation,
          tier: 'tier-3'
        }
      }
      
      vi.mocked(salarySlabService.predictSalarySlabs).mockRejectedValueOnce(new Error('API error'))
      const tier3Result = await service.getPredictionWithFallback(tier3JobParams)
      
      // Tier-3 salary should be lower than tier-1
      expect(tier3Result.prediction.salaryRange.min).toBeLessThan(tier1Result.prediction.salaryRange.min)
      
      // Test with different experience
      const juniorJobParams = {
        ...mockJobParams,
        experience: 1
      }
      
      vi.mocked(salarySlabService.predictSalarySlabs).mockRejectedValueOnce(new Error('API error'))
      const juniorResult = await service.getPredictionWithFallback(juniorJobParams)
      
      // Junior salary should be lower than senior
      expect(juniorResult.prediction.salaryRange.min).toBeLessThan(tier1Result.prediction.salaryRange.min)
    })
  })
  
  describe('Cache management', () => {
    it('should clear the cache', async () => {
      // First call should use the service
      await service.getPrediction(mockJobParams)
      
      // Clear the cache
      service.clearCache()
      
      // Second call should use the service again
      await service.getPrediction(mockJobParams)
      
      // Verify the service was called twice
      expect(salarySlabService.predictSalarySlabs).toHaveBeenCalledTimes(2)
    })
    
    it('should report correct cache size', async () => {
      // Initially cache should be empty
      expect(service.getCacheSize()).toBe(0)
      
      // Add an entry to the cache
      await service.getPrediction(mockJobParams)
      
      // Cache should have one entry
      expect(service.getCacheSize()).toBe(1)
      
      // Add another entry with different hash
      vi.mocked(salarySlabService.createJobParamsHash).mockReturnValueOnce('different-hash')
      await service.getPrediction({...mockJobParams, title: 'Different Title'})
      
      // Cache should have two entries
      expect(service.getCacheSize()).toBe(2)
      
      // Clear the cache
      service.clearCache()
      
      // Cache should be empty
      expect(service.getCacheSize()).toBe(0)
    })
  })
  
  describe('Rate limit management', () => {
    it('should report correct rate limit status', async () => {
      // Initially should have full capacity
      const initial = service.getRateLimitStatus()
      expect(initial.remaining).toBe(5)
      expect(initial.total).toBe(5)
      expect(initial.resetsIn).toBe(0)
      
      // Mock the cache to be empty for each call
      vi.spyOn(service as unknown as { getCachedPrediction: () => null }, 'getCachedPrediction').mockReturnValue(null)
      
      // Make some calls
      await service.getPrediction(mockJobParams)
      await service.getPrediction(mockJobParams)
      
      // Should have reduced capacity
      const after = service.getRateLimitStatus()
      expect(after.remaining).toBe(3) // 5 - 2 = 3
      expect(after.total).toBe(5)
      expect(after.resetsIn).toBeGreaterThan(0)
      
      // Wait for rate limit to reset
      await new Promise(resolve => setTimeout(resolve, 1100))
      
      // Should have full capacity again
      const reset = service.getRateLimitStatus()
      expect(reset.remaining).toBe(5)
      expect(reset.resetsIn).toBe(0)
    })
  })
})