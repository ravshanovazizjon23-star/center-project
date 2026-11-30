export type Role = 'student' | 'teacher' | 'admin'
export type Status = 'active' | 'blocked'

export interface Group {
  id: string
  name: string
  teacherId: string
  color: string
  description: string
}

export interface User {
  id: string
  password: string
  role: Role
  name: string
  email: string
  avatar: string
  group: string
  specialty: string
  courseIds: string[]
  coins: number
  xp: number
  level: number
  status: Status
  streak: number
  completedTopics: string[]
  completedLessons: string[]
  completedCourses: string[]
  completedExercises: string[]
  achievements: string[]
  joinedAt: string
  lastActive: string
}

export interface Course {
  id: string
  title: string
  description: string
  category: string
  cover: string
  teacherId: string
  order: number
  active: boolean
}

export interface Lesson {
  id: string
  title: string
  description: string
  courseId: string
  teacherId: string
  order: number
  locked: boolean
  active: boolean
}

export interface CodeBlock {
  language: string
  code: string
}

export interface Topic {
  id: string
  title: string
  description: string
  content: string[]
  images: string[]
  videoUrl: string
  code?: CodeBlock
  examples: string[]
  courseId: string
  lessonId: string
  teacherId: string
  order: number
  updatedAt: string
}

export type GameKind = 'memory' | 'quiz' | 'coding' | 'math' | 'logic'

export interface GameRecord {
  id: string
  title: string
  icon: string
  description: string
  kind: GameKind
  rewardCoins: number
  rewardXp: number
  active: boolean
}

export type ExerciseKind = 'mcq' | 'tf' | 'coding' | 'drag' | 'quiz'

export interface Exercise {
  id: string
  title: string
  category: string
  kind: ExerciseKind
  question: string
  options: string[]
  answer: string
  explanation: string
  rewardXp: number
  rewardCoins: number
  active: boolean
}

export interface Transaction {
  id: string
  userId: string
  userName: string
  type: 'coin' | 'xp' | 'purchase' | 'game' | 'exercise' | 'daily' | 'achievement'
  amount: number
  reason: string
  date: string
}

export interface Achievement {
  id: string
  name: string
  icon: string
  description: string
  target: number
  rewardXp: number
}

export interface ShopItem {
  id: string
  name: string
  icon: string
  description: string
  price: number
}

export interface AppNotification {
  id: string
  title: string
  body: string
  date: string
  read: boolean
  userId?: string
}

export interface Settings {
  platformName: string
  tagline: string
  logo: string
  accent: string
  purple: string
  cyan: string
  levelStep: number
  dailyCoins: number
  dailyXp: number
  gameCoins: number
  exerciseXp: number
  maintenance: boolean
  notifications: boolean
}

export interface AppState {
  users: User[]
  groups: Group[]
  courses: Course[]
  lessons: Lesson[]
  topics: Topic[]
  games: GameRecord[]
  exercises: Exercise[]
  transactions: Transaction[]
  notifications: AppNotification[]
  attendance: Record<string, Record<string, 'present' | 'absent' | 'late'>>
  settings: Settings
  currentUserId: string | null
  lastDailyClaim: Record<string, string>
}
