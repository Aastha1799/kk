'use client'

import { useState } from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { 
  MapPin, 
  Clock, 
  Languages, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  Briefcase,
  GraduationCap,
  Phone,
  MessageSquare,
  Heart
} from 'lucide-react'

// Mock data - in real app, this would come from your database
const candidateData = {
  id: "1",
  name: "Jyoti Sharma",
  location: "Chandigarh",
  distance: "12 kms from your office",
  experience: "25 years",
  languages: [
    { name: "Hindi", level: "NATIVE" },
    { name: "English", level: "BASIC" },
    { name: "Punjabi", level: "FLUENT" }
  ],
  salary: {
    min: 10000,
    max: 15000,
    currency: "INR"
  },
  employabilityScore: 41,
  tier: "Entry-Mid",
  bestFitRole: "Customer Support / Telecalling",
  scoreLevel: "Slab 2",
  attritionRisk: "Low",
  avatar: "/api/placeholder/80/80",
  
  skills: [
    { name: "Data entry", score: 52 },
    { name: "Typing", score: 52 },
    { name: "IT operations", score: 52 },
    { name: "Stenography", score: 52 },
    { name: "Communication", score: 52 }
  ],
  
  tools: [
    { name: "Excel", score: 51 },
    { name: "Airtable", score: 51 },
    { name: "ERP", score: 51 },
    { name: "Google sheets", score: 51 },
    { name: "V-Lookup", score: 51 }
  ],
  
  workExperience: [
    {
      position: "CRM Assistant",
      company: "XYZ Immigrations",
      duration: "JAN 2025 - JULY 2025",
      details: [
        "Inbound client queries,",
        "CRM records & follow-ups,",
        "Appointment scheduling with clients"
      ]
    },
    {
      position: "Front Desk Executive",
      company: "TATA Motors",
      duration: "DEC 2023 - DEC 2024",
      details: [
        "Welcomed visitors and handled calls",
        "Logged inquiries & issued tokens",
        "Assisted with form-filling and document checks"
      ]
    }
  ],
  
  education: [
    {
      degree: "Diploma - IT Operations",
      institute: "NIIT Chandigarh",
      year: "2018"
    },
    {
      degree: "12th - Commerce",
      institute: "Govt. Sr. Secondary School, Mohali",
      year: "2016"
    },
    {
      degree: "MS Excel - Intermediate",
      institute: "NIIT Chandigarh",
      year: "2023"
    }
  ],
  
  jobMatch: {
    strengths: [
      {
        title: "CRM-Ready",
        description: "Can operate basic ticketing & follow-up systems from day 1"
      },
      {
        title: "Tool Familiarity",
        description: "VLOOKUP, Excel, and Google Sheets already validated"
      },
      {
        title: "Geo Advantage",
        description: "Mohali-based = fast joiner, low relocation risk"
      }
    ],
    gaps: [
      {
        title: "No Formal Certifications",
        description: "Recommend CRM or MS Office crash course"
      },
      {
        title: "English: Basic Only",
        description: "Suitable for Hindi/Punjabi client base; not for tier-1 accounts"
      },
      {
        title: "Short Full-time Stints",
        description: "Closer mentoring needed for stability in early weeks"
      }
    ]
  },
  
  upskilling: {
    months1to3: "Grows into Support Executive with Excel & call handling practice",
    months4to6: "Ready for Senior Support post exposure to reporting & client updates"
  }
}

export default function CandidateDetailsPage() {
  const [candidate] = useState(candidateData)
  const [loading] = useState(false)

  // Circular progress component
  const CircularProgress = ({ value, size = 120 }: { value: number; size?: number }) => {
    const radius = size / 2 - 10
    const circumference = 2 * Math.PI * radius
    const strokeDasharray = circumference
    const strokeDashoffset = circumference - (value / 100) * circumference
    
    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#22c55e"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-green-600">{value}</span>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Candidate Details</h1>
          <p className="text-muted-foreground">Detailed profile and job match analysis</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Phone className="h-4 w-4 mr-2" />
            Contact
          </Button>
          <Button variant="outline">
            <MessageSquare className="h-4 w-4 mr-2" />
            Message
          </Button>
          <Button>
            <Heart className="h-4 w-4 mr-2" />
            Shortlist
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Overview */}
        <div className="lg:col-span-1 space-y-6">
          {/* Basic Profile */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={candidate.avatar} alt={candidate.name} />
                  <AvatarFallback>{candidate.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                
                <div>
                  <h2 className="text-xl font-bold">{candidate.name}</h2>
                  <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-3 w-3" />
                    {candidate.location}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{candidate.distance}</p>
                </div>

                <div className="grid grid-cols-1 gap-3 w-full">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{candidate.experience}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-muted-foreground" />
                    <div className="flex gap-1">
                      {candidate.languages.map((lang, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {lang.name} <span className="text-green-600">{lang.level}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {candidate.salary.currency} {candidate.salary.min}K - {candidate.salary.max}K
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Employability Score */}
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Employability Score</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <CircularProgress value={candidate.employabilityScore} />
              
              <div className="text-center space-y-2">
                <div className="flex gap-2 justify-center">
                  <Badge className="bg-green-100 text-green-800">{candidate.scoreLevel}</Badge>
                  <Badge variant="outline">{candidate.salary.currency} {candidate.salary.min}K - {candidate.salary.max}K</Badge>
                </div>
                
                <div>
                  <p className="font-medium">Best fit role:</p>
                  <p className="text-sm text-muted-foreground">{candidate.bestFitRole}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <p className="text-sm font-medium">Score Tier:</p>
                    <p className="text-sm text-muted-foreground">{candidate.tier}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Attrition risk:</p>
                    <p className="text-sm text-green-600">{candidate.attritionRisk}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hire Recommendation */}
          <Card>
            <CardHeader>
              <CardTitle>Hire if you want</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                A <span className="font-medium">tech-aware</span>, motivated{' '}
                <span className="font-medium">fresher</span> for{' '}
                <span className="font-medium">office or support roles</span> who can grow with
                basic training. Ideal for startups, immigration firms, coaching centres, or tier 2 BPOs.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Detailed Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skills and Tools */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Top Skills</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {candidate.skills.map((skill, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className="text-sm text-muted-foreground">{skill.score}</span>
                    </div>
                    <Progress value={skill.score} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Top Tools</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {candidate.tools.map((tool, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">{tool.name}</span>
                      <span className="text-sm text-muted-foreground">{tool.score}</span>
                    </div>
                    <Progress value={tool.score} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Work Experience */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Work Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {candidate.workExperience.map((job, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{job.position}</h4>
                      <p className="text-sm text-muted-foreground">{job.company}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {job.duration}
                    </Badge>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {job.details.map((detail, detailIndex) => (
                      <li key={detailIndex} className="flex items-start gap-2">
                        <span className="text-xs">•</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                  {index < candidate.workExperience.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Education */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education Certification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {candidate.education.map((edu, index) => (
                <div key={index} className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{edu.degree}</h4>
                    <p className="text-sm text-muted-foreground">{edu.institute}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {edu.year}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Job Match Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Job match analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-green-600 mb-3">Strengths</h4>
                  <div className="space-y-3">
                    {candidate.jobMatch.strengths.map((strength, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-sm">{strength.title}</p>
                          <p className="text-xs text-muted-foreground">{strength.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-red-600 mb-3">Gaps to note</h4>
                  <div className="space-y-3">
                    {candidate.jobMatch.gaps.map((gap, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-sm">{gap.title}</p>
                          <p className="text-xs text-muted-foreground">{gap.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upskilling Career Pathway */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Upskilling career pathway
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-blue-100 text-blue-800">Month 1-3</Badge>
                  <span className="text-sm">{candidate.upskilling.months1to3}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-100 text-green-800">Month 4-6</Badge>
                  <span className="text-sm">{candidate.upskilling.months4to6}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 