import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout, LoadingScreen, ParticleField } from './layouts/AppLayout'
import { useStore } from './store/StoreContext'
import type { Role } from './types'
import Login from './pages/auth/Login'
import TopicReader from './pages/shared/TopicReader'
import ProfilePage from './pages/shared/ProfilePage'
import SettingsPage from './pages/shared/SettingsPage'
import {
  StudentDashboard, CoursesPage, CourseDetails, LessonsPage, LessonDetails,
  TopicsPage, GamesHub, ExercisesHub, Leaderboard, AchievementsPage, ShopPage,
} from './pages/student/StudentPages'
import {
  TeacherDashboard, TeacherStudents, StudentProfile, TeacherCourses, TeacherLessons,
  TeacherTopics, TeacherExercises, Attendance, Results, Messages,
} from './pages/teacher/TeacherPages'
import {
  AdminOverview, AdminStudents, AdminTeachers, AdminGroups, AdminCourses, AdminLessons, AdminTopics,
  AdminGames, AdminExercises, AdminCoins, AdminStatistics, AdminNotifications, AdminSettings,
} from './pages/admin/AdminPages'

function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.role !== role) return <Navigate to={`/${currentUser.role}`} replace />
  return <>{children}</>
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  const [booting, setBooting] = useState(true)
  const finishBoot = useCallback(() => setBooting(false), [])
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', '#ff6b35')
  }, [])
  return (
    <>
      <ParticleField />
      {booting && <LoadingScreen onDone={finishBoot} />}
      {!booting && (
        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/topic/:id" element={<RequireAuth><TopicReader /></RequireAuth>} />

            <Route path="/student" element={<RequireRole role="student"><AppLayout role="student" /></RequireRole>}>
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<CoursesPage />} />
              <Route path="courses/:id" element={<CourseDetails />} />
              <Route path="lessons" element={<LessonsPage />} />
              <Route path="lessons/:id" element={<LessonDetails />} />
              <Route path="topics" element={<TopicsPage />} />
              <Route path="games" element={<GamesHub />} />
              <Route path="games/:id" element={<GamesHub />} />
              <Route path="exercises" element={<ExercisesHub />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route path="/teacher" element={<RequireRole role="teacher"><AppLayout role="teacher" /></RequireRole>}>
              <Route index element={<TeacherDashboard />} />
              <Route path="students" element={<TeacherStudents />} />
              <Route path="students/:id" element={<StudentProfile />} />
              <Route path="courses" element={<TeacherCourses />} />
              <Route path="lessons" element={<TeacherLessons />} />
              <Route path="topics" element={<TeacherTopics />} />
              <Route path="exercises" element={<TeacherExercises />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="results" element={<Results />} />
              <Route path="messages" element={<Messages />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="/admin" element={<RequireRole role="admin"><AppLayout role="admin" /></RequireRole>}>
              <Route index element={<AdminOverview />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="teachers" element={<AdminTeachers />} />
              <Route path="groups" element={<AdminGroups />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="lessons" element={<AdminLessons />} />
              <Route path="topics" element={<AdminTopics />} />
              <Route path="games" element={<AdminGames />} />
              <Route path="exercises" element={<AdminExercises />} />
              <Route path="coins" element={<AdminCoins />} />
              <Route path="statistics" element={<AdminStatistics />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      )}
    </>
  )
}
