import { NextResponse } from 'next/server'
import { auth } from '@/lib/firebase-admin'
import { enhancedWorkerProfileSchema } from '@/lib/schemas'
import { getFirestore } from 'firebase-admin/firestore'

export async function POST(request: Request) {
  try {
    const token = request.headers.get('Authorization')?.split('Bearer ')[1]
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decodedToken = await auth.verifyIdToken(token)
    const uid = decodedToken.uid
    

    const json = await request.json()
    const result = enhancedWorkerProfileSchema.safeParse(json)

    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: 400 })
    }

    const db = getFirestore()
    const workerRef = db.collection('workers').doc(uid)

    await workerRef.set({
      enhancedProfile: result.data,
      profileCompleted: true,
      updatedAt: new Date(),
    }, { merge: true })

    return NextResponse.json({ success: true, message: 'Profile updated successfully' })
  } catch (error: unknown) {
    console.error('Error updating profile:', error)
    if ((error as { code?: string }).code === 'auth/id-token-expired') {
      return NextResponse.json({ error: 'Token expired' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
