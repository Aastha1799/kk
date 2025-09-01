import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { z } from 'zod'
import { 
  ProfileInsightsService, 
  ProfileInsightsError, 
  RateLimitError, 
  ValidationError, 
  AIServiceError 
} from '../profile-insights-service'
import { 
  EnhancedWorkerProfile, 
  ProfileInsights, 
  GrowthPlan,
  profileInsightsSchema,
  growthPlanSchema
} from '../schemas'

// Mock the Azure OpenAI service
vi.mock('../azure-openai-service', () => ({
  azureOpenAIService: {
    getStructuredResponse: vi.fn()
  }
}))

describe('ProfileInsightsService', () => {
  let service: ProfileInsightsService
  let mockProfile: EnhancedWorkerProfile
  let mockInsights: ProfileInsights
  let mockGrowthPlan: GrowthPlan

  beforeEach(() => {
    service = new ProfileInsightsService()
    
    // Create mock profile data
    mockProfile = {
      fullName: 'Test Worker',
      whatsappNumber: '+919876543210',
      age: '26-35',
      gender: 'male',
      location: {
        city: 'Mumbai',
        state: 'Maharashtra',
        tier: 'tier-1'
      },
      languages: ['english', 'hindi'],
      education: [{
        qualification: 'Bachelor\'s Degree',
        fieldOfStudy: 'Computer Science',
        instituteName: 'Test University',
        instituteLocation: 'Mumbai, Maharashtra',
        yearOfPassing: 2020
      }],
      workExperience: [{
        companyName: 'Test Company',
        jobRole: 'Software Developer',
        responsibilities: 'Developed web applications',
        employmentType: 'full-time',
        location: 'Mumbai',
        salary: 500000,
        startDate: new Date('2020-06-01'),
        endDate: new Date('2023-06-01'),
        isCurrentJob: false
      }],
      skillsAssessment: {
        dataEntryTools: 'used-in-job',
        customerHandling: 'learned-practiced',
        salesFollowups: 'dont-know',
        hrHiringSupport: 'dont-know',
        officeAdminTasks: 'learned-practiced',
        billingAccounts: 'dont-know',
        socialMediaWork: 'learned-practiced',
        techSupportHelp: 'used-in-job'
      },
      toolsProficiency: [
        'excel-google-sheets',
        'word-google-docs',
        'gmail-outlook',
        'zoom-google-meet'
      ],
      jobPreferences: {
        preferredCity: 'Mumbai',
        startDate: new Date('2024-01-01'),
        jobType: 'it',
        availableResources: ['smartphone', 'laptop-computer'],
        workMode: 'on-site'
      },
      linkedinProfile: 'https://linkedin.com/in/testworker',
      resumeUrl: 'https://example.com/resume.pdf',
      additionalInfo: 'Experienced developer looking for new opportunities',
      dataConsent: true,
      completedAt: new Date()
    }

    // Create mock insights
    mockInsights = {
      employabilityScore: 75,
      strengthAreas: [
        'Strong technical background',
        'Experience with modern tools',
        'Good communication skills'
      ],
      improvementAreas: [
        'Sales and marketing skills',
        'HR and recruitment experience',
        'Financial management knowledge'
      ],
      marketCompatibility: {
        preferredLocation: 'Mumbai',
        demandLevel: 'high',
        competitionLevel: 'medium'
      },
      skillsAnalysis: {
        strongSkills: ['Technical Development', 'Problem Solving'],
        developingSkills: ['Customer Service', 'Project Management'],
        recommendedSkills: ['Sales Techniques', 'HR Fundamentals']
      },
      experienceAnalysis: {
        totalExperience: 3,
        relevantExperience: 3,
        careerProgression: 'ascending'
      }
    }

    // Create mock growth plan
    mockGrowthPlan = {
      shortTermGoals: [{
        goal: 'Improve sales and marketing skills',
        timeframe: '3-6 months',
        actionSteps: [
          'Take online sales course',
          'Practice with mock scenarios',
          'Network with sales professionals'
        ],
        priority: 'high'
      }],
      longTermGoals: [{
        goal: 'Become a senior developer',
        timeframe: '1-2 years',
        actionSteps: [
          'Lead development projects',
          'Mentor junior developers',
          'Learn advanced technologies'
        ],
        priority: 'high'
      }],
      skillDevelopment: [{
        skill: 'Sales Techniques',
        currentLevel: 'Beginner',
        targetLevel: 'Intermediate',
        resources: ['Online courses', 'Sales books', 'Practice scenarios'],
        timeline: '6 months'
      }],
      careerPath: {
        currentRole: 'Software Developer',
        nextRole: 'Senior Developer',
        futureRoles: ['Tech Lead', 'Engineering Manager'],
        requiredSkills: ['Leadership', 'System Design', 'Team Management']
      }
    }

    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
    service.clearCache()
  })

  describe('generateInsights', () => {
    it('should generate insights successfully', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockInsights)

      const result = await service.generateInsights(mockProfile)

      expect(result).toEqual(mockInsights)
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledWith(
        expect.stringContaining('Analyze the following worker profile'),
        profileInsightsSchema,
        expect.objectContaining({
          maxTokens: 2000,
          temperature: 0.3
        })
      )
    })

    it('should return cached insights if available', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockInsights)

      // First call to populate cache
      await service.generateInsights(mockProfile)
      
      // Second call should use cache
      const result = await service.generateInsights(mockProfile)

      expect(result).toEqual(mockInsights)
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledTimes(1)
    })

    it('should handle validation errors', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      const validationError = new z.ZodError([
        { 
          code: 'invalid_type', 
          expected: 'string', 
          received: 'number', 
          path: ['employabilityScore'],
          message: 'Expected string, received number'
        }
      ])
      vi.mocked(azureOpenAIService.getStructuredResponse).mockRejectedValueOnce(validationError)

      await expect(service.generateInsights(mockProfile)).rejects.toThrow(ValidationError)
    })

    it('should handle rate limit errors with retry', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      const rateLimitError = new Error('rate limit exceeded')
      rateLimitError.status = 429
      
      vi.mocked(azureOpenAIService.getStructuredResponse)
        .mockRejectedValueOnce(rateLimitError)
        .mockResolvedValueOnce(mockInsights)

      const result = await service.generateInsights(mockProfile)

      expect(result).toEqual(mockInsights)
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledTimes(2)
    })

    it('should handle AI service errors', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      const serviceError = new Error('AI service unavailable')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockRejectedValue(serviceError)

      await expect(service.generateInsights(mockProfile)).rejects.toThrow(AIServiceError)
    })
  })

  describe('generateGrowthPlan', () => {
    it('should generate growth plan successfully', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockGrowthPlan)

      const result = await service.generateGrowthPlan(mockProfile, mockInsights)

      expect(result).toEqual(mockGrowthPlan)
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledWith(
        expect.stringContaining('Based on the worker profile and employment insights'),
        growthPlanSchema,
        expect.objectContaining({
          maxTokens: 2500,
          temperature: 0.4
        })
      )
    })

    it('should return cached growth plan if available', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockGrowthPlan)

      // First call to populate cache
      await service.generateGrowthPlan(mockProfile, mockInsights)
      
      // Second call should use cache
      const result = await service.generateGrowthPlan(mockProfile, mockInsights)

      expect(result).toEqual(mockGrowthPlan)
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledTimes(1)
    })
  })

  describe('generateCompleteAnalysis', () => {
    it('should generate both insights and growth plan', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      vi.mocked(azureOpenAIService.getStructuredResponse)
        .mockResolvedValueOnce(mockInsights)
        .mockResolvedValueOnce(mockGrowthPlan)

      const result = await service.generateCompleteAnalysis(mockProfile)

      expect(result).toEqual({
        insights: mockInsights,
        growthPlan: mockGrowthPlan
      })
      expect(azureOpenAIService.getStructuredResponse).toHaveBeenCalledTimes(2)
    })

    it('should handle errors in complete analysis', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      const serviceError = new Error('AI service unavailable')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockRejectedValue(serviceError)

      await expect(service.generateCompleteAnalysis(mockProfile)).rejects.toThrow(AIServiceError)
    })
  })

  describe('calculateBasicEmployabilityScore', () => {
    it('should calculate score for profile with education and experience', () => {
      const score = service.calculateBasicEmployabilityScore(mockProfile)
      
      expect(score).toBeGreaterThan(0)
      expect(score).toBeLessThanOrEqual(100)
    })

    it('should calculate score for profile with only education', () => {
      const profileWithoutExperience = {
        ...mockProfile,
        workExperience: undefined
      }
      
      const score = service.calculateBasicEmployabilityScore(profileWithoutExperience)
      
      expect(score).toBeGreaterThan(0)
      expect(score).toBeLessThanOrEqual(100)
    })

    it('should calculate score for profile with minimal data', () => {
      const minimalProfile = {
        ...mockProfile,
        workExperience: undefined,
        toolsProficiency: [],
        skillsAssessment: {
          dataEntryTools: 'dont-know',
          customerHandling: 'dont-know',
          salesFollowups: 'dont-know',
          hrHiringSupport: 'dont-know',
          officeAdminTasks: 'dont-know',
          billingAccounts: 'dont-know',
          socialMediaWork: 'dont-know',
          techSupportHelp: 'dont-know'
        }
      }
      
      const score = service.calculateBasicEmployabilityScore(minimalProfile)
      
      expect(score).toBeGreaterThan(0)
      expect(score).toBeLessThanOrEqual(100)
    })
  })

  describe('cache management', () => {
    it('should clear cache', () => {
      service.clearCache()
      const stats = service.getCacheStats()
      
      expect(stats.size).toBe(0)
      expect(stats.keys).toEqual([])
    })

    it('should provide cache statistics', async () => {
      const { azureOpenAIService } = await import('../azure-openai-service')
      vi.mocked(azureOpenAIService.getStructuredResponse).mockResolvedValueOnce(mockInsights)

      await service.generateInsights(mockProfile)
      
      const stats = service.getCacheStats()
      
      expect(stats.size).toBeGreaterThan(0)
      expect(stats.keys.length).toBeGreaterThan(0)
    })
  })

  describe('error handling', () => {
    it('should handle ProfileInsightsError correctly', () => {
      const error = new ProfileInsightsError('Test error', 'TEST_ERROR', false)
      
      expect(error.message).toBe('Test error')
      expect(error.code).toBe('TEST_ERROR')
      expect(error.retryable).toBe(false)
    })

    it('should handle RateLimitError correctly', () => {
      const error = new RateLimitError('Rate limit exceeded')
      
      expect(error.message).toBe('Rate limit exceeded')
      expect(error.code).toBe('RATE_LIMIT')
      expect(error.retryable).toBe(true)
    })

    it('should handle ValidationError correctly', () => {
      const error = new ValidationError('Validation failed')
      
      expect(error.message).toBe('Validation failed')
      expect(error.code).toBe('VALIDATION_ERROR')
      expect(error.retryable).toBe(false)
    })

    it('should handle AIServiceError correctly', () => {
      const error = new AIServiceError('Service unavailable')
      
      expect(error.message).toBe('Service unavailable')
      expect(error.code).toBe('AI_SERVICE_ERROR')
      expect(error.retryable).toBe(true)
    })
  })

  describe('prompt generation', () => {
    it('should generate insights prompt with profile data', () => {
      // Access private method through any type
      const serviceAny = service as unknown
      const prompt = serviceAny.generateInsightsPrompt(mockProfile)
      
      expect(prompt).toContain('Test Worker')
      expect(prompt).toContain('Mumbai')
      expect(prompt).toContain('Computer Science')
      expect(prompt).toContain('Software Developer')
    })

    it('should generate growth plan prompt with profile and insights', () => {
      // Access private method through any type
      const serviceAny = service as unknown
      const prompt = serviceAny.generateGrowthPlanPrompt(mockProfile, mockInsights)
      
      expect(prompt).toContain('Test Worker')
      expect(prompt).toContain('75') // employability score
      expect(prompt).toContain('Strong technical background')
    })
  })
}) 