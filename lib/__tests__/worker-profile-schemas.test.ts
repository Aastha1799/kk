import { describe, it, expect } from 'vitest';
import {
  enhancedWorkerProfileSchema,
  personalInfoStepSchema,
  educationStepSchema,
  experienceStepSchema,
  skillsStepSchema,
  preferencesStepSchema,
  documentsStepSchema,
  profileInsightsSchema,
  growthPlanSchema,
} from '../schemas';

describe('Enhanced Worker Profile Schemas', () => {
  // Test data for validation
  const testData = {
    fullName: "Test User",
    whatsappNumber: "+919876543210",
    age: "26-35" as const,
    gender: "male" as const,
    location: {
      city: "Mumbai",
      state: "Maharashtra", 
      tier: "tier-1" as const
    },
    languages: ["english", "hindi"] as const[],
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
      employmentType: "full-time" as const,
      location: "Mumbai",
      salary: 50000,
      startDate: new Date(2020, 0, 1),
      endDate: new Date(2022, 0, 1),
      isCurrentJob: false
    }],
    skillsAssessment: {
      dataEntryTools: "used-in-job" as const,
      customerHandling: "learned-practiced" as const,
      salesFollowups: "dont-know" as const,
      hrHiringSupport: "learned-practiced" as const,
      officeAdminTasks: "used-in-job" as const,
      billingAccounts: "dont-know" as const,
      socialMediaWork: "learned-practiced" as const,
      techSupportHelp: "used-in-job" as const
    },
    toolsProficiency: ["excel-google-sheets", "word-google-docs"] as const[],
    jobPreferences: {
      preferredCity: "Mumbai",
      startDate: new Date(Date.now() + 86400000),
      jobType: "it" as const,
      availableResources: ["smartphone", "laptop-computer"] as const[],
      workMode: "remote" as const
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
      demandLevel: "high" as const,
      competitionLevel: "medium" as const
    },
    skillsAnalysis: {
      strongSkills: ["JavaScript", "React"],
      developingSkills: ["Node.js", "TypeScript"],
      recommendedSkills: ["AWS", "Docker"]
    },
    experienceAnalysis: {
      totalExperience: 3,
      relevantExperience: 2,
      careerProgression: "ascending" as const
    }
  };

  const growthPlan = {
    shortTermGoals: [{
      goal: "Learn TypeScript",
      timeframe: "3 months",
      actionSteps: ["Complete online course", "Build a small project"],
      priority: "high" as const
    }],
    longTermGoals: [{
      goal: "Become a Senior Developer",
      timeframe: "2 years",
      actionSteps: ["Take on leadership roles", "Mentor junior developers"],
      priority: "medium" as const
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

  it('should validate personal info step schema', () => {
    const personalInfo = {
      fullName: testData.fullName,
      whatsappNumber: testData.whatsappNumber,
      age: testData.age,
      gender: testData.gender,
      location: testData.location,
      languages: testData.languages
    };
    
    const result = personalInfoStepSchema.safeParse(personalInfo);
    expect(result.success).toBe(true);
  });

  it('should validate education step schema', () => {
    const education = {
      education: testData.education
    };
    
    const result = educationStepSchema.safeParse(education);
    expect(result.success).toBe(true);
  });

  it('should validate experience step schema', () => {
    const experience = {
      workExperience: testData.workExperience
    };
    
    const result = experienceStepSchema.safeParse(experience);
    expect(result.success).toBe(true);
  });

  it('should validate skills step schema', () => {
    const skills = {
      skillsAssessment: testData.skillsAssessment,
      toolsProficiency: testData.toolsProficiency
    };
    
    const result = skillsStepSchema.safeParse(skills);
    expect(result.success).toBe(true);
  });

  it('should validate preferences step schema', () => {
    const preferences = {
      jobPreferences: testData.jobPreferences
    };
    
    const result = preferencesStepSchema.safeParse(preferences);
    expect(result.success).toBe(true);
  });

  it('should validate documents step schema', () => {
    const documents = {
      linkedinProfile: testData.linkedinProfile,
      resumeUrl: testData.resumeUrl,
      dataConsent: testData.dataConsent
    };
    
    const result = documentsStepSchema.safeParse(documents);
    expect(result.success).toBe(true);
  });

  it('should validate profile insights schema', () => {
    const result = profileInsightsSchema.safeParse(profileInsights);
    expect(result.success).toBe(true);
  });

  it('should validate growth plan schema', () => {
    const result = growthPlanSchema.safeParse(growthPlan);
    expect(result.success).toBe(true);
  });

  it('should validate complete enhanced worker profile', () => {
    const completeProfile = {
      ...testData,
      profileInsights,
      growthPlan,
      completedAt: new Date()
    };
    
    const result = enhancedWorkerProfileSchema.safeParse(completeProfile);
    expect(result.success).toBe(true);
  });

  it('should reject invalid personal info', () => {
    const invalidPersonalInfo = {
      fullName: "",  // Empty name should fail
      whatsappNumber: "123", // Invalid phone number
      age: "26-35" as const,
      gender: "male" as const,
      location: {
        city: "Mumbai",
        state: "Maharashtra", 
        tier: "tier-1" as const
      },
      languages: [] // Empty languages array should fail
    };
    
    const result = personalInfoStepSchema.safeParse(invalidPersonalInfo);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });

  it('should reject invalid profile insights', () => {
    const invalidProfileInsights = {
      employabilityScore: 120, // Score above 100 should fail
      strengthAreas: ["Technical skills", "Communication"],
      improvementAreas: ["Leadership", "Project management"],
      marketCompatibility: {
        preferredLocation: "Mumbai",
        demandLevel: "invalid" as const, // Invalid demand level
        competitionLevel: "medium" as const
      },
      skillsAnalysis: {
        strongSkills: ["JavaScript", "React"],
        developingSkills: ["Node.js", "TypeScript"],
        recommendedSkills: ["AWS", "Docker"]
      },
      experienceAnalysis: {
        totalExperience: -1, // Negative experience should fail
        relevantExperience: 2,
        careerProgression: "ascending" as const
      }
    };
    
    const result = profileInsightsSchema.safeParse(invalidProfileInsights);
    expect(result.success).toBe(false);
  });
});