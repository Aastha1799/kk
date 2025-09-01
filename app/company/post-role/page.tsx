'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../../contexts/auth-context'
import { getCompany, createJobRequirement } from '../../../lib/services'
import { JobRequirement } from '../../../lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Slider } from '@/components/ui/slider'
import { Plus, X, ArrowLeft, FileText, Send, Target, Users } from 'lucide-react'
import Link from 'next/link'
import { LocationSelector } from '@/components/location-selector'
import { LocationData } from '@/lib/indian-cities-service'
import { AISlabPredictor } from '@/components/ai-slab-predictor'
import { JobParameters } from '@/lib/salary-slab-service'

const PREDEFINED_SKILLS = [
  'Data Entry', 'MS Office', 'Excel', 'CRM', 'Customer Support', 'Telecalling',
  'Typing', 'Communication', 'Sales', 'Admin', 'Documentation', 'Reporting',
  'MIS', 'Analytics', 'Power BI', 'SQL', 'Tally', 'Accounting'
]

const EDUCATION_LEVELS = [
  { value: 'high-school', label: 'High School' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'bachelors', label: 'Bachelor\'s Degree' },
  { value: 'masters', label: 'Master\'s Degree' },
  { value: 'phd', label: 'PhD' }
]

// Slab prediction data
const SLAB_DATA = [
  {
    id: 'S1',
    name: 'Slab 1',
    incomeRange: { min: 8000, max: 12000 },
    scoreRange: { min: 0, max: 40 },
    experienceRange: { min: 0, max: 0.5 },
    description: 'Promoter / gig entry roles',
    industries: ['Logistics', 'Warehouse Ops', 'Basic Admin', 'Security Services'],
    roles: ['Delivery Agent', 'Helper', 'Facility Assistant', 'Warehouse Picker', 'Document Runner'],
    skills: ['Smartphone use', 'basic literacy', 'timekeeping', 'local navigation', 'manual entry'],
    education: ['Informal', 'Below 10th', 'No formal degree'],
    recruiterHint: 'Need a local candidate to support warehouse, no computer use, basic time discipline',
    color: 'bg-red-100 text-red-800'
  },
  {
    id: 'S2',
    name: 'Slab 2',
    incomeRange: { min: 13000, max: 18000 },
    scoreRange: { min: 41, max: 55 },
    experienceRange: { min: 0.5, max: 1.5 },
    description: 'Standard skilled junior',
    industries: ['FMCG Field Sales', 'Rural Credit', 'Service Centers', 'Clerical', 'Admin Support'],
    roles: ['Field Sales Agent', 'Data Entry Clerk', 'Computer Operator', 'Entry Admin Assistant'],
    skills: ['Excel (basic)', 'Tally', 'Android CRM', 'MS Word', 'data entry', 'typing 30+ WPM'],
    education: ['10th/12th Passed', 'ITI', 'Local Diploma', 'Basic IT Cert'],
    recruiterHint: 'Field coverage, ability to handle pressure, use of mobile for sales updates, document handling',
    color: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'S3',
    name: 'Slab 3',
    incomeRange: { min: 19000, max: 25000 },
    scoreRange: { min: 56, max: 65 },
    experienceRange: { min: 1, max: 2 },
    description: 'Skilled or incentive heavy',
    industries: ['MIS', 'Admin Ops', 'Finance Support', 'HR Backend', 'BPOs', 'Telecalling'],
    roles: ['MIS Analyst', 'Reporting Assistant', 'Document Controller', 'CRM Data Entry', 'Customer Support Executive'],
    skills: ['Excel (Pivot, VLOOKUP)', 'Email handling', 'CRM entries', 'PDF tools', 'Soft Skills'],
    education: ['B.Com / BA + Diploma in IT', 'Graduate', 'Office Tools Cert'],
    recruiterHint: 'Looking for operator with strong Excel and basic reporting, customer interaction via calls',
    color: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'S4',
    name: 'Slab 4',
    incomeRange: { min: 26000, max: 35000 },
    scoreRange: { min: 66, max: 75 },
    experienceRange: { min: 2, max: 3 },
    description: 'Junior lead / Sr exec',
    industries: ['Operations', 'MIS', 'Support Services', 'Customer Experience', 'Financial Services'],
    roles: ['Junior MIS Analyst', 'Process Coordinator', 'Admin Executive', 'Client Coordinator'],
    skills: ['MIS Reporting', 'VLOOKUP/PivotTables', 'Ticket Management Tools', 'intermediate SQL'],
    education: ['Graduate + Professional Certs', 'BBA / B.Com + MIS Advanced'],
    recruiterHint: 'MIS tracking, admin support, escalations, operations reporting, client-facing emails',
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'S5',
    name: 'Slab 5',
    incomeRange: { min: 36000, max: 50000 },
    scoreRange: { min: 76, max: 85 },
    experienceRange: { min: 2.5, max: 4 },
    description: 'Assistant manager',
    industries: ['Digital Marketing', 'Financial Ops', 'Human Resources', 'Quality Analysis'],
    roles: ['Digital Marketer', 'Recruitment Associate', 'Financial Analyst', 'Quality Auditor'],
    skills: ['Meta Ads', 'Advanced Excel', 'Canva', 'SQL Basics', 'ATS/HRMS', 'Financial Reporting'],
    education: ['Specialized UG (BBA/BCA)', 'Industry-recognized Certs'],
    recruiterHint: 'Digital campaigns, performance dashboards, report summaries, hiring lifecycle contribution',
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'S6',
    name: 'Slab 6',
    incomeRange: { min: 51000, max: 70000 },
    scoreRange: { min: 86, max: 93 },
    experienceRange: { min: 3, max: 5 },
    description: 'Manager',
    industries: ['Business Intelligence', 'Software Development', 'Automation Ops', 'Tech-Driven Ops'],
    roles: ['Python Developer', 'Power BI Analyst', 'Automation Specialist', 'Full Stack Support'],
    skills: ['Python Scripting', 'SQL Joins', 'API Use', 'Dashboard Tools', 'Automation Scripts'],
    education: ['STEM UG (Tier 1/2)', 'High-end Certifications', 'Coding Bootcamps'],
    recruiterHint: 'Advanced coding, data modeling, automated reports, integration testing, scalable solutions',
    color: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'S7',
    name: 'Slab 7',
    incomeRange: { min: 71000, max: 150000 },
    scoreRange: { min: 94, max: 100 },
    experienceRange: { min: 5, max: 15 },
    description: 'Senior manager / lead',
    industries: ['Leadership', 'Product Management', 'Strategic Planning', 'Growth & Business Ops'],
    roles: ['Business Manager', 'Strategic Head', 'Product Owner', 'Operations Lead'],
    skills: ['Strategic Roadmapping', 'Product Design', 'Advanced Analytics', 'Team Leadership Tools'],
    education: ['Tier 1/2 UG or PG', 'IIM/IIT/BITs/NIT', 'MBA', 'Global MOOCs'],
    recruiterHint: 'Product lifecycle control, cross-department decision-making, stakeholder reporting',
    color: 'bg-indigo-100 text-indigo-800'
  }
]

type FormData = Omit<JobRequirement, 'id' | 'companyId' | 'createdAt' | 'updatedAt' | 'applications' | 'matchedCandidates' | 'shortlisted'>;

export default function PostRolePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    location: '',
    type: 'full-time',
    requiredSkills: [],
    experience: 0,
    education: 'bachelors',
    workersNeeded: 1,
    status: 'active',
    salary: { min: 0, max: 0, currency: 'INR' },
  });
  
  // Store structured location data separately since the JobRequirement type still expects a string
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  
  // Create job parameters for AI prediction
  const jobParameters = useMemo<JobParameters | null>(() => {
    if (!formData.title || !locationData || formData.requiredSkills.length === 0) {
      return null;
    }
    
    return {
      title: formData.title,
      skills: formData.requiredSkills,
      experience: formData.experience,
      location: locationData,
      education: formData.education,
      workersNeeded: formData.workersNeeded
    };
  }, [
    formData.title, 
    formData.requiredSkills, 
    formData.experience, 
    locationData, 
    formData.education, 
    formData.workersNeeded
  ]);

  // Calculate predicted slab
  const calculatePredictedSlab = () => {
    if (!formData.salary?.min || !formData.salary?.max) return null

    // Use monthly salary directly
    const monthlyMin = formData.salary.min
    const monthlyMax = formData.salary.max
    const avgSalary = (monthlyMin + monthlyMax) / 2
    
    // Score based on multiple factors
    let score = 0
    const factors = []

    // Salary factor (40% weight)
    const salaryScore = Math.min(100, (avgSalary / 75000) * 100)
    score += salaryScore * 0.4
    factors.push(`Salary: ${salaryScore.toFixed(0)}%`)

    // Experience factor (30% weight)
    const experienceScore = Math.min(100, (formData.experience / 10) * 100)
    score += experienceScore * 0.3
    factors.push(`Experience: ${experienceScore.toFixed(0)}%`)

    // Skills factor (20% weight)
    const techSkills = ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'JavaScript', 'SQL', 'Power BI', 'MongoDB', 'PostgreSQL']
    const advancedSkills = ['Docker', 'Kubernetes', 'GraphQL', 'API', 'Analytics', 'Automation']
    const basicSkills = ['Data Entry', 'MS Office', 'Excel', 'CRM', 'Customer Support', 'Typing', 'Communication']
    
    let skillScore = 0
    const userSkills = formData.requiredSkills.map(s => s.toLowerCase())
    
    if (userSkills.some(skill => techSkills.some(tech => skill.includes(tech.toLowerCase())))) {
      skillScore += 60
    }
    if (userSkills.some(skill => advancedSkills.some(adv => skill.includes(adv.toLowerCase())))) {
      skillScore += 30
    }
    if (userSkills.some(skill => basicSkills.some(basic => skill.includes(basic.toLowerCase())))) {
      skillScore += 20
    }
    
    skillScore = Math.min(100, skillScore)
    score += skillScore * 0.2
    factors.push(`Skills: ${skillScore.toFixed(0)}%`)

    // Education factor (10% weight)
    const educationWeights = {
      'high-school': 20,
      'diploma': 40,
      'bachelors': 60,
      'masters': 80,
      'phd': 100
    }
    const educationScore = educationWeights[formData.education as keyof typeof educationWeights] || 60
    score += educationScore * 0.1
    factors.push(`Education: ${educationScore.toFixed(0)}%`)

    // Find matching slab
    const matchedSlab = SLAB_DATA.find(slab => 
      avgSalary >= slab.incomeRange.min && avgSalary <= slab.incomeRange.max
    ) || SLAB_DATA.find(slab => 
      formData.experience >= slab.experienceRange.min && formData.experience <= slab.experienceRange.max
    ) || SLAB_DATA.find(slab => 
      score >= slab.scoreRange.min && score <= slab.scoreRange.max
    )

    return {
      slab: matchedSlab || SLAB_DATA[0],
      score: Math.round(score),
      factors,
      monthlyRange: { min: Math.round(monthlyMin), max: Math.round(monthlyMax) }
    }
  }

  const prediction = calculatePredictedSlab()

  useEffect(() => {
    const loadCompanyData = async () => {
      if (!user?.id) return
      
      try {
        await getCompany(user.id)
      } catch (error) {
        console.error('Error loading company data:', error)
      }
    }

    loadCompanyData()
  }, [user?.id])

  const handleChange = (field: keyof FormData, value: string | string[] | number | { min: number; max: number; currency: string; }) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleSalaryChange = (field: 'min' | 'max', value: string) => {
    setFormData(prev => ({
      ...prev,
      salary: { ...prev.salary!, [field]: parseInt(value) || 0 }
    }))
  }

  const addSkill = (skill: string) => {
    if (skill && !formData.requiredSkills.includes(skill)) {
      handleChange('requiredSkills', [...formData.requiredSkills, skill])
      setSkillInput('')
    }
  }

  const removeSkill = (skillToRemove: string) => {
    handleChange(
      'requiredSkills',
      formData.requiredSkills.filter(skill => skill !== skillToRemove)
    )
  }

  const handleSkillInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSkill(skillInput.trim())
    }
  }

  const getExperienceText = (years: number) => {
    if (years === 0) return '0 years'
    if (years >= 15) return '15+ years'
    return `${years} year${years > 1 ? 's' : ''}`
  }

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>, isDraft = false) => {
    e.preventDefault()

    if (!user) {
      setError('You must be logged in to post a job.')
      return
    }
    
    if (!formData.title) {
      setError('Please fill in all required fields')
      return
    }

    if (!locationData) {
      setError('Please select a location from the dropdown')
      return
    }

    if (formData.requiredSkills.length === 0) {
      setError('Please add at least one required skill')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      // Create enhanced job data with location tier information
      const jobData: FormData = {
        ...formData,
        // Store the structured location data in a format compatible with the existing API
        // The location field already contains the displayName from the LocationData
        // We'll add additional metadata for future use
        location: `${locationData.displayName} [${locationData.tier}]`,
        status: isDraft ? 'paused' : 'active'
      }
      
      await createJobRequirement(user.id, jobData)
      setSuccess(true)
      
      setTimeout(() => {
        router.push('/company/dashboard')
      }, 2000)
      
    } catch (err) {
      setError((err as Error).message || 'Failed to create job posting')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Job Posted Successfully!</h3>
            <p className="text-muted-foreground mb-4">
              Your job posting is now live and workers can start applying.
            </p>
            <p className="text-sm text-muted-foreground">
              Redirecting to dashboard...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Post New Role</h1>
          <p className="text-muted-foreground">
            Create a detailed job description to attract the right candidates.
          </p>
        </div>
        <Link href="/company/dashboard">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <form className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Customer Support Executive"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <LocationSelector
                    value={locationData}
                    onChange={(location) => {
                      setLocationData(location);
                      // Update the string location in formData for backward compatibility
                      if (location) {
                        handleChange('location', location.displayName);
                      } else {
                        handleChange('location', '');
                      }
                    }}
                    placeholder="Search for a city in India..."
                    showTierFilter={true}
                  />
                  {locationData && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Selected: {locationData.displayName} (Tier {locationData.tier.split('-')[1]})
                    </div>
                  )}
                </div>

                            <div className="space-y-4">
              <Label>Salary Range (Monthly) *</Label>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="salaryMin">Min (₹/month)</Label>
                  <Input
                    id="salaryMin"
                    type="number"
                    placeholder="10000"
                    value={formData.salary?.min || ''}
                    onChange={(e) => handleSalaryChange('min', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salaryMax">Max (₹/month)</Label>
                  <Input
                    id="salaryMax"
                    type="number"
                    placeholder="15000"
                    value={formData.salary?.max || ''}
                    onChange={(e) => handleSalaryChange('max', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

                <div className="space-y-4">
                  <Label>Experience Required: {getExperienceText(formData.experience)}</Label>
                  <div className="px-3 py-2">
                    <Slider
                      value={[formData.experience]}
                      onValueChange={(value) => handleChange('experience', value[0])}
                      max={15}
                      min={0}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-2">
                      <span>0 years</span>
                      <span>15+ years</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label>Required Skills *</Label>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type skill and press Enter"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyPress={handleSkillInputKeyPress}
                      />
                      <Button type="button" onClick={() => addSkill(skillInput.trim())} size="sm">
                        Add
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Quick add:</div>
                      <div className="flex flex-wrap gap-2">
                        {PREDEFINED_SKILLS.filter(skill => !formData.requiredSkills.includes(skill)).slice(0, 8).map((skill) => (
                          <Button
                            key={skill}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addSkill(skill)}
                            className="h-7 text-xs"
                          >
                            + {skill}
                          </Button>
                        ))}
                      </div>
                    </div>
                    
                    {formData.requiredSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.requiredSkills.map((skill, index) => (
                          <Badge key={index} variant="secondary" className="flex items-center gap-1">
                            {skill}
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => removeSkill(skill)}
                            />
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="education">Education Level</Label>
                  <Select value={formData.education} onValueChange={(value) => handleChange('education', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select education level" />
                    </SelectTrigger>
                    <SelectContent>
                      {EDUCATION_LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={(e) => handleSubmit(e, true)}
                    disabled={loading} 
                    className="flex-1"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    {loading ? 'Saving...' : 'Save as Draft'}
                  </Button>
                  <Button 
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    disabled={loading} 
                    className="flex-1"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {loading ? 'Publishing...' : 'Publish Role'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - AI Slab Prediction */}
        <div className="lg:col-span-1">
          {jobParameters ? (
            <AISlabPredictor
              jobData={jobParameters}
              fallbackPrediction={prediction ? {
                recommendedSlab: {
                  slabId: prediction.slab.id,
                  slabName: prediction.slab.name,
                  confidence: prediction.score / 100,
                  salaryRange: {
                    min: prediction.monthlyRange.min * 12, // Convert to annual
                    max: prediction.monthlyRange.max * 12, // Convert to annual
                    currency: 'INR'
                  }
                },
                salaryRange: {
                  min: prediction.monthlyRange.min * 12, // Convert to annual
                  max: prediction.monthlyRange.max * 12, // Convert to annual
                  currency: 'INR'
                },
                marketInsights: [
                  {
                    insight: prediction.slab.description,
                    impact: 'medium'
                  }
                ],
                reasoning: [
                  `Based on the provided job details, this role fits into ${prediction.slab.name}.`,
                  `Typical roles in this slab include: ${prediction.slab.roles.slice(0, 3).join(', ')}`,
                  `Expected skills: ${prediction.slab.skills.slice(0, 3).join(', ')}`
                ]
              } : undefined}
              showComparison={true}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Salary Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">
                    Fill in job title, location, and add at least one skill to see AI-powered salary recommendations
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}