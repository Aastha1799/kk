'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { LocationSelector } from './location-selector'
import { AISlabPredictor } from './ai-slab-predictor'
import { LocationData } from '@/lib/indian-cities-service'
import { AISlabPrediction, JobParameters } from '@/lib/salary-slab-service'
import { cn } from '@/lib/utils'

export function AISlabPredictorDemo() {
  const [jobData, setJobData] = useState<JobParameters>({
    title: 'Software Engineer',
    skills: ['JavaScript', 'React', 'TypeScript'],
    experience: 3,
    location: null,
    education: "Bachelor's Degree"
  })
  
  const [prediction, setPrediction] = useState<AISlabPrediction | null>(null)
  const [predictionSource, setPredictionSource] = useState<'ai' | 'fallback' | null>(null)
  const [showComparison, setShowComparison] = useState(true)
  const [showTierComparison, setShowTierComparison] = useState(false)
  const [originalLocation, setOriginalLocation] = useState<LocationData | null>(null)

  // Effect to store original location when it changes
  useEffect(() => {
    if (jobData.location && (!originalLocation || originalLocation.city !== jobData.location.city)) {
      setOriginalLocation(jobData.location)
    }
  }, [jobData.location, originalLocation])

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setJobData(prev => ({ ...prev, title: e.target.value }))
  }

  const handleExperienceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0
    setJobData(prev => ({ ...prev, experience: value }))
  }

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skills = e.target.value.split(',').map(skill => skill.trim()).filter(Boolean)
    setJobData(prev => ({ ...prev, skills }))
  }

  const handleLocationChange = (location: LocationData | null) => {
    setJobData(prev => ({ ...prev, location }))
    setOriginalLocation(location)
  }

  const handlePredictionUpdate = (prediction: AISlabPrediction, source: 'ai' | 'fallback') => {
    setPrediction(prediction)
    setPredictionSource(source)
  }

  const toggleComparison = () => {
    setShowComparison(!showComparison)
  }
  
  const toggleTierComparison = () => {
    setShowTierComparison(!showTierComparison)
  }
  
  // Change location tier to see how it affects predictions
  const changeTier = (tier: 'tier-1' | 'tier-2' | 'tier-3') => {
    if (!originalLocation) return
    
    // Create a new location with the selected tier
    const newLocation = {
      ...originalLocation,
      tier
    }
    
    setJobData(prev => ({ ...prev, location: newLocation }))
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

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Salary Slab Predictor Demo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Job Parameters Form */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="job-title">Job Title</Label>
                <Input
                  id="job-title"
                  value={jobData.title}
                  onChange={handleTitleChange}
                  placeholder="e.g. Software Engineer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">Experience (Years)</Label>
                <Input
                  id="experience"
                  type="number"
                  min={0}
                  max={30}
                  value={jobData.experience}
                  onChange={handleExperienceChange}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="skills">Skills (comma separated)</Label>
              <Input
                id="skills"
                value={jobData.skills.join(', ')}
                onChange={handleSkillsChange}
                placeholder="e.g. JavaScript, React, Node.js"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <LocationSelector
                value={jobData.location}
                onChange={handleLocationChange}
                placeholder="Search for a city..."
                showTierFilter={true}
              />
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleTierComparison}
                  className="mr-2"
                >
                  {showTierComparison ? 'Hide Tier Comparison' : 'Show Tier Comparison'}
                </Button>
              </div>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleComparison}
                >
                  {showComparison ? 'Hide AI/Standard Comparison' : 'Show AI/Standard Comparison'}
                </Button>
              </div>
            </div>
            
            {/* Tier Comparison Controls */}
            {showTierComparison && originalLocation && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-sm font-medium mb-2">Compare Salary by Location Tier</div>
                <div className="text-xs text-muted-foreground mb-3">
                  See how salary recommendations change based on the city tier classification
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={jobData.location?.tier === 'tier-1' ? "default" : "outline"}
                    size="sm"
                    className={jobData.location?.tier === 'tier-1' ? getTierBadgeColor('tier-1') : ""}
                    onClick={() => changeTier('tier-1')}
                  >
                    Tier 1
                  </Button>
                  <Button
                    variant={jobData.location?.tier === 'tier-2' ? "default" : "outline"}
                    size="sm"
                    className={jobData.location?.tier === 'tier-2' ? getTierBadgeColor('tier-2') : ""}
                    onClick={() => changeTier('tier-2')}
                  >
                    Tier 2
                  </Button>
                  <Button
                    variant={jobData.location?.tier === 'tier-3' ? "default" : "outline"}
                    size="sm"
                    className={jobData.location?.tier === 'tier-3' ? getTierBadgeColor('tier-3') : ""}
                    onClick={() => changeTier('tier-3')}
                  >
                    Tier 3
                  </Button>
                </div>
                {originalLocation.tier !== jobData.location?.tier && (
                  <div className="mt-2 text-xs">
                    <Badge variant="outline" className={getTierBadgeColor(jobData.location?.tier || 'tier-1')}>
                      {getTierDisplayName(jobData.location?.tier || 'tier-1')}
                    </Badge>
                    <span className="mx-1">simulation for</span>
                    <span className="font-medium">{originalLocation.city}, {originalLocation.state}</span>
                    <span className="ml-1">(originally {getTierDisplayName(originalLocation.tier)})</span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <Separator />
          
          {/* AI Slab Predictor */}
          {jobData.location ? (
            <AISlabPredictor
              jobData={jobData}
              onPredictionUpdate={handlePredictionUpdate}
              showComparison={showComparison}
            />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Please select a location to see salary predictions
            </div>
          )}
          
          {/* Prediction Details */}
          {prediction && (
            <div className="mt-6">
              <Separator className="mb-4" />
              <div className="text-sm font-medium mb-2">Prediction Details</div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-md">
                    <div className="text-xs text-muted-foreground">Prediction Source</div>
                    <div className="font-medium">
                      {predictionSource === 'ai' ? 'AI-Powered Analysis' : 'Standard Fallback'}
                    </div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-md">
                    <div className="text-xs text-muted-foreground">Confidence Score</div>
                    <div className="font-medium">
                      {Math.round(prediction.recommendedSlab.confidence * 100)}%
                    </div>
                  </div>
                </div>
                
                <div className="p-3 bg-muted/50 rounded-md">
                  <div className="text-xs text-muted-foreground">Salary Range</div>
                  <div className="font-medium">
                    ₹{(prediction.salaryRange.min / 100000).toFixed(1)} - ₹{(prediction.salaryRange.max / 100000).toFixed(1)} Lakhs
                  </div>
                  {jobData.location && (
                    <div className="text-xs text-muted-foreground mt-1 flex items-center">
                      <Badge 
                        variant="outline" 
                        className={cn("text-xs mr-1", getTierBadgeColor(jobData.location.tier))}
                      >
                        {getTierDisplayName(jobData.location.tier)}
                      </Badge>
                      adjusted for {jobData.location.city}
                    </div>
                  )}
                </div>
                
                {/* Tier Impact Information */}
                {jobData.location && originalLocation && originalLocation.tier !== jobData.location.tier && (
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-md">
                    <div className="text-xs font-medium text-blue-800 mb-1">Tier Adjustment Impact</div>
                    <div className="text-sm">
                      Moving from {getTierDisplayName(originalLocation.tier)} to {getTierDisplayName(jobData.location.tier)} 
                      {jobData.location.tier < originalLocation.tier 
                        ? ' increases ' 
                        : ' decreases '}
                      the salary range by approximately 
                      {jobData.location.tier === 'tier-1' && originalLocation.tier === 'tier-2' && '15%'}
                      {jobData.location.tier === 'tier-1' && originalLocation.tier === 'tier-3' && '30%'}
                      {jobData.location.tier === 'tier-2' && originalLocation.tier === 'tier-1' && '15%'}
                      {jobData.location.tier === 'tier-2' && originalLocation.tier === 'tier-3' && '15%'}
                      {jobData.location.tier === 'tier-3' && originalLocation.tier === 'tier-1' && '30%'}
                      {jobData.location.tier === 'tier-3' && originalLocation.tier === 'tier-2' && '15%'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="text-sm text-muted-foreground space-y-2">
        <p><strong>How to use:</strong></p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Enter job details including title, experience, and skills</li>
          <li>Select a location using the location selector</li>
          <li>The AI will analyze the job parameters and provide salary recommendations</li>
          <li>Toggle the comparison view to see both AI and standard predictions</li>
          <li>Note how the salary ranges adjust based on the location tier</li>
        </ul>
      </div>
    </div>
  )
}