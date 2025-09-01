'use client'

import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMultiStepForm } from './multi-step-form-context'
import { PersonalInfoStep } from './steps/personal-info-step'
import { EducationStep } from './steps/education-step'
import { ExperienceStep } from './steps/experience-step'
import { SkillsStep } from './steps/skills-step'
import { PreferencesStep } from './steps/preferences-step'
import { DocumentsStep } from './steps/documents-step'
import { ReviewStep } from './steps/review-step'
import { enhancedWorkerProfileSchema, EnhancedWorkerProfile } from '@/lib/schemas'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

// Mock data for testing
const mockWorkerProfileData: EnhancedWorkerProfile = {
  fullName: "John Doe",
  whatsappNumber: "+919876543210",
  age: "26-35",
  gender: "male",
  location: {
    city: "Mumbai",
    state: "Maharashtra",
    tier: "tier-1",
  },
  languages: ["english", "hindi"],
  education: [
    {
      qualification: "B.Tech",
      fieldOfStudy: "Computer Science",
      instituteName: "IIT Bombay",
      instituteLocation: "Mumbai",
      yearOfPassing: 2015,
    },
  ],
  workExperience: [
    {
      companyName: "Tech Solutions Inc.",
      jobRole: "Software Engineer",
      responsibilities: "Developed and maintained web applications.",
      employmentType: "full-time",
      location: "Bangalore",
      salary: 800000,
      startDate: new Date("2015-07-01"),
      endDate: new Date("2020-06-30"),
      isCurrentJob: false,
    },
    {
      companyName: "Global Innovations",
      jobRole: "Senior Software Engineer",
      responsibilities: "Led a team in developing new features.",
      employmentType: "full-time",
      location: "Pune",
      salary: 1200000,
      startDate: new Date("2020-07-01"),
      isCurrentJob: true,
    },
  ],
  skillsAssessment: {
    dataEntryTools: "used-in-job",
    customerHandling: "learned-practiced",
    salesFollowups: "dont-know",
    hrHiringSupport: "learned-practiced",
    officeAdminTasks: "used-in-job",
    billingAccounts: "dont-know",
    socialMediaWork: "learned-practiced",
    techSupportHelp: "used-in-job",
  },
  toolsProficiency: ["excel-google-sheets", "gmail-outlook", "zoom-google-meet"],
  jobPreferences: {
    preferredCity: "Mumbai",
    startDate: new Date(),
    jobType: "full-time",
    availableResources: ["smartphone", "laptop-computer"],
    workMode: "on-site",
  },
  linkedinProfile: "https://www.linkedin.com/in/johndoe",
  additionalInfo: "Looking for challenging roles.",
  dataConsent: true,
  completedAt: new Date(),
  employabilityScore: 85,
  profileInsights: {
    employabilityScore: 85,
    strengthAreas: ["Software Development", "Team Leadership"],
    improvementAreas: ["Sales", "Billing"],
    marketCompatibility: {
      preferredLocation: "Mumbai",
      demandLevel: "high",
      competitionLevel: "medium",
    },
    skillsAnalysis: {
      strongSkills: ["JavaScript", "React", "Node.js"],
      developingSkills: ["Python", "AWS"],
      recommendedSkills: ["Machine Learning", "Cloud Security"],
    },
    experienceAnalysis: {
      totalExperience: 10,
      relevantExperience: 8,
      careerProgression: "ascending",
    },
  },
  growthPlan: {
    shortTermGoals: [
      {
        goal: "Learn Python",
        timeframe: "3 months",
        actionSteps: ["Complete online course", "Build a small project"],
        priority: "high",
      },
    ],
    longTermGoals: [
      {
        goal: "Become a Tech Lead",
        timeframe: "2 years",
        actionSteps: ["Mentor junior developers", "Lead a major project"],
        priority: "high",
      },
    ],
    skillDevelopment: [
      {
        skill: "Python",
        currentLevel: "beginner",
        targetLevel: "intermediate",
        resources: ["Coursera Python course", "Python documentation"],
        timeline: "3 months",
      },
    ],
    careerPath: {
      currentRole: "Senior Software Engineer",
      nextRole: "Tech Lead",
      futureRoles: ["Engineering Manager", "Staff Engineer"],
      requiredSkills: ["Leadership", "System Design"],
    },
  },
};

export function WorkerProfileMultiStepForm() {
  const { formData, updateFormData, submitForm, isSubmitting, error } = useMultiStepForm()

  const methods = useForm<EnhancedWorkerProfile>({
    resolver: zodResolver(enhancedWorkerProfileSchema),
    defaultValues: formData,
  })

  // Update form data in context whenever form values change
  // This ensures formData in context is always up-to-date for review step
  methods.watch(data => {
    // Only update if data is valid and complete enough
    if (data && typeof data === 'object') {
      updateFormData(data as Partial<EnhancedWorkerProfile>)
    }
  })

  const handleFormSubmit = async (data: unknown) => {
    updateFormData(data) // Ensure latest data is in context before submission
    await submitForm()
  }

  const handleFillMockData = () => {
    methods.reset(mockWorkerProfileData);
    updateFormData(mockWorkerProfileData);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(handleFormSubmit)} className="space-y-8">
            <div className="flex justify-end mb-4">
              <Button type="button" variant="outline" onClick={handleFillMockData}>
                Fill with Mock Data
              </Button>
            </div>
            <div className="space-y-6">
              <PersonalInfoStep />
              <EducationStep />
              <ExperienceStep />
              <SkillsStep />
              <PreferencesStep />
              <DocumentsStep />
              <ReviewStep />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Submitting...' : 'Submit Full Profile'}
            </Button>
            {error && <p className="text-red-500 text-sm mt-2">Error: {error}</p>}
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  )
}
