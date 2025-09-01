'use client'

import { EnhancedWorkerProfile } from '@/lib/schemas'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Star, Briefcase, GraduationCap, User, MapPin, Languages } from 'lucide-react'

interface ProfileOverviewProps {
  profile: EnhancedWorkerProfile
}

export function ProfileOverview({ profile }: ProfileOverviewProps) {
  const getProfileCompleteness = () => {
    let score = 0
    if (profile.fullName) score += 10
    if (profile.education.length > 0) score += 10
    if (profile.workExperience && profile.workExperience.length > 0) score += 10
    if (profile.skillsAssessment) score += 10
    if (profile.toolsProficiency.length > 0) score += 10
    if (profile.jobPreferences) score += 10
    if (profile.linkedinProfile) score += 10
    if (profile.resumeUrl) score += 10
    if (profile.additionalInfo) score += 10
    if (profile.dataConsent) score += 10
    return score
  }

  const completeness = getProfileCompleteness()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center space-x-4">
          <User className="h-16 w-16 text-muted-foreground" />
          <div>
            <h2 className="text-2xl font-bold">{profile.fullName}</h2>
            <p className="text-muted-foreground">{profile.jobPreferences.jobType}</p>
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium">Profile Completeness</span>
            <span className="text-sm font-medium">{completeness}%</span>
          </div>
          <Progress value={completeness} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3">
            <Star className="h-5 w-5 text-yellow-500" />
            <span>Employability Score: <strong>{profile.employabilityScore || 'N/A'}</strong></span>
          </div>
          <div className="flex items-center space-x-3">
            <MapPin className="h-5 w-5 text-blue-500" />
            <span>{profile.location.city}, {profile.location.state}</span>
          </div>
          <div className="flex items-center space-x-3">
            <Languages className="h-5 w-5 text-green-500" />
            <span>{profile.languages.join(', ')}</span>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Top Skills</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(profile.skillsAssessment)
              .filter(([, level]) => level === 'used-in-job')
              .slice(0, 5)
              .map(([skill]) => (
                <Badge key={skill} variant="secondary">{skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Badge>
              ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Recent Experience</h3>
          {profile.workExperience && profile.workExperience.length > 0 ? (
            <div className="flex items-center space-x-3">
              <Briefcase className="h-5 w-5 text-purple-500" />
              <span>{profile.workExperience[0].jobRole} at {profile.workExperience[0].companyName}</span>
            </div>
          ) : (
            <p className="text-muted-foreground">No work experience added.</p>
          )}
        </div>

        <div>
          <h3 className="font-semibold mb-2">Highest Education</h3>
          <div className="flex items-center space-x-3">
            <GraduationCap className="h-5 w-5 text-indigo-500" />
            <span>{profile.education[0].qualification} in {profile.education[0].fieldOfStudy}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
