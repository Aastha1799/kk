'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
// Removed unused tabs imports
import { Separator } from '@/components/ui/separator'
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Coins,
    Info,
    RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    AISlabPrediction,
    JobParameters,
    SalaryRange
} from '@/lib/salary-slab-service'
import { aiCacheService } from '@/lib/ai-cache-service'

interface AISlabPredictorProps {
    jobData: JobParameters
    onPredictionUpdate?: (prediction: AISlabPrediction, source: 'ai' | 'fallback') => void
    fallbackPrediction?: AISlabPrediction
    className?: string
    showComparison?: boolean
}

export function AISlabPredictor({
    jobData,
    onPredictionUpdate,
    fallbackPrediction,
    className,
}: AISlabPredictorProps) {
    const [prediction, setPrediction] = useState < AISlabPrediction | null > (null)
    const [predictionSource, setPredictionSource] = useState < 'ai' | 'fallback' | null > (null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState < string | null > (null)
    const [expanded, setExpanded] = useState(false)
    const [rateLimitStatus, setRateLimitStatus] = useState < {
        remaining: number
    total: number
    resetsIn: number
    } | null > (null)

    // Format currency
    const formatCurrency = (amount: number): string => {
        if (amount >= 100000) {
            return `₹${(amount / 100000).toFixed(1)} Lakh`
        }
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount)
    }

    // Format salary range
    const formatSalaryRange = (range: SalaryRange): string => {
        return `${formatCurrency(range.min)} - ${formatCurrency(range.max)}`
    }

    // Get impact color
    const getImpactColor = (impact: 'high' | 'medium' | 'low'): string => {
        switch (impact) {
            case 'high':
                return 'text-red-600'
            case 'medium':
                return 'text-amber-600'
            case 'low':
                return 'text-green-600'
            default:
                return 'text-muted-foreground'
        }
    }

    // Get tier badge color
    const getTierBadgeColor = (tier: 'tier-1' | 'tier-2' | 'tier-3'): string => {
        switch (tier) {
            case 'tier-1':
                return 'bg-green-100 text-green-800 border-green-200'
            case 'tier-2':
                return 'bg-blue-100 text-blue-800 border-blue-200'
            case 'tier-3':
                return 'bg-orange-100 text-orange-800 border-orange-200'
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }

    // Get tier display name
    const getTierDisplayName = (tier: 'tier-1' | 'tier-2' | 'tier-3'): string => {
        switch (tier) {
            case 'tier-1':
                return 'Tier 1'
            case 'tier-2':
                return 'Tier 2'
            case 'tier-3':
                return 'Tier 3'
            default:
                return 'Unknown'
        }
    }

    // Fetch prediction
    const fetchPrediction = useCallback(async () => {
        if (!jobData || !jobData.title || !jobData.location || jobData.skills.length === 0) {
            setError('Incomplete job data. Please provide job title, location, and skills.')
            return
        }

        setLoading(true)
        setError(null)

        try {
            // Get rate limit status
            const rateLimit = aiCacheService.getRateLimitStatus()
            setRateLimitStatus(rateLimit)

            // Get prediction with fallback
            const result = await aiCacheService.getPredictionWithFallback(jobData)

            setPrediction(result.prediction)
            setPredictionSource(result.source)

            // Notify parent component
            if (onPredictionUpdate) {
                onPredictionUpdate(result.prediction, result.source)
            }
        } catch (err) {
            console.error('Error fetching prediction:', err)
            setError(err instanceof Error ? err.message : 'Failed to get salary prediction')

            // Use fallback if provided
            if (fallbackPrediction) {
                setPrediction(fallbackPrediction)
                setPredictionSource('fallback')

                if (onPredictionUpdate) {
                    onPredictionUpdate(fallbackPrediction, 'fallback')
                }
            }
        } finally {
            setLoading(false)
        }
    }, [jobData, onPredictionUpdate, fallbackPrediction]);

    // Refresh prediction
    const refreshPrediction = () => {
        fetchPrediction()
    }

    // Toggle expanded state
    const toggleExpanded = () => {
        setExpanded(!expanded)
    }

    // Effect to fetch prediction when job data changes with debounce
    useEffect(() => {
        if (!jobData || !jobData.location) {
            return
        }

        // Clear any existing timeout
        const timeoutId = setTimeout(() => {
            fetchPrediction()
        }, 1000) // 1 second delay

        // Cleanup function to clear timeout if dependencies change
        return () => clearTimeout(timeoutId)
    }, [jobData, fetchPrediction])

    return (
        <Card className={cn("w-full", className)}>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Coins className="h-5 w-5 text-primary" />
                            Salary Slab Recommendations
                            <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                                AI-Powered
                            </Badge>
                        </CardTitle>
                        <CardDescription>
                            {jobData.location && (
                                <span className="flex items-center gap-1">
                                    For {jobData.title} in {jobData.location.city}, {jobData.location.state}
                                    <Badge
                                        variant="outline"
                                        className={cn("text-xs", getTierBadgeColor(jobData.location.tier))}
                                    >
                                        {getTierDisplayName(jobData.location.tier)}
                                    </Badge>
                                </span>
                            )}
                        </CardDescription>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={refreshPrediction}
                        disabled={loading}
                    >
                        <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                        <span className="sr-only">Refresh</span>
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                {loading && !prediction ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                        <p className="text-sm text-muted-foreground">Analyzing job parameters...</p>
                    </div>
                ) : error && !prediction ? (
                    <div className="flex flex-col items-center justify-center py-6 space-y-3">
                        <AlertCircle className="h-8 w-8 text-destructive" />
                        <div className="text-center">
                            <p className="font-medium">Failed to get salary prediction</p>
                            <p className="text-sm text-muted-foreground mt-1">{error}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={refreshPrediction}>
                            Try Again
                        </Button>
                    </div>
                ) : prediction ? (
                    <div className="space-y-4">
                        {renderPredictionContent(prediction, predictionSource)}
                    </div>
                ) : null}
            </CardContent>
        </Card>
    )

    // Helper function to render prediction content
    function renderPredictionContent(pred: AISlabPrediction, source: 'ai' | 'fallback' | null) {
        if (!pred) return null

        return (
            <>
                {/* Recommended Slab */}
                <div className="rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-medium">Recommended Slab</h3>
                        {pred.recommendedSlab.confidence && (
                            <Badge variant={pred.recommendedSlab.confidence > 0.7 ? "default" : "outline"}>
                                {Math.round(pred.recommendedSlab.confidence * 100)}% Confidence
                            </Badge>
                        )}
                    </div>

                    <div className="mt-2">
                        <div className="text-2xl font-bold">{pred.recommendedSlab.slabName}</div>
                        <div className="text-lg text-primary mt-1">
                            {formatSalaryRange(pred.salaryRange)}
                            <span className="text-sm text-muted-foreground ml-1">per annum</span>
                        </div>
                    </div>

                    {/* Location Tier Adjustment */}
                    {jobData.location && (
                        <div className="mt-3 flex flex-col gap-1">
                            <div className="flex items-center text-sm text-muted-foreground">
                                <Info className="h-4 w-4 mr-1" />
                                Adjusted for {jobData.location.city} ({getTierDisplayName(jobData.location.tier)})
                            </div>

                            {/* Tier-specific salary ranges */}
                            {predictionSource === 'ai' && expanded && (
                                <div className="mt-1 pt-2 border-t border-border">
                                    <div className="text-xs font-medium mb-1">Tier-based Salary Ranges:</div>
                                    <div className="grid grid-cols-3 gap-2 text-xs">
                                        <div className={cn(
                                            "p-1.5 rounded-md flex flex-col",
                                            jobData.location.tier === 'tier-1' ? "bg-green-50 border border-green-100" : "bg-muted"
                                        )}>
                                            <span className="font-medium">Tier 1</span>
                                            <span className={jobData.location.tier === 'tier-1' ? "text-green-700" : "text-muted-foreground"}>
                                                {prediction?.salaryRange && formatSalaryRange(prediction.salaryRange)}
                                            </span>
                                        </div>
                                        <div className={cn(
                                            "p-1.5 rounded-md flex flex-col",
                                            jobData.location.tier === 'tier-2' ? "bg-blue-50 border border-blue-100" : "bg-muted"
                                        )}>
                                            <span className="font-medium">Tier 2</span>
                                            <span className={jobData.location.tier === 'tier-2' ? "text-blue-700" : "text-muted-foreground"}>
                                                {prediction?.salaryRange && formatSalaryRange({
                                                    ...prediction.salaryRange,
                                                    min: Math.round(prediction.salaryRange.min * 0.85),
                                                    max: Math.round(prediction.salaryRange.max * 0.85)
                                                })}
                                            </span>
                                        </div>
                                        <div className={cn(
                                            "p-1.5 rounded-md flex flex-col",
                                            jobData.location.tier === 'tier-3' ? "bg-orange-50 border border-orange-100" : "bg-muted"
                                        )}>
                                            <span className="font-medium">Tier 3</span>
                                            <span className={jobData.location.tier === 'tier-3' ? "text-orange-700" : "text-muted-foreground"}>
                                                {prediction?.salaryRange && formatSalaryRange({
                                                    ...prediction.salaryRange,
                                                    min: Math.round(prediction.salaryRange.min * 0.7),
                                                    max: Math.round(prediction.salaryRange.max * 0.7)
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Market Insights */}
                {pred.marketInsights && pred.marketInsights.length > 0 && (
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="font-medium mb-2">Market Insights</h3>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 flex items-center gap-1"
                                onClick={toggleExpanded}
                            >
                                {expanded ? (
                                    <>
                                        <span className="text-xs">Less</span>
                                        <ChevronUp className="h-4 w-4" />
                                    </>
                                ) : (
                                    <>
                                        <span className="text-xs">More</span>
                                        <ChevronDown className="h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </div>

                        <div className="space-y-2">
                            {pred.marketInsights.slice(0, expanded ? undefined : 2).map((insight, index) => (
                                <div key={index} className="flex items-start gap-2 text-sm">
                                    <div className={cn("mt-0.5", getImpactColor(insight.impact))}>
                                        {insight.impact === 'high' ? (
                                            <AlertCircle className="h-4 w-4" />
                                        ) : insight.impact === 'medium' ? (
                                            <Info className="h-4 w-4" />
                                        ) : (
                                            <CheckCircle2 className="h-4 w-4" />
                                        )}
                                    </div>
                                    <span>{insight.insight}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Reasoning */}
                {expanded && pred.reasoning && pred.reasoning.length > 0 && (
                    <div className="mt-4">
                        <Separator className="mb-3" />
                        <h3 className="font-medium mb-2">Analysis Reasoning</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            {pred.reasoning.map((reason, index) => (
                                <li key={index} className="flex items-start gap-2">
                                    <ArrowRight className="h-4 w-4 shrink-0 mt-0.5" />
                                    <span>{reason}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Source Information */}
                <div className="mt-4 text-xs text-muted-foreground flex items-center justify-between">
                    <div>
                        Source: {source === 'ai' ? 'AI-Powered Analysis' : 'Standard Prediction'}
                    </div>

                    {rateLimitStatus && (
                        <div>
                            API Calls: {rateLimitStatus.total - rateLimitStatus.remaining}/{rateLimitStatus.total}
                        </div>
                    )}
                </div>
            </>
        )
    }
}