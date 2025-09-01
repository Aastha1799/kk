import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SalarySlabService, JobParameters } from '../salary-slab-service'
import { azureOpenAIService } from '../azure-openai-service'
import { LocationData } from '../indian-cities-service'

// Mock the Azure OpenAI service
vi.mock('../azure-openai-service', () => ({
  azureOpenAIService: {
    getStructuredResponse: vi.fn()
  }
}))

describe('SalarySlabService', () => {
  let service: SalarySlabService
  let mockJobParams: JobParameters
  let mockLocation: LocationData
  
  beforeEach(() => {
    service = new SalarySlabService()
    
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
    
    // Reset mocks
    vi.clearAllMocks()
  })
  
  describe('predictSalarySlabs', () => {
    it('should call Azure OpenAI service with correct parameters', async () => {
      // Mock the Azure OpenAI service response
      const mockResponse = {
        recommendedSlabs: [
          {
            slabId: 'slab-1',
            slabName: 'Senior Developer',
            confidence: 0.9,
            salaryRange: {
              min: 1800000,
              max: 2500000,
              currency: 'INR'
            }
          }
        ],
        salaryRanges: {
          tier1: {
            min: 1800000,
            max: 2500000,
            currency: 'INR'
          },
          tier2: {
            min: 1500000,
            max: 2200000,
            currency: 'INR'
          },
          tier3: {
            min: 1200000,
            max: 1800000,
            currency: 'INR'
          }
        },
        marketAnalysis: {
          demandLevel: 'high',
          competitionLevel: 'medium',
          growthTrend: 'increasing'
        },
        marketInsights: [
          {
            insight: 'High demand for React developers in Mumbai',
            impact: 'high'
          },
          {
            insight: 'TypeScript skills command a 10-15% premium',
            impact: 'medium'
          }
        ],
        reasoning: [
          'Senior Software Engineers with 5+ years of experience are in high demand',
          'React and TypeScript are premium skills in the current market',
          'Mumbai as a Tier 1 city has higher compensation ranges'
        ]
      }
      
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockResponse)
      
      // Call the method
      const result = await service.predictSalarySlabs(mockJobParams)
      
      // Verify Azure OpenAI service was called with correct parameters
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledTimes(1)
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledWith(
        expect.stringContaining('Senior Software Engineer'),
        expect.any(Object),
        expect.objectContaining({
          maxTokens: 1500,
          temperature: 0.4
        })
      )
      
      // Verify the prompt contains all job parameters
      const promptArg = vi.mocked(azureOpenAIService.getStructuredResponse).mock.calls[0][0]
      expect(promptArg).toContain('Senior Software Engineer')
      expect(promptArg).toContain('JavaScript, React, Node.js, TypeScript')
      expect(promptArg).toContain('5 years')
      expect(promptArg).toContain('Mumbai, Maharashtra')
      expect(promptArg).toContain('Tier 1')
      expect(promptArg).toContain('bachelors')
      
      // Verify the result structure has the expected properties
      expect(result).toHaveProperty('recommendedSlab', mockResponse.recommendedSlabs[0])
      expect(result).toHaveProperty('salaryRange', mockResponse.salaryRanges.tier1)
      expect(result).toHaveProperty('marketInsights', mockResponse.marketInsights)
      
      // Verify the reasoning includes the original reasoning plus the tier-specific context
      expect(result.reasoning).toContain(mockResponse.reasoning[0])
      expect(result.reasoning).toContain(mockResponse.reasoning[1])
      expect(result.reasoning).toContain(mockResponse.reasoning[2])
      
      // Check that there's a tier-specific message (using a partial match)
      const tierSpecificMessage = result.reasoning.find(msg => msg.includes('specifically adjusted for Tier 1'))
      expect(tierSpecificMessage).toBeTruthy()
    })
    
    it('should handle different location tiers correctly', async () => {
      // Create mock job parameters with tier-2 location
      const tier2JobParams: JobParameters = {
        ...mockJobParams,
        location: {
          city: 'Pune',
          state: 'Maharashtra',
          tier: 'tier-2' as 'tier-1' | 'tier-2' | 'tier-3',
          displayName: 'Pune, Maharashtra'
        }
      }
      
      // Mock the Azure OpenAI service response
      const mockResponse = {
        recommendedSlabs: [
          {
            slabId: 'slab-1',
            slabName: 'Senior Developer',
            confidence: 0.9,
            salaryRange: {
              min: 1500000,
              max: 2200000,
              currency: 'INR'
            }
          }
        ],
        salaryRanges: {
          tier1: {
            min: 1800000,
            max: 2500000,
            currency: 'INR'
          },
          tier2: {
            min: 1500000,
            max: 2200000,
            currency: 'INR'
          },
          tier3: {
            min: 1200000,
            max: 1800000,
            currency: 'INR'
          }
        },
        marketAnalysis: {
          demandLevel: 'medium',
          competitionLevel: 'medium',
          growthTrend: 'increasing'
        },
        marketInsights: [
          {
            insight: 'Growing tech hub with increasing demand',
            impact: 'medium'
          }
        ],
        reasoning: [
          'Pune as a Tier 2 city has slightly lower compensation than Mumbai'
        ]
      }
      
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockResponse)
      
      // Call the method
      await service.predictSalarySlabs(tier2JobParams)
      
      // Verify the prompt contains the correct tier information
      const promptArg = vi.mocked(azureOpenAIService.getStructuredResponse).mock.calls[0][0]
      expect(promptArg).toContain('Pune, Maharashtra')
      expect(promptArg).toContain('Tier 2')
      // We can't check that it doesn't contain 'Tier 1' because our enhanced prompt includes tier descriptions
      // Instead, check that it correctly identifies Pune as Tier 2
      expect(promptArg).toContain('Pune is classified as a Tier 2 city')
    })
    
    it('should use tier-specific salary ranges in the response', async () => {
      // Create mock job parameters with tier-3 location
      const tier3JobParams: JobParameters = {
        ...mockJobParams,
        location: {
          city: 'Coimbatore',
          state: 'Tamil Nadu',
          tier: 'tier-3' as 'tier-1' | 'tier-2' | 'tier-3',
          displayName: 'Coimbatore, Tamil Nadu'
        }
      }
      
      // Mock the Azure OpenAI service response
      const mockResponse = {
        recommendedSlabs: [
          {
            slabId: 'slab-1',
            slabName: 'Senior Developer',
            confidence: 0.9,
            salaryRange: {
              min: 1500000,
              max: 2200000,
              currency: 'INR'
            }
          }
        ],
        salaryRanges: {
          tier1: {
            min: 1800000,
            max: 2500000,
            currency: 'INR'
          },
          tier2: {
            min: 1500000,
            max: 2200000,
            currency: 'INR'
          },
          tier3: {
            min: 1200000,
            max: 1800000,
            currency: 'INR'
          }
        },
        marketAnalysis: {
          demandLevel: 'medium',
          competitionLevel: 'low',
          growthTrend: 'increasing'
        },
        marketInsights: [
          {
            insight: 'Emerging tech hub with growing opportunities',
            impact: 'medium'
          }
        ],
        reasoning: [
          'Coimbatore as a Tier 3 city has lower compensation ranges',
          'Cost of living is significantly lower than in Tier 1 cities'
        ]
      }
      
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockResponse)
      
      // Call the method
      const result = await service.predictSalarySlabs(tier3JobParams)
      
      // Verify the prompt contains enhanced context about tier classifications
      const promptArg = vi.mocked(azureOpenAIService.getStructuredResponse).mock.calls[0][0]
      expect(promptArg).toContain('Location Tier Context')
      expect(promptArg).toContain('Tier 1 cities: Major metropolitan areas')
      expect(promptArg).toContain('Tier 2 cities: Growing urban centers')
      expect(promptArg).toContain('Tier 3 cities: Smaller cities with lower cost')
      
      // Verify the result uses the tier-3 specific salary range
      expect(result.salaryRange).toEqual(mockResponse.salaryRanges.tier3)
      
      // Verify the reasoning includes tier-specific context
      const tier3SpecificMessage = result.reasoning.find(msg => msg.includes('specifically adjusted for Tier 3'))
      expect(tier3SpecificMessage).toBeTruthy()
    })
    
    it('should handle errors from Azure OpenAI service', async () => {
      // Mock the Azure OpenAI service to throw an error
      vi.mocked(azureOpenAIService.getStructuredResponse).mockRejectedValueOnce(
        new Error('API error')
      )
      
      // Call the method and expect it to throw
      await expect(service.predictSalarySlabs(mockJobParams)).rejects.toThrow('API error')
    })
  })
  
  describe('createJobParamsHash', () => {
    it('should create consistent hashes for the same job parameters', () => {
      const hash1 = service.createJobParamsHash(mockJobParams)
      const hash2 = service.createJobParamsHash(mockJobParams)
      
      expect(hash1).toBe(hash2)
    })
    
    it('should create different hashes for different job parameters', () => {
      const hash1 = service.createJobParamsHash(mockJobParams)
      
      const differentJobParams = {
        ...mockJobParams,
        title: 'Frontend Developer',
        experience: 3
      }
      
      const hash2 = service.createJobParamsHash(differentJobParams)
      
      expect(hash1).not.toBe(hash2)
    })
    
    it('should be case-insensitive for string fields', () => {
      const hash1 = service.createJobParamsHash(mockJobParams)
      
      const caseInsensitiveJobParams = {
        ...mockJobParams,
        title: 'SENIOR SOFTWARE ENGINEER',
        skills: ['Javascript', 'REACT', 'node.js', 'TypeScript'],
        location: {
          ...mockJobParams.location,
          city: 'MUMBAI',
          state: 'maharashtra'
        }
      }
      
      const hash2 = service.createJobParamsHash(caseInsensitiveJobParams)
      
      expect(hash1).toBe(hash2)
    })
    
    it('should be order-insensitive for skills array', () => {
      const hash1 = service.createJobParamsHash(mockJobParams)
      
      const reorderedSkillsJobParams = {
        ...mockJobParams,
        skills: ['TypeScript', 'Node.js', 'React', 'JavaScript']
      }
      
      const hash2 = service.createJobParamsHash(reorderedSkillsJobParams)
      
      expect(hash1).toBe(hash2)
    })
  })
})