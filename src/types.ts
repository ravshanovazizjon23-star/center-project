export type Role = 'student' | 'teacher' | 'admin' | 'parent'
export type Status = 'active' | 'blocked'
export type AttendanceStatus = 'present' | 'absent' | 'late'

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
  /** Parent akkauntlari uchun telefon raqami. */
  phone?: string
  /** Parent akkauntiga bog‘langan farzandlarning (o‘quvchi) ID lari. */
  childIds?: string[]
}

export interface CourseMonthlyPlan {
  id: string
  month: string
  title: string
  lessons: string[]
  note?: string
}

export interface Course {
  id: string
  title: string
  description: string
  category: string
  cover: string
  teacherId: string
  groupIds: string[]
  duration: string
  lessonsCount: number
  monthlyPlan: CourseMonthlyPlan[]
  teacherInfo: string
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
  date: string
  startTime: string
  endTime: string
  topicTitle: string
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

export type HomeworkWorkStatus = 'assigned' | 'submitted' | 'done' | 'not_done'

export interface HomeworkQuestion {
  id: string
  question: string
  options: string[]
  answer: string
}

export interface Homework {
  id: string
  title: string
  description: string
  teacherId: string
  targetType: 'student' | 'group'
  targetId: string
  studentIds: string[]
  questions: HomeworkQuestion[]
  dueDate: string
  createdAt: string
  active: boolean
}

export interface HomeworkSubmission {
  id: string
  homeworkId: string
  studentId: string
  status: HomeworkWorkStatus
  answers: Record<string, string>
  correct: number
  total: number
  percent: number
  points: number | null
  feedback: string
  createdAt: string
  submittedAt?: string
  gradedAt?: string
  gradedBy?: string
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
  audience?: 'all' | 'all_students' | 'all_teachers' | 'students_teachers' | 'group' | 'teacher' | 'student'
  targetId?: string
}

export type Weekday = 'Dushanba' | 'Seshanba' | 'Chorshanba' | 'Payshanba' | 'Juma' | 'Shanba'

export const WEEKDAYS: Weekday[] = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']

export interface ScheduleSlot {
  id: string
  groupId: string
  teacherId: string
  subject: string
  day: Weekday
  startTime: string
  endTime: string
  room?: string
  note?: string
  createdAt: string
}

export type ExamQuestionKind = 'single' | 'multi' | 'tf'

export interface ExamQuestion {
  id: string
  question: string
  kind: ExamQuestionKind
  options: string[]
  answer: string
  answers?: string[]
}

export interface Exam {
  id: string
  title: string
  description: string
  teacherId: string
  groupId: string
  durationMinutes: number
  questions: ExamQuestion[]
  active: boolean
  createdAt: string
}

export interface ExamSubmission {
  id: string
  examId: string
  studentId: string
  answers: Record<string, string | string[]>
  correct: number
  total: number
  percent: number
  score: number
  startedAt: string
  submittedAt: string
}

/** O‘quvchi tomonidan dars yakunlangach beriladigan feedback. */
export interface StudentFeedback {
  id: string
  studentId: string
  teacherId: string
  courseId: string
  lessonId: string
  /** Dars sanasi (YYYY-MM-DD) yoki yuborilgan sana. */
  date: string
  lessonRating: number
  teacherRating: number
  understood: boolean
  comment: string
  suggestion: string
  createdAt: string
}

/** O‘qituvchi tomonidan o‘quvchi haqida har bir darsdan keyin beriladigan feedback. */
export interface TeacherFeedback {
  id: string
  teacherId: string
  studentId: string
  courseId: string
  lessonId: string
  date: string
  attendanceScore: number
  activityScore: number
  answersScore: number
  homeworkScore: number
  participationScore: number
  overallScore: number
  strengths: string
  improvements: string
  comment: string
  createdAt: string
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
  homework: Homework[]
  homeworkSubmissions: HomeworkSubmission[]
  schedule: ScheduleSlot[]
  exams: Exam[]
  examSubmissions: ExamSubmission[]
  studentFeedback: StudentFeedback[]
  teacherFeedback: TeacherFeedback[]
  transactions: Transaction[]
  notifications: AppNotification[]
  attendance: Record<string, Record<string, AttendanceStatus>>
  settings: Settings
  currentUserId: string | null
  lastDailyClaim: Record<string, string>
}
