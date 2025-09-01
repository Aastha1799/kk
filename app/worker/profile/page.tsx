'use client'

import { useEffect, useState } from 'react'
import { MultiStepFormProvider } from '@/components/worker-profile-form/multi-step-form-context'
import { WorkerProfileMultiStepForm } from '@/components/worker-profile-form/worker-profile-multi-step-form'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { EnhancedWorkerProfile } from '@/lib/schemas'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

function WorkerProfileDisplay() {
  const [profileData, setProfileData] = useState<EnhancedWorkerProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true)
      try {
        // Simulate fetching data from an API
        const data = await new Promise<EnhancedWorkerProfile | null>((resolve) => {
          setTimeout(() => {
            const savedData = localStorage.getItem('simulated_worker_profile')
            resolve(savedData ? JSON.parse(savedData) : null)
          }, 500)
        })
        setProfileData(data)
      } catch (error) {
        console.error('Failed to fetch profile data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const renderSection = (title: string, data: unknown) => {
    if (!data || (Array.isArray(data) && data.length === 0)) {
      return null
    }

    return (
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-lg font-semibold">{title}</h4>
        </div>
        <div className="text-sm text-muted-foreground space-y-2">
          {Object.entries(data).map(([key, value]) => {
            if (key === 'location' && typeof value === 'object' && value !== null) {
              const location = value as { city?: string; state?: string; tier?: string };
              return (
                <p key={key}>
                  <strong>Location:</strong> {location.city}, {location.state} ({location.tier})
                </p>
              );
            }
            if (key === 'education' && Array.isArray(value)) {
              return (
                <div key={key}>
                  <strong>Education:</strong>
                  <div className="pl-4 space-y-2">
                    {value.map((edu: unknown, index: number) => (
                      <p key={index}>
                        {edu.qualification} in {edu.fieldOfStudy} from {edu.instituteName}, {edu.instituteLocation} ({edu.yearOfPassing})
                      </p>
                    ))}
                  </div>
                </div>
              );
            }
            if (key === 'workExperience' && Array.isArray(value)) {
              return (
                <div key={key}>
                  <strong>Work Experience:</strong>
                  <div className="pl-4 space-y-2">
                    {value.map((exp: unknown, index: number) => (
                      <p key={index}>
                        {exp.jobRole} at {exp.companyName} ({exp.employmentType}) from {new Date(exp.startDate).toLocaleDateString()} to {exp.isCurrentJob ? 'Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString() : 'N/A'}
                      </p>
                    ))}
                  </div>
                </div>
              );
            }
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              return (
                <div key={key}>
                  <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong>
                  <div className="pl-4">
                    {Object.entries(value).map(([subKey, subValue]) => (
                      <p key={subKey}>
                        {subKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: {String(subValue)}
                      </p>
                    ))}
                  </div>
                </div>
              );
            }
            if (Array.isArray(value)) {
              return (
                <p key={key}>
                  <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong> {value.join(', ')}
                </p>
              );
            }
            return (
              <p key={key}>
                <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong> {String(value)}
              </p>
            );
          })}
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!profileData || Object.keys(profileData).length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-2 text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Create Your Worker Profile
            </h1>
            <p className="mb-8 text-center text-muted-foreground">
              Complete your profile to get access to the best job opportunities.
            </p>
            
            <MultiStepFormProvider>
              <WorkerProfileMultiStepForm />
            </MultiStepFormProvider>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>Your Worker Profile</CardTitle>
              <CardDescription>
                This is your complete profile. You can edit it at any time.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderSection('Personal Information', {
                'Full Name': profileData.fullName,
                'Whatsapp Number': profileData.whatsappNumber,
                'Age': profileData.age,
                'Gender': profileData.gender,
                'Location': profileData.location,
                'Languages': profileData.languages,
              })}
              
              <Separator className="my-4" />
              
              {renderSection('Education', profileData.education)}
              
              <Separator className="my-4" />

              {renderSection('Work Experience', profileData.workExperience)}

              <Separator className="my-4" />

              {renderSection('Skills Assessment', profileData.skillsAssessment)}
              
              <Separator className="my-4" />

              {renderSection('Tools Proficiency', { tools: profileData.toolsProficiency })}

              <Separator className="my-4" />

              {renderSection('Job Preferences', profileData.jobPreferences)}

              <Separator className="my-4" />

              {renderSection('Documents & Consent', {
                'Linkedin Profile': profileData.linkedinProfile,
                'Resume Url': profileData.resumeUrl,
                'Additional Info': profileData.additionalInfo,
                'Data Consent': profileData.dataConsent,
              })}

              <div className="mt-6 flex justify-end">
                <Button onClick={() => router.push('/worker/profile/edit')}>Edit Profile</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function WorkerProfilePage() {
  return <WorkerProfileDisplay />
}
