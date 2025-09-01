import { z } from 'zod'
import { AzureOpenAI } from "openai"
import { zodResponseFormat } from "openai/helpers/zod"

/**
 * Interface for Azure OpenAI API configuration
 */
export interface AzureOpenAIConfig {
    apiKey: string
    endpoint: string
    deployment: string
    apiVersion: string
    model?: string
    maxRetries?: number
    timeout?: number
}

/**
 * Error types for Azure OpenAI API
 */
export class AzureOpenAIError extends Error {
    constructor(message: string, public code: string, public status?: number) {
        super(message)
        this.name = 'AzureOpenAIError'
    }
}

export class RateLimitError extends AzureOpenAIError {
    constructor(message: string) {
        super(message, 'rate_limit_exceeded', 429)
        this.name = 'RateLimitError'
    }
}

export class AuthenticationError extends AzureOpenAIError {
    constructor(message: string) {
        super(message, 'authentication_error', 401)
        this.name = 'AuthenticationError'
    }
}

export class NetworkError extends AzureOpenAIError {
    constructor(message: string) {
        super(message, 'network_error')
        this.name = 'NetworkError'
    }
}

export class TimeoutError extends AzureOpenAIError {
    constructor(message: string) {
        super(message, 'timeout_error', 408)
        this.name = 'TimeoutError'
    }
}

export class ValidationError extends AzureOpenAIError {
    constructor(message: string) {
        super(message, 'validation_error', 422)
        this.name = 'ValidationError'
    }
}

/**
 * Request options for Azure OpenAI API
 */
export interface RequestOptions {
    maxTokens?: number
    temperature?: number
    topP?: number
    frequencyPenalty?: number
    presencePenalty?: number
    stopSequences?: string[]
    timeout?: number
    responseFormat?: 'json' | 'text'
}

/**
 * Azure OpenAI API Service
 * Provides a wrapper for Azure OpenAI API with structured output handling and error management
 * Uses the official OpenAI SDK for Azure
 */
export class AzureOpenAIService {
    private client: AzureOpenAI
    private config: AzureOpenAIConfig
    private requestCache: Map<string, { data: unknown, timestamp: number }> = new Map()
    private cacheTTL: number = 3600000 // 1 hour in ms
    private rateLimitCounter: number = 0
    private rateLimitMax: number = 20 // Default max requests per minute
    private rateLimitResetTime: number = Date.now() + 60000 // Reset after 1 minute

    constructor(config: AzureOpenAIConfig) {
        this.config = config

        // Initialize the Azure OpenAI client
        this.client = new AzureOpenAI({
            apiKey: config.apiKey,
            endpoint: config.endpoint,
            apiVersion: config.apiVersion,
            deployment: config.deployment,
            maxRetries: config.maxRetries || 3,
            timeout: config.timeout || 30000
        })
    }

    /**
     * Generate a cache key for a request
     * @param prompt The prompt to send to the API
     * @param options Additional options for the request
     * @returns A cache key string
     */
    private generateCacheKey(prompt: string, options: RequestOptions): string {
        return JSON.stringify({
            prompt,
            options,
            deployment: this.config.deployment
        })
    }

    /**
     * Check if a cached response is available and valid
     * @param cacheKey The cache key to check
     * @returns The cached data or null if not found or expired
     */
    private getCachedResponse(cacheKey: string): unknown | null {
        const cached = this.requestCache.get(cacheKey)
        if (!cached) return null

        const now = Date.now()
        if (now - cached.timestamp > this.cacheTTL) {
            // Cache expired
            this.requestCache.delete(cacheKey)
            return null
        }

        return cached.data
    }

    /**
     * Cache a response
     * @param cacheKey The cache key
     * @param data The data to cache
     */
    private cacheResponse(cacheKey: string, data: unknown): void {
        this.requestCache.set(cacheKey, {
            data,
            timestamp: Date.now()
        })
    }

    /**
     * Set the cache TTL (time to live)
     * @param ttlMs TTL in milliseconds
     */
    setCacheTTL(ttlMs: number): void {
        this.cacheTTL = ttlMs
    }

    /**
     * Clear the request cache
     */
    clearCache(): void {
        this.requestCache.clear()
    }

    /**
     * Check and enforce rate limits
     * @throws {RateLimitError} If rate limit is exceeded
     */
    private checkRateLimit(): void {
        const now = Date.now()

        // Reset counter if we're past the reset time
        if (now > this.rateLimitResetTime) {
            this.rateLimitCounter = 0
            this.rateLimitResetTime = now + 60000 // Reset after 1 minute
        }

        // Check if we've exceeded the rate limit
        if (this.rateLimitCounter >= this.rateLimitMax) {
            const waitTime = Math.ceil((this.rateLimitResetTime - now) / 1000)
            throw new RateLimitError(`Rate limit exceeded. Try again in ${waitTime} seconds.`)
        }

        // Increment the counter
        this.rateLimitCounter++
    }

    /**
     * Set the rate limit parameters
     * @param requestsPerMinute Maximum number of requests per minute
     */
    setRateLimit(requestsPerMinute: number): void {
        this.rateLimitMax = requestsPerMinute
    }

    /**
     * Send a request to the Azure OpenAI API
     * @param prompt The prompt to send to the API
     * @param options Additional options for the request
     * @returns The API response
     */
    async sendRequest(prompt: string, options: RequestOptions = {}): Promise<unknown> {
        // Check rate limit before proceeding
        this.checkRateLimit()

        // Check cache first if not explicitly disabled
        if (options.responseFormat !== 'text') {
            const cacheKey = this.generateCacheKey(prompt, options)
            const cachedResponse = this.getCachedResponse(cacheKey)
            if (cachedResponse) {
                return cachedResponse
            }
        }

        try {
            // Configure response format if JSON is requested
            const responseFormat = options.responseFormat === 'json'
                ? { response_format: { type: "json_object" as const } }
                : {}

            // Create the request using the OpenAI SDK
            const response = await this.client.chat.completions.create({
                messages: [
                    { role: 'system', content: 'You are an AI assistant that provides structured data responses.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: options.maxTokens || 1000,
                temperature: options.temperature || 0.7,
                top_p: options.topP || 1,
                frequency_penalty: options.frequencyPenalty || 0,
                presence_penalty: options.presencePenalty || 0,
                stop: options.stopSequences,
                model: this.config.model || this.config.deployment,
                ...responseFormat
            })

            // Cache the response if caching is enabled
            if (options.responseFormat !== 'text') {
                const cacheKey = this.generateCacheKey(prompt, options)
                this.cacheResponse(cacheKey, response)
            }

            return response
        } catch (error: unknown) {
            // Handle specific error types
            if (error.status === 429) {
                throw new RateLimitError('Azure OpenAI API rate limit exceeded')
            }

            if (error.status === 401) {
                throw new AuthenticationError('Authentication failed with Azure OpenAI API')
            }

            if (error.name === 'AbortError') {
                throw new TimeoutError('Request timed out')
            }

            // Handle other errors
            throw new AzureOpenAIError(
                `Azure OpenAI API error: ${error.message || String(error)}`,
                error.code || 'api_error',
                error.status
            )
        }
    }

    /**
     * Get a structured response with a specific schema using zodResponseFormat
     * @param prompt The prompt to send to the API
     * @param schema The Zod schema for validating the response
     * @param options Additional options for the request
     * @returns The validated structured response
     */
    async getStructuredResponse<T>(prompt: string, schema: z.ZodType<T>, options: {
        maxTokens?: number
        temperature?: number
        systemPrompt?: string
        timeout?: number
        forceRefresh?: boolean
    } = {}): Promise<T> {
        // Check rate limit before proceeding
        this.checkRateLimit()

        // Skip cache if forceRefresh is true
        if (options.forceRefresh) {
            this.clearCache()
        }

        // Check cache first
        const cacheKey = this.generateCacheKey(prompt, { ...options, responseFormat: 'json' })
        const cachedResponse = this.getCachedResponse(cacheKey)
        if (cachedResponse) {
            return cachedResponse
        }

        try {
            const completion = await this.client.chat.completions.create({
                model: this.config.model || this.config.deployment,
                messages: [
                    {
                        role: 'system',
                        content: options.systemPrompt || 'You are an AI assistant that provides structured data responses.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: options.maxTokens || 1000,
                temperature: options.temperature || 0.3,
                response_format: zodResponseFormat(schema, "outputData")
            })

            // Extract the raw message content
            const rawContent = completion.choices[0]?.message?.content
            if (!rawContent) {
                throw new AzureOpenAIError('Empty response from Azure OpenAI API', 'empty_response')
            }

            // Sanitize: remove unescaped control characters (e.g. newlines, tab, etc.)
            const sanitizedContent = rawContent.replace(/[\u0000-\u001F]+/g, "")

            // Parse the sanitized output
            const parsedOutput = JSON.parse(sanitizedContent)

            // Cache the response
            this.cacheResponse(cacheKey, parsedOutput)

            return parsedOutput
        } catch (error: unknown) {
            // Handle specific error types
            if (error.status === 429) {
                throw new RateLimitError('Azure OpenAI API rate limit exceeded')
            }

            if (error.status === 401) {
                throw new AuthenticationError('Authentication failed with Azure OpenAI API')
            }

            if (error.name === 'AbortError') {
                throw new TimeoutError('Request timed out')
            }

            if (error instanceof z.ZodError) {
                throw new ValidationError(`Response validation failed: ${error.message}`)
            }

            // Handle other errors
            throw new AzureOpenAIError(
                `Error getting structured response: ${error.message || String(error)}`,
                error.code || 'structured_response_error',
                error.status
            )
        }
    }

    /**
     * Create a singleton instance of AzureOpenAIService
     * @param config The configuration for the service
     * @returns A singleton instance of AzureOpenAIService
     */
    static createInstance(config: AzureOpenAIConfig): AzureOpenAIService {
        return new AzureOpenAIService(config)
    }
}

/**
 * Parse Azure OpenAI URL to extract endpoint, deployment name and API version
 * @param url The full Azure OpenAI URL
 * @returns Object containing endpoint, deployment, and apiVersion
 */
function parseAzureOpenAIUrl(url: string): { endpoint: string, deployment: string, apiVersion: string } {
    try {
        const urlObj = new URL(url);

        // Extract the base endpoint (everything before "/openai")
        const endpoint = url.split('/openai')[0];

        // Extract deployment name from the path
        const pathParts = urlObj.pathname.split('/');
        const deploymentIndex = pathParts.findIndex(part => part === 'deployments');
        const deployment = deploymentIndex >= 0 && deploymentIndex < pathParts.length - 1
            ? pathParts[deploymentIndex + 1]
            : 'gpt-4o'; // Default if not found

        // Extract API version from query parameters
        const apiVersion = urlObj.searchParams.get('api-version') || '2024-04-01-preview';

        return { endpoint, deployment, apiVersion };
    } catch (error) {
        console.error('Failed to parse Azure OpenAI URL:', error);
        return {
            endpoint: 'https://api.cognitive.microsoft.com',
            deployment: 'gpt-4o',
            apiVersion: '2024-04-01-preview'
        };
    }
}



/**
 * Create and export a singleton instance of AzureOpenAIService
 * This will only be initialized on the server side
 */
export const azureOpenAIService = (() => {
    // Only initialize on the server side
    if (typeof window !== 'undefined') {
        // We're on the client side, return a placeholder
        return null as AzureOpenAIService | null;
    }

    try {
        // Get API key from environment
        const apiKey = process.env.AZURE_OPENAI_API_KEY;

        if (!apiKey) {
            throw new Error('Azure OpenAI API key is missing. Please set the AZURE_OPENAI_API_KEY environment variable.');
        }

        // Parse the URL to extract endpoint, deployment name and API version
        const { endpoint, deployment, apiVersion } = process.env.AZURE_OPENAI_URL
            ? parseAzureOpenAIUrl(process.env.AZURE_OPENAI_URL)
            : {
                endpoint: process.env.AZURE_OPENAI_ENDPOINT,
                deployment: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
                apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2025-01-01-preview'
            };

        // Get model name (may be different from deployment name)
        const model = process.env.AZURE_OPENAI_MODEL || deployment;

        console.log('Initializing Azure OpenAI service with:', {
            endpoint,
            deployment,
            apiVersion,
            model,
            hasApiKey: !!apiKey
        });

        return AzureOpenAIService.createInstance({
            apiKey,
            endpoint,
            deployment,
            apiVersion,
            model
        });
    } catch (error) {
        console.error('Failed to initialize Azure OpenAI service:', error);
        throw new Error('Azure OpenAI service initialization failed. Please check your API credentials.');
    }
})()