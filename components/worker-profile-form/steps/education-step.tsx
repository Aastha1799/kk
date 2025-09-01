'use client'

import { useFormContext, useFieldArray } from 'react-hook-form'
import { EducationStepData } from '@/lib/schemas'
import { 
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { PlusCircle, Trash2 } from 'lucide-react'


export function EducationStep() {
  const form = useFormContext<EducationStepData>()

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'education',
  })

  return (
      <div>
        {fields.map((field, index) => (
          <div key={field.id} className="space-y-6 rounded-lg border p-4 mb-6 relative">
            <h3 className="text-lg font-medium">Education #{index + 1}</h3>
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <FormField
                  control={form.control}
                  name={`education.${index}.qualification`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qualification</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Bachelor's Degree" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="sm:col-span-3">
                <FormField
                  control={form.control}
                  name={`education.${index}.fieldOfStudy`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Field of Study</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Computer Science" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="sm:col-span-4">
                <FormField
                  control={form.control}
                  name={`education.${index}.instituteName`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institute Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. University of Delhi" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="sm:col-span-2">
                <FormField
                  control={form.control}
                  name={`education.${index}.yearOfPassing`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year of Passing</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 2022" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || '')} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               <div className="sm:col-span-6">
                <FormField
                  control={form.control}
                  name={`education.${index}.instituteLocation`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institute Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Delhi, India" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {fields.length > 1 && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => remove(index)}
                className="absolute top-4 right-4"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove
              </Button>
            )}
          </div>
        ))}
        
        {fields.length < 3 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => append({ qualification: '', fieldOfStudy: '', instituteName: '', instituteLocation: '', yearOfPassing: new Date().getFullYear() })}
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            Add another qualification
          </Button>
        )}
      </div>
  )
}
