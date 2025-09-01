import { z } from 'zod'

// Base schemas for reusable patterns
export const emailSchema = z.string().email('Please enter a valid email address')
export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')

export const phoneSchema = z.string()
  .min(10, 'Phone number must be at least 10 digits')
  .regex(/^\+?[\d\s-()]+$/, 'Please enter a valid phone number')

export const urlSchema = z.string()
  .url('Please enter a valid URL')
  .or(z.string().regex(/^https?:\/\/.+/, 'URL must start with http:// or https://'))

// Enum schemas
export const userRoleSchema = z.enum(['company', 'worker', 'admin'])
export const educationLevelSchema = z.enum(['high-school', 'diploma', 'bachelors', 'masters', 'phd'])
export const jobTypeSchema = z.enum(['full-time', 'part-time', 'contract', 'internship'])
export const availabilitySchema = z.enum(['immediate', '2-weeks', '1-month', 'not-available'])
export const applicationStatusSchema = z.enum(['applied', 'viewed', 'shortlisted', 'rejected', 'hired'])
export const jobStatusSchema = z.enum(['active', 'paused', 'closed'])

// Enhanced worker profile enum schemas
export const ageRangeSchema = z.enum(['under-18', '18-25', '26-35', '36-45', '46-55', 'above-55'])
export const genderSchema = z.enum(['male', 'female', 'other'])
export const cityTierSchema = z.enum(['tier-1', 'tier-2', 'tier-3'])
export const languageSchema = z.enum(['english', 'hindi', 'punjabi', 'marathi', 'tamil', 'telugu', 'malayalam', 'kannada', 'gujarati', 'bengali'])
export const employmentTypeSchema = z.enum(['full-time', 'part-time', 'contract', 'internship'])
export const skillLevelSchema = z.enum(['dont-know', 'learned-practiced', 'used-in-job'])
export const toolSchema = z.enum([
  'excel-google-sheets', 'word-google-docs', 'gmail-outlook', 'google-calendar',
  'google-forms', 'tally-quickbooks', 'gst-portal', 'canva', 'meta-google-ads',
  'salesforce-hubspot', 'freshdesk-zendesk', 'teamviewer-anydesk', 'trello-asana',
  'zoom-google-meet'
])
export const jobPreferenceTypeSchema = z.enum(['sales', 'hr', 'data-entry', 'customer-care', 'bpo', 'computer-operator', 'it', 'anything'])
export const resourceSchema = z.enum(['driving-license', '2-wheeler', 'smartphone', 'laptop-computer'])
export const workModeSchema = z.enum(['on-site', 'remote', 'no-preference'])
export const demandLevelSchema = z.enum(['high', 'medium', 'low'])
export const careerProgressionSchema = z.enum(['ascending', 'stable', 'transitioning'])
export const prioritySchema = z.enum(['high', 'medium', 'low'])

// User and Auth schemas
export const authUserSchema = z.object({
  id: z.string(),
  email: emailSchema,
  role: userRoleSchema,
})

export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
})

export const signupFormSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Company schemas
export const companySchema = z.object({
  id: z.string(),
  companyName: z.string().min(1, 'Company name is required'),
  website: urlSchema,
  contactName: z.string().min(1, 'Contact name is required'),
  whatsappNumber: phoneSchema,
  role: z.string().min(1, 'Role is required'),
  requirements: z.string().optional(),
  workersNeeded: z.number().int().positive().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const companySignupFormSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  companyName: z.string().min(1, 'Company name is required'),
  website: urlSchema,
  contactName: z.string().min(1, 'Contact name is required'),
  whatsappNumber: phoneSchema,
  role: z.string().min(1, 'Role is required'),
  requirements: z.string().optional(),
  workersNeeded: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Worker schemas
export const workerProfileSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  phoneNumber: phoneSchema,
  location: z.string().min(1, 'Location is required'),
  skills: z.array(z.string()).min(1, 'At least one skill is required'),
  experience: z.number().int().min(0, 'Experience cannot be negative'),
  education: educationLevelSchema.optional(),
  bio: z.string().optional(),
  portfolio: urlSchema.optional().or(z.literal('')),
  availability: availabilitySchema,
  salaryExpectation: z.number().positive().optional(),
  employabilityScore: z.number().min(0).max(100).optional(),
  completedProfile: z.boolean().optional(),
})

// This will be defined after enhancedWorkerProfileSchema

export const workerProfileFormSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  phoneNumber: phoneSchema,
  location: z.string().min(1, 'Location is required'),
  skills: z.string().min(1, 'Skills are required').transform((val) => 
    val.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0)
  ),
  experience: z.string().min(1, 'Experience is required').transform((val) => {
    const num = parseInt(val, 10)
    if (isNaN(num) || num < 0) throw new Error('Experience must be a valid number')
    return num
  }),
  education: z.union([educationLevelSchema, z.literal('')]).optional().transform((val) => val === '' ? undefined : val),
  bio: z.string().optional(),
  portfolio: z.string().optional().refine((val) => {
    if (!val || val === '') return true
    return z.string().url().safeParse(val).success
  }, 'Please enter a valid URL'),
  availability: availabilitySchema,
  salaryExpectation: z.string().optional().transform((val) => {
    if (!val || val.trim() === '') return undefined
    const num = parseInt(val, 10)
    return isNaN(num) ? undefined : num
  }),
})

// Enhanced Worker Profile Schemas
export const locationSchema = z.object({
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  tier: cityTierSchema
})

export const educationEntrySchema = z.object({
  qualification: z.string().min(1, 'Qualification is required'),
  fieldOfStudy: z.string().min(1, 'Field of study is required'),
  instituteName: z.string().min(1, 'Institute name is required'),
  instituteLocation: z.string().min(1, 'Institute location is required'),
  yearOfPassing: z.number().int().min(1950, 'Year must be valid').max(new Date().getFullYear() + 5, 'Year cannot be too far in the future')
})

export const workExperienceEntrySchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  jobRole: z.string().min(1, 'Job role is required'),
  responsibilities: z.string().min(1, 'Responsibilities are required'),
  employmentType: employmentTypeSchema,
  location: z.string().min(1, 'Location is required'),
  salary: z.number().positive().optional(),
  startDate: z.date(),
  endDate: z.date().optional(),
  isCurrentJob: z.boolean().default(false)
}).refine((data) => {
  if (!data.isCurrentJob && !data.endDate) {
    return false
  }
  if (data.endDate && data.startDate > data.endDate) {
    return false
  }
  return true
}, {
  message: 'End date must be after start date, or mark as current job',
  path: ['endDate']
})

export const skillsAssessmentSchema = z.object({
  dataEntryTools: skillLevelSchema,
  customerHandling: skillLevelSchema,
  salesFollowups: skillLevelSchema,
  hrHiringSupport: skillLevelSchema,
  officeAdminTasks: skillLevelSchema,
  billingAccounts: skillLevelSchema,
  socialMediaWork: skillLevelSchema,
  techSupportHelp: skillLevelSchema
})

export const jobPreferencesSchema = z.object({
  preferredCity: z.string().min(1, 'Preferred city is required'),
  startDate: z.date().min(new Date(), 'Start date cannot be in the past'),
  jobType: jobPreferenceTypeSchema.or(z.string().min(1, 'Job type is required')),
  availableResources: z.array(resourceSchema),
  workMode: workModeSchema
})

// Profile Insights and Growth Plan schemas
export const marketCompatibilitySchema = z.object({
  preferredLocation: z.string(),
  demandLevel: demandLevelSchema,
  competitionLevel: demandLevelSchema
})

export const skillsAnalysisSchema = z.object({
  strongSkills: z.array(z.string()),
  developingSkills: z.array(z.string()),
  recommendedSkills: z.array(z.string())
})

export const experienceAnalysisSchema = z.object({
  totalExperience: z.number().min(0),
  relevantExperience: z.number().min(0),
  careerProgression: careerProgressionSchema
})

export const profileInsightsSchema = z.object({
  employabilityScore: z.number().min(0).max(100),
  strengthAreas: z.array(z.string()),
  improvementAreas: z.array(z.string()),
  marketCompatibility: marketCompatibilitySchema,
  skillsAnalysis: skillsAnalysisSchema,
  experienceAnalysis: experienceAnalysisSchema,
  bestFitRole: z.string().optional(),
  scoreTier: z.string().optional(),
  attritionRisk: z.string().optional(),
  overview: z.string().optional(),
})

export const goalSchema = z.object({
  goal: z.string(),
  timeframe: z.string(),
  actionSteps: z.array(z.string()),
  priority: prioritySchema
})

export const skillDevelopmentSchema = z.object({
  skill: z.string(),
  currentLevel: z.string(),
  targetLevel: z.string(),
  resources: z.array(z.string()),
  timeline: z.string()
})

export const careerPathSchema = z.object({
  currentRole: z.string(),
  nextRole: z.string(),
  futureRoles: z.array(z.string()),
  requiredSkills: z.array(z.string())
})

export const growthPlanSchema = z.object({
  shortTermGoals: z.array(goalSchema),
  longTermGoals: z.array(goalSchema),
  skillDevelopment: z.array(skillDevelopmentSchema),
  careerPath: careerPathSchema
})

export const enhancedWorkerProfileSchema = z.object({
  // Personal Information
  fullName: z.string().min(1, 'Full name is required'),
  whatsappNumber: phoneSchema,
  age: ageRangeSchema,
  gender: genderSchema.or(z.string().min(1, 'Gender is required')),
  location: locationSchema,
  languages: z.array(languageSchema).min(1, 'At least one language is required'),
  
  // Education (up to 3 qualifications)
  education: z.array(educationEntrySchema).max(3, 'Maximum 3 education entries allowed').min(1, 'At least one education entry is required'),
  
  // Work Experience (up to 3 positions)
  workExperience: z.array(workExperienceEntrySchema).max(3, 'Maximum 3 work experience entries allowed').optional(),
  
  // Skills Assessment
  skillsAssessment: skillsAssessmentSchema,
  
  // Tools Proficiency
  toolsProficiency: z.array(toolSchema),
  
  // Job Preferences
  jobPreferences: jobPreferencesSchema,
  
  // Documents
  linkedinProfile: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  resumeUrl: z.string().optional(),
  additionalInfo: z.string().optional(),
  
  // Consent and Metadata
  dataConsent: z.boolean().refine(val => val === true, 'Data consent is required'),
  completedAt: z.date().optional(),
  employabilityScore: z.number().min(0).max(100).optional(),
  profileInsights: profileInsightsSchema.optional(),
  growthPlan: growthPlanSchema.optional()
})

// Form step validation schemas
export const personalInfoStepSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  whatsappNumber: phoneSchema,
  age: ageRangeSchema,
  gender: genderSchema.or(z.string().min(1, 'Gender is required')),
  location: locationSchema,
  languages: z.array(languageSchema).min(1, 'At least one language is required')
})

export const educationStepSchema = z.object({
  education: z.array(educationEntrySchema).max(3, 'Maximum 3 education entries allowed').min(1, 'At least one education entry is required')
})

export const experienceStepSchema = z.object({
  workExperience: z.array(workExperienceEntrySchema).max(3, 'Maximum 3 work experience entries allowed').optional()
})

export const skillsStepSchema = z.object({
  skillsAssessment: skillsAssessmentSchema,
  toolsProficiency: z.array(toolSchema)
})

export const preferencesStepSchema = z.object({
  jobPreferences: jobPreferencesSchema
})

export const documentsStepSchema = z.object({
  linkedinProfile: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  resumeUrl: z.string().optional(),
  additionalInfo: z.string().optional(),
  dataConsent: z.boolean().refine(val => val === true, 'Data consent is required')
})

// Updated Worker schema with enhanced profile support
export const workerSchema = z.object({
  id: z.string(),
  email: emailSchema,
  profile: workerProfileSchema.optional(),
  enhancedProfile: enhancedWorkerProfileSchema.optional(),
  employabilityScore: z.number().min(0).max(100).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

// Job schemas
export const jobRequirementSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  title: z.string().min(1, 'Job title is required'),
  description: z.string().min(1, 'Job description is required'),
  location: z.string().min(1, 'Location is required'),
  type: jobTypeSchema,
  salary: z.object({
    min: z.number().positive(),
    max: z.number().positive(),
    currency: z.string().default('USD'),
  }).optional(),
  requiredSkills: z.array(z.string()).min(1, 'At least one skill is required'),
  experience: z.number().int().min(0, 'Experience cannot be negative'),
  education: educationLevelSchema,
  workersNeeded: z.number().int().positive('Number of workers needed must be positive'),
  status: jobStatusSchema,
  applications: z.number().int().min(0).optional(),
  matchedCandidates: z.number().int().min(0).optional(),
  shortlisted: z.number().int().min(0).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const jobPostingFormSchema = z.object({
  title: z.string().min(1, 'Job title is required'),
  description: z.string().min(1, 'Job description is required'),
  location: z.string().min(1, 'Location is required'),
  type: jobTypeSchema,
  salaryMin: z.string().optional().transform((val) => {
    if (!val || val.trim() === '') return undefined
    const num = parseInt(val, 10)
    return isNaN(num) ? undefined : num
  }),
  salaryMax: z.string().optional().transform((val) => {
    if (!val || val.trim() === '') return undefined
    const num = parseInt(val, 10)
    return isNaN(num) ? undefined : num
  }),
  currency: z.string().default('USD'),
  requiredSkills: z.array(z.string()).min(1, 'At least one skill is required'),
  experience: z.number().int().min(0, 'Experience cannot be negative'),
  education: educationLevelSchema,
  workersNeeded: z.number().int().positive('Number of workers needed must be positive'),
}).refine((data) => {
  if (data.salaryMin && data.salaryMax) {
    return data.salaryMin <= data.salaryMax
  }
  return true
}, {
  message: 'Minimum salary cannot be greater than maximum salary',
  path: ['salaryMax'],
})

// Application schemas
export const applicationSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  workerId: z.string(),
  companyId: z.string(),
  status: applicationStatusSchema,
  matchScore: z.number().min(0).max(100).optional(),
  appliedAt: z.date(),
  updatedAt: z.date(),
})

export const shortlistSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  workerId: z.string(),
  companyId: z.string(),
  addedAt: z.date(),
  notes: z.string().optional(),
})

// Admin schemas
export const adminSchema = z.object({
  id: z.string(),
  email: emailSchema,
  name: z.string().min(1, 'Name is required'),
  createdAt: z.date(),
  updatedAt: z.date(),
})

// Dashboard schemas
export const dashboardStatsSchema = z.object({
  activeJobs: z.number().int().min(0),
  totalJobs: z.number().int().min(0),
  totalApplications: z.number().int().min(0),
  totalMatchedCandidates: z.number().int().min(0),
  totalShortlisted: z.number().int().min(0),
  jobs: z.array(jobRequirementSchema),
});

// UI and navigation schemas
export const navItemSchema = z.object({
  title: z.string(),
  href: z.string(),
  disabled: z.boolean().optional(),
});

interface NavItemWithChildren extends z.infer<typeof navItemSchema> {
  items: NavItemWithChildren[];
}

export const navItemWithChildrenSchema: z.ZodType<NavItemWithChildren> = navItemSchema.extend({
  items: z.lazy(() => navItemWithChildrenSchema.array()),
}) as z.ZodType<NavItemWithChildren>;

export const mainNavItemSchema = navItemSchema;

export const sidebarNavItemSchema = navItemWithChildrenSchema;

export const dashboardConfigSchema = z.object({
  mainNav: z.array(mainNavItemSchema),
  sidebarNav: z.array(sidebarNavItemSchema),
});

// Combined schemas for relationships
export const jobWithCompanySchema = jobRequirementSchema.extend({
  company: companySchema,
});

export const applicationWithWorkerSchema = applicationSchema.extend({
  worker: workerSchema,
});

export const applicationWithJobSchema = applicationSchema.extend({
  job: jobRequirementSchema,
});

export const shortlistWithWorkerSchema = shortlistSchema.extend({
  worker: workerSchema,
});

export const shortlistWithJobSchema = shortlistSchema.extend({
  job: jobRequirementSchema,
});


// Type inference from schemas
export type UserRole = z.infer<typeof userRoleSchema>
export type EducationLevel = z.infer<typeof educationLevelSchema>
export type JobType = z.infer<typeof jobTypeSchema>
export type Availability = z.infer<typeof availabilitySchema>
export type ApplicationStatus = z.infer<typeof applicationStatusSchema>
export type JobStatus = z.infer<typeof jobStatusSchema>

// Enhanced worker profile types
export type AgeRange = z.infer<typeof ageRangeSchema>
export type Gender = z.infer<typeof genderSchema>
export type CityTier = z.infer<typeof cityTierSchema>
export type Language = z.infer<typeof languageSchema>
export type EmploymentType = z.infer<typeof employmentTypeSchema>
export type SkillLevel = z.infer<typeof skillLevelSchema>
export type Tool = z.infer<typeof toolSchema>
export type JobPreferenceType = z.infer<typeof jobPreferenceTypeSchema>
export type Resource = z.infer<typeof resourceSchema>
export type WorkMode = z.infer<typeof workModeSchema>
export type DemandLevel = z.infer<typeof demandLevelSchema>
export type CareerProgression = z.infer<typeof careerProgressionSchema>
export type Priority = z.infer<typeof prioritySchema>

export type Location = z.infer<typeof locationSchema>
export type EducationEntry = z.infer<typeof educationEntrySchema>
export type WorkExperienceEntry = z.infer<typeof workExperienceEntrySchema>
export type SkillsAssessment = z.infer<typeof skillsAssessmentSchema>
export type JobPreferences = z.infer<typeof jobPreferencesSchema>
export type MarketCompatibility = z.infer<typeof marketCompatibilitySchema>
export type SkillsAnalysis = z.infer<typeof skillsAnalysisSchema>
export type ExperienceAnalysis = z.infer<typeof experienceAnalysisSchema>
export type ProfileInsights = z.infer<typeof profileInsightsSchema>
export type Goal = z.infer<typeof goalSchema>
export type SkillDevelopment = z.infer<typeof skillDevelopmentSchema>
export type CareerPath = z.infer<typeof careerPathSchema>
export type GrowthPlan = z.infer<typeof growthPlanSchema>
export type EnhancedWorkerProfile = z.infer<typeof enhancedWorkerProfileSchema>

// Form step types
export type PersonalInfoStepData = z.infer<typeof personalInfoStepSchema>
export type EducationStepData = z.infer<typeof educationStepSchema>
export type ExperienceStepData = z.infer<typeof experienceStepSchema>
export type SkillsStepData = z.infer<typeof skillsStepSchema>
export type PreferencesStepData = z.infer<typeof preferencesStepSchema>
export type DocumentsStepData = z.infer<typeof documentsStepSchema>

export type AuthUser = z.infer<typeof authUserSchema>
export type LoginFormData = z.infer<typeof loginFormSchema>
export type SignupFormData = z.infer<typeof signupFormSchema>

export type Company = z.infer<typeof companySchema>
export type CompanySignupFormData = z.infer<typeof companySignupFormSchema>

export type Worker = z.infer<typeof workerSchema>
export type WorkerProfile = z.infer<typeof workerProfileSchema>
export type WorkerProfileFormData = z.infer<typeof workerProfileFormSchema>
export type WorkerProfileFormInput = z.input<typeof workerProfileFormSchema>

export type JobRequirement = z.infer<typeof jobRequirementSchema>
export type JobPostingFormData = z.infer<typeof jobPostingFormSchema>

export type Application = z.infer<typeof applicationSchema>
export type Shortlist = z.infer<typeof shortlistSchema>
export type Admin = z.infer<typeof adminSchema>
export type DashboardStats = z.infer<typeof dashboardStatsSchema> 

export type NavItem = z.infer<typeof navItemSchema>
export type NavItemWithChildrenType = z.infer<typeof navItemWithChildrenSchema>
export type MainNavItem = z.infer<typeof mainNavItemSchema>
export type SidebarNavItem = z.infer<typeof sidebarNavItemSchema>
export type DashboardConfig = z.infer<typeof dashboardConfigSchema>

export type JobWithCompany = z.infer<typeof jobWithCompanySchema>
export type ApplicationWithWorker = z.infer<typeof applicationWithWorkerSchema>
export type ApplicationWithJob = z.infer<typeof applicationWithJobSchema>
export type ShortlistWithWorker = z.infer<typeof shortlistWithWorkerSchema>
export type ShortlistWithJob = z.infer<typeof shortlistWithJobSchema> 