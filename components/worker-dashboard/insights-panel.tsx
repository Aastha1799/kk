'use client'

import { ProfileInsights } from '@/lib/schemas'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Lightbulb, TrendingUp, TrendingDown, Map, BarChart, Briefcase } from 'lucide-react'

interface InsightsPanelProps {
  insights: ProfileInsights
}

export function InsightsPanel({ insights }: InsightsPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="h-6 w-6 mr-2 text-yellow-500" />
          Employment Insights
        </CardTitle>
        <CardDescription>
          AI-powered analysis of your profile to help you understand your market position.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strength Areas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                Strength Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1">
                {insights.strengthAreas.map((area, i) => <li key={i}>{area}</li>)}
              </ul>
            </CardContent>
          </Card>

          {/* Improvement Areas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <TrendingDown className="h-5 w-5 mr-2 text-red-500" />
                Improvement Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1">
                {insights.improvementAreas.map((area, i) => <li key={i}>{area}</li>)}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Market Compatibility */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Map className="h-5 w-5 mr-2 text-blue-500" />
              Market Compatibility
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>Preferred Location: <strong>{insights.marketCompatibility.preferredLocation}</strong></p>
            <div className="flex space-x-4">
              <p>Demand Level: <Badge variant={insights.marketCompatibility.demandLevel === 'high' ? 'default' : 'secondary'}>{insights.marketCompatibility.demandLevel}</Badge></p>
              <p>Competition Level: <Badge variant={insights.marketCompatibility.competitionLevel === 'high' ? 'destructive' : 'secondary'}>{insights.marketCompatibility.competitionLevel}</Badge></p>
            </div>
          </CardContent>
        </Card>

        {/* Skills Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <BarChart className="h-5 w-5 mr-2 text-purple-500" />
              Skills Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold">Strong Skills</h4>
              <div className="flex flex-wrap gap-2 mt-1">
                {insights.skillsAnalysis.strongSkills.map((skill, i) => <Badge key={i}>{skill}</Badge>)}
              </div>
            </div>
            <div>
              <h4 className="font-semibold">Developing Skills</h4>
              <div className="flex flex-wrap gap-2 mt-1">
                {insights.skillsAnalysis.developingSkills.map((skill, i) => <Badge key={i} variant="outline">{skill}</Badge>)}
              </div>
            </div>
            <div>
              <h4 className="font-semibold">Recommended Skills</h4>
              <div className="flex flex-wrap gap-2 mt-1">
                {insights.skillsAnalysis.recommendedSkills.map((skill, i) => <Badge key={i} variant="secondary">{skill}</Badge>)}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Experience Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Briefcase className="h-5 w-5 mr-2 text-indigo-500" />
              Experience Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>Total Experience: <strong>{insights.experienceAnalysis.totalExperience.toFixed(1)} years</strong></p>
            <p>Relevant Experience: <strong>{insights.experienceAnalysis.relevantExperience.toFixed(1)} years</strong></p>
            <p>Career Progression: <Badge variant="outline">{insights.experienceAnalysis.careerProgression}</Badge></p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  )
}
