import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore'

export type SavedProgress = {
  player: string
  section: string
  stars: number
  coins: number
  completed: number[]
  scores: Record<number, number>
}

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyANdORz2QkvFXG11XhlQR69DoIraSGavZ8',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'chronos-citadel-ap8-term2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'chronos-citadel-ap8-term2',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'chronos-citadel-ap8-term2.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '751722792038',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:751722792038:web:447c91ad0872e66340d9a7',
}

export const firebaseEnabled = Boolean(config.apiKey && config.projectId && config.appId)

let uid = ''
let db: ReturnType<typeof getFirestore> | null = null

export async function connectCloud() {
  if (!firebaseEnabled) return false
  const app = initializeApp(config)
  const auth = getAuth(app)
  db = getFirestore(app)
  const credential = await signInAnonymously(auth)
  uid = credential.user.uid
  return true
}

export async function loadCloudProgress(): Promise<SavedProgress | null> {
  if (!db || !uid) return null
  const snapshot = await getDoc(doc(db, 'players', uid))
  return snapshot.exists() ? (snapshot.data() as SavedProgress) : null
}

export async function saveCloudProgress(progress: SavedProgress) {
  if (!db || !uid) return
  await setDoc(doc(db, 'players', uid), { ...progress, updatedAt: new Date().toISOString() }, { merge: true })
}
