import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppState, Course, Exercise, GameRecord, Lesson, Settings, Topic, Transaction, User } from '../types'
import { achievements, createInitialState, defaultSettings, shopItems } from '../data/seed'
import { levelFromXp, uid } from '../lib/utils'

const STORAGE_KEY = 'mars_space_premium_v2'

type RewardInput = {
  coins?: number
  xp?: number
  reason: string
  type?: 'coin' | 'xp' | 'purchase' | 'game' | 'exercise' | 'daily' | 'achievement'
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

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    const fresh = createInitialState()
    return {
      ...fresh,
      ...parsed,
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      users: parsed.users?.length ? parsed.users : fresh.users,
      groups: parsed.groups?.length ? parsed.groups : fresh.groups,
      courses: parsed.courses?.length ? parsed.courses : fresh.courses,
      lessons: parsed.lessons?.length ? parsed.lessons : fresh.lessons,
      topics: parsed.topics?.length ? parsed.topics : fresh.topics,
      games: parsed.games?.length ? parsed.games : fresh.games,
      exercises: parsed.exercises?.length ? parsed.exercises : fresh.exercises,
    }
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
    update((prev) => ({
      ...prev,
      notifications: [
        { id: uid('n'), title, body, userId, date: new Date().toISOString(), read: false },
        ...prev.notifications,
      ].slice(0, 60),
    }))
  }, [update])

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
      const nums = state.users.filter((u) => u.role === role && /^\d+$/.test(u.id)).map((u) => Number(u.id))
      const id = String(Math.max(nums.length ? Math.max(...nums) + 1 : 0, role === 'teacher' ? 9001 : 1001))
      const user: User = {
        ...createInitialState().users[0],
        id,
        role,
        name: role === 'teacher' ? 'Yangi o‘qituvchi' : 'Yangi o‘quvchi',
        password: role === 'teacher' ? 'teacher123' : 'mars123',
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
      setState(createInitialState())
    },
  }), [state, currentUser, update, notify, reward, assignStudentGroup, setGroupTeacher])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export type { StoreApi, RewardInput }
