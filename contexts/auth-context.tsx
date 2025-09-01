'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { auth } from '../lib/firebase'
import { AuthUser, UserRole } from '../lib/types'
import { getUserRole, setUserRole } from '../lib/services'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  signUp: (email: string, password: string, role: UserRole) => Promise<User>
  signIn: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          console.log('User authenticated, fetching role:', firebaseUser.uid)
          const role = await getUserRole(firebaseUser.uid)
          
          if (role) {
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              role: role
            })
            console.log('User set with role:', role)
          } else {
            console.log('No role found for user, will retry:', firebaseUser.uid)
            // For newly created users, retry after a short delay
            setTimeout(async () => {
              try {
                const retryRole = await getUserRole(firebaseUser.uid)
                if (retryRole) {
                  setUser({
                    id: firebaseUser.uid,
                    email: firebaseUser.email!,
                    role: retryRole
                  })
                  console.log('User set with role on retry:', retryRole)
                } else {
                  console.error('Still no role found for user after retry:', firebaseUser.uid)
                  setUser(null)
                }
              } catch (retryError) {
                console.error('Error getting user role on retry:', retryError)
                setUser(null)
              }
            }, 2000)
          }
        } catch (error) {
          console.error('Error getting user role:', error)
          // If there's a permission error, don't default to worker - sign them out
          if (error && typeof error === 'object' && 'code' in error && error.code === 'permission-denied') {
            console.log('Permission denied, signing out user')
            await signOut(auth)
          }
          setUser(null)
        }
      } else {
        console.log('User signed out')
        setUser(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signUp = async (email: string, password: string, role: UserRole): Promise<User> => {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    // Set the user role in Firestore
    await setUserRole(result.user.uid, role)
    return result.user
  }

  const signIn = async (email: string, password: string): Promise<User> => {
    const result = await signInWithEmailAndPassword(auth, email, password)
    return result.user
  }

  const logout = async (): Promise<void> => {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signUp,
      signIn,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 