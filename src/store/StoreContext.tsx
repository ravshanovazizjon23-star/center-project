import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppState, Course, Exam, ExamSubmission, Exercise, GameRecord, Homework, HomeworkSubmission, HomeworkWorkStatus, Lesson, ScheduleSlot, Settings, StudentFeedback, TeacherFeedback, Topic, Transaction, User } from '../types'
import { achievements, createInitialState, defaultSettings, legacyIdMap, shopItems } from '../data/seed'
import { levelFromXp, uid } from '../lib/utils'
import { sendTelegramNotification } from '../lib/telegram'

const STORAGE_KEY = 'mars_space_premium_v9'
const LEGACY_STORAGE_KEYS = ['mars_space_premium_v8', 'mars_space_premium_v7']

type RewardInput = {
  coins?: number
  xp?: number
  reason: string
  type?: 'coin' | 'xp' | 'purchase' | 'game' | 'exercise' | 'daily' | 'achievement'
}

type NotificationAudience =
  | { kind: 'all' }
  | { kind: 'all_students' }
  | { kind: 'all_teachers' }
  | { kind: 'students_teachers' }
  | { kind: 'group'; groupId: string }
  | { kind: 'teacher'; teacherId: string }
  | { kind: 'student'; studentId: string }

type ParentInput = {
  id: string
  name: string
  phone: string
  password: string
  childIds: string[]
}

type StoreApi = AppState & {
  currentUser: User | null
  achievements: typeof achievements
  shopItems: typeof shopItems
  login: (id: string, password: string) => { ok: boolean; message: string }
  logout: () => void
  updateUser: (id: string, patch: Partial<User>) => void
  addUser: (role: User['role']) => User
  deleteUser: (id: string) => void
  assignStudentGroup: (userId: string, groupName: string) => boolean
  setGroupTeacher: (groupId: string, teacherId: string) => boolean
  saveCourse: (course: Course) => void
  deleteCourse: (id: string) => void
  saveLesson: (lesson: Lesson) => void
  deleteLesson: (id: string) => void
  saveTopic: (topic: Topic) => void
  deleteTopic: (id: string) => void
  saveGame: (game: GameRecord) => void
  deleteGame: (id: string) => void
  saveExercise: (exercise: Exercise) => void
  deleteExercise: (id: string) => void
  saveHomework: (homework: Homework) => void
  deleteHomework: (id: string) => void
  submitHomework: (submissionId: string, answers: Record<string, string>) => boolean
  gradeHomework: (submissionId: string, points: number, status: 'done' | 'not_done', feedback: string) => boolean
  saveSchedule: (slot: ScheduleSlot) => void
  deleteSchedule: (id: string) => void
  saveExam: (exam: Exam) => void
  deleteExam: (id: string) => void
  submitExam: (examId: string, studentId: string, answers: Record<string, string | string[]>, startedAt: string) => ExamSubmission | null
  sendNotification: (title: string, body: string, audience: NotificationAudience) => number
  saveStudentFeedback: (feedback: StudentFeedback) => void
  deleteStudentFeedback: (id: string) => void
  saveTeacherFeedback: (feedback: TeacherFeedback) => void
  deleteTeacherFeedback: (id: string) => void
  saveParent: (input: ParentInput) => boolean
  reward: (userId: string, input: RewardInput) => void
  claimDaily: (userId: string) => boolean
  purchase: (userId: string, itemId: string) => boolean
  completeTopic: (userId: string, topicId: string) => void
  completeExercise: (userId: string, exerciseId: string) => void
  markAttendance: (date: string, userId: string, status: 'present' | 'absent' | 'late') => void
  notify: (title: string, body: string, userId?: string) => void
  markRead: (id: string) => void
  markAllRead: (userId?: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  reset: () => void
}

const StoreContext = createContext<StoreApi | null>(null)

function mergeWithSeed<T extends { id: string }>(seed: T[], saved: T[] | undefined): T[] {
  if (!Array.isArray(saved)) return seed
  const byId = new Map(saved.map((item) => [item.id, item]))
  seed.forEach((item) => { if (!byId.has(item.id)) byId.set(item.id, item) })
  return Array.from(byId.values())
}

const mapId = (id: string) => legacyIdMap[id] ?? id

/** Eski saqlangan kurslarni yangi maydonlar bilan to‘ldirish (v8/v9 migratsiyasi). */
function normalizeCourse(c: Partial<Course> & { id: string }, seedCourses: Course[]): Course {
  const seed = seedCourses.find((item) => item.id === c.id)
  return {
    id: c.id,
    title: c.title ?? seed?.title ?? 'Kurs',
    description: c.description ?? seed?.description ?? '',
    category: c.category ?? seed?.category ?? 'Umumiy',
    cover: c.cover ?? seed?.cover ?? '🚀',
    teacherId: mapId(c.teacherId ?? seed?.teacherId ?? ''),
    groupIds: Array.isArray(c.groupIds) && c.groupIds.length ? c.groupIds : seed?.groupIds ?? [],
    duration: c.duration || seed?.duration || '',
    lessonsCount: Number(c.lessonsCount) || seed?.lessonsCount || 0,
    monthlyPlan: Array.isArray(c.monthlyPlan) && c.monthlyPlan.length ? c.monthlyPlan : seed?.monthlyPlan ?? [],
    teacherInfo: c.teacherInfo || seed?.teacherInfo || '',
    order: Number(c.order) || seed?.order || 1,
    active: Boolean(c.active),
  }
}

/** Eski saqlangan darslarni yangi sana/vaqt maydonlari bilan to‘ldirish. */
function normalizeLesson(l: Partial<Lesson> & { id: string }, seedLessons: Lesson[]): Lesson {
  const seed = seedLessons.find((item) => item.id === l.id)
  return {
    id: l.id,
    title: l.title ?? seed?.title ?? 'Dars',
    description: l.description ?? seed?.description ?? '',
    courseId: l.courseId ?? seed?.courseId ?? '',
    teacherId: mapId(l.teacherId ?? seed?.teacherId ?? ''),
    order: Number(l.order) || seed?.order || 1,
    locked: Boolean(l.locked),
    active: Boolean(l.active),
    date: l.date || seed?.date || '',
    startTime: l.startTime || seed?.startTime || '',
    endTime: l.endTime || seed?.endTime || '',
    topicTitle: l.topicTitle || seed?.topicTitle || '',
  }
}

function remapLegacyIds(state: AppState): AppState {
  return {
    ...state,
    currentUserId: state.currentUserId ? mapId(state.currentUserId) : null,
    users: state.users.map((u) => ({ ...u, id: mapId(u.id), childIds: u.childIds?.map(mapId) })),
    groups: state.groups.map((g) => ({ ...g, teacherId: mapId(g.teacherId) })),
    courses: state.courses.map((c) => ({ ...c, teacherId: mapId(c.teacherId) })),
    lessons: state.lessons.map((l) => ({ ...l, teacherId: mapId(l.teacherId) })),
    topics: state.topics.map((t) => ({ ...t, teacherId: mapId(t.teacherId) })),
    homework: state.homework.map((h) => ({
      ...h,
      teacherId: mapId(h.teacherId),
      targetId: h.targetType === 'student' ? mapId(h.targetId) : h.targetId,
      studentIds: h.studentIds.map(mapId),
    })),
    homeworkSubmissions: state.homeworkSubmissions.map((s) => ({
      ...s, studentId: mapId(s.studentId), gradedBy: s.gradedBy ? mapId(s.gradedBy) : s.gradedBy,
    })),
    schedule: state.schedule.map((s) => ({ ...s, teacherId: mapId(s.teacherId) })),
    exams: state.exams.map((e) => ({ ...e, teacherId: mapId(e.teacherId) })),
    examSubmissions: state.examSubmissions.map((s) => ({ ...s, studentId: mapId(s.studentId) })),
    studentFeedback: state.studentFeedback.map((f) => ({
      ...f, studentId: mapId(f.studentId), teacherId: mapId(f.teacherId),
    })),
    teacherFeedback: state.teacherFeedback.map((f) => ({
      ...f, studentId: mapId(f.studentId), teacherId: mapId(f.teacherId),
    })),
    transactions: state.transactions.map((t) => ({ ...t, userId: mapId(t.userId) })),
    notifications: state.notifications.map((n) => ({
      ...n,
      userId: n.userId ? mapId(n.userId) : n.userId,
      targetId: n.audience === 'student' || n.audience === 'teacher'
        ? (n.targetId ? mapId(n.targetId) : n.targetId)
        : n.targetId,
    })),
    attendance: Object.fromEntries(Object.entries(state.attendance).map(([date, row]) => [
      date,
      Object.fromEntries(Object.entries(row).map(([uid, status]) => [mapId(uid), status])),
    ])),
    lastDailyClaim: Object.fromEntries(Object.entries(state.lastDailyClaim).map(([uid, date]) => [mapId(uid), date])),
  }
}

function loadState(): AppState {
  try {
    const legacyRaw = LEGACY_STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean) ?? null
    const raw = localStorage.getItem(STORAGE_KEY) ?? legacyRaw
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key))
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    const fresh = createInitialState()
    const baseUsers = parsed.users?.length ? parsed.users : fresh.users
    const seedParents = fresh.users.filter((u) => u.role === 'parent')
    const users = [...baseUsers, ...seedParents.filter((p) => !baseUsers.some((u) => u.id === p.id))]
    return remapLegacyIds({
      ...fresh,
      ...parsed,
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      users,
      groups: parsed.groups?.length ? parsed.groups : fresh.groups,
      courses: parsed.courses?.length ? parsed.courses.map((c) => normalizeCourse(c, fresh.courses)) : fresh.courses,
      lessons: parsed.lessons?.length ? parsed.lessons.map((l) => normalizeLesson(l, fresh.lessons)) : fresh.lessons,
      topics: parsed.topics?.length ? parsed.topics : fresh.topics,
      games: parsed.games?.length ? parsed.games : fresh.games,
      exercises: parsed.exercises?.length ? parsed.exercises : fresh.exercises,
      homework: parsed.homework?.length ? parsed.homework : fresh.homework,
      homeworkSubmissions: parsed.homeworkSubmissions?.length ? parsed.homeworkSubmissions : fresh.homeworkSubmissions,
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : fresh.schedule,
      exams: mergeWithSeed(fresh.exams, parsed.exams),
      examSubmissions: mergeWithSeed(fresh.examSubmissions, parsed.examSubmissions),
      studentFeedback: Array.isArray(parsed.studentFeedback) ? parsed.studentFeedback : fresh.studentFeedback,
      teacherFeedback: Array.isArray(parsed.teacherFeedback) ? parsed.teacherFeedback : fresh.teacherFeedback,
      attendance: { ...structuredClone(fresh.attendance), ...(parsed.attendance ?? {}) },
    })
  } catch {
    return createInitialState()
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', state.settings.accent)
    root.style.setProperty('--purple', state.settings.purple)
    root.style.setProperty('--cyan', state.settings.cyan)
    root.style.setProperty('--bg', '#070910')
    document.title = state.settings.platformName
  }, [state.settings])

  const update = useCallback((fn: (prev: AppState) => AppState) => setState((prev) => fn(prev)), [])

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  )

  const notify = useCallback((title: string, body: string, userId?: string) => {
    // Sarlavha, matn va izohlar Telegram kanaliga ham boradi.
    sendTelegramNotification(title, body)
    update((prev) => ({
      ...prev,
      notifications: [
        { id: uid('n'), title, body, userId, date: new Date().toISOString(), read: false },
        ...prev.notifications,
      ].slice(0, 60),
    }))
  }, [update])

  const sendNotification = useCallback((title: string, body: string, audience: NotificationAudience) => {
    const group = audience.kind === 'group' ? state.groups.find((g) => g.id === audience.groupId) : undefined
    const targets = state.users.filter((u) => {
      switch (audience.kind) {
        case 'all':
        case 'students_teachers': return u.role !== 'admin'
        case 'all_students': return u.role === 'student'
        case 'all_teachers': return u.role === 'teacher'
        case 'group': return (u.role === 'student' && u.group === group?.name) || u.id === group?.teacherId
        case 'teacher': return u.id === audience.teacherId
        case 'student': return u.id === audience.studentId
      }
    })
    const date = new Date().toISOString()
    const targetId = audience.kind === 'group' ? audience.groupId
      : audience.kind === 'teacher' ? audience.teacherId
      : audience.kind === 'student' ? audience.studentId : undefined
    update((prev) => ({
      ...prev,
      notifications: [
        ...targets.map((u) => ({
          id: uid('n'), title, body, date, read: false,
          userId: u.id, audience: audience.kind, targetId,
        })),
        ...prev.notifications,
      ].slice(0, 200),
    }))
    sendTelegramNotification(`Admin xabari: ${title}`, `${body}\nQabul qiluvchilar: ${targets.length} ta`)
    return targets.length
  }, [state.users, state.groups, update])

  const saveSchedule = useCallback((slot: ScheduleSlot) => {
    update((prev) => ({
      ...prev,
      schedule: prev.schedule.some((s) => s.id === slot.id)
        ? prev.schedule.map((s) => s.id === slot.id ? slot : s)
        : [...prev.schedule, slot],
    }))
  }, [update])

  const deleteSchedule = useCallback((id: string) => {
    update((prev) => ({ ...prev, schedule: prev.schedule.filter((s) => s.id !== id) }))
  }, [update])

  const saveExam = useCallback((exam: Exam) => {
    update((prev) => ({
      ...prev,
      exams: prev.exams.some((e) => e.id === exam.id)
        ? prev.exams.map((e) => e.id === exam.id ? exam : e)
        : [exam, ...prev.exams],
    }))
  }, [update])

  const deleteExam = useCallback((id: string) => {
    update((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
      examSubmissions: prev.examSubmissions.filter((s) => s.examId !== id),
    }))
  }, [update])

  const submitExam = useCallback((examId: string, studentId: string, answers: Record<string, string | string[]>, startedAt: string) => {
    const exam = state.exams.find((e) => e.id === examId)
    if (!exam || state.examSubmissions.some((s) => s.examId === examId && s.studentId === studentId)) return null
    let correct = 0
    exam.questions.forEach((q) => {
      if (q.kind === 'multi') {
        const given = Array.isArray(answers[q.id]) ? answers[q.id] as string[] : []
        const accepted = q.answers ?? [q.answer]
        if (given.length === accepted.length && accepted.every((a) => given.includes(a))) correct += 1
      } else if (String(answers[q.id] ?? '') === q.answer) {
        correct += 1
      }
    })
    const total = exam.questions.length
    const percent = total ? Math.round((correct / total) * 100) : 0
    const result: ExamSubmission = {
      id: uid('es'), examId, studentId, answers, correct, total, percent,
      score: percent, startedAt, submittedAt: new Date().toISOString(),
    }
    update((prev) => ({ ...prev, examSubmissions: [result, ...prev.examSubmissions] }))
    const student = state.users.find((u) => u.id === studentId)
    notify('Imtihon yakunlandi', `${student?.name ?? studentId} · ${exam.title}\n${correct}/${total} to‘g‘ri · ${percent}% · ${percent} ball`, studentId)
    return result
  }, [state.exams, state.examSubmissions, state.users, update, notify])

  const reward = useCallback((userId: string, input: RewardInput) => {
    update((prev) => {
      const user = prev.users.find((u) => u.id === userId)
      if (!user) return prev
      const coins = input.coins ?? 0
      const xp = input.xp ?? 0
      const nextXp = Math.max(0, user.xp + xp)
      const level = levelFromXp(nextXp, prev.settings.levelStep)
      const transactions: Transaction[] = [
        {
          id: uid('tr'), userId, userName: user.name,
          type: input.type ?? (coins ? 'coin' : 'xp'),
          amount: coins || xp,
          reason: input.reason,
          date: new Date().toISOString(),
        } as Transaction,
        ...prev.transactions,
      ].slice(0, 300)
      const newAchievements = achievements.filter((a) => {
        if (user.achievements.includes(a.id)) return false
        if (a.id === 'a5') return user.coins + coins >= a.target
        if (a.id === 'a6') return level >= a.target
        return false
      })
      return {
        ...prev,
        users: prev.users.map((u) => u.id === userId ? {
          ...u,
          coins: Math.max(0, u.coins + coins),
          xp: nextXp,
          level,
          achievements: [...u.achievements, ...newAchievements.map((a) => a.id)],
        } : u),
        transactions,
        notifications: [
          ...newAchievements.map((a) => ({
            id: uid('n'), title: `Yutuq: ${a.name}`, body: a.description,
            date: new Date().toISOString(), read: false, userId,
          })),
          ...prev.notifications,
        ].slice(0, 60),
      }
    })
  }, [update])

  const assignStudentGroup = useCallback((userId: string, groupName: string) => {
    const group = state.groups.find((g) => g.name === groupName)
    if (!group || !state.users.some((u) => u.id === userId && u.role === 'student')) return false
    update((prev) => ({
      ...prev,
      users: prev.users.map((u) => u.id === userId ? { ...u, group: group.name } : u),
    }))
    return true
  }, [state.groups, state.users, update])

  const setGroupTeacher = useCallback((groupId: string, teacherId: string) => {
    const group = state.groups.find((g) => g.id === groupId)
    const teacher = state.users.find((u) => u.id === teacherId && u.role === 'teacher')
    if (!group || !teacher) return false
    update((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => g.id === groupId ? { ...g, teacherId } : g),
    }))
    return true
  }, [state.groups, state.users, update])

  const api = useMemo<StoreApi>(() => ({
    ...state,
    currentUser,
    achievements,
    shopItems,
    login(id, password) {
      const user = state.users.find((u) => u.id === id.trim() && u.password === password)
      if (!user) return { ok: false, message: 'ID yoki parol noto‘g‘ri' }
      if (user.status === 'blocked') return { ok: false, message: 'Bu akkaunt bloklangan' }
      update((prev) => ({
        ...prev,
        currentUserId: user.id,
        users: prev.users.map((u) => u.id === user.id ? { ...u, lastActive: new Date().toISOString() } : u),
      }))
      return { ok: true, message: user.role }
    },
    logout() { update((prev) => ({ ...prev, currentUserId: null })) },
    updateUser(id, patch) {
      update((prev) => ({
        ...prev,
        users: prev.users.map((u) => u.id === id ? {
          ...u, ...patch,
          level: patch.xp != null ? levelFromXp(patch.xp, prev.settings.levelStep) : u.level,
        } : u),
      }))
    },
    addUser(role) {
      const prefix = role === 'teacher' ? 'tch' : role === 'student' ? 'stu' : 'adm'
      const used = new Set(state.users.map((u) => u.id))
      let id = ''
      do {
        id = `${prefix}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`
      } while (used.has(id))
      const user: User = {
        ...createInitialState().users[0],
        id,
        role,
        name: role === 'teacher' ? 'Yangi o‘qituvchi' : 'Yangi o‘quvchi',
        password: String(Math.floor(Math.random() * 1000000)).padStart(6, '0'),
        email: `${id}@mars.space`,
        avatar: role === 'teacher' ? 'O' : 'Y',
        group: '', specialty: '', courseIds: [], coins: 0, xp: 0, level: 1,
        completedTopics: [], completedLessons: [], completedCourses: [], completedExercises: [], achievements: [],
        joinedAt: new Date().toISOString(), lastActive: new Date().toISOString(),
      }
      update((prev) => ({ ...prev, users: [...prev.users, user] }))
      return user
    },
    deleteUser(id) {
      update((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== id),
        currentUserId: prev.currentUserId === id ? null : prev.currentUserId,
      }))
    },
    assignStudentGroup,
    setGroupTeacher,
    saveCourse(course) {
      update((prev) => ({
        ...prev,
        courses: prev.courses.some((c) => c.id === course.id)
          ? prev.courses.map((c) => c.id === course.id ? course : c)
          : [...prev.courses, course],
      }))
    },
    deleteCourse(id) { update((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== id) })) },
    saveLesson(lesson) {
      update((prev) => ({
        ...prev,
        lessons: prev.lessons.some((l) => l.id === lesson.id)
          ? prev.lessons.map((l) => l.id === lesson.id ? lesson : l)
          : [...prev.lessons, lesson],
      }))
    },
    deleteLesson(id) { update((prev) => ({ ...prev, lessons: prev.lessons.filter((l) => l.id !== id) })) },
    saveTopic(topic) {
      update((prev) => ({
        ...prev,
        topics: prev.topics.some((t) => t.id === topic.id)
          ? prev.topics.map((t) => t.id === topic.id ? topic : t)
          : [...prev.topics, topic],
      }))
    },
    deleteTopic(id) { update((prev) => ({ ...prev, topics: prev.topics.filter((t) => t.id !== id) })) },
    saveGame(game) {
      update((prev) => ({
        ...prev,
        games: prev.games.some((g) => g.id === game.id)
          ? prev.games.map((g) => g.id === game.id ? game : g)
          : [...prev.games, game],
      }))
    },
    deleteGame(id) { update((prev) => ({ ...prev, games: prev.games.filter((g) => g.id !== id) })) },
    saveExercise(exercise) {
      update((prev) => ({
        ...prev,
        exercises: prev.exercises.some((e) => e.id === exercise.id)
          ? prev.exercises.map((e) => e.id === exercise.id ? exercise : e)
          : [...prev.exercises, exercise],
      }))
    },
    deleteExercise(id) { update((prev) => ({ ...prev, exercises: prev.exercises.filter((e) => e.id !== id) })) },
    saveHomework(homework) {
      const isNew = !state.homework.some((h) => h.id === homework.id)
      update((prev) => {
        const existing = prev.homework.some((h) => h.id === homework.id)
        const homeworkList = existing
          ? prev.homework.map((h) => h.id === homework.id ? homework : h)
          : [...prev.homework, homework]
        const prevIds = prev.homeworkSubmissions.filter((s) => s.homeworkId === homework.id).map((s) => s.studentId)
        const freshSubs: HomeworkSubmission[] = homework.studentIds
          .filter((sid) => !prevIds.includes(sid))
          .map((sid) => ({
            id: uid('hs'),
            homeworkId: homework.id,
            studentId: sid,
            status: 'assigned',
            answers: {},
            correct: 0,
            total: homework.questions.length,
            percent: 0,
            points: null,
            feedback: '',
            createdAt: new Date().toISOString(),
          }))
        const kept = prev.homeworkSubmissions.filter((s) => s.homeworkId !== homework.id || homework.studentIds.includes(s.studentId))
        return { ...prev, homework: homeworkList, homeworkSubmissions: [...freshSubs, ...kept] }
      })
      notify(
        isNew ? 'Yangi uyga vazifa' : 'Uyga vazifa yangilandi',
        `${homework.title}\n${homework.description || 'Tavsif yo‘q'}\n${homework.studentIds.length} ta o‘quvchi · muddat: ${homework.dueDate.slice(0, 10)}`,
      )
    },
    deleteHomework(id) {
      update((prev) => ({
        ...prev,
        homework: prev.homework.filter((h) => h.id !== id),
        homeworkSubmissions: prev.homeworkSubmissions.filter((s) => s.homeworkId !== id),
      }))
    },
    submitHomework(submissionId, answers) {
      const sub = state.homeworkSubmissions.find((s) => s.id === submissionId)
      const hw = state.homework.find((h) => h.id === sub?.homeworkId)
      if (!sub || !hw || sub.status === 'done') return false
      const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
      const correct = hw.questions.filter((q) => normalize(answers[q.id] ?? '') === normalize(q.answer)).length
      const total = hw.questions.length
      const percent = total ? Math.round((correct / total) * 100) : 0
      update((prev) => ({
        ...prev,
        homeworkSubmissions: prev.homeworkSubmissions.map((s) => s.id === submissionId ? {
          ...s,
          answers,
          correct,
          total,
          percent,
          status: 'submitted' as HomeworkWorkStatus,
          submittedAt: new Date().toISOString(),
        } : s),
      }))
      const student = state.users.find((u) => u.id === sub.studentId)
      notify('Uyga vazifa topshirildi', `${student?.name ?? 'O‘quvchi'} · ${hw.title} · ${correct}/${total} (${percent}%)`, hw.teacherId)
      return true
    },
    gradeHomework(submissionId, points, status, feedback) {
      const sub = state.homeworkSubmissions.find((s) => s.id === submissionId)
      const hw = state.homework.find((h) => h.id === sub?.homeworkId)
      if (!sub || !hw) return false
      update((prev) => ({
        ...prev,
        homeworkSubmissions: prev.homeworkSubmissions.map((s) => s.id === submissionId ? {
          ...s,
          status,
          points: Math.max(0, Math.min(100, points)),
          feedback,
          gradedAt: new Date().toISOString(),
          gradedBy: prev.currentUserId ?? hw.teacherId,
        } : s),
      }))
      const finalPoints = Math.max(0, Math.min(100, points))
      const studentName = state.users.find((u) => u.id === sub.studentId)?.name ?? sub.studentId
      notify('Uyga vazifa baholandi', `${studentName} · ${hw.title}\n${status === 'done' ? 'Qabul qilindi' : 'Qilinmadi'} · ${finalPoints} ball\nIzoh: ${feedback.trim() || 'Izoh yo‘q'}`, sub.studentId)
      return true
    },
    saveStudentFeedback(feedback) {
      update((prev) => {
        const byId = prev.studentFeedback.some((f) => f.id === feedback.id)
        if (byId) {
          return { ...prev, studentFeedback: prev.studentFeedback.map((f) => f.id === feedback.id ? feedback : f) }
        }
        // Har bir dars uchun faqat bir marta baholash mumkin.
        if (prev.studentFeedback.some((f) => f.studentId === feedback.studentId && f.lessonId === feedback.lessonId)) {
          return prev
        }
        return { ...prev, studentFeedback: [feedback, ...prev.studentFeedback] }
      })
    },
    deleteStudentFeedback(id) {
      update((prev) => ({ ...prev, studentFeedback: prev.studentFeedback.filter((f) => f.id !== id) }))
    },
    saveTeacherFeedback(feedback) {
      update((prev) => {
        const existing = prev.teacherFeedback.find((f) =>
          f.id === feedback.id ||
          (f.studentId === feedback.studentId && f.lessonId === feedback.lessonId && f.teacherId === feedback.teacherId),
        )
        if (existing) {
          return { ...prev, teacherFeedback: prev.teacherFeedback.map((f) => f.id === existing.id ? { ...feedback, id: existing.id } : f) }
        }
        return { ...prev, teacherFeedback: [feedback, ...prev.teacherFeedback] }
      })
    },
    deleteTeacherFeedback(id) {
      update((prev) => ({ ...prev, teacherFeedback: prev.teacherFeedback.filter((f) => f.id !== id) }))
    },
    saveParent(input) {
      const conflict = state.users.find((u) => u.id === input.id)
      if (conflict && conflict.role !== 'parent') return false
      update((prev) => {
        const existing = prev.users.find((u) => u.id === input.id)
        const fresh = createInitialState().users[0]
        const base: User = existing ?? {
          ...fresh,
          id: input.id,
          role: 'parent',
          name: input.name,
          password: input.password,
          email: `${input.id}@mars.space`,
          avatar: input.name.slice(0, 1) || 'O',
          group: '',
          specialty: '',
          courseIds: [],
          coins: 0,
          xp: 0,
          level: 1,
          completedTopics: [], completedLessons: [], completedCourses: [], completedExercises: [],
          achievements: [],
          joinedAt: new Date().toISOString(),
          lastActive: new Date().toISOString(),
        }
        const parent: User = {
          ...base,
          id: input.id,
          role: 'parent',
          name: input.name,
          phone: input.phone,
          password: input.password,
          childIds: input.childIds,
        }
        return { ...prev, users: existing ? prev.users.map((u) => u.id === input.id ? parent : u) : [...prev.users, parent] }
      })
      return true
    },
    reward,
    claimDaily(userId) {
      const today = new Date().toISOString().slice(0, 10)
      if (state.lastDailyClaim[userId] === today) return false
      update((prev) => ({
        ...prev,
        lastDailyClaim: { ...prev.lastDailyClaim, [userId]: today },
      }))
      reward(userId, { coins: state.settings.dailyCoins, xp: state.settings.dailyXp, reason: 'Kunlik kirish bonusi', type: 'daily' })
      return true
    },
    purchase(userId, itemId) {
      const item = shopItems.find((i) => i.id === itemId)
      const user = state.users.find((u) => u.id === userId)
      if (!item || !user || user.coins < item.price) return false
      update((prev) => ({
        ...prev,
        users: prev.users.map((u) => u.id === userId ? {
          ...u,
          coins: u.coins - item.price,
          xp: itemId === 's3' ? u.xp + 100 : u.xp,
          achievements: itemId === 's5' && !u.achievements.includes('legend') ? [...u.achievements, 'legend'] : u.achievements,
        } : u),
        transactions: [{ id: uid('tr'), userId, userName: user.name, type: 'purchase' as Transaction['type'], amount: -item.price, reason: item.name, date: new Date().toISOString() }, ...prev.transactions].slice(0, 300),
      }))
      notify('Xarid bajarildi', `${item.name} sotib olindi.`, userId)
      return true
    },
    completeTopic(userId, topicId) {
      const user = state.users.find((u) => u.id === userId)
      if (!user || user.completedTopics.includes(topicId)) return
      update((prev) => ({
        ...prev,
        users: prev.users.map((u) => u.id === userId ? { ...u, completedTopics: [...u.completedTopics, topicId] } : u),
      }))
      reward(userId, { xp: 15, coins: 10, reason: 'Mavzu yakunlandi', type: 'exercise' })
      const done = user.completedTopics.length + 1
      if (done === 1 || done === 5) {
        const a = achievements.find((x) => x.target === done && x.id !== 'a5' && x.id !== 'a6')
        if (a && !user.achievements.includes(a.id)) {
          update((prev) => ({
            ...prev,
            users: prev.users.map((u) => u.id === userId ? { ...u, achievements: [...u.achievements, a.id], xp: u.xp + a.rewardXp } : u),
          }))
        }
      }
    },
    completeExercise(userId, exerciseId) {
      const exercise = state.exercises.find((e) => e.id === exerciseId)
      if (!exercise) return
      const user = state.users.find((u) => u.id === userId)
      if (user?.completedExercises.includes(exerciseId)) return
      update((prev) => ({
        ...prev,
        users: prev.users.map((u) => u.id === userId ? { ...u, completedExercises: [...u.completedExercises, exerciseId] } : u),
      }))
      reward(userId, { xp: exercise.rewardXp, coins: exercise.rewardCoins, reason: `Mashq: ${exercise.title}`, type: 'exercise' })
    },
    markAttendance(date, userId, statusValue) {
      update((prev) => ({
        ...prev,
        attendance: { ...prev.attendance, [date]: { ...(prev.attendance[date] ?? {}), [userId]: statusValue } },
      }))
    },
    saveSchedule,
    deleteSchedule,
    saveExam,
    deleteExam,
    submitExam,
    sendNotification,
    notify,
    markRead(id) {
      update((prev) => ({ ...prev, notifications: prev.notifications.map((n) => n.id === id ? { ...n, read: true } : n) }))
    },
    markAllRead(userId) {
      update((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => !userId || n.userId === userId ? { ...n, read: true } : n),
      }))
    },
    updateSettings(patch) { update((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } })) },
    reset() {
      localStorage.removeItem(STORAGE_KEY)
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key))
      setState(createInitialState())
    },
  }), [state, currentUser, update, notify, reward, assignStudentGroup, setGroupTeacher, sendNotification, saveSchedule, deleteSchedule, saveExam, deleteExam, submitExam])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export type { StoreApi, RewardInput, NotificationAudience, ParentInput }
