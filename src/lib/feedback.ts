import type { AttendanceStatus } from '../types'
import type { AppState, Course, Group, StudentFeedback, TeacherFeedback, User } from '../types'

export const clampRating = (value: number) => Math.max(1, Math.min(5, Math.round(value)))

export const avg = (values: number[]): number => {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export const round1 = (value: number): number => Math.round(value * 10) / 10

export interface TeacherRatingSummary {
  teacherRating: number
  lessonRating: number
  understoodRate: number
  count: number
}

/** O'qituvchining o'quvchilar tomonidan berilgan feedback bo'yicha reytingi. */
export const teacherRatingSummary = (teacherId: string, feedback: StudentFeedback[]): TeacherRatingSummary => {
  const rows = feedback.filter((f) => f.teacherId === teacherId)
  return {
    teacherRating: round1(avg(rows.map((f) => f.teacherRating))),
    lessonRating: round1(avg(rows.map((f) => f.lessonRating))),
    understoodRate: rows.length ? Math.round((rows.filter((f) => f.understood).length / rows.length) * 100) : 0,
    count: rows.length,
  }
}

export interface StudentPerformanceSummary {
  overall: number
  activity: number
  participation: number
  answers: number
  homework: number
  attendanceScore: number
  count: number
}

/** O'qituvchi feedbacklari asosida o'quvchining umumiy ko'rsatkichlari. */
export const studentPerformance = (studentId: string, feedback: TeacherFeedback[]): StudentPerformanceSummary => {
  const rows = feedback.filter((f) => f.studentId === studentId)
  return {
    overall: round1(avg(rows.map((f) => f.overallScore))),
    activity: round1(avg(rows.map((f) => f.activityScore))),
    participation: round1(avg(rows.map((f) => f.participationScore))),
    answers: round1(avg(rows.map((f) => f.answersScore))),
    homework: round1(avg(rows.map((f) => f.homeworkScore))),
    attendanceScore: round1(avg(rows.map((f) => f.attendanceScore))),
    count: rows.length,
  }
}

export interface AttendanceRecord {
  date: string
  status: AttendanceStatus
}

export interface AttendanceStats {
  present: number
  absent: number
  late: number
  total: number
  attended: number
  percent: number
  records: AttendanceRecord[]
}

/** Attendance map (date -> { userId: status }) dan o'quvchi statistikasi. */
export const attendanceStats = (studentId: string, attendance: AppState['attendance']): AttendanceStats => {
  const records: AttendanceRecord[] = Object.entries(attendance)
    .map(([date, row]) => ({ date, status: row[studentId] }))
    .filter((r): r is AttendanceRecord => r.status === 'present' || r.status === 'absent' || r.status === 'late')
    .sort((a, b) => a.date.localeCompare(b.date))
  const present = records.filter((r) => r.status === 'present').length
  const absent = records.filter((r) => r.status === 'absent').length
  const late = records.filter((r) => r.status === 'late').length
  const total = records.length
  const attended = present + late
  return { present, absent, late, total, attended, percent: total ? Math.round((attended / total) * 100) : 0, records }
}

export const attendanceLabels: Record<AttendanceStatus, string> = {
  present: 'Qatnashgan',
  absent: 'Qatnashmagan',
  late: 'Kechikkan',
}

/** Ota-ona akkauntiga bog'langan farzandlarni (o'quvchilarni) topadi. */
export const parentChildren = (parent: User | null, users: User[]): User[] => {
  if (!parent) return []
  const ids = parent.childIds ?? []
  return users.filter((u) => u.role === 'student' && ids.includes(u.id))
}

export interface ChildOverview {
  group: Group | undefined
  courses: Course[]
}

/** O'quvchining guruhi va kurslarini aniqlaydi. */
export const childOverview = (child: User, courses: Course[], groups: Group[]): ChildOverview => {
  const group = groups.find((g) => g.name === child.group)
  const visible = courses.filter((c) => c.active && (child.courseIds.includes(c.id) || (group ? c.groupIds.includes(group.id) : false)))
  return { group, courses: visible }
}

export const studentGroupPeers = (student: User, users: User[]): User[] =>
  users.filter((u) => u.role === 'student' && u.group === student.group)

/** Guruh ichida o'quvchilarning umumiy reytingi (o'qituvchi feedbacklari asosida). */
export const groupRating = (studentId: string, users: User[], feedback: TeacherFeedback[]): { id: string; overall: number; rank: number }[] => {
  const student = users.find((u) => u.id === studentId)
  if (!student) return []
  const peers = studentGroupPeers(student, users)
  const scored = peers
    .map((u) => ({ id: u.id, overall: studentPerformance(u.id, feedback).overall }))
    .sort((a, b) => b.overall - a.overall)
  return scored.map((row, index) => ({ ...row, rank: index + 1 }))
}
