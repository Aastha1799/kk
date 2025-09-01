'use client'

import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMultiStepForm } from './multi-step-form-context'
import { useEffect } from 'react'
import { z, ZodTypeDef } from 'zod'

interface FormStepProps<T extends z.ZodType<unknown, ZodTypeDef, unknown>> {
  children: React.ReactNode
  validationSchema: T
  onSubmit: (data: z.infer<T>) => void
}

export function FormStep<T extends z.ZodType<unknown, ZodTypeDef, unknown>>({ children, validationSchema, onSubmit }: FormStepProps<T>) {
  const { formData } = useMultiStepForm()
  
  const methods = useForm({
    resolver: zodResolver(validationSchema),
    defaultValues: formData,
  })

  // When the form data from context changes, reset the form with the new values
  useEffect(() => {
    methods.reset(formData)
  }, [formData, methods])

  const handleFormSubmit = (data: z.infer<T>) => {
    onSubmit(data)
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(handleFormSubmit)} className="space-y-8">
        <div className="space-y-6">
          {children}
        </div>
      </form>
    </FormProvider>
  )
}
