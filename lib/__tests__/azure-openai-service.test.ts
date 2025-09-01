import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { z } from 'zod'
import { 
  AzureOpenAIService, 
  AzureOpenAIError, 
  RateLimitError, 
  AuthenticationError, 
  NetworkError,
  } from '../azure-openai-service'

// Mock fetch
global.fetch = vi.fn()

describe('AzureOpenAIService', () => {
  let service: AzureOpenAIService
  
  beforeEach(() => {
    service = new AzureOpenAIService({
      apiKey: 'test-api-key',
      endpoint: 'https://test-endpoint.openai.azure.com',
      deploymentName: 'test-deployment',
      apiVersion: '2023-05-15'
    })
    
    vi.clearAllMocks()
  })
  
  afterEach(() => {
    vi.resetAllMocks()
  })
  
  describe('sendRequest', () => {
    it('should send a request to Azure OpenAI API with correct parameters', async () => {
      // Mock successful response
      const mockResponse = {
        id: 'test-id',
        object: 'chat.completion',
        created: Date.now(),
        model: 'test-model',
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'This is a test response'
            },
            finish_reason: 'stop',
            index: 0
          }
        ]
      }
      
      // Setup mock fetch
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockResponse,
        text: async () => JSON.stringify(mockResponse)
      } as Response)
      
      // Call the method
      const result = await service.sendRequest('Test prompt', {
        maxTokens: 500,
        temperature: 0.5
      })
      
      // Verify fetch was called with correct parameters
      expect(fetch).toHaveBeenCalledTimes(1)
      expect(fetch).toHaveBeenCalledWith(
        'https://test-endpoint.openai.azure.com/openai/deployments/test-deployment/chat/completions?api-version=2023-05-15',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': 'test-api-key'
          },
          body: expect.any(String)
        }
      )
      
      // Parse the body to verify it
      const requestBody = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string)
      expect(requestBody).toEqual({
        messages: [
          { role: 'system', content: 'You are an AI assistant that provides structured data responses.' },
          { role: 'user', content: 'Test prompt' }
        ],
        max_tokens: 500,
        temperature: 0.5,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
        stop: null
      })
      
      // Verify the result
      expect(result).toEqual(mockResponse)
    })
  })
  
  describe('getStructuredResponse', () => {
    it('should parse and validate structured responses', async () => {
      // Define a test schema
      const testSchema = z.object({
        name: z.string(),
        age: z.number(),
        isActive: z.boolean()
      })
      
      // Mock successful response with JSON
      const mockResponse = {
        choices: [
          {
            message: {
              content: '{"name":"John Doe","age":30,"isActive":true}'
            }
          }
        ]
      }
      
      // Setup mock sendRequest
      vi.spyOn(service, 'sendRequest').mockResolvedValueOnce(mockResponse)
      
      // Call the method
      const result = await service.getStructuredResponse('Get user data', testSchema)
      
      // Verify sendRequest was called with correct parameters
      expect(service.sendRequest).toHaveBeenCalledWith(
        expect.stringContaining('Get user data'),
        expect.objectContaining({
          maxTokens: 1000,
          temperature: 0.3
        })
      )
      
      // Verify the result
      expect(result).toEqual({
        name: 'John Doe',
        age: 30,
        isActive: true
      })
    })
    
    it('should extract JSON from responses with additional text', async () => {
      // Define a test schema
      const testSchema = z.object({
        name: z.string(),
        age: z.number()
      })
      
      // Mock response with JSON embedded in text
      const mockResponse = {
        choices: [
          {
            message: {
              content: 'Here is the user data:\n\n{"name":"Jane Smith","age":25}\n\nLet me know if you need anything else.'
            }
          }
        ]
      }
      
      // Setup mock sendRequest
      vi.spyOn(service, 'sendRequest').mockResolvedValueOnce(mockResponse)
      
      // Call the method
      const result = await service.getStructuredResponse('Get user data', testSchema)
      
      // Verify the result
      expect(result).toEqual({
        name: 'Jane Smith',
        age: 25
      })
    })
    
    it('should use custom system prompt when provided', async () => {
      // Define a test schema
      const testSchema = z.object({
        name: z.string()
      })
      
      // Mock successful response
      const mockResponse = {
        choices: [
          {
            message: {
              content: '{"name":"Custom System"}'
            }
          }
        ]
      }
      
      // Setup mock sendRequest
      vi.spyOn(service, 'sendRequest').mockResolvedValueOnce(mockResponse)
      
      // Call the method with custom system prompt
      await service.getStructuredResponse('Get user data', testSchema, {
        systemPrompt: 'You are a specialized HR data assistant.'
      })
      
      // Verify sendRequest was called with the custom system prompt
      expect(service.sendRequest).toHaveBeenCalledWith(
        expect.stringContaining('You are a specialized HR data assistant.'),
        expect.any(Object)
      )
    })
  })
  
  describe('Error classes', () => {
    it('should create proper AzureOpenAIError instances', () => {
      const error = new AzureOpenAIError('Test error', 'test_code', 400)
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(AzureOpenAIError)
      expect(error.message).toBe('Test error')
      expect(error.code).toBe('test_code')
      expect(error.status).toBe(400)
      expect(error.name).toBe('AzureOpenAIError')
    })
    
    it('should create proper RateLimitError instances', () => {
      const error = new RateLimitError('Rate limit exceeded')
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(AzureOpenAIError)
      expect(error).toBeInstanceOf(RateLimitError)
      expect(error.message).toBe('Rate limit exceeded')
      expect(error.code).toBe('rate_limit_exceeded')
      expect(error.status).toBe(429)
      expect(error.name).toBe('RateLimitError')
    })
    
    it('should create proper AuthenticationError instances', () => {
      const error = new AuthenticationError('Authentication failed')
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(AzureOpenAIError)
      expect(error).toBeInstanceOf(AuthenticationError)
      expect(error.message).toBe('Authentication failed')
      expect(error.code).toBe('authentication_error')
      expect(error.status).toBe(401)
      expect(error.name).toBe('AuthenticationError')
    })
    
    it('should create proper NetworkError instances', () => {
      const error = new NetworkError('Network failure')
      expect(error).toBeInstanceOf(Error)
      expect(error).toBeInstanceOf(AzureOpenAIError)
      expect(error).toBeInstanceOf(NetworkError)
      expect(error.message).toBe('Network failure')
      expect(error.code).toBe('network_error')
      expect(error.status).toBeUndefined()
      expect(error.name).toBe('NetworkError')
    })
  })
})