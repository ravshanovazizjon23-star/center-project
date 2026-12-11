import type { AppState, User, Group, Course, Lesson, Topic, GameRecord, Exercise, Homework, HomeworkSubmission, HomeworkQuestion, Achievement, ShopItem, Settings, ScheduleSlot, Exam, ExamSubmission, ExamQuestion, StudentFeedback, TeacherFeedback } from '../types'

const iso = (daysAgo = 0) => new Date(Date.now() - daysAgo * 86400000).toISOString()

export const achievements: Achievement[] = [
  { id: 'a1', name: 'Birinchi qadam', icon: '🚀', description: 'Birinchi mavzuni yakunlang', target: 1, rewardXp: 20 },
  { id: 'a2', name: 'Kosmonavt', icon: '🛰️', description: '5 ta mavzuni yakunlang', target: 5, rewardXp: 50 },
  { id: 'a3', name: 'O‘yin ustasi', icon: '🎮', description: '3 ta o‘yinda g‘alaba qozoning', target: 3, rewardXp: 60 },
  { id: 'a4', name: 'Mashq qahramoni', icon: '🧩', description: '5 ta mashqni to‘g‘ri bajaring', target: 5, rewardXp: 70 },
  { id: 'a5', name: 'Boy sayyora', icon: '🪙', description: '1000 coin to‘plang', target: 1000, rewardXp: 80 },
  { id: 'a6', name: 'Yulduzlar sayohatchisi', icon: '🌟', description: '10 darajaga yeting', target: 10, rewardXp: 100 },
]

export const shopItems: ShopItem[] = [
  { id: 's1', name: 'Neon avatar', icon: '🛸', description: 'Maxsus kosmik avatar', price: 300 },
  { id: 's2', name: 'Mars foni', icon: '🪐', description: 'Profil uchun Mars fon', price: 500 },
  { id: 's3', name: 'XP Boost', icon: '⚡', description: '100 qo‘shimcha XP', price: 250 },
  { id: 's4', name: 'Coin paketi', icon: '💎', description: '500 coin', price: 400 },
  { id: 's5', name: 'Legend unvon', icon: '👑', description: 'Reytingda maxsus unvon', price: 1200 },
]

export const defaultSettings: Settings = {
  platformName: 'MARS SPACE',
  tagline: 'Kelajak sari bilim bilan',
  logo: 'M',
  accent: '#ff6b35',
  purple: '#8b5cf6',
  cyan: '#22d3ee',
  levelStep: 100,
  dailyCoins: 50,
  dailyXp: 25,
  gameCoins: 40,
  exerciseXp: 30,
  maintenance: false,
  notifications: true,
}

/* Yangi kirish kodlari: harfli ID + 6 xonali raqamli parol */
const userPasswords: Record<string, string> = {
  stu583: '082378', stu174: '713904', stu906: '295160', stu247: '847231', stu815: '506982',
  stu362: '370415', stu638: '914067', stu491: '628593', stu720: '153740', stu053: '481926',
  stu284: '039517', stu967: '762308', stu426: '290684', stu109: '935142', stu751: '617805',
  tch418: '408765', tch672: '831294', tch935: '257061', adm204: '590347',
  par501: '314159', par502: '271828',
}

/** Eski localStorage ma’lumotlarini yangi ID larga o‘tkazish uchun xarita. */
export const legacyIdMap: Record<string, string> = {
  '1001': 'stu583', '1002': 'stu174', '1003': 'stu906', '1004': 'stu247', '1005': 'stu815',
  '1006': 'stu362', '1007': 'stu638', '1008': 'stu491', '1009': 'stu720', '1010': 'stu053',
  '1011': 'stu284', '1012': 'stu967', '1013': 'stu426', '1014': 'stu109', '1015': 'stu751',
  '9001': 'tch418', '9002': 'tch672', '9003': 'tch935', '9999': 'adm204',
}

const baseUser = (u: Partial<User> & Pick<User, 'id' | 'name' | 'role'>): User => ({
  password: userPasswords[u.id] ?? (u.role === 'student' ? '082378' : u.role === 'teacher' ? '408765' : '590347'),
  email: `${u.id}@mars.space`,
  avatar: u.name.slice(0, 1),
  group: '',
  specialty: '',
  courseIds: [],
  coins: 0,
  xp: 0,
  status: 'active',
  streak: 1,
  completedTopics: [],
  completedLessons: [],
  completedCourses: [],
  completedExercises: [],
  achievements: ['a1'],
  joinedAt: iso(90),
  lastActive: iso(),
  ...u,
  level: Math.floor((u.xp ?? 0) / defaultSettings.levelStep) + 1,
})

export const seedGroups: Group[] = [
  { id: 'gr1', name: '1-guruh', teacherId: 'tch418', color: '#ff6b35', description: 'Frontend: HTML, CSS va JavaScript asoslari' },
  { id: 'gr2', name: '2-guruh', teacherId: 'tch935', color: '#8b5cf6', description: 'UI/UX: Figma, dizayn tizimi va foydalanuvchi tajribasi' },
  { id: 'gr3', name: '3-guruh', teacherId: 'tch672', color: '#22d3ee', description: 'Python: sintaksisi va amaliy loyihalar' },
]

const done = (count: number) => ['t1', 't2', 't3', 't4', 't5'].slice(0, count)

export const seedUsers: User[] = [
  baseUser({ id: 'stu583', name: 'Aziz Ravshanov', role: 'student', group: '1-guruh', courseIds: ['c1', 'c2'], coins: 1250, xp: 840, level: 9, streak: 7, completedTopics: done(5), completedLessons: ['l1', 'l2'], completedCourses: ['c1'], achievements: ['a1', 'a2', 'a4'], lastActive: iso() }),
  baseUser({ id: 'stu174', name: 'Sardor Karimov', role: 'student', group: '1-guruh', courseIds: ['c1'], coins: 980, xp: 610, level: 7, streak: 4, completedTopics: done(3), achievements: ['a1', 'a3'] }),
  baseUser({ id: 'stu906', name: 'Madina Sobirova', role: 'student', group: '2-guruh', courseIds: ['c3'], coins: 1420, xp: 950, level: 10, streak: 9, completedTopics: done(5), achievements: ['a1', 'a2', 'a4', 'a5'] }),
  baseUser({ id: 'stu247', name: 'Jasur Aliyev', role: 'student', group: '3-guruh', courseIds: ['c2'], coins: 640, xp: 380, level: 4, streak: 2, completedTopics: done(2) }),
  baseUser({ id: 'stu815', name: 'Shahzoda Akbarova', role: 'student', group: '1-guruh', courseIds: ['c1'], coins: 810, xp: 520, level: 6, streak: 3, completedTopics: done(3) }),
  baseUser({ id: 'stu362', name: 'Diyorbek Hasanov', role: 'student', group: '3-guruh', courseIds: ['c2'], coins: 310, xp: 190, level: 2, status: 'blocked' }),
  baseUser({ id: 'stu638', name: 'Nodira Yusupova', role: 'student', group: '3-guruh', courseIds: ['c2'], coins: 720, xp: 460, level: 5, streak: 2, completedTopics: done(2) }),
  baseUser({ id: 'stu491', name: 'Bekzod Tursunov', role: 'student', group: '1-guruh', courseIds: ['c1'], coins: 540, xp: 330, level: 4, streak: 3, completedTopics: done(2) }),
  baseUser({ id: 'stu720', name: 'Laylo Ergasheva', role: 'student', group: '2-guruh', courseIds: ['c3'], coins: 890, xp: 570, level: 6, streak: 5, completedTopics: done(3), achievements: ['a1', 'a4'] }),
  baseUser({ id: 'stu053', name: 'Otabek Nuraliyev', role: 'student', group: '2-guruh', courseIds: ['c3'], coins: 460, xp: 280, level: 3, streak: 2, completedTopics: done(1) }),
  baseUser({ id: 'stu284', name: 'Feruza Qodirova', role: 'student', group: '3-guruh', courseIds: ['c2'], coins: 670, xp: 410, level: 5, streak: 4, completedTopics: done(2) }),
  baseUser({ id: 'stu967', name: 'Shoxrux Abdullayev', role: 'student', group: '1-guruh', courseIds: ['c1'], coins: 390, xp: 230, level: 3, streak: 1, completedTopics: done(1) }),
  baseUser({ id: 'stu426', name: 'Gulnoza Ismoilova', role: 'student', group: '2-guruh', courseIds: ['c3'], coins: 1150, xp: 760, level: 8, streak: 6, completedTopics: done(4), achievements: ['a1', 'a2', 'a4'] }),
  baseUser({ id: 'stu109', name: 'Ravshanbek To‘rayev', role: 'student', group: '3-guruh', courseIds: ['c2'], coins: 280, xp: 160, level: 2, streak: 1 }),
  baseUser({ id: 'stu751', name: 'Dilshoda Mirzayeva', role: 'student', group: '2-guruh', courseIds: ['c3'], coins: 760, xp: 490, level: 5, streak: 3, completedTopics: done(2) }),
  baseUser({ id: 'tch418', name: 'Ustoz Rustam', role: 'teacher', specialty: 'Frontend', group: '1-guruh', courseIds: ['c1', 'c2'], coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: 'tch672', name: 'Malika O‘tganova', role: 'teacher', specialty: 'Python', group: '3-guruh', courseIds: ['c2'], coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: 'tch935', name: 'Dilnoza Karimova', role: 'teacher', specialty: 'UI/UX Design', group: '2-guruh', courseIds: ['c3'], coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: 'adm204', name: 'Administrator', role: 'admin', group: 'Boshqaruv', coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: 'par501', name: 'Anvar Ravshanov', role: 'parent', group: '', coins: 0, xp: 0, achievements: [], phone: '+998 90 123 45 67', childIds: ['stu583', 'stu174'] }),
  baseUser({ id: 'par502', name: 'Gulnora Sobirova', role: 'parent', group: '', coins: 0, xp: 0, achievements: [], phone: '+998 91 234 56 78', childIds: ['stu906'] }),
]

export const seedCourses: Course[] = [
  {
    id: 'c1',
    title: 'Frontend dasturlash',
    description: 'HTML, CSS, JavaScript va zamonaviy frontend texnologiyalari bilan to‘liq tanishish. Amaliy loyihalar va real portfolio.',
    category: 'Dasturlash',
    cover: '💻',
    teacherId: 'tch418',
    groupIds: ['gr1'],
    duration: '4 oy',
    lessonsCount: 24,
    monthlyPlan: [
      { id: 'mp1', month: '2026-10', title: '1-oy: HTML va CSS asoslari', lessons: ['HTML tuzilishi', 'Teglar va atributlar', 'CSS asoslari', 'Ranglar va tipografiya', 'Box model', 'Mini loyiha'] },
      { id: 'mp2', month: '2026-11', title: '2-oy: Layout va responsive', lessons: ['Flexbox', 'Grid', 'Responsive dizayn', 'Media queries', 'Landing page'] },
      { id: 'mp3', month: '2026-12', title: '3-oy: JavaScript', lessons: ['O‘zgaruvchilar', 'Funksiyalar', 'DOM', 'Eventlar', 'Amaliy loyiha'] },
      { id: 'mp4', month: '2027-01', title: '4-oy: Yakuniy loyiha', lessons: ['Portfolio reja', 'Komponentlar', 'Deploy', 'Taqdimot'] },
    ],
    teacherInfo: 'Har darsda amaliy mashq bo‘ladi. Uyga vazifalar Telegram va platforma orqali tekshiriladi.',
    order: 1,
    active: true,
  },
  {
    id: 'c2',
    title: 'Python dasturlash',
    description: 'Python tilidan boshlang‘ich darajadagi bilimlar, algoritmik fikrlash va amaliy loyihalar.',
    category: 'Dasturlash',
    cover: '🐍',
    teacherId: 'tch672',
    groupIds: ['gr3'],
    duration: '3 oy',
    lessonsCount: 18,
    monthlyPlan: [
      { id: 'mp5', month: '2026-10', title: '1-oy: Python asoslari', lessons: ['Sintaksis', 'O‘zgaruvchilar', 'Shartlar', 'Tsikllar'] },
      { id: 'mp6', month: '2026-11', title: '2-oy: Ma’lumotlar tuzilmasi', lessons: ['List', 'Dict', 'Funksiyalar', 'Fayllar'] },
      { id: 'mp7', month: '2026-12', title: '3-oy: Amaliy loyiha', lessons: ['Mini bot', 'Loyiha', 'Test', 'Taqdimot'] },
    ],
    teacherInfo: 'Python darslari amaliy misollar va mini loyihalar asosida olib boriladi.',
    order: 2,
    active: true,
  },
  {
    id: 'c3',
    title: 'UI/UX Design',
    description: 'Interfeys dizayni, Figma, dizayn tizimi va foydalanuvchi tajribasini loyihalash.',
    category: 'Dizayn',
    cover: '🎨',
    teacherId: 'tch935',
    groupIds: ['gr2'],
    duration: '3 oy',
    lessonsCount: 16,
    monthlyPlan: [
      { id: 'mp8', month: '2026-10', title: '1-oy: Dizayn asoslari', lessons: ['Rang', 'Tipografiya', 'Grid', 'Figma'] },
      { id: 'mp9', month: '2026-11', title: '2-oy: UI komponentlar', lessons: ['Button', 'Form', 'Card', 'Auto layout'] },
      { id: 'mp10', month: '2026-12', title: '3-oy: UX va prototip', lessons: ['User flow', 'Wireframe', 'Prototip', 'Yakuniy loyiha'] },
    ],
    teacherInfo: 'Har bir o‘quvchi yakunda mobil yoki web ilova dizaynini taqdim etadi.',
    order: 3,
    active: true,
  },
  {
    id: 'c4',
    title: 'Robototexnika',
    description: 'Robotlar, sensorlar va avtomatlashtirish asoslari.',
    category: 'Texnologiya',
    cover: '🤖',
    teacherId: 'tch418',
    groupIds: [],
    duration: '2 oy',
    lessonsCount: 12,
    monthlyPlan: [
      { id: 'mp11', month: '2027-01', title: '1-oy: Asoslar', lessons: ['Sensorlar', 'Sxema', 'Motorlar'] },
    ],
    teacherInfo: 'Kurs tayyorlanmoqda.',
    order: 4,
    active: false,
  },
]

export const seedLessons: Lesson[] = [
  { id: 'l1', title: 'HTML asoslari', description: 'Web sahifaning tuzilishi va asosiy teglar', courseId: 'c1', teacherId: 'tch418', order: 1, locked: false, active: false, date: '2026-12-01', startTime: '09:00', endTime: '10:30', topicTitle: 'HTML tuzilishi va semantik teglar' },
  { id: 'l2', title: 'CSS asoslari', description: 'Stillar, selektorlar va dizayn', courseId: 'c1', teacherId: 'tch418', order: 2, locked: false, active: false, date: '2026-12-03', startTime: '09:00', endTime: '10:30', topicTitle: 'Selektorlar, rang va tipografiya' },
  { id: 'l3', title: 'Flexbox', description: 'Zamonaviy joylashuv tizimi', courseId: 'c1', teacherId: 'tch418', order: 3, locked: false, active: true, date: '2026-12-07', startTime: '11:00', endTime: '12:30', topicTitle: 'Flex container va amaliy layout' },
  { id: 'l4', title: 'JavaScript kirish', description: 'Dasturlash tili bilan tanishish', courseId: 'c1', teacherId: 'tch418', order: 4, locked: false, active: false, date: '2026-12-10', startTime: '09:00', endTime: '10:30', topicTitle: 'O‘zgaruvchilar va shartlar' },
  { id: 'l5', title: 'Python kirish', description: 'O‘zgaruvchilar va shart operatorlari', courseId: 'c2', teacherId: 'tch672', order: 1, locked: false, active: true, date: '2026-12-07', startTime: '14:00', endTime: '15:30', topicTitle: 'Python sintaksisi va birinchi dastur' },
  { id: 'l6', title: 'Figma asoslari', description: 'Dizayn vositalari va komponentlar', courseId: 'c3', teacherId: 'tch935', order: 1, locked: false, active: false, date: '2026-12-09', startTime: '10:00', endTime: '11:30', topicTitle: 'Frame, shape va komponentlar' },
]

export const seedTopics: Topic[] = [
  {
    id: 't1', title: 'HTML nima?', description: 'Web sahifalarning asosiy tuzilishi bilan tanishish.',
    content: [
      'HTML (HyperText Markup Language) — web sahifalarning tuzilishini yaratish uchun ishlatiladigan standart markup tili. U elementlar orqali matn, rasm, havola, video va boshqa kontentni tartibga soladi.',
      'Har bir HTML hujjat `<!DOCTYPE html>` bilan boshlanadi va `<html>`, `<head>`, `<body>` qismlaridan tashkil topadi. `<head>` ichida meta ma’lumotlar joylashsa, `<body>` ichida foydalanuvchi ko‘radigan kontent bo‘ladi.',
      'HTML elementlari ochiladigan va yopiladigan teglardan iborat. Masalan, `<p>Matn</p>` — paragraf, `<h1>Sarlavha</h1>` — eng katta sarlavha.',
    ],
    images: [], videoUrl: '',
    code: { language: 'html', code: '<!DOCTYPE html>\n<html lang="uz">\n  <head>\n    <meta charset="UTF-8">\n    <title>Mening sahifam</title>\n  </head>\n  <body>\n    <h1>Assalomu alaykum!</h1>\n    <p>Bu MARS SPACE darsidir.</p>\n  </body>\n</html>' },
    examples: ['<h1>Sarlavha</h1>', '<p>Paragraf matni</p>', '<a href="/courses">Kurslar</a>'],
    courseId: 'c1', lessonId: 'l1', teacherId: 'tch418', order: 1, updatedAt: iso(1),
  },
  {
    id: 't2', title: 'HTML teglar', description: 'Eng ko‘p ishlatiladigan teglar va ularning vazifalari.',
    content: [
      'Teglar web sahifadagi har bir elementni belgilaydi. Sarlavhalar `<h1>` dan `<h6>` gacha, matn uchun `<p>`, havola uchun `<a>`, rasm uchun `<img>` ishlatiladi.',
      'Rasm tegi o‘z-ichi yopiladi: `<img src="mars.jpg" alt="Mars">`. `alt` atributi rasm yuklanmasa ko‘rinadigan matn va ekran o‘quvchilar uchun muhim.',
      'Royxatlar `<ul>`, `<ol>`, `<li>` teglari bilan yaratiladi. Jadval uchun `<table>`, `<tr>`, `<td>` ishlatiladi.',
    ],
    images: [], videoUrl: '',
    code: { language: 'html', code: '<h1>Mars sayyorasi</h1>\n<img src="mars.png" alt="Mars rasmi">\n<ul>\n  <li>Qizil sayyora</li>\n  <li>Ikki oy</li>\n</ul>' },
    examples: ['<strong>Qalin matn</strong>', '<em>E’tiborli matn</em>', '<br> — yangi qator'],
    courseId: 'c1', lessonId: 'l1', teacherId: 'tch418', order: 2, updatedAt: iso(1),
  },
  {
    id: 't3', title: 'CSS ranglar', description: 'Matn, fon va chegara ranglarini boshqarish.',
    content: [
      'CSS yordamida web sahifaga dizayn beriladi. `color` matn rangini, `background` fon rangini, `border` esa element chegarasini belgilaydi.',
      'Ranglar nomi (`orange`), HEX (`#ff6b35`), RGB (`rgb(255,107,53)`) yoki HSL ko‘rinishida yozilishi mumkin. Premium dizaynda HEX va CSS o‘zgaruvchilari ko‘p qo‘llanadi.',
      'CSS o‘zgaruvchilari `:root` ichida e’lon qilinadi va butun sahifada `var(--accent)` bilan ishlatiladi. Bu ranglarni bir joydan boshqarishga imkon beradi.',
    ],
    images: [], videoUrl: '',
    code: { language: 'css', code: ':root {\n  --accent: #ff6b35;\n  --bg: #070910;\n}\n.card {\n  background: #101521;\n  color: #f5f7ff;\n  border: 1px solid var(--accent);\n}' },
    examples: ['color: #22d3ee;', 'background: linear-gradient(135deg, #ff6b35, #8b5cf6);'],
    courseId: 'c1', lessonId: 'l2', teacherId: 'tch418', order: 3, updatedAt: iso(2),
  },
  {
    id: 't4', title: 'CSS Flexbox', description: 'Elementlarni qator va ustun bo‘yicha joylashtirish.',
    content: [
      'Flexbox — elementlarni moslashuvchan tarzda joylashtirish uchun mo‘ljallangan CSS tizimi. `display: flex` qo‘shilganda bola elementlar qator bo‘yicha joylashadi.',
      '`justify-content` asosiy o‘q bo‘yicha, `align-items` esa ikkinchi o‘q bo‘yicha joylashuvni boshqaradi. `gap` elementlar orasidagi masofani belgilaydi.',
      '`flex-wrap: wrap` bilan elementlar kerak bo‘lganda yangi qatorga o‘tadi. Bu responsive dizayn uchun juda muhim.',
    ],
    images: [], videoUrl: '',
    code: { language: 'css', code: '.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 20px;\n  flex-wrap: wrap;\n}' },
    examples: ['justify-content: space-between;', 'align-items: center;'],
    courseId: 'c1', lessonId: 'l3', teacherId: 'tch418', order: 4, updatedAt: iso(2),
  },
  {
    id: 't5', title: 'JavaScript o‘zgaruvchilar', description: 'Ma’lumotlarni saqlash va boshqarish asoslari.',
    content: [
      'JavaScript o‘zgaruvchilari ma’lumotni saqlash uchun ishlatiladi. `let` bilan e’lon qilingan qiymat o‘zgarishi mumkin, `const` bilan esa qayta tayinlanmaydi.',
      'O‘zgaruvchi nomi harflar, raqamlar, `$` va `_` dan tashkil topishi mumkin, lekin raqam bilan boshlanmaydi. Kod o‘qilishini yaxshilash uchun tavsiviy nomlar tanlang.',
      'Ma’lumot turlari: string, number, boolean, null, undefined, object. `typeof` operatori bilan tur aniqlash mumkin.',
    ],
    images: [], videoUrl: '',
    code: { language: 'javascript', code: "let name = 'Aziz';\nconst level = 9;\nlet coins = 1250;\n\ncoins += 50;\nconsole.log(`${name} · Level ${level} · ${coins} coin`);" },
    examples: ['let score = 0;', 'const PI = 3.14;'],
    courseId: 'c1', lessonId: 'l4', teacherId: 'tch418', order: 5, updatedAt: iso(3),
  },
]

export const seedGames: GameRecord[] = [
  { id: 'g1', title: 'Memory Match', icon: '🧠', description: 'Kartalarni ochib, juftlarini toping', kind: 'memory', rewardCoins: 60, rewardXp: 40, active: true },
  { id: 'g2', title: 'Quiz Battle', icon: '⚡', description: 'Vaqt ichida savollarga javob bering', kind: 'quiz', rewardCoins: 70, rewardXp: 50, active: true },
  { id: 'g3', title: 'Coding Challenge', icon: '💻', description: 'Kodni to‘g‘ri to‘ldiring', kind: 'coding', rewardCoins: 90, rewardXp: 60, active: true },
  { id: 'g4', title: 'Math Challenge', icon: '🔢', description: 'Matematik misollarni tez yeching', kind: 'math', rewardCoins: 50, rewardXp: 35, active: true },
  { id: 'g5', title: 'Logic Puzzle', icon: '🧩', description: 'Mantiqiy ketma-ketlikni toping', kind: 'logic', rewardCoins: 65, rewardXp: 45, active: true },
]

export const seedExercises: Exercise[] = [
  { id: 'e1', title: 'HTML elementi', category: 'HTML', kind: 'mcq', question: 'Paragraf yaratish uchun qaysi teg ishlatiladi?', options: ['<p>', '<h1>', '<div>', '<span>'], answer: '<p>', explanation: '<p> tegi paragraf (matn bo‘lagi) yaratish uchun ishlatiladi.', rewardXp: 30, rewardCoins: 20, active: true },
  { id: 'e2', title: 'CSS rangi', category: 'CSS', kind: 'tf', question: 'CSS da rang faqat nomi bilan yozilishi mumkin.', options: [], answer: 'false', explanation: 'Rang nomi, HEX, RGB va HSL ko‘rinishlarida yozilishi mumkin.', rewardXp: 25, rewardCoins: 15, active: true },
  { id: 'e3', title: 'O‘zgaruvchi', category: 'JavaScript', kind: 'coding', question: 'Qiymati o‘zgarishi mumkin bo‘lgan o‘zgaruvchini e’lon qiling:', options: [], answer: 'let x = 5', explanation: '`let` bilan e’lon qilingan o‘zgaruvchining qiymati keyinchalik o‘zgarishi mumkin.', rewardXp: 40, rewardCoins: 25, active: true },
  { id: 'e4', title: 'Teg juftligi', category: 'HTML', kind: 'drag', question: 'Havola yaratish uchun teglarni to‘g‘ri tartibda joylashtiring:', options: ['</a>', '<a href="#">', 'Matn'], answer: '<a href="#"> Matn </a>', explanation: 'Havola ochiladigan teg bilan boshlanib, yopiladigan teg bilan tugaydi.', rewardXp: 35, rewardCoins: 20, active: true },
  { id: 'e5', title: 'Frontend quiz', category: 'Umumiy', kind: 'quiz', question: 'CSS nimani boshqaradi?', options: ['Tuzilish', 'Dizayn', 'Ma’lumotlar bazasi', 'Server'], answer: 'Dizayn', explanation: 'HTML tuzilishni, CSS esa dizayn va ko‘rinishni boshqaradi.', rewardXp: 30, rewardCoins: 20, active: true },
  { id: 'e6', title: 'Flexbox yo‘nalishi', category: 'CSS', kind: 'mcq', question: 'Elementlarni o‘rtaga joylashtirish uchun qaysi xossa?', options: ['justify-content: center', 'align-text: center', 'text-align: middle', 'position: center'], answer: 'justify-content: center', explanation: 'Flex konteynerda `justify-content: center` elementlarni o‘rtaga joylashtiradi.', rewardXp: 30, rewardCoins: 20, active: true },
]

const future = (daysAhead = 0) => new Date(Date.now() + daysAhead * 86400000).toISOString()
const hq = (id: string, question: string, options: string[], answer: string): HomeworkQuestion => ({ id, question, options, answer })

export const seedHomework: Homework[] = [
  {
    id: 'h1', title: 'HTML va CSS uyga vazifasi',
    description: 'Frontend guruhi uchun nazorat uyga vazifasi. Barcha savollarga javob bering.',
    teacherId: 'tch418', targetType: 'group', targetId: 'gr1',
    studentIds: ['stu583', 'stu174', 'stu815', 'stu491', 'stu967'],
    questions: [
      hq('h1q1', 'Paragraf yaratish uchun qaysi teg ishlatiladi?', ['<p>', '<h1>', '<div>', '<span>'], '<p>'),
      hq('h1q2', 'CSS da matn rangini qaysi xossa belgilaydi?', ['color', 'background', 'border', 'font-size'], 'color'),
      hq('h1q3', 'Flex konteynerda elementlarni o‘rtaga joylashtirish uchun?', ['justify-content: center', 'text-align: center', 'align-text: center', 'position: center'], 'justify-content: center'),
      hq('h1q4', 'HTML da havola qaysi teg bilan yaratiladi?', ['<a>', '<link>', '<href>', '<url>'], '<a>'),
      hq('h1q5', 'Qaysi qiymat HEX rang hisoblanadi?', ['#ff6b35', 'rgb(255, 107, 53)', 'orange', 'red'], '#ff6b35'),
    ],
    dueDate: future(3), createdAt: iso(2), active: true,
  },
  {
    id: 'h2', title: 'JavaScript asoslari',
    description: 'Aziz Ravshanov uchun individual uyga vazifa.',
    teacherId: 'tch418', targetType: 'student', targetId: 'stu583', studentIds: ['stu583'],
    questions: [
      hq('h2q1', 'Qiymati o‘zgarishi mumkin bo‘lgan o‘zgaruvchi qaysi?', ['let', 'const', 'final', 'static'], 'let'),
      hq('h2q2', 'Funksiya e’lon qilish uchun qaysi kalit so‘z ishlatiladi?', ['function', 'func', 'def', 'method'], 'function'),
      hq('h2q3', 'Massiv uzunligi qaysi xossa bilan olinadi?', ['.length', '.size', '.count', '.len'], '.length'),
    ],
    dueDate: future(5), createdAt: iso(1), active: true,
  },
  {
    id: 'h3', title: 'CSS Flexbox amaliyoti',
    description: 'Frontend guruhi uchun Flexbox bo‘yicha amaliy uyga vazifa.',
    teacherId: 'tch418', targetType: 'group', targetId: 'gr1',
    studentIds: ['stu583', 'stu174', 'stu815', 'stu491', 'stu967'],
    questions: [
      hq('h3q1', 'Flex konteyner yaratish uchun qaysi xossa ishlatiladi?', ['display: flex', 'display: grid', 'position: flex', 'flex: container'], 'display: flex'),
      hq('h3q2', 'Elementlarni asosiy o‘q bo‘yicha tekislash uchun qaysi xossa?', ['justify-content', 'align-items', 'flex-direction', 'gap'], 'justify-content'),
      hq('h3q3', 'Elementlar orasidagi masofani belgilaydigan xossa?', ['gap', 'margin', 'padding', 'space'], 'gap'),
      hq('h3q4', 'Flex elementlarini yangi qatorga o‘tkazish uchun?', ['flex-wrap: wrap', 'flex-flow: row', 'display: wrap', 'flex-wrap: nowrap'], 'flex-wrap: wrap'),
    ],
    dueDate: future(4), createdAt: iso(3), active: true,
  },
  {
    id: 'h4', title: 'Python ro‘yxatlar va sikllar',
    description: 'Python guruhi uchun ro‘yxatlar va for sikli bo‘yicha vazifa.',
    teacherId: 'tch672', targetType: 'group', targetId: 'gr3',
    studentIds: ['stu247', 'stu362', 'stu638', 'stu284', 'stu109'],
    questions: [
      hq('h4q1', 'Python da ro‘yxat qaysi qavslar bilan yaratiladi?', ['[]', '()', '{}', '<>'], '[]'),
      hq('h4q2', 'Ro‘yxat oxiriga yangi element qo‘shish uchun qaysi metod?', ['append()', 'push()', 'add()', 'insert()'], 'append()'),
      hq('h4q3', 'for sikli qanday boshlanadi?', ['for x in ro‘yxat:', 'for (x in ro‘yxat)', 'foreach x in ro‘yxat', 'loop x in ro‘yxat'], 'for x in ro‘yxat:'),
      hq('h4q4', 'Ro‘yxat uzunligini qaysi funksiya qaytaradi?', ['len()', 'size()', 'count()', 'length()'], 'len()'),
      hq('h4q5', 'range(3) qaysi sonlarni beradi?', ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', '1, 2'], '0, 1, 2'),
    ],
    dueDate: future(6), createdAt: iso(2), active: true,
  },
  {
    id: 'h5', title: 'Figma komponentlar amaliyoti',
    description: 'UI/UX guruhi uchun komponentlar va prototip bo‘yicha vazifa.',
    teacherId: 'tch935', targetType: 'group', targetId: 'gr2',
    studentIds: ['stu906', 'stu720', 'stu053', 'stu426', 'stu751'],
    questions: [
      hq('h5q1', 'Figma da qayta ishlatiladigan element qanday ataladi?', ['Component', 'Frame', 'Layer', 'Group'], 'Component'),
      hq('h5q2', 'Komponent nusxasi qaysi nom bilan yaratiladi?', ['Instance', 'Copy', 'Clone', 'Duplicate'], 'Instance'),
      hq('h5q3', 'Avtomatik joylashuv uchun qaysi funksiya ishlatiladi?', ['Auto layout', 'Constraints', 'Grid', 'Mask'], 'Auto layout'),
      hq('h5q4', 'Prototipda o‘tish effekti qayerda sozlanadi?', ['Prototype panel', 'Design panel', 'Assets panel', 'Inspect panel'], 'Prototype panel'),
    ],
    dueDate: future(2), createdAt: iso(4), active: true,
  },
  {
    id: 'h6', title: 'JavaScript massivlar',
    description: 'Sardor Karimov uchun individual uyga vazifa.',
    teacherId: 'tch418', targetType: 'student', targetId: 'stu174', studentIds: ['stu174'],
    questions: [
      hq('h6q1', 'Massiv qaysi qavslar bilan yaratiladi?', ['[]', '()', '{}', '<>'], '[]'),
      hq('h6q2', 'Massiv oxiriga element qo‘shish uchun qaysi metod?', ['push()', 'pop()', 'shift()', 'unshift()'], 'push()'),
      hq('h6q3', 'Massiv uzunligini qaysi xossa beradi?', ['.length', '.size', '.count', '.len'], '.length'),
      hq('h6q4', 'Massiv elementlarini aylanish uchun qaysi metod?', ['forEach()', 'loop()', 'each()', 'repeat()'], 'forEach()'),
    ],
    dueDate: future(1), createdAt: iso(1), active: true,
  },
  {
    id: 'h7', title: 'Figma prototiplash',
    description: 'Madina Sobirova uchun individual dizayn vazifasi.',
    teacherId: 'tch935', targetType: 'student', targetId: 'stu906', studentIds: ['stu906'],
    questions: [
      hq('h7q1', 'Prototip rejimiga qaysi tugma orqali o‘tiladi?', ['Prototype', 'Design', 'Inspect', 'Assets'], 'Prototype'),
      hq('h7q2', 'Ekranlar orasidagi o‘tish nima deyiladi?', ['Interaction', 'Animation', 'Transition', 'Flow'], 'Interaction'),
      hq('h7q3', 'Prototipni ko‘rish uchun qaysi tugma bosiladi?', ['Present', 'Preview', 'Play', 'Export'], 'Present'),
    ],
    dueDate: future(4), createdAt: iso(1), active: true,
  },
  {
    id: 'h8', title: 'Python funksiyalar',
    description: 'Python guruhi uchun funksiyalar mavzusidagi nazorat vazifasi.',
    teacherId: 'tch672', targetType: 'group', targetId: 'gr3',
    studentIds: ['stu247', 'stu362', 'stu638', 'stu284', 'stu109'],
    questions: [
      hq('h8q1', 'Python da funksiya qaysi kalit so‘z bilan e’lon qilinadi?', ['def', 'function', 'func', 'lambda'], 'def'),
      hq('h8q2', 'Funksiya natijasini qaytarish uchun qaysi operator?', ['return', 'yield', 'print', 'output'], 'return'),
      hq('h8q3', 'Funksiya chaqiruvi qanday yoziladi?', ['funksiya()', 'funksiya{}', 'call funksiya', 'funksiya[]'], 'funksiya()'),
      hq('h8q4', 'Standart qiymatli parametr qanday yoziladi?', ['def f(x=5):', 'def f(x:5):', 'def f(x => 5):', 'def f(x := 5):'], 'def f(x=5):'),
    ],
    dueDate: future(5), createdAt: iso(2), active: true,
  },
  {
    id: 'h9', title: 'Python shart operatorlari',
    description: '3-guruh uchun shart operatorlari bo‘yicha uyga vazifa.',
    teacherId: 'tch418', targetType: 'group', targetId: 'gr3',
    studentIds: ['stu247', 'stu362', 'stu638', 'stu284', 'stu109'],
    questions: [
      hq('h9q1', 'if sharti qanday yoziladi?', ['if x > 5:', 'if (x > 5)', 'if x > 5 then', 'when x > 5:'], 'if x > 5:'),
      hq('h9q2', 'else qachon bajariladi?', ['shart noto‘g‘ri bo‘lganda', 'har doim', 'faqat birinchi marta', 'hech qachon'], 'shart noto‘g‘ri bo‘lganda'),
      hq('h9q3', 'Python da tenglikni tekshirish operatori qaysi?', ['==', '=', '===', 'eq'], '=='),
      hq('h9q4', 'elif nimani bildiradi?', ['yana bir shart', 'faqat oxiri', 'tsikl', 'funksiya'], 'yana bir shart'),
    ],
    dueDate: future(3), createdAt: iso(1), active: true,
  },
]

const makeSubmission = (
  id: string, homeworkId: string, studentId: string,
  status: HomeworkSubmission['status'], answers: Record<string, string>, correct: number,
  points: number | null, feedback = '', submittedDaysAgo?: number, gradedDaysAgo?: number,
): HomeworkSubmission => {
  const homework = seedHomework.find((h) => h.id === homeworkId)
  const total = homework?.questions.length ?? 0
  return {
    id, homeworkId, studentId, status, answers, correct, total,
    percent: total ? Math.round((correct / total) * 100) : 0,
    points, feedback,
    createdAt: iso(3),
    submittedAt: submittedDaysAgo != null ? iso(submittedDaysAgo) : undefined,
    gradedAt: gradedDaysAgo != null ? iso(gradedDaysAgo) : undefined,
    gradedBy: gradedDaysAgo != null ? homework?.teacherId : undefined,
  }
}

const asub = (
  id: string, homeworkId: string, studentId: string,
  status: HomeworkSubmission['status'], correctCount: number,
  points: number | null, feedback = '', submittedDaysAgo?: number, gradedDaysAgo?: number,
): HomeworkSubmission => {
  const questions = seedHomework.find((h) => h.id === homeworkId)?.questions ?? []
  const answers: Record<string, string> = {}
  if (status === 'submitted' || status === 'done') {
    questions.forEach((q, i) => {
      answers[q.id] = i < correctCount ? q.answer : (q.options.find((o) => o !== q.answer) ?? '')
    })
  }
  return makeSubmission(id, homeworkId, studentId, status, answers, status === 'done' || status === 'submitted' ? correctCount : 0, points, feedback, submittedDaysAgo, gradedDaysAgo)
}

export const seedHomeworkSubmissions: HomeworkSubmission[] = [
  makeSubmission('hs1', 'h1', 'stu583', 'done', { h1q1: '<p>', h1q2: 'color', h1q3: 'text-align: center', h1q4: '<a>', h1q5: '#ff6b35' }, 4, 85, 'Yaxshi ish, bitta xatolik bor.', 2, 1),
  makeSubmission('hs2', 'h1', 'stu174', 'submitted', { h1q1: '<p>', h1q2: 'color', h1q3: 'position: center', h1q4: '<a>', h1q5: 'orange' }, 3, null, '', 1),
  makeSubmission('hs3', 'h1', 'stu815', 'assigned', {}, 0, null),
  makeSubmission('hs4', 'h1', 'stu491', 'not_done', {}, 0, 0, 'Vazifa topshirilmadi', undefined, 1),
  makeSubmission('hs5', 'h1', 'stu967', 'done', { h1q1: '<p>', h1q2: 'color', h1q3: 'justify-content: center', h1q4: '<a>', h1q5: '#ff6b35' }, 5, 100, 'Ajoyib!', 2, 1),
  makeSubmission('hs6', 'h2', 'stu583', 'assigned', {}, 0, null),
  asub('hs7', 'h3', 'stu583', 'done', 4, 92, 'Flexbox juda yaxshi o‘zlashtirilgan.', 2, 1),
  asub('hs8', 'h3', 'stu174', 'submitted', 3, null, '', 1),
  asub('hs9', 'h3', 'stu815', 'done', 4, 100, 'Mukammal natija!', 3, 2),
  asub('hs10', 'h3', 'stu491', 'not_done', 0, 0, 'Vazifa topshirilmadi', undefined, 1),
  asub('hs11', 'h3', 'stu967', 'submitted', 2, null, '', 1),
  asub('hs12', 'h4', 'stu247', 'done', 4, 80, 'Yaxshi, bitta savolda xatolik bor.', 3, 2),
  asub('hs13', 'h4', 'stu362', 'not_done', 0, 0, 'Vazifa topshirilmadi', undefined, 1),
  asub('hs14', 'h4', 'stu638', 'done', 5, 100, 'Ajoyib ish!', 3, 2),
  asub('hs15', 'h4', 'stu284', 'submitted', 3, null, '', 1),
  asub('hs16', 'h4', 'stu109', 'assigned', 0, null),
  asub('hs17', 'h5', 'stu906', 'done', 4, 98, 'Komponentlar to‘g‘ri qo‘llanilgan.', 2, 1),
  asub('hs18', 'h5', 'stu720', 'done', 3, 75, 'Yaxshi, prototip qismini takrorlang.', 3, 2),
  asub('hs19', 'h5', 'stu053', 'submitted', 2, null, '', 1),
  asub('hs20', 'h5', 'stu426', 'done', 4, 100, 'Ajoyib dizayn tafakkuri!', 2, 1),
  asub('hs21', 'h5', 'stu751', 'assigned', 0, null),
  asub('hs22', 'h6', 'stu174', 'done', 4, 90, 'Massivlar yaxshi tushunilgan.', 2, 1),
  asub('hs23', 'h7', 'stu906', 'submitted', 2, null, '', 1),
  asub('hs24', 'h8', 'stu247', 'submitted', 2, null, '', 1),
  asub('hs25', 'h8', 'stu362', 'assigned', 0, null),
  asub('hs26', 'h8', 'stu638', 'done', 4, 96, 'Funksiyalar mukammal.', 2, 1),
  asub('hs27', 'h8', 'stu284', 'done', 3, 78, 'Yaxshi, return qismini takrorlang.', 3, 2),
  asub('hs28', 'h8', 'stu109', 'not_done', 0, 0, 'Vazifa topshirilmadi', undefined, 1),
  asub('hs29', 'h9', 'stu247', 'submitted', 3, null, '', 1),
  asub('hs30', 'h9', 'stu362', 'not_done', 0, 0, 'Vazifa topshirilmadi', undefined, 1),
  asub('hs31', 'h9', 'stu638', 'submitted', 4, null, '', 2),
  asub('hs32', 'h9', 'stu284', 'done', 3, 80, 'Yaxshi, elif mavzusini takrorlang.', 2, 1),
  asub('hs33', 'h9', 'stu109', 'assigned', 0, null),
]

/* ---------------- DARS JADVALI ---------------- */
const slot = (
  id: string, groupId: string, teacherId: string, subject: string,
  day: ScheduleSlot['day'], startTime: string, endTime: string, room: string, note = '',
): ScheduleSlot => ({ id, groupId, teacherId, subject, day, startTime, endTime, room, note, createdAt: iso(5) })

export const seedSchedule: ScheduleSlot[] = [
  slot('sc1', 'gr1', 'tch418', 'HTML va CSS', 'Dushanba', '09:00', '10:30', 'A-101', 'Frontend asoslari'),
  slot('sc2', 'gr1', 'tch418', 'JavaScript', 'Seshanba', '11:00', '12:30', 'A-101'),
  slot('sc3', 'gr1', 'tch418', 'Flexbox amaliyoti', 'Chorshanba', '14:00', '15:30', 'B-204'),
  slot('sc4', 'gr1', 'tch935', 'Dizayn asoslari', 'Juma', '10:00', '11:30', 'C-301', 'Qo‘shimcha dars'),
  slot('sc5', 'gr2', 'tch935', 'Figma asoslari', 'Dushanba', '10:00', '11:30', 'C-301'),
  slot('sc6', 'gr2', 'tch935', 'UI/UX komponentlar', 'Seshanba', '13:00', '14:30', 'C-301'),
  slot('sc7', 'gr2', 'tch935', 'Prototiplash', 'Juma', '09:00', '10:30', 'C-302'),
  slot('sc8', 'gr3', 'tch672', 'Python kirish', 'Dushanba', '09:00', '10:30', 'B-204'),
  slot('sc9', 'gr3', 'tch672', 'Shart operatorlari', 'Seshanba', '11:00', '12:30', 'B-204'),
  slot('sc10', 'gr3', 'tch672', 'Funksiyalar', 'Chorshanba', '15:00', '16:30', 'B-205'),
  slot('sc11', 'gr3', 'tch418', 'Web texnologiyalar', 'Payshanba', '13:00', '14:30', 'A-101', 'Qo‘shimcha dars'),
]

/* ---------------- TEST VA IMTIHONLAR ---------------- */
const eq = (
  id: string, question: string, kind: ExamQuestion['kind'],
  options: string[], answer: string, answers?: string[],
): ExamQuestion => ({ id, question, kind, options, answer, answers })

type ExamQuestionSeed = [
  id: string,
  question: string,
  kind: ExamQuestion['kind'],
  options: string[],
  answer: string,
  answers?: string[],
]

const exam = (
  id: string, title: string, description: string, groupId: string, teacherId: string,
  durationMinutes: number, daysAgo: number, questions: ExamQuestionSeed[],
): Exam => ({
  id, title, description, teacherId, groupId, durationMinutes, active: true, createdAt: iso(daysAgo),
  questions: questions.map(([qid, question, kind, options, answer, answers]) => eq(qid, question, kind, options, answer, answers)),
})

export const seedExams: Exam[] = [
  /* ===== 1-GURUH — 10 ta imtihon ===== */
  {
    id: 'ex1', title: 'Frontend bilimlari', description: 'HTML, CSS va JavaScript bo‘yicha 1-guruh imtihoni.',
    teacherId: 'tch418', groupId: 'gr1', durationMinutes: 20, active: true, createdAt: iso(3),
    questions: [
      eq('ex1q1', 'HTML da paragraf qaysi teg bilan yaratiladi?', 'single', ['<p>', '<h1>', '<div>', '<span>'], '<p>'),
      eq('ex1q2', 'CSS — bu ...', 'tf', ['Tuzilish', 'Dizayn'], 'Dizayn'),
      eq('ex1q3', 'Flex konteyner uchun ishlatiladigan xosalar qaysilar?', 'multi', ['display: flex', 'justify-content', 'color', 'gap'], 'display: flex, gap', ['display: flex', 'gap']),
    ],
  },
  exam('ex4', 'HTML teglari', 'Eng ko‘p ishlatiladigan HTML teglari bo‘yicha test.', 'gr1', 'tch418', 10, 9, [
    ['ex4q1', 'Sarlavha uchun eng katta teg qaysi?', 'single', ['<h1>', '<h6>', '<p>', '<span>'], '<h1>'],
    ['ex4q2', 'Havola yaratish uchun qaysi teg ishlatiladi?', 'single', ['<a>', '<link>', '<href>', '<url>'], '<a>'],
    ['ex4q3', 'img tegida alt atributi majburiy emas.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'Noto‘g‘ri'],
  ]),
  exam('ex5', 'CSS asoslari', 'CSS xossalari va selektorlari bo‘yicha imtihon.', 'gr1', 'tch418', 12, 8, [
    ['ex5q1', 'Matn rangini o‘zgartiradigan xossa?', 'single', ['color', 'background', 'font-size', 'border'], 'color'],
    ['ex5q2', 'Element ichidagi bo‘shliqni belgilaydigan xossa?', 'single', ['padding', 'margin', 'gap', 'display'], 'padding'],
    ['ex5q3', 'Joylashuvni boshqaradigan xosalar qaysilar?', 'multi', ['position', 'display', 'color', 'font-weight'], 'position | display', ['position', 'display']],
  ]),
  exam('ex6', 'Flexbox va Grid', 'Zamonaviy joylashuv tizimlari bo‘yicha test.', 'gr1', 'tch418', 12, 7, [
    ['ex6q1', 'Flex konteynerni yoqadigan qiymat?', 'single', ['display: flex', 'display: grid', 'position: flex', 'flex: 1'], 'display: flex'],
    ['ex6q2', 'Grid ustunlarini belgilaydigan xossa?', 'single', ['grid-template-columns', 'flex-direction', 'grid-area', 'column-count'], 'grid-template-columns'],
    ['ex6q3', 'Flexbox faqat bir o‘lchamda ishlaydi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'Noto‘g‘ri'],
  ]),
  exam('ex7', 'JavaScript o‘zgaruvchilar', 'O‘zgaruvchilar va tiplar bo‘yicha imtihon.', 'gr1', 'tch418', 10, 6, [
    ['ex7q1', 'O‘zgaruvchi e’lon qilish uchun ishlatilmaydigan so‘z?', 'single', ['var', 'let', 'const', 'static'], 'static'],
    ['ex7q2', 'const bilan e’lon qilingan qiymat qayta tayinlanadimi?', 'tf', ['Ha', 'Yo‘q'], 'Yo‘q'],
    ['ex7q3', 'Son turini tekshirish ifodasi qaysi?', 'single', ['typeof x === "number"', 'typeof x === "string"', 'type x === "number"', 'x instanceof number'], 'typeof x === "number"'],
  ]),
  exam('ex8', 'JavaScript shart va tsikllar', 'Shart operatorlari va tsikllar bo‘yicha test.', 'gr1', 'tch418', 15, 5, [
    ['ex8q1', 'Shart tekshirish uchun ishlatiladigan operator?', 'single', ['if', 'for', 'while', 'function'], 'if'],
    ['ex8q2', 'Tsikl necha marta ishlashini nima boshqaradi?', 'single', ['shart', 'rang', 'teg', 'xossa'], 'shart'],
    ['ex8q3', 'Tsikl turlari qaysilar?', 'multi', ['for', 'while', 'do...while', 'if'], 'for | while | do...while', ['for', 'while', 'do...while']],
  ]),
  exam('ex9', 'DOM bilan ishlash', 'Sahifa elementlari bilan ishlash bo‘yicha imtihon.', 'gr1', 'tch418', 12, 5, [
    ['ex9q1', 'Elementni id bo‘yicha topadigan metod?', 'single', ['getElementById', 'querySelectorAll', 'getElementsByTagName', 'findElement'], 'getElementById'],
    ['ex9q2', 'Element matnini o‘zgartiradigan xossa?', 'single', ['textContent', 'className', 'style', 'value'], 'textContent'],
    ['ex9q3', 'addEventListener hodisa qo‘shadi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex10', 'CSS selektorlar', 'Selektorlar va ularning yozilishi bo‘yicha test.', 'gr1', 'tch418', 10, 4, [
    ['ex10q1', 'Class selektori qaysi belgi bilan yoziladi?', 'single', ['.', '#', '*', '&'], '.'],
    ['ex10q2', 'Id selektori qaysi belgi bilan yoziladi?', 'single', ['#', '.', '@', '$'], '#'],
    ['ex10q3', 'Barcha elementlarga ta’sir qiluvchi selektor?', 'single', ['*', 'body', 'all', ':root'], '*'],
  ]),
  exam('ex11', 'Responsive dizayn', 'Mobil va moslashuvchan dizayn bo‘yicha imtihon.', 'gr1', 'tch418', 12, 3, [
    ['ex11q1', 'Ekran kengligiga qarab stil qo‘llash uchun nima ishlatiladi?', 'single', ['@media', '@keyframes', '@import', '@font-face'], '@media'],
    ['ex11q2', 'Moslashuvchan o‘lcham uchun qaysi birlik tavsiya etiladi?', 'single', ['rem', 'px', 'cm', 'pt'], 'rem'],
    ['ex11q3', 'Meta viewport mobil qurilmada muhim.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex12', 'Frontend yakuniy test', 'Frontend bo‘yicha umumiy yakuniy imtihon.', 'gr1', 'tch418', 20, 1, [
    ['ex12q1', 'HTML nima uchun javobgar?', 'single', ['Tuzilish', 'Dizayn', 'Logika', 'Ma’lumotlar bazasi'], 'Tuzilish'],
    ['ex12q2', 'Frontend texnologiyalari qaysilar?', 'multi', ['HTML', 'CSS', 'JavaScript', 'MySQL'], 'HTML | CSS | JavaScript', ['HTML', 'CSS', 'JavaScript']],
    ['ex12q3', 'CSS JavaScript kutubxonasi emas.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),

  /* ===== 2-GURUH — 10 ta imtihon ===== */
  {
    id: 'ex3', title: 'Figma komponentlari', description: 'UI/UX dizayn bo‘yicha 2-guruh testi.',
    teacherId: 'tch935', groupId: 'gr2', durationMinutes: 10, active: true, createdAt: iso(1),
    questions: [
      eq('ex3q1', 'Qayta ishlatiladigan element nima deyiladi?', 'single', ['Component', 'Frame', 'Layer', 'Text'], 'Component'),
      eq('ex3q2', 'Auto layout elementlarni avtomatik joylashtiradimi?', 'tf', ['Ha', 'Yo‘q'], 'Ha'),
    ],
  },
  exam('ex13', 'Dizayn asoslari', 'Dizayn elementlari va tamoyillari bo‘yicha test.', 'gr2', 'tch935', 10, 9, [
    ['ex13q1', 'Dizayndagi asosiy vizual element?', 'single', ['Shakl', 'Ma’lumot bazasi', 'Server', 'API'], 'Shakl'],
    ['ex13q2', 'Kontrast nima uchun muhim?', 'single', ['O‘qilish uchun', 'Tezlik uchun', 'Xotira uchun', 'Tarmoq uchun'], 'O‘qilish uchun'],
    ['ex13q3', 'Dizayn faqat chiroylilik haqida.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'Noto‘g‘ri'],
  ]),
  exam('ex14', 'Rang va tipografiya', 'Rang uyg‘unligi va matn dizayni bo‘yicha imtihon.', 'gr2', 'tch935', 12, 8, [
    ['ex14q1', 'Matn o‘qilishini yaxshilaydigan narsa?', 'single', ['To‘g‘ri shrift va o‘lcham', 'Faqat rang', 'Faqat fon', 'Hech biri'], 'To‘g‘ri shrift va o‘lcham'],
    ['ex14q2', 'Qaysi juftlik eng yaxshi kontrast beradi?', 'single', ['Oq fon — qora matn', 'Oq fon — och kulrang matn', 'Qora fon — to‘q kulrang matn', 'Yashil fon — qizil matn'], 'Oq fon — qora matn'],
    ['ex14q3', 'Tipografiya elementlari qaysilar?', 'multi', ['Shrift oilasi', 'Line height', 'Letter spacing', 'Border radius'], 'Shrift oilasi | Line height | Letter spacing', ['Shrift oilasi', 'Line height', 'Letter spacing']],
  ]),
  exam('ex15', 'Layout va Grid tizimi', 'Joylashuv va grid tizimi bo‘yicha test.', 'gr2', 'tch935', 12, 7, [
    ['ex15q1', 'Figma’da elementlarni tekislash uchun nima ishlatiladi?', 'single', ['Align', 'Rotate', 'Blur', 'Export'], 'Align'],
    ['ex15q2', '12 ustunli grid nima beradi?', 'single', ['Tartibli joylashuv', 'Avtomatik kod', 'Ma’lumot saqlash', 'Video'], 'Tartibli joylashuv'],
    ['ex15q3', 'Grid tizimi mobil dizaynda ham ishlatiladi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex16', 'Prototiplash asoslari', 'Interaktiv prototip yaratish bo‘yicha imtihon.', 'gr2', 'tch935', 10, 6, [
    ['ex16q1', 'Figma’da prototip yaratish uchun nima qo‘shiladi?', 'single', ['Hodisa (interaction)', 'Rang', 'Shrift', 'Eksport'], 'Hodisa (interaction)'],
    ['ex16q2', 'Prototip nima ko‘rsatadi?', 'single', ['Foydalanuvchi oqimi', 'Server javobi', 'Ma’lumot bazasi', 'Kod'], 'Foydalanuvchi oqimi'],
    ['ex16q3', 'Prototip allaqachon tayyor mahsulot hisoblanadi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'Noto‘g‘ri'],
  ]),
  exam('ex17', 'Foydalanuvchi tajribasi', 'UX asoslari va jarayoni bo‘yicha test.', 'gr2', 'tch935', 12, 5, [
    ['ex17q1', 'UX nima degani?', 'single', ['Foydalanuvchi tajribasi', 'Dizayn dasturi', 'Veb server', 'Dasturlash tili'], 'Foydalanuvchi tajribasi'],
    ['ex17q2', 'Yaxshi UX ning asosiy maqsadi?', 'single', ['Foydalanuvchiga osonlik', 'Ko‘p rang', 'Ko‘p animatsiya', 'Katta shrift'], 'Foydalanuvchiga osonlik'],
    ['ex17q3', 'UX jarayoni bosqichlari qaysilar?', 'multi', ['Tadqiqot', 'Prototip', 'Test', 'Tasodifiy rang'], 'Tadqiqot | Prototip | Test', ['Tadqiqot', 'Prototip', 'Test']],
  ]),
  exam('ex18', 'Wireframe va mockup', 'Dizayn sxemalari bo‘yicha imtihon.', 'gr2', 'tch935', 10, 4, [
    ['ex18q1', 'Wireframe nima?', 'single', ['Past darajadagi sxema', 'Tayyor kod', '3D model', 'Video'], 'Past darajadagi sxema'],
    ['ex18q2', 'Mockup nima ko‘rsatadi?', 'single', ['Vizual ko‘rinish', 'Faqat tuzilma', 'Server', 'Ma’lumot'], 'Vizual ko‘rinish'],
    ['ex18q3', 'Wireframe odatda rang va shriftga e’tibor bermaydi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex19', 'Design system', 'Qayta ishlatiladigan dizayn tizimi bo‘yicha test.', 'gr2', 'tch935', 15, 3, [
    ['ex19q1', 'Design system tarkibiga nima kirmaydi?', 'single', ['Komponentlar kutubxonasi', 'Rang tokenlari', 'Foydalanish qoidalari', 'Ma’lumot bazasi paroli'], 'Ma’lumot bazasi paroli'],
    ['ex19q2', 'Token nima?', 'single', ['Qayta ishlatiladigan dizayn qiymati', 'Faqat rasm', 'Faqat matn', 'Video'], 'Qayta ishlatiladigan dizayn qiymati'],
    ['ex19q3', 'Design system afzalliklari qaysilar?', 'multi', ['Izchillik', 'Tez ishlab chiqish', 'Qayta ishlatish', 'Xatolik ko‘paytirish'], 'Izchillik | Tez ishlab chiqish | Qayta ishlatish', ['Izchillik', 'Tez ishlab chiqish', 'Qayta ishlatish']],
  ]),
  exam('ex20', 'Accessibility va inklyuziv dizayn', 'Hamma uchun qulay interfeys bo‘yicha imtihon.', 'gr2', 'tch935', 12, 2, [
    ['ex20q1', 'Ekran o‘quvchilar uchun nima muhim?', 'single', ['Alt matn', 'Faqat rang', 'Katta rasm', 'Animatsiya'], 'Alt matn'],
    ['ex20q2', 'Matn kontrasti qanday bo‘lishi kerak?', 'single', ['Faqat chiroyli', 'Yetarli darajada aniq', 'Faqat qora', 'Faqat oq'], 'Yetarli darajada aniq'],
    ['ex20q3', 'Klaviatura bilan navigatsiya muhim.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex21', 'UI/UX yakuniy test', 'UI/UX bo‘yicha umumiy yakuniy imtihon.', 'gr2', 'tch935', 20, 1, [
    ['ex21q1', 'UI va UX farqi nimada?', 'single', ['UI — ko‘rinish, UX — tajriba', 'UI — server, UX — baza', 'Ikalasi bir xil', 'UI — faqat rang'], 'UI — ko‘rinish, UX — tajriba'],
    ['ex21q2', 'Yaxshi interfeys xususiyatlari qaysilar?', 'multi', ['Aniqlik', 'Izchillik', 'Qulaylik', 'Murakkablik'], 'Aniqlik | Izchillik | Qulaylik', ['Aniqlik', 'Izchillik', 'Qulaylik']],
    ['ex21q3', 'Foydalanuvchi testi dizayn jarayonining bir qismi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),

  /* ===== 3-GURUH — 10 ta imtihon ===== */
  {
    id: 'ex2', title: 'Python asoslari', description: 'Python sintaksisi bo‘yicha 3-guruh imtihoni.',
    teacherId: 'tch672', groupId: 'gr3', durationMinutes: 15, active: true, createdAt: iso(2),
    questions: [
      eq('ex2q1', 'Python da funksiya qaysi so‘z bilan e’lon qilinadi?', 'single', ['def', 'function', 'func', 'class'], 'def'),
      eq('ex2q2', 'Ro‘yxat oxiriga element qo‘shish metodi?', 'single', ['append()', 'push()', 'add()', 'insert()'], 'append()'),
      eq('ex2q3', 'if sharti to‘g‘ri bo‘lsa, qaysi blok bajariladi?', 'tf', ['if', 'else'], 'if'),
    ],
  },
  exam('ex22', 'O‘zgaruvchilar va tiplar', 'Python tiplari bo‘yicha test.', 'gr3', 'tch672', 10, 9, [
    ['ex22q1', 'Son qiymati qaysi turga kiradi?', 'single', ['int', 'str', 'list', 'bool'], 'int'],
    ['ex22q2', 'Matn qiymati qaysi turga kiradi?', 'single', ['str', 'int', 'float', 'dict'], 'str'],
    ['ex22q3', 'Python da o‘zgaruvchi turini oldindan e’lon qilish shart emas.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex23', 'Shart operatorlari', 'if / elif / else bo‘yicha imtihon.', 'gr3', 'tch672', 10, 8, [
    ['ex23q1', 'Shart yozish uchun qaysi so‘z ishlatiladi?', 'single', ['if', 'when', 'case', 'check'], 'if'],
    ['ex23q2', 'Shart bajarilmasa, qaysi so‘z ishlatiladi?', 'single', ['else', 'otherwise', 'then', 'elifx'], 'else'],
    ['ex23q3', 'Shart operatorlari qaysilar?', 'multi', ['if', 'elif', 'else', 'for'], 'if | elif | else', ['if', 'elif', 'else']],
  ]),
  exam('ex24', 'Tsikllar', 'for va while tsikllari bo‘yicha test.', 'gr3', 'tch672', 12, 7, [
    ['ex24q1', 'Ro‘yxat bo‘yicha iteratsiya qilish uchun qaysi tsikl qulay?', 'single', ['for', 'while', 'loop', 'repeat'], 'for'],
    ['ex24q2', 'Tsiklni muddatidan oldin to‘xtatadigan so‘z?', 'single', ['break', 'stop', 'exit', 'end'], 'break'],
    ['ex24q3', 'while tsikli shart to‘g‘ri bo‘lganda ishlaydi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex25', 'Ro‘yxatlar', 'List bilan ishlash bo‘yicha imtihon.', 'gr3', 'tch672', 12, 6, [
    ['ex25q1', 'Ro‘yxat yaratish uchun qaysi belgilar ishlatiladi?', 'single', ['[]', '{}', '()', '<>'], '[]'],
    ['ex25q2', 'Ro‘yxat oxiriga element qo‘shish metodi?', 'single', ['append()', 'add()', 'push()', 'insert_end()'], 'append()'],
    ['ex25q3', 'Ro‘yxat uzunligini topadigan funksiya?', 'single', ['len()', 'size()', 'count()', 'length()'], 'len()'],
  ]),
  exam('ex26', 'Lug‘atlar va to‘plamlar', 'Dict, tuple va list bo‘yicha test.', 'gr3', 'tch672', 12, 5, [
    ['ex26q1', 'Lug‘at qaysi belgilar bilan yoziladi?', 'single', ['{}', '[]', '()', '<>'], '{}'],
    ['ex26q2', 'Lug‘at qiymatiga kalit orqali qanday murojaat qilinadi?', 'single', ['d["key"]', 'd(1)', 'd->key', 'd.key'], 'd["key"]'],
    ['ex26q3', 'Python to‘plam turlari qaysilar?', 'multi', ['list', 'dict', 'tuple', 'table'], 'list | dict | tuple', ['list', 'dict', 'tuple']],
  ]),
  exam('ex27', 'Funksiyalar', 'Funksiya yaratish va natija qaytarish bo‘yicha imtihon.', 'gr3', 'tch672', 12, 4, [
    ['ex27q1', 'Funksiya e’lon qilish uchun qaysi so‘z ishlatiladi?', 'single', ['def', 'func', 'function', 'define'], 'def'],
    ['ex27q2', 'Natijani qaytaradigan so‘z?', 'single', ['return', 'give back', 'output', 'send'], 'return'],
    ['ex27q3', 'Funksiya ichidagi o‘zgaruvchi tashqarida ko‘rinmaydi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex28', 'Stringlar bilan ishlash', 'Matn metodlari bo‘yicha test.', 'gr3', 'tch672', 10, 3, [
    ['ex28q1', 'Matnni katta harflarga o‘zgartiradigan metod?', 'single', ['upper()', 'lower()', 'title()', 'capitalize()'], 'upper()'],
    ['ex28q2', 'Matn bo‘lagini topish metodi?', 'single', ['find()', 'search()', 'locate()', 'indexof()'], 'find()'],
    ['ex28q3', 'String metodlari qaysilar?', 'multi', ['strip()', 'replace()', 'split()', 'append()'], 'strip() | replace() | split()', ['strip()', 'replace()', 'split()']],
  ]),
  exam('ex29', 'Fayl bilan ishlash', 'Fayl ochish va yopish bo‘yicha imtihon.', 'gr3', 'tch672', 10, 2, [
    ['ex29q1', 'Faylni ochish funksiyasi?', 'single', ['open()', 'file()', 'read()', 'start()'], 'open()'],
    ['ex29q2', 'Faylni yopish uchun qaysi metod?', 'single', ['close()', 'end()', 'stop()', 'quit()'], 'close()'],
    ['ex29q3', '"w" rejimi faylni yozish uchun ochadi.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
  exam('ex30', 'Python yakuniy test', 'Python bo‘yicha umumiy yakuniy imtihon.', 'gr3', 'tch672', 20, 1, [
    ['ex30q1', 'Python da izoh qanday yoziladi?', 'single', ['# Izoh', '// Izoh', '/* Izoh */', '-- Izoh'], '# Izoh'],
    ['ex30q2', 'Python asosiy tuzilmalari qaysilar?', 'multi', ['if/else', 'for', 'while', 'switch'], 'if/else | for | while', ['if/else', 'for', 'while']],
    ['ex30q3', 'Python dinamik tipli til.', 'tf', ['To‘g‘ri', 'Noto‘g‘ri'], 'To‘g‘ri'],
  ]),
]

const es = (id: string, examId: string, studentId: string, correct: number, total: number, daysAgo: number): ExamSubmission => {
  const percent = Math.round((correct / total) * 100)
  return {
    id, examId, studentId, answers: {}, correct, total, percent, score: percent,
    startedAt: iso(daysAgo), submittedAt: iso(daysAgo),
  }
}

export const seedExamSubmissions: ExamSubmission[] = [
  es('es1', 'ex1', 'stu583', 3, 3, 2),
  es('es2', 'ex1', 'stu174', 2, 3, 1),
  es('es3', 'ex2', 'stu247', 2, 3, 1),
  es('es4', 'ex3', 'stu906', 2, 2, 1),
  es('es5', 'ex5', 'stu815', 2, 3, 3),
  es('es6', 'ex14', 'stu720', 3, 3, 2),
  es('es7', 'ex23', 'stu638', 2, 3, 1),
]

/* ---------------- FEEDBACK ---------------- */
export const seedStudentFeedback: StudentFeedback[] = [
  {
    id: 'sf1', studentId: 'stu583', teacherId: 'tch418', courseId: 'c1', lessonId: 'l1',
    date: '2026-12-01', lessonRating: 5, teacherRating: 5, understood: true,
    comment: 'Dars juda tushunarli o‘tdi, amaliy misollar ko‘p edi.',
    suggestion: 'Yana shunday amaliy mashqlar bo‘lsa yaxshi bo‘ladi.', createdAt: iso(8),
  },
  {
    id: 'sf2', studentId: 'stu583', teacherId: 'tch418', courseId: 'c1', lessonId: 'l2',
    date: '2026-12-03', lessonRating: 4, teacherRating: 5, understood: true,
    comment: 'CSS selektorlari yaxshi tushuntirildi.',
    suggestion: 'Murakkabroq misollar qo‘shsangiz bo‘ladi.', createdAt: iso(6),
  },
  {
    id: 'sf3', studentId: 'stu174', teacherId: 'tch418', courseId: 'c1', lessonId: 'l1',
    date: '2026-12-01', lessonRating: 4, teacherRating: 4, understood: true,
    comment: 'Yaxshi dars, lekin biroz tez o‘tildi.',
    suggestion: 'Har bir mavzuga ko‘proq vaqt ajratsangiz.', createdAt: iso(8),
  },
  {
    id: 'sf4', studentId: 'stu906', teacherId: 'tch935', courseId: 'c3', lessonId: 'l6',
    date: '2026-12-09', lessonRating: 5, teacherRating: 5, understood: true,
    comment: 'Figma komponentlari juda qiziqarli tushuntirildi.',
    suggestion: 'Prototip bo‘yicha qo‘shimcha dars kerak.', createdAt: iso(0),
  },
  {
    id: 'sf5', studentId: 'stu247', teacherId: 'tch672', courseId: 'c2', lessonId: 'l5',
    date: '2026-12-07', lessonRating: 4, teacherRating: 4, understood: true,
    comment: 'Python sintaksisi tushunarli bo‘ldi.',
    suggestion: 'Ko‘proq mustaqil vazifalar bering.', createdAt: iso(2),
  },
]

export const seedTeacherFeedback: TeacherFeedback[] = [
  {
    id: 'tf1', teacherId: 'tch418', studentId: 'stu583', courseId: 'c1', lessonId: 'l1', date: '2026-12-01',
    attendanceScore: 5, activityScore: 5, answersScore: 4, homeworkScore: 5, participationScore: 5, overallScore: 5,
    strengths: 'Darsda juda faol, savollarga tez javob beradi.',
    improvements: 'Ba’zi murakkab misollarda shoshilib javob beradi.',
    comment: 'Ajoyib ishtirok. HTML mavzusini mukammal o‘zlashtirgan.', createdAt: iso(8),
  },
  {
    id: 'tf2', teacherId: 'tch418', studentId: 'stu583', courseId: 'c1', lessonId: 'l2', date: '2026-12-03',
    attendanceScore: 5, activityScore: 4, answersScore: 5, homeworkScore: 4, participationScore: 5, overallScore: 5,
    strengths: 'Jamoada ishlash va yordam berish qobiliyati kuchli.',
    improvements: 'Uyga vazifani muddatidan oldin tugatishni mashq qilsin.',
    comment: 'CSS bo‘yicha amaliy natijalar yaxshi.', createdAt: iso(6),
  },
  {
    id: 'tf3', teacherId: 'tch418', studentId: 'stu174', courseId: 'c1', lessonId: 'l1', date: '2026-12-01',
    attendanceScore: 5, activityScore: 3, answersScore: 3, homeworkScore: 4, participationScore: 3, overallScore: 4,
    strengths: 'Vazifalarni o‘z vaqtida bajaradi.',
    improvements: 'Darsda faolroq bo‘lishi va savol berishi kerak.',
    comment: 'O‘zlashtirish yaxshi, faollikni oshirish zarur.', createdAt: iso(8),
  },
  {
    id: 'tf4', teacherId: 'tch935', studentId: 'stu906', courseId: 'c3', lessonId: 'l6', date: '2026-12-09',
    attendanceScore: 5, activityScore: 5, answersScore: 5, homeworkScore: 4, participationScore: 5, overallScore: 5,
    strengths: 'Dizayn tuyg‘usi va ijodkorligi juda kuchli.',
    improvements: 'Komponentlar nomlashda izchillikni oshirsin.',
    comment: 'Figma bo‘yicha eng faol o‘quvchilardan biri.', createdAt: iso(0),
  },
  {
    id: 'tf5', teacherId: 'tch672', studentId: 'stu247', courseId: 'c2', lessonId: 'l5', date: '2026-12-07',
    attendanceScore: 4, activityScore: 4, answersScore: 3, homeworkScore: 3, participationScore: 4, overallScore: 4,
    strengths: 'Mantiqiy fikrlash va muammoni yechish qobiliyati yaxshi.',
    improvements: 'Uyga vazifalarni to‘liq bajarishga e’tibor qilsin.',
    comment: 'Python asoslarini yaxshi o‘zlashtirmoqda.', createdAt: iso(2),
  },
]

/* ---------------- DAVOMAT ---------------- */
type AttStatus = 'present' | 'absent' | 'late'
const attDay = (entries: Array<[string, AttStatus]>) => Object.fromEntries(entries) as Record<string, AttStatus>

export const seedAttendance: AppState['attendance'] = {
  '2026-12-01': attDay([
    ['stu583', 'present'], ['stu174', 'present'], ['stu815', 'present'], ['stu491', 'late'], ['stu967', 'present'],
    ['stu906', 'present'], ['stu720', 'present'], ['stu053', 'absent'], ['stu426', 'present'], ['stu751', 'present'],
    ['stu247', 'present'], ['stu362', 'absent'], ['stu638', 'present'], ['stu284', 'present'], ['stu109', 'late'],
  ]),
  '2026-12-03': attDay([
    ['stu583', 'present'], ['stu174', 'late'], ['stu815', 'present'], ['stu491', 'present'], ['stu967', 'absent'],
    ['stu906', 'present'], ['stu720', 'late'], ['stu053', 'present'], ['stu426', 'present'], ['stu751', 'present'],
    ['stu247', 'present'], ['stu362', 'absent'], ['stu638', 'present'], ['stu284', 'present'], ['stu109', 'present'],
  ]),
  '2026-12-05': attDay([
    ['stu583', 'present'], ['stu174', 'present'], ['stu815', 'absent'], ['stu491', 'present'], ['stu967', 'present'],
    ['stu906', 'present'], ['stu720', 'present'], ['stu053', 'present'], ['stu426', 'late'], ['stu751', 'present'],
    ['stu247', 'late'], ['stu362', 'absent'], ['stu638', 'present'], ['stu284', 'present'], ['stu109', 'present'],
  ]),
  '2026-12-07': attDay([
    ['stu583', 'present'], ['stu174', 'present'], ['stu815', 'present'], ['stu491', 'present'], ['stu967', 'late'],
    ['stu906', 'present'], ['stu720', 'present'], ['stu053', 'present'], ['stu426', 'present'], ['stu751', 'absent'],
    ['stu247', 'present'], ['stu362', 'absent'], ['stu638', 'present'], ['stu284', 'present'], ['stu109', 'present'],
  ]),
  '2026-12-09': attDay([
    ['stu583', 'present'], ['stu174', 'present'], ['stu815', 'present'], ['stu491', 'present'], ['stu967', 'present'],
    ['stu906', 'present'], ['stu720', 'late'], ['stu053', 'present'], ['stu426', 'present'], ['stu751', 'present'],
    ['stu247', 'present'], ['stu362', 'absent'], ['stu638', 'late'], ['stu284', 'present'], ['stu109', 'present'],
  ]),
}

export function createInitialState(): AppState {
  return {
    users: structuredClone(seedUsers),
    groups: structuredClone(seedGroups),
    courses: structuredClone(seedCourses),
    lessons: structuredClone(seedLessons),
    topics: structuredClone(seedTopics),
    games: structuredClone(seedGames),
    exercises: structuredClone(seedExercises),
    homework: structuredClone(seedHomework),
    homeworkSubmissions: structuredClone(seedHomeworkSubmissions),
    schedule: structuredClone(seedSchedule),
    exams: structuredClone(seedExams),
    examSubmissions: structuredClone(seedExamSubmissions),
    studentFeedback: structuredClone(seedStudentFeedback),
    teacherFeedback: structuredClone(seedTeacherFeedback),
    transactions: [
      { id: 'tr1', userId: 'stu583', userName: 'Aziz Ravshanov', type: 'daily', amount: 50, reason: 'Kunlik kirish bonusi', date: iso(0) },
      { id: 'tr2', userId: 'stu906', userName: 'Madina Sobirova', type: 'game', amount: 70, reason: 'Quiz Battle g‘alabasi', date: iso(1) },
      { id: 'tr3', userId: 'stu174', userName: 'Sardor Karimov', type: 'exercise', amount: 30, reason: 'Mashq bajarildi', date: iso(2) },
    ],
    notifications: [
      { id: 'n1', title: 'Yangi mavzu', body: 'Frontend kursida yangi mavzu qo‘shildi.', date: iso(0), read: false },
      { id: 'n2', title: 'Kunlik bonus', body: 'Kunlik 50 coin olishni unutmang.', date: iso(1), read: false },
      { id: 'n3', title: 'Tizim yangilandi', body: 'MARS SPACE yangi dizayn bilan yangilandi.', date: iso(2), read: true },
    ],
    attendance: structuredClone(seedAttendance),
    settings: { ...defaultSettings },
    currentUserId: null,
    lastDailyClaim: {},
  }
}
