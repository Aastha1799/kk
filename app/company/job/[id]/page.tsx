'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../../contexts/auth-context'
import { getJobRequirement, getMatchedCandidates, addToShortlist } from '../../../../lib/services'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { JobRequirement, Worker } from '@/lib/types'
import { MapPin, Users, Calendar, Star, X, User, Phone, Mail, Clock, Eye, Target, TrendingUp } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface WorkerWithStatus extends Worker {
  status: 'matched' | 'shortlisted' | 'rejected'
  matchScore?: number
  appliedDate?: string
}

// Slab prediction data
const SLAB_DATA = [
  {
    id: 'S1',
    name: 'Slab 1',
    incomeRange: { min: 8000, max: 12000 },
    scoreRange: { min: 0, max: 40 },
    experienceRange: { min: 0, max: 0.5 },
    description: 'Promoter / gig entry roles',
    color: 'bg-red-100 text-red-800'
  },
  {
    id: 'S2',
    name: 'Slab 2',
    incomeRange: { min: 13000, max: 18000 },
    scoreRange: { min: 41, max: 55 },
    experienceRange: { min: 0.5, max: 1.5 },
    description: 'Standard skilled junior',
    color: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'S3',
    name: 'Slab 3',
    incomeRange: { min: 19000, max: 25000 },
    scoreRange: { min: 56, max: 65 },
    experienceRange: { min: 1, max: 2 },
    description: 'Skilled or incentive heavy',
    color: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'S4',
    name: 'Slab 4',
    incomeRange: { min: 26000, max: 35000 },
    scoreRange: { min: 66, max: 75 },
    experienceRange: { min: 2, max: 3 },
    description: 'Junior lead / Sr exec',
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'S5',
    name: 'Slab 5',
    incomeRange: { min: 36000, max: 50000 },
    scoreRange: { min: 76, max: 85 },
    experienceRange: { min: 2.5, max: 4 },
    description: 'Assistant manager',
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'S6',
    name: 'Slab 6',
    incomeRange: { min: 51000, max: 70000 },
    scoreRange: { min: 86, max: 93 },
    experienceRange: { min: 3, max: 5 },
    description: 'Manager',
    color: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'S7',
    name: 'Slab 7',
    incomeRange: { min: 71000, max: 150000 },
    scoreRange: { min: 94, max: 100 },
    experienceRange: { min: 5, max: 15 },
    description: 'Senior manager / lead',
    color: 'bg-indigo-100 text-indigo-800'
  }
]

export default function JobDetailsPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const jobId = params.id as string
  
  const [job, setJob] = useState<JobRequirement | null>(null)
  const [workers, setWorkers] = useState<WorkerWithStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  // Calculate predicted slab for the job
  const calculateJobSlab = () => {
    if (!job?.salary?.min || !job?.salary?.max) return null

    const avgSalary = (job.salary.min + job.salary.max) / 2
    
    // Calculate prediction score
    let score = 0
    
    // Salary factor (50% weight)
    const salaryScore = Math.min(100, (avgSalary / 75000) * 100)
    score += salaryScore * 0.5
    
    // Experience factor (30% weight)
    const experienceScore = Math.min(100, (job.experience / 10) * 100)
    score += experienceScore * 0.3
    
    // Skills factor (20% weight)
    const techSkills = ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'JavaScript', 'SQL', 'Power BI']
    const advancedSkills = ['Docker', 'Kubernetes', 'GraphQL', 'API', 'Analytics', 'Automation']
    const basicSkills = ['Data Entry', 'MS Office', 'Excel', 'CRM', 'Customer Support', 'Typing']
    
    let skillScore = 0
    const jobSkills = job.requiredSkills?.map(s => s.toLowerCase()) || []
    
    if (jobSkills.some(skill => techSkills.some(tech => skill.includes(tech.toLowerCase())))) {
      skillScore += 60
    }
    if (jobSkills.some(skill => advancedSkills.some(adv => skill.includes(adv.toLowerCase())))) {
      skillScore += 30
    }
    if (jobSkills.some(skill => basicSkills.some(basic => skill.includes(basic.toLowerCase())))) {
      skillScore += 20
    }
    
    skillScore = Math.min(100, skillScore)
    score += skillScore * 0.2

    // Find matching slab
    const matchedSlab = SLAB_DATA.find(slab => 
      avgSalary >= slab.incomeRange.min && avgSalary <= slab.incomeRange.max
    ) || SLAB_DATA.find(slab => 
      job.experience >= slab.experienceRange.min && job.experience <= slab.experienceRange.max
    ) || SLAB_DATA.find(slab => 
      score >= slab.scoreRange.min && score <= slab.scoreRange.max
    )

    return {
      slab: matchedSlab || SLAB_DATA[0],
      score: Math.round(score),
      avgSalary: Math.round(avgSalary)
    }
  }

  const jobSlab = calculateJobSlab()

  useEffect(() => {
    const loadJobData = async () => {
      if (!user?.id || !jobId) return
      
      try {
        const [jobData, workersData] = await Promise.all([
          getJobRequirement(jobId),
          getMatchedCandidates(jobId)
        ])
        
        // Add status and match score to workers
        const workersWithStatus: WorkerWithStatus[] = (workersData || []).map(worker => ({
          ...worker,
          status: 'matched' as const,
          matchScore: Math.floor(Math.random() * (95 - 75) + 75), // Random score 75-95%
          appliedDate: new Date().toLocaleDateString()
        }))
        
        setJob(jobData)
        setWorkers(workersWithStatus)
      } catch (error) {
        console.error('Error loading job data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadJobData()
  }, [user?.id, jobId])

  const handleShortlist = async (workerId: string) => {
    try {
      await addToShortlist(jobId, workerId)
      setWorkers(prev => 
        prev.map(w => 
          w.id === workerId 
            ? { ...w, status: 'shortlisted' as const }
            : w
        )
      )
    } catch (error) {
      console.error('Error shortlisting candidate:', error)
    }
  }

  const handleReject = async (workerId: string) => {
    try {
      // Simple local state update for reject - no backend call for now
      setWorkers(prev => 
        prev.map(w => 
          w.id === workerId 
            ? { ...w, status: 'rejected' as const }
            : w
        )
      )
    } catch (error) {
      console.error('Error rejecting candidate:', error)
    }
  }

  const matchedCandidates = workers.filter(w => w.status === 'matched')
  const shortlistedCandidates = workers.filter(w => w.status === 'shortlisted')
  const rejectedCandidates = workers.filter(w => w.status === 'rejected')

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <h2 className="text-xl font-semibold">Job not found</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    )
  }

  interface CandidateCardProps {
  candidate: WorkerWithStatus;
  showActions?: boolean;
  handleShortlist: (workerId: string) => void;
  handleReject: (workerId: string) => void;
}

const getCandidateSlab = (worker: WorkerWithStatus) => {
  const experience = worker.profile?.experience || 0
  const matchScore = worker.matchScore || 0
  
  // Find slab based on experience and match score
  return SLAB_DATA.find(slab => 
    experience >= slab.experienceRange.min && experience <= slab.experienceRange.max &&
    matchScore >= slab.scoreRange.min && matchScore <= slab.scoreRange.max
  ) || SLAB_DATA.find(slab => 
    matchScore >= slab.scoreRange.min && matchScore <= slab.scoreRange.max
  ) || SLAB_DATA[1] // Default to Slab 2
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, showActions = true, handleShortlist, handleReject }) => {
  const candidateSlab = getCandidateSlab(candidate)
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{candidate.profile?.fullName || candidate.email}</h3>
              <p className="text-muted-foreground">Job Seeker</p>
            </div>
          </div>
                     <div className="flex items-center gap-2 flex-wrap">
             <Badge variant={
               candidate.status === 'shortlisted' ? 'default' : 
               candidate.status === 'matched' ? 'secondary' : 'destructive'
             }>
               {candidate.status}
             </Badge>
             {candidate.matchScore && (
               <Badge variant="outline">{candidate.matchScore}% match</Badge>
             )}
             <Badge className={`${candidateSlab.color} text-xs`}>
               {candidateSlab.name}
             </Badge>
           </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {candidate.profile?.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {candidate.profile.location}
              </span>
            )}
            {candidate.profile?.experience !== undefined && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {candidate.profile.experience} years exp
              </span>
            )}
            {candidate.appliedDate && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Applied {candidate.appliedDate}
              </span>
            )}
          </div>

          {candidate.profile?.skills && candidate.profile.skills.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Skills:</p>
              <div className="flex flex-wrap gap-1">
                {candidate.profile.skills.slice(0, 5).map((skill: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {candidate.profile.skills.length > 5 && (
                  <Badge variant="outline" className="text-xs">
                    +{candidate.profile.skills.length - 5} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-4 text-sm">
            {candidate.profile?.phoneNumber && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {candidate.profile.phoneNumber}
              </span>
            )}
            {candidate.email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {candidate.email}
              </span>
            )}
          </div>
        </div>

        {showActions && candidate.status === 'matched' && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Button 
              size="sm" 
              onClick={() => handleShortlist(candidate.id)}
              className="flex-1"
            >
              <Star className="h-4 w-4 mr-1" />
              Shortlist
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleReject(candidate.id)}
            >
              <X className="h-4 w-4 mr-1" />
              Reject
            </Button>
            <Link href={`/company/candidate/${candidate.id}`}>
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4 mr-1" />
                View Profile
              </Button>
            </Link>
          </div>
        )}

        {candidate.status === 'shortlisted' && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Link href={`/company/candidate/${candidate.id}`} className="flex-1">
              <Button size="sm" className="w-full">
                <Eye className="h-4 w-4 mr-1" />
                View Full Profile
              </Button>
            </Link>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleReject(candidate.id)}
            >
              <X className="h-4 w-4 mr-1" />
              Remove
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/company/dashboard" className="hover:text-primary">
              Dashboard
            </Link>
            <span>/</span>
            <span>Job Details</span>
          </div>
          <h1 className="text-3xl font-bold">{job.title}</h1>
          <div className="flex items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {job.location}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {job.workersNeeded} positions
            </span>
            <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
              {job.status}
            </Badge>
          </div>
        </div>
        <Button asChild>
          <Link href={`/company/post-role?edit=${jobId}`}>
            Edit Job
          </Link>
        </Button>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="matched" className="relative">
            Matched Candidates
            {matchedCandidates.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {matchedCandidates.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="shortlisted" className="relative">
            Shortlisted
            {shortlistedCandidates.length > 0 && (
              <Badge variant="default" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {shortlistedCandidates.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="rejected" className="relative">
            Rejected
            {rejectedCandidates.length > 0 && (
              <Badge variant="outline" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {rejectedCandidates.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

                 <TabsContent value="overview" className="space-y-6">
           <div className="grid gap-6 md:grid-cols-3">
             <Card>
               <CardHeader>
                 <CardTitle>Job Description</CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                 <p className="text-muted-foreground">{job.description}</p>
                 
                 {job.requiredSkills && job.requiredSkills.length > 0 && (
                   <div>
                     <h4 className="font-medium mb-2">Required Skills</h4>
                     <div className="flex flex-wrap gap-2">
                       {job.requiredSkills.map((skill, index) => (
                         <Badge key={index} variant="outline">{skill}</Badge>
                       ))}
                     </div>
                   </div>
                 )}

                 <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                   <div>
                     <span className="text-sm font-medium text-muted-foreground">Job Type</span>
                     <p className="font-medium">{job.type}</p>
                   </div>
                   <div>
                     <span className="text-sm font-medium text-muted-foreground">Experience Required</span>
                     <p className="font-medium">{job.experience} years</p>
                   </div>
                 </div>

                 {job.salary && (
                   <div className="pt-4 border-t">
                     <span className="text-sm font-medium text-muted-foreground">Salary Range</span>
                     <p className="font-medium text-green-600">
                       ₹{job.salary.min.toLocaleString()} - ₹{job.salary.max.toLocaleString()}/month
                     </p>
                   </div>
                 )}
               </CardContent>
             </Card>

             <Card>
               <CardHeader>
                 <CardTitle>Application Statistics</CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="text-center p-4 bg-muted/50 rounded-lg">
                     <div className="text-2xl font-bold text-primary">{matchedCandidates.length}</div>
                     <p className="text-sm text-muted-foreground">Matched Candidates</p>
                   </div>
                   <div className="text-center p-4 bg-muted/50 rounded-lg">
                     <div className="text-2xl font-bold text-green-600">{shortlistedCandidates.length}</div>
                     <p className="text-sm text-muted-foreground">Shortlisted</p>
                   </div>
                 </div>
                 
                 <div className="mt-4 pt-4 border-t">
                   <div className="flex items-center justify-between text-sm">
                     <span className="text-muted-foreground">Total Applications</span>
                     <span className="font-medium">{workers.length}</span>
                   </div>
                 </div>
               </CardContent>
             </Card>

             {/* Slab Prediction Card */}
             {jobSlab && (
               <Card>
                 <CardHeader>
                   <CardTitle className="flex items-center gap-2">
                     <Target className="h-5 w-5" />
                     Predicted Candidate Slab
                   </CardTitle>
                   <CardDescription>
                     Based on salary, experience, and skill requirements
                   </CardDescription>
                 </CardHeader>
                 <CardContent className="space-y-4">
                   <div className="text-center space-y-2">
                     <Badge className={`text-lg px-4 py-2 ${jobSlab.slab.color}`}>
                       {jobSlab.slab.name}
                     </Badge>
                     <div className="text-sm text-muted-foreground">
                       ₹{jobSlab.slab.incomeRange.min.toLocaleString()} - ₹{jobSlab.slab.incomeRange.max.toLocaleString()}/month range
                     </div>
                   </div>

                   <div className="space-y-2">
                     <div className="flex justify-between text-sm">
                       <span>Prediction Confidence</span>
                       <span className="font-medium">{jobSlab.score}%</span>
                     </div>
                     <Progress value={jobSlab.score} className="h-2" />
                   </div>

                   <div className="space-y-2">
                     <h4 className="font-medium text-sm">Description</h4>
                     <p className="text-sm text-muted-foreground">{jobSlab.slab.description}</p>
                   </div>

                   <div className="space-y-2">
                     <h4 className="font-medium text-sm">Expected Candidate Profile</h4>
                     <div className="text-sm text-muted-foreground space-y-1">
                       <div>• Experience: {jobSlab.slab.experienceRange.min}-{jobSlab.slab.experienceRange.max} years</div>
                       <div>• Skill Level: {jobSlab.slab.scoreRange.min}-{jobSlab.slab.scoreRange.max}% match</div>
                       <div>• Salary Expectation: ₹{jobSlab.avgSalary.toLocaleString()}/month</div>
                     </div>
                   </div>

                   <div className="pt-2">
                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
                       <TrendingUp className="h-4 w-4" />
                       <span>This helps you find candidates in the right salary and skill range</span>
                     </div>
                   </div>
                 </CardContent>
               </Card>
             )}
           </div>
         </TabsContent>

        <TabsContent value="matched" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Matched Candidates ({matchedCandidates.length})</h3>
            <p className="text-sm text-muted-foreground">
              Review and shortlist candidates that match your requirements
            </p>
          </div>
          
          {matchedCandidates.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No matched candidates yet</h3>
                <p className="text-muted-foreground">
                  Candidates matching your requirements will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {matchedCandidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} handleShortlist={handleShortlist} handleReject={handleReject} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="shortlisted" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Shortlisted Candidates ({shortlistedCandidates.length})</h3>
            <p className="text-sm text-muted-foreground">
              Candidates ready for interviews and further evaluation
            </p>
          </div>
          
          {shortlistedCandidates.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No shortlisted candidates</h3>
                <p className="text-muted-foreground">
                  Shortlist candidates from the matched candidates tab
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {shortlistedCandidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} showActions={false} handleShortlist={handleShortlist} handleReject={handleReject} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Rejected Candidates ({rejectedCandidates.length})</h3>
            <p className="text-sm text-muted-foreground">
              Candidates that were not selected for this position
            </p>
          </div>
          
          {rejectedCandidates.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <X className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No rejected candidates</h3>
                <p className="text-muted-foreground">
                  Rejected candidates will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {rejectedCandidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} showActions={false} handleShortlist={handleShortlist} handleReject={handleReject} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
} 