'use client'

import { useState } from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Eye, 
  Heart,
  Search
} from 'lucide-react'
import Link from 'next/link'
import { Input } from '@/components/ui/input'

// Mock data - in real app, this would come from your database
const mockCandidates = [
  {
    id: "1",
    name: "Jyoti Sharma",
    location: "Chandigarh",
    distance: "12 kms",
    experience: "25 years",
    salary: { min: 10000, max: 15000, currency: "INR" },
    employabilityScore: 41,
    matchScore: 85,
    skills: ["Data entry", "Typing", "IT operations", "Communication"],
    avatar: "/api/placeholder/40/40",
    applied: true,
    shortlisted: false
  },
  {
    id: "2",
    name: "Rahul Kumar",
    location: "Mohali",
    distance: "8 kms",
    experience: "3 years",
    salary: { min: 12000, max: 18000, currency: "INR" },
    employabilityScore: 67,
    matchScore: 92,
    skills: ["Customer Support", "CRM", "Excel", "Communication"],
    avatar: "/api/placeholder/40/40",
    applied: true,
    shortlisted: true
  },
  {
    id: "3",
    name: "Priya Singh",
    location: "Panchkula",
    distance: "15 kms",
    experience: "2 years",
    salary: { min: 8000, max: 12000, currency: "INR" },
    employabilityScore: 54,
    matchScore: 78,
    skills: ["Data entry", "MS Office", "Typing", "Documentation"],
    avatar: "/api/placeholder/40/40",
    applied: false,
    shortlisted: false
  },
  {
    id: "4",
    name: "Arjun Patel",
    location: "Chandigarh",
    distance: "10 kms",
    experience: "4 years",
    salary: { min: 15000, max: 20000, currency: "INR" },
    employabilityScore: 73,
    matchScore: 88,
    skills: ["Telecalling", "Sales", "CRM", "Customer Support"],
    avatar: "/api/placeholder/40/40",
    applied: true,
    shortlisted: false
  }
]

const jobDetails = {
  title: "Customer Support Executive",
  company: "TechCorp Solutions",
  location: "Chandigarh",
  type: "Full-time",
  postedDate: "2 days ago"
}

export default function MatchedCandidatesPage() {
  const [candidates] = useState(mockCandidates)
  const [loading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('all')

  // Filter candidates based on search term and filter
  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesFilter = selectedFilter === 'all' || 
                         (selectedFilter === 'applied' && candidate.applied) ||
                         (selectedFilter === 'shortlisted' && candidate.shortlisted) ||
                         (selectedFilter === 'not-applied' && !candidate.applied)
    
    return matchesSearch && matchesFilter
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Matched Candidates</h1>
        <p className="text-muted-foreground">
          Candidates matching your job requirements for &quot;{jobDetails.title}&quot;
        </p>
      </div>

      {/* Job Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{jobDetails.title}</span>
            <Badge>{jobDetails.type}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {jobDetails.location}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Posted {jobDetails.postedDate}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {filteredCandidates.length} candidates matched
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, location, or skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={selectedFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedFilter('all')}
          >
            All ({candidates.length})
          </Button>
          <Button
            variant={selectedFilter === 'applied' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedFilter('applied')}
          >
            Applied ({candidates.filter(c => c.applied).length})
          </Button>
          <Button
            variant={selectedFilter === 'shortlisted' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedFilter('shortlisted')}
          >
            Shortlisted ({candidates.filter(c => c.shortlisted).length})
          </Button>
        </div>
      </div>

      {/* Candidates List */}
      <div className="grid gap-4">
        {filteredCandidates.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No candidates found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or filters
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredCandidates.map((candidate) => (
            <Card key={candidate.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={candidate.avatar} alt={candidate.name} />
                      <AvatarFallback>
                        {candidate.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium text-lg">{candidate.name}</h3>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {candidate.location} ({candidate.distance})
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {candidate.experience}
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              {candidate.salary.currency} {candidate.salary.min}K - {candidate.salary.max}K
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {candidate.applied && (
                            <Badge variant="secondary">Applied</Badge>
                          )}
                          {candidate.shortlisted && (
                            <Badge className="bg-green-100 text-green-800">Shortlisted</Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium">Match Score:</span>
                            <span className="text-sm text-green-600">{candidate.matchScore}%</span>
                          </div>
                          <Progress value={candidate.matchScore} className="h-2" />
                        </div>
                        
                        <div className="text-center">
                          <div className="text-sm font-medium">Employability</div>
                          <div className="text-lg font-bold text-primary">{candidate.employabilityScore}</div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {candidate.skills.slice(0, 4).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.skills.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{candidate.skills.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2 ml-4">
                    <Link href={`/company/candidate/${candidate.id}`}>
                      <Button size="sm" className="w-full">
                        <Eye className="h-4 w-4 mr-2" />
                        View Profile
                      </Button>
                    </Link>
                    
                    {!candidate.shortlisted && (
                      <Button variant="outline" size="sm" className="w-full">
                        <Heart className="h-4 w-4 mr-2" />
                        Shortlist
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
} 