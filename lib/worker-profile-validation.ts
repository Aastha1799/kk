import { z } from 'zod';
import {
  enhancedWorkerProfileSchema,
  personalInfoStepSchema,
  educationStepSchema,
  experienceStepSchema,
  skillsStepSchema,
  preferencesStepSchema,
  documentsStepSchema,
  EnhancedWorkerProfile,
  PersonalInfoStepData,
  EducationStepData,
  ExperienceStepData,
  SkillsStepData,
  PreferencesStepData,
  DocumentsStepData,
} from './schemas';

/**
 * Validates the entire enhanced worker profile
 * @param profile The worker profile to validate
 * @returns Validation result with success/error status and data or error message
 */
export const validateEnhancedWorkerProfile = (
  profile: Partial<EnhancedWorkerProfile>
): { success: boolean; data?: EnhancedWorkerProfile; error?: z.ZodError } => {
  const result = enhancedWorkerProfileSchema.safeParse(profile);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Validates the personal information step of the worker profile form
 * @param data The personal information step data
 * @returns Validation result with success/error status and data or error message
 */
export const validatePersonalInfoStep = (
  data: Partial<PersonalInfoStepData>
): { success: boolean; data?: PersonalInfoStepData; error?: z.ZodError } => {
  const result = personalInfoStepSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Validates the education step of the worker profile form
 * @param data The education step data
 * @returns Validation result with success/error status and data or error message
 */
export const validateEducationStep = (
  data: Partial<EducationStepData>
): { success: boolean; data?: EducationStepData; error?: z.ZodError } => {
  const result = educationStepSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Validates the work experience step of the worker profile form
 * @param data The work experience step data
 * @returns Validation result with success/error status and data or error message
 */
export const validateExperienceStep = (
  data: Partial<ExperienceStepData>
): { success: boolean; data?: ExperienceStepData; error?: z.ZodError } => {
  const result = experienceStepSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Validates the skills assessment step of the worker profile form
 * @param data The skills assessment step data
 * @returns Validation result with success/error status and data or error message
 */
export const validateSkillsStep = (
  data: Partial<SkillsStepData>
): { success: boolean; data?: SkillsStepData; error?: z.ZodError } => {
  const result = skillsStepSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Validates the job preferences step of the worker profile form
 * @param data The job preferences step data
 * @returns Validation result with success/error status and data or error message
 */
export const validatePreferencesStep = (
  data: Partial<PreferencesStepData>
): { success: boolean; data?: PreferencesStepData; error?: z.ZodError } => {
  const result = preferencesStepSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Validates the documents and consent step of the worker profile form
 * @param data The documents and consent step data
 * @returns Validation result with success/error status and data or error message
 */
export const validateDocumentsStep = (
  data: Partial<DocumentsStepData>
): { success: boolean; data?: DocumentsStepData; error?: z.ZodError } => {
  const result = documentsStepSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
};

/**
 * Formats Zod validation errors into a user-friendly format
 * @param error The Zod validation error
 * @returns An object with field names as keys and error messages as values
 */
export const formatValidationErrors = (
  error: z.ZodError
): Record<string, string> => {
  const formattedErrors: Record<string, string> = {};
  
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    formattedErrors[path] = err.message;
  });
  
  return formattedErrors;
};

/**
 * Merges partial profile data from different form steps
 * @param existingProfile The existing profile data (if any)
 * @param newData The new data to merge
 * @returns The merged profile data
 */
export const mergeProfileData = (
  existingProfile: Partial<EnhancedWorkerProfile> = {},
  newData: Partial<EnhancedWorkerProfile>
): Partial<EnhancedWorkerProfile> => {
  return {
    ...existingProfile,
    ...newData,
  };
};