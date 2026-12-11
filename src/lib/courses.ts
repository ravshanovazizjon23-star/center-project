import type { Course, Group, Lesson, User } from '../types'

export type LessonStatus = 'active' | 'past' | 'upcoming'

export const lessonStartAt = (lesson: Lesson): Date | null => {
  if (!lesson.date) return null
  const date = new Date(`${lesson.date}T${lesson.startTime || '00:00'}`)
  return Number.isNaN(date.getTime()) ? null : date
}

export const lessonEndAt = (lesson: Lesson): Date | null => {
  if (!lesson.date) return null
  const date = new Date(`${lesson.date}T${lesson.endTime || lesson.startTime || '23:59'}`)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Aktiv dars ustuvor, aks holda sana/vaqtga qarab o‘tgan yoki kelgusi dars. */
export const lessonStatus = (lesson: Lesson, now = new Date()): LessonStatus => {
  if (lesson.active) return 'active'
  const end = lessonEndAt(lesson)
  if (end && end.getTime() < now.getTime()) return 'past'
  return 'upcoming'
}

export const lessonTimestamp = (lesson: Lesson): number => {
  const date = lessonStartAt(lesson)
  return date ? date.getTime() : Number.MAX_SAFE_INTEGER
}

export const sortLessons = (list: Lesson[]): Lesson[] =>
  [...list].sort((a, b) => lessonTimestamp(a) - lessonTimestamp(b) || a.order - b.order)

export const courseGroups = (course: Course, groups: Group[]): Group[] =>
  groups.filter((group) => course.groupIds.includes(group.id))

export const isCourseForStudent = (course: Course, student: User, groups: Group[]): boolean => {
  if (student.courseIds.includes(course.id)) return true
  const myGroupIds = groups.filter((group) => group.name === student.group).map((group) => group.id)
  return course.groupIds.some((id) => myGroupIds.includes(id))
}

export const studentCourses = (courses: Course[], student: User, groups: Group[]): Course[] =>
  courses.filter((course) => course.active && isCourseForStudent(course, student, groups))

export const formatLessonDate = (date: string): string => {
  if (!date) return 'Sana belgilanmagan'
  const parsed = new Date(`${date}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const formatLessonTime = (lesson: Lesson): string => {
  if (lesson.startTime && lesson.endTime) return `${lesson.startTime} – ${lesson.endTime}`
  return lesson.startTime || lesson.endTime || 'Vaqt belgilanmagan'
}

export const statusLabels: Record<LessonStatus, string> = {
  active: 'Aktiv dars',
  past: 'O‘tgan dars',
  upcoming: 'Kelgusi dars',
}

export const statusBadgeClass: Record<LessonStatus, string> = {
  active: 'badge-orange',
  past: 'badge-green',
  upcoming: 'badge-cyan',
}
