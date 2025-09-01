// Re-export types from schemas.ts for backward compatibility
export type {
  UserRole,
  EducationLevel,
  JobType,
  Availability,
  ApplicationStatus,
  JobStatus,
  AuthUser,
  Company,
  Worker,
  WorkerProfile,
  JobRequirement,
  Application,
  Shortlist,
  Admin,
  DashboardStats,
  NavItem,
  NavItemWithChildrenType as NavItemWithChildren,
  MainNavItem,
  SidebarNavItem,
  DashboardConfig,
  JobWithCompany,
  ApplicationWithWorker,
  ApplicationWithJob,
  ShortlistWithWorker,
  ShortlistWithJob,
} from './schemas'

// Re-export enhanced worker profile types
export type {
  AgeRange,
  Gender,
  CityTier,
  Language,
  EmploymentType,
  SkillLevel,
  Tool,
  JobPreferenceType,
  Resource,
  WorkMode,
  Location,
  EducationEntry,
  WorkExperienceEntry,
  SkillsAssessment,
  JobPreferences,
  EnhancedWorkerProfile,
  // New profile insights types
  MarketCompatibility,
  SkillsAnalysis,
  ExperienceAnalysis,
  ProfileInsights,
  Goal,
  SkillDevelopment,
  CareerPath,
  GrowthPlan,
  DemandLevel,
  CareerProgression,
  Priority,
} from './schemas'

// Re-export form step types
export type {
  PersonalInfoStepData,
  EducationStepData,
  ExperienceStepData,
  SkillsStepData,
  PreferencesStepData,
  DocumentsStepData,
} from './schemas'

// Re-export form types for use in components
export type {
  LoginFormData,
  SignupFormData,
  CompanySignupFormData,
  WorkerProfileFormData,
  WorkerProfileFormInput,
  JobPostingFormData,
} from './schemas' 