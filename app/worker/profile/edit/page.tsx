'use client'

import { MultiStepFormProvider } from '@/components/worker-profile-form/multi-step-form-context'
import { WorkerProfileMultiStepForm } from '@/components/worker-profile-form/worker-profile-multi-step-form'

export default function WorkerProfileEditPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-2 text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Edit Your Worker Profile
          </h1>
          <p className="mb-8 text-center text-muted-foreground">
            Update your profile details below.
          </p>
          
          <MultiStepFormProvider>
            <WorkerProfileMultiStepForm />
          </MultiStepFormProvider>
        </div>
      </div>
    </div>
  )
}
