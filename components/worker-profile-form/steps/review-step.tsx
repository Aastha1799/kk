'use client'

import { useMultiStepForm } from '../multi-step-form-context'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export function ReviewStep() {
  const { formData } = useMultiStepForm()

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

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>Review Your Profile</CardTitle>
          <CardDescription>
            Please review your information carefully before submitting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderSection('Personal Information', {
            'Full Name': formData.fullName,
            'Whatsapp Number': formData.whatsappNumber,
            'Age': formData.age,
            'Gender': formData.gender,
            'Location': formData.location?.displayName,
            'Languages': formData.languages?.join(', '),
          })}
          
          <Separator className="my-4" />
          
          {renderSection('Education', formData.education)}
          
          <Separator className="my-4" />

          {renderSection('Work Experience', formData.workExperience)}

          <Separator className="my-4" />

          {renderSection('Skills Assessment', formData.skillsAssessment)}
          
          <Separator className="my-4" />

          {renderSection('Tools Proficiency', { tools: formData.toolsProficiency?.join(', ') })}

          <Separator className="my-4" />

          {renderSection('Job Preferences', formData.jobPreferences)}

          <Separator className="my-4" />

          {renderSection('Documents & Consent', {
            'Linkedin Profile': formData.linkedinProfile,
            'Resume Url': formData.resumeUrl,
            'Additional Info': formData.additionalInfo,
            'Data Consent': formData.dataConsent,
          })}
        </CardContent>
      </Card>
    </div>
  )
}
