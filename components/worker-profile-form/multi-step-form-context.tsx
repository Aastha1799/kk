'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { EnhancedWorkerProfile, enhancedWorkerProfileSchema } from '@/lib/schemas'

import { getSchemaDefaultValues } from '@/lib/utils'
import { useRouter } from 'next/navigation'

// Define the context shape
interface MultiStepFormContextType {
  formData: Partial<EnhancedWorkerProfile>
  isSubmitting: boolean
  isLoading: boolean
  error: string | null
  updateFormData: (data: Partial<EnhancedWorkerProfile>) => void
  submitForm: () => Promise<void>
}

// Create the context
const MultiStepFormContext = createContext<MultiStepFormContextType | undefined>(undefined)

// Context provider component
export function MultiStepFormProvider({ children }: { children: React.ReactNode }) {
  const [formData, setFormData] = useState<Partial<EnhancedWorkerProfile>>(getSchemaDefaultValues(enhancedWorkerProfileSchema))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true) // New loading state
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // Simulate fetching existing data on mount
  useEffect(() => {
    const fetchExistingData = async () => {
      setIsLoading(true)
      try {
        // Simulate API call to fetch existing worker profile data
        // In a real app, this would be an actual fetch request to your backend
        const response = await new Promise<Partial<EnhancedWorkerProfile>>((resolve) => {
          setTimeout(() => {
            // Example of existing data (replace with actual fetched data)
            const existingData = localStorage.getItem('simulated_worker_profile');
            if (existingData) {
              resolve(JSON.parse(existingData));
            } else {
              resolve({}); // No existing data
            }
          }, 1000); // Simulate network delay
        });
        setFormData(prev => ({ ...prev, ...response }));
      } catch (err) {
        console.error('Failed to fetch existing profile data:', err);
        setError('Failed to load profile data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExistingData();
  }, []); // Run once on mount

  const updateFormData = (data: Partial<EnhancedWorkerProfile>) => {
    setFormData(prev => ({ ...prev, ...data }))
  }

  const submitForm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      // Validate the full form data
      const result = enhancedWorkerProfileSchema.safeParse(formData)
      if (!result.success) {
        throw new Error(`Form validation failed: ${result.error.message}`)
      }

      // Simulate API call to save worker profile data
      // In a real app, this would be an actual POST/PUT request to your backend
      console.log('Submitting form data:', result.data)
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate API call
      
      // Simulate saving to local storage for demonstration purposes
      localStorage.setItem('simulated_worker_profile', JSON.stringify(result.data));
      
      console.log('Form submitted successfully!')
      router.push('/worker/profile') // Redirect to worker profile page
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Form submission error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const value = {
    formData,
    isSubmitting,
    isLoading,
    error,
    updateFormData,
    submitForm,
  }

  return (
    <MultiStepFormContext.Provider value={value}>
      {children}
    </MultiStepFormContext.Provider>
  )
}

// Custom hook to use the context
export function useMultiStepForm() {
  const context = useContext(MultiStepFormContext)
  if (context === undefined) {
    throw new Error('useMultiStepForm must be used within a MultiStepFormProvider')
  }
  return context
}
