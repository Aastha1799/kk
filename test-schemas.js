const { 
  enhancedWorkerProfileSchema,
  personalInfoStepSchema,
  educationStepSchema,
  experienceStepSchema,
  skillsStepSchema,
  preferencesStepSchema,
  documentsStepSchema,
  profileInsightsSchema,
  growthPlanSchema
} = require('./lib/schemas');

console.log('✓ All schemas imported successfully');

// Test data for validation
const testData = {
  fullName: "Test User",
  whatsappNumber: "+919876543210",
  age: "26-35",
  gender: "male",
  location: {
    city: "Mumbai",
    state: "Maharashtra", 
    tier: "tier-1"
  },
  languages: ["english", "hindi"],
  education: [{
    qualification: "Bachelor's Degree",
    fieldOfStudy: "Computer Science",
    instituteName: "Test University",
    instituteLocation: "Mumbai, Maharashtra",
    yearOfPassing: 2020
  }],
  workExperience: [{
    companyName: "Test Company",
    jobRole: "Software Developer",
    responsibilities: "Developing web applications",
    employmentType: "full-time",
    location: "Mumbai",
    salary: 50000,
    startDate: new Date(2020, 0, 1),
    endDate: new Date(2022, 0, 1),
    isCurrentJob: false
  }],
  skillsAssessment: {
    dataEntryTools: "used-in-job",
    customerHandling: "learned-practiced",
    salesFollowups: "dont-know",
    hrHiringSupport: "learned-practiced",
    officeAdminTasks: "used-in-job",
    billingAccounts: "dont-know",
    socialMediaWork: "learned-practiced",
    techSupportHelp: "used-in-job"
  },
  toolsProficiency: ["excel-google-sheets", "word-google-docs"],
  jobPreferences: {
    preferredCity: "Mumbai",
    startDate: new Date(Date.now() + 86400000),
    jobType: "it",
    availableResources: ["smartphone", "laptop-computer"],
    workMode: "remote"
  },
  linkedinProfile: "https://linkedin.com/in/testuser",
  resumeUrl: "https://example.com/resume.pdf",
  dataConsent: true
};

const profileInsights = {
  employabilityScore: 85,
  strengthAreas: ["Technical skills", "Communication"],
  improvementAreas: ["Leadership", "Project management"],
  marketCompatibility: {
    preferredLocation: "Mumbai",
    demandLevel: "high",
    competitionLevel: "medium"
  },
  skillsAnalysis: {
    strongSkills: ["JavaScript", "React"],
    developingSkills: ["Node.js", "TypeScript"],
    recommendedSkills: ["AWS", "Docker"]
  },
  experienceAnalysis: {
    totalExperience: 3,
    relevantExperience: 2,
    careerProgression: "ascending"
  }
};

const growthPlan = {
  shortTermGoals: [{
    goal: "Learn TypeScript",
    timeframe: "3 months",
    actionSteps: ["Complete online course", "Build a small project"],
    priority: "high"
  }],
  longTermGoals: [{
    goal: "Become a Senior Developer",
    timeframe: "2 years",
    actionSteps: ["Take on leadership roles", "Mentor junior developers"],
    priority: "medium"
  }],
  skillDevelopment: [{
    skill: "TypeScript",
    currentLevel: "Beginner",
    targetLevel: "Advanced",
    resources: ["Online courses", "Documentation", "Practice projects"],
    timeline: "6 months"
  }],
  careerPath: {
    currentRole: "Junior Developer",
    nextRole: "Mid-level Developer",
    futureRoles: ["Senior Developer", "Tech Lead"],
    requiredSkills: ["TypeScript", "React", "Node.js", "AWS"]
  }
};

try {
  // Test personal info step
  const personalInfo = {
    fullName: testData.fullName,
    whatsappNumber: testData.whatsappNumber,
    age: testData.age,
    gender: testData.gender,
    location: testData.location,
    languages: testData.languages
  };
  personalInfoStepSchema.parse(personalInfo);
  console.log('✓ Personal info step validation passed');

  // Test education step
  const education = {
    education: testData.education
  };
  educationStepSchema.parse(education);
  console.log('✓ Education step validation passed');

  // Test experience step
  const experience = {
    workExperience: testData.workExperience
  };
  experienceStepSchema.parse(experience);
  console.log('✓ Experience step validation passed');

  // Test skills step
  const skills = {
    skillsAssessment: testData.skillsAssessment,
    toolsProficiency: testData.toolsProficiency
  };
  skillsStepSchema.parse(skills);
  console.log('✓ Skills step validation passed');

  // Test preferences step
  const preferences = {
    jobPreferences: testData.jobPreferences
  };
  preferencesStepSchema.parse(preferences);
  console.log('✓ Preferences step validation passed');

  // Test documents step
  const documents = {
    linkedinProfile: testData.linkedinProfile,
    resumeUrl: testData.resumeUrl,
    dataConsent: testData.dataConsent
  };
  documentsStepSchema.parse(documents);
  console.log('✓ Documents step validation passed');

  // Test profile insights schema
  profileInsightsSchema.parse(profileInsights);
  console.log('✓ Profile insights schema validation passed');

  // Test growth plan schema
  growthPlanSchema.parse(growthPlan);
  console.log('✓ Growth plan schema validation passed');

  // Test complete enhanced worker profile
  const completeProfile = {
    ...testData,
    profileInsights,
    growthPlan,
    completedAt: new Date()
  };
  enhancedWorkerProfileSchema.parse(completeProfile);
  console.log('✓ Complete enhanced worker profile validation passed');

  console.log('\n🎉 All enhanced worker profile schemas are working correctly!');
} catch (error) {
  console.error('❌ Schema validation failed:', error);
  process.exit(1);
}