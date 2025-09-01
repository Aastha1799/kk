'use client'

import { useFormContext } from 'react-hook-form'
import { SkillsStepData, toolSchema } from '@/lib/schemas'
import { 
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const skillCategories = [
  { id: 'dataEntryTools', label: 'Data Entry & Tools' },
  { id: 'customerHandling', label: 'Customer Handling' },
  { id: 'salesFollowups', label: 'Sales & Follow-ups' },
  { id: 'hrHiringSupport', label: 'HR & Hiring Support' },
  { id: 'officeAdminTasks', label: 'Office Admin Tasks' },
  { id: 'billingAccounts', label: 'Billing & Accounts' },
  { id: 'socialMediaWork', label: 'Social Media Work' },
  { id: 'techSupportHelp', label: 'Tech Support Help' },
] as const

const skillLevelOptions = [
  { value: 'dont-know', label: "❌ Don't know" },
  { value: 'learned-practiced', label: "🟡 Learned or practiced" },
  { value: 'used-in-job', label: "🟢 Used in job/internship" },
]

const toolOptions = toolSchema.options

export function SkillsStep() {
  const form = useFormContext<SkillsStepData>()

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Skills Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {skillCategories.map(category => (
            <FormField
              key={category.id}
              control={form.control}
              name={`skillsAssessment.${category.id}`}
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>{category.label}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      {skillLevelOptions.map(option => (
                        <FormItem key={option.value} className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value={option.value} />
                          </FormControl>
                          <FormLabel className="font-normal">
                            {option.label}
                          </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tools Proficiency</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {toolOptions.map((tool) => (
              <FormField
                key={tool}
                control={form.control}
                name="toolsProficiency"
                render={({ field }) => {
                  return (
                    <FormItem
                      key={tool}
                      className="flex flex-row items-start space-x-3 space-y-0"
                    >
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes(tool)}
                          onCheckedChange={(checked) => {
                            return checked
                              ? field.onChange([...(field.value || []), tool])
                              : field.onChange(
                                  field.value?.filter(
                                    (value) => value !== tool
                                  )
                                )
                          }}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        {tool.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </FormLabel>
                    </FormItem>
                  )
                }}
              />
            ))}
          </div>
           <FormMessage>{form.formState.errors.toolsProficiency?.message}</FormMessage>
        </CardContent>
      </Card>
    </div>
  )
}
