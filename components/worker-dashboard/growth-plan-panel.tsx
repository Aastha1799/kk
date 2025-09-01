'use client'

import { GrowthPlan } from '@/lib/schemas'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Rocket, Calendar, Target, Zap } from 'lucide-react'

interface GrowthPlanPanelProps {
  growthPlan: GrowthPlan
}

export function GrowthPlanPanel({ growthPlan }: GrowthPlanPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Rocket className="h-6 w-6 mr-2 text-blue-500" />
          Personalized Growth Plan
        </CardTitle>
        <CardDescription>
          Actionable steps to help you achieve your career goals.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue="short-term" className="w-full">
          {/* Short-term Goals */}
          <AccordionItem value="short-term">
            <AccordionTrigger>
              <div className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Short-term Goals (3-6 months)
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {growthPlan.shortTermGoals.map((goal, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <CardTitle className="text-md">{goal.goal}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc list-inside space-y-1">
                        {goal.actionSteps.map((step, j) => <li key={j}>{step}</li>)}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Long-term Goals */}
          <AccordionItem value="long-term">
            <AccordionTrigger>
              <div className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Long-term Goals (1-2 years)
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {growthPlan.longTermGoals.map((goal, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <CardTitle className="text-md">{goal.goal}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc list-inside space-y-1">
                        {goal.actionSteps.map((step, j) => <li key={j}>{step}</li>)}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Skill Development */}
          <AccordionItem value="skill-development">
            <AccordionTrigger>
              <div className="flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Skill Development
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {growthPlan.skillDevelopment.map((skill, i) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <h4 className="font-semibold">{skill.skill}</h4>
                    <p className="text-sm text-muted-foreground">
                      {skill.currentLevel} ➔ {skill.targetLevel} in {skill.timeline}
                    </p>
                    <div className="mt-2">
                      <h5 className="text-xs font-semibold">Resources:</h5>
                      <ul className="list-disc list-inside text-sm">
                        {skill.resources.map((res, j) => <li key={j}>{res}</li>)}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Career Path */}
          <AccordionItem value="career-path">
            <AccordionTrigger>
              <div className="flex items-center">
                <Rocket className="h-5 w-5 mr-2" />
                Career Path
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                <p><strong>Current Role:</strong> {growthPlan.careerPath.currentRole}</p>
                <p><strong>Next Role:</strong> {growthPlan.careerPath.nextRole}</p>
                <div>
                  <h4 className="font-semibold">Future Roles:</h4>
                  <ul className="list-disc list-inside">
                    {growthPlan.careerPath.futureRoles.map((role, i) => <li key={i}>{role}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold">Skills to acquire:</h4>
                  <ul className="list-disc list-inside">
                    {growthPlan.careerPath.requiredSkills.map((skill, i) => <li key={i}>{skill}</li>)}
                  </ul>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}
