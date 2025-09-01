import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  addDoc 
} from 'firebase/firestore'
import { db } from './firebase'
import { 
  Company, 
  Worker, 
  WorkerProfile,
  EnhancedWorkerProfile,
  UserRole, 
  JobRequirement, 
  DashboardStats,
} from './types'


// User role management
export const setUserRole = async (userId: string, role: UserRole): Promise<void> => {
  try {
    await setDoc(doc(db, 'userRoles', userId), { role })
    console.log(`Role set successfully: ${userId} -> ${role}`)
  } catch (error) {
    console.error('Error setting user role:', error)
    throw error
  }
}

export const getUserRole = async (userId: string): Promise<UserRole | null> => {
  try {
    const roleDoc = await getDoc(doc(db, 'userRoles', userId))
    if (roleDoc.exists()) {
      const data = roleDoc.data()
      return data.role as UserRole
    }
    return null
  } catch (error) {
    console.error('Error getting user role:', error)
    throw error
  }
}

// Company management  
export const createCompany = async (
  userId: string, 
  companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> => {
  try {
    const company: Company = {
      ...companyData,
      id: userId,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await setDoc(doc(db, 'companies', userId), company)
    console.log('Company created successfully')
  } catch (error) {
    console.error('Error creating company:', error)
    throw error
  }
}

export const getCompany = async (userId: string): Promise<Company | null> => {
  try {
    const companyDoc = await getDoc(doc(db, 'companies', userId))
    if (companyDoc.exists()) {
      const data = companyDoc.data()
      return {
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Company
    }
    return null
  } catch (error) {
    console.error('Error getting company:', error)
    throw error
  }
}

export const getAllCompanies = async (): Promise<Company[]> => {
  try {
    const companiesQuery = query(collection(db, 'companies'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(companiesQuery)
    
    return snapshot.docs.map(doc => {
      const data = doc.data()
      return {
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Company
    })
  } catch (error) {
    console.error('Error getting companies:', error)
    throw error
  }
}

// Worker management
export const createWorker = async (userId: string, email: string): Promise<void> => {
  try {
    const worker: Worker = {
      id: userId,
      email,
      enhancedProfile: {} as EnhancedWorkerProfile, // Initialize with empty object
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await setDoc(doc(db, 'workers', userId), worker)
    console.log('Worker created successfully')
  } catch (error) {
    console.error('Error creating worker:', error)
    throw error
  }
}

export const getAllWorkers = async (): Promise<Worker[]> => {
  try {
    const workersQuery = query(collection(db, 'workers'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(workersQuery)
    
    return snapshot.docs.map(doc => {
      const data = doc.data()
      return {
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Worker
    })
  } catch (error) {
    console.error('Error getting workers:', error)
    throw error
  }
}

export const getMatchedCandidates = async (jobId: string): Promise<Worker[]> => {
  // This is a placeholder. In a real app, you'd have a matching algorithm.
  console.log('Fetching matched candidates for job:', jobId)
  return await getAllWorkers()
}

export const addToShortlist = async (jobId: string, workerId: string): Promise<void> => {
  try {
    const shortlistRef = collection(db, 'shortlists')
    await addDoc(shortlistRef, {
      jobId,
      workerId,
      addedAt: new Date(),
    })
    console.log(`Worker ${workerId} shortlisted for job ${jobId}`)
  } catch (error) {
    console.error('Error adding to shortlist:', error)
    throw error
  }
}


export const getWorker = async (userId: string): Promise<Worker | null> => {
  try {
    const workerDoc = await getDoc(doc(db, 'workers', userId))
    if (workerDoc.exists()) {
      const data = workerDoc.data()
      return {
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Worker
    }
    return null
  } catch (error) {
    console.error('Error getting worker:', error)
    throw error
  }
}

export const updateWorkerProfile = async (userId: string, profile: WorkerProfile): Promise<void> => {
  try {
    await updateDoc(doc(db, 'workers', userId), {
      profile,
      employabilityScore: profile.employabilityScore,
      updatedAt: new Date()
    })
    console.log('Worker profile updated successfully')
  } catch (error) {
    console.error('Error updating worker profile:', error)
    throw error
  }
}

export const updateEnhancedWorkerProfile = async (userId: string, profile: EnhancedWorkerProfile): Promise<void> => {
  try {
    await updateDoc(doc(db, 'workers', userId), {
      enhancedProfile: profile,
      employabilityScore: profile.employabilityScore,
      updatedAt: new Date()
    })
    console.log('Enhanced worker profile updated successfully')
  } catch (error) {
    console.error('Error updating enhanced worker profile:', error)
    throw error
  }
}

// Job/Role management
export const createJobRequirement = async (
  companyId: string,
  jobData: Omit<JobRequirement, 'id' | 'companyId' | 'createdAt' | 'updatedAt' | 'applications' | 'matchedCandidates' | 'shortlisted'>
): Promise<string> => {
  try {
    const job: Omit<JobRequirement, 'id'> = {
      ...jobData,
      companyId,
      applications: 0,
      matchedCandidates: 0,
      shortlisted: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const docRef = await addDoc(collection(db, 'jobRequirements'), job)
    console.log('Job requirement created successfully')
    return docRef.id
  } catch (error) {
    console.error('Error creating job requirement:', error)
    throw error
  }
}

export const getJobRequirement = async (jobId: string): Promise<JobRequirement | null> => {
  try {
    const jobDoc = await getDoc(doc(db, 'jobRequirements', jobId))
    if (jobDoc.exists()) {
      const data = jobDoc.data()
      return {
        ...data,
        id: jobDoc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as JobRequirement
    }
    return null
  } catch (error) {
    console.error('Error getting job requirement:', error)
    throw error
  }
}

export const getCompanyJobs = async (companyId: string): Promise<JobRequirement[]> => {
  try {
    const jobsQuery = query(
      collection(db, 'jobRequirements'),
      where('companyId', '==', companyId),
      orderBy('createdAt', 'desc')
    )
    const snapshot = await getDocs(jobsQuery)
    
    return snapshot.docs.map(doc => {
      const data = doc.data()
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as JobRequirement
    })
  } catch (error) {
    console.error('Error getting company jobs:', error)
    throw error
  }
}

export const getCompanyDashboardStats = async (companyId: string): Promise<DashboardStats> => {
  try {
    const jobs = await getCompanyJobs(companyId)
    
    const activeJobs = jobs.filter(job => job.status === 'active').length
    const totalJobs = jobs.length
    
    // Calculate totals from all jobs
    const totalApplications = jobs.reduce((sum, job) => sum + (job.applications || 0), 0)
    const totalMatchedCandidates = jobs.reduce((sum, job) => sum + (job.matchedCandidates || 0), 0)
    const totalShortlisted = jobs.reduce((sum, job) => sum + (job.shortlisted || 0), 0)
    
    return {
      activeJobs,
      totalJobs,
      totalApplications,
      totalMatchedCandidates,
      totalShortlisted,
      jobs
    }
  } catch (error) {
    console.error('Error getting dashboard stats:', error)
    throw error
  }
} 