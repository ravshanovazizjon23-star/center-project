import type { AppState, User, Group, Course, Lesson, Topic, GameRecord, Exercise, Achievement, ShopItem, Settings } from '../types'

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

const baseUser = (u: Partial<User> & Pick<User, 'id' | 'name' | 'role'>): User => ({
  password: u.role === 'student' ? 'mars123' : u.role === 'teacher' ? 'teacher123' : 'admin123',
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
  { id: 'gr1', name: 'Frontend Beginner', teacherId: '9001', color: '#ff6b35', description: 'HTML, CSS va JavaScript asoslari' },
  { id: 'gr2', name: 'UI/UX Design', teacherId: '9003', color: '#8b5cf6', description: 'Figma, dizayn tizimi va foydalanuvchi tajribasi' },
  { id: 'gr3', name: 'Python Basics', teacherId: '9002', color: '#22d3ee', description: 'Python sintaksisi va amaliy loyihalar' },
]

const done = (count: number) => ['t1', 't2', 't3', 't4', 't5'].slice(0, count)

export const seedUsers: User[] = [
  baseUser({ id: '1001', name: 'Aziz Ravshanov', role: 'student', group: 'Frontend Beginner', courseIds: ['c1', 'c2'], coins: 1250, xp: 840, level: 9, streak: 7, completedTopics: done(5), completedLessons: ['l1', 'l2'], completedCourses: ['c1'], achievements: ['a1', 'a2', 'a4'], lastActive: iso() }),
  baseUser({ id: '1002', name: 'Sardor Karimov', role: 'student', group: 'Frontend Beginner', courseIds: ['c1'], coins: 980, xp: 610, level: 7, streak: 4, completedTopics: done(3), achievements: ['a1', 'a3'] }),
  baseUser({ id: '1003', name: 'Madina Sobirova', role: 'student', group: 'UI/UX Design', courseIds: ['c3'], coins: 1420, xp: 950, level: 10, streak: 9, completedTopics: done(5), achievements: ['a1', 'a2', 'a4', 'a5'] }),
  baseUser({ id: '1004', name: 'Jasur Aliyev', role: 'student', group: 'Python Basics', courseIds: ['c2'], coins: 640, xp: 380, level: 4, streak: 2, completedTopics: done(2) }),
  baseUser({ id: '1005', name: 'Shahzoda Akbarova', role: 'student', group: 'Frontend Beginner', courseIds: ['c1'], coins: 810, xp: 520, level: 6, streak: 3, completedTopics: done(3) }),
  baseUser({ id: '1006', name: 'Diyorbek Hasanov', role: 'student', group: 'Python Basics', courseIds: ['c2'], coins: 310, xp: 190, level: 2, status: 'blocked' }),
  baseUser({ id: '1007', name: 'Nodira Yusupova', role: 'student', group: 'Python Basics', courseIds: ['c2'], coins: 720, xp: 460, level: 5, streak: 2, completedTopics: done(2) }),
  baseUser({ id: '1008', name: 'Bekzod Tursunov', role: 'student', group: 'Frontend Beginner', courseIds: ['c1'], coins: 540, xp: 330, level: 4, streak: 3, completedTopics: done(2) }),
  baseUser({ id: '1009', name: 'Laylo Ergasheva', role: 'student', group: 'UI/UX Design', courseIds: ['c3'], coins: 890, xp: 570, level: 6, streak: 5, completedTopics: done(3), achievements: ['a1', 'a4'] }),
  baseUser({ id: '1010', name: 'Otabek Nuraliyev', role: 'student', group: 'UI/UX Design', courseIds: ['c3'], coins: 460, xp: 280, level: 3, streak: 2, completedTopics: done(1) }),
  baseUser({ id: '1011', name: 'Feruza Qodirova', role: 'student', group: 'Python Basics', courseIds: ['c2'], coins: 670, xp: 410, level: 5, streak: 4, completedTopics: done(2) }),
  baseUser({ id: '1012', name: 'Shoxrux Abdullayev', role: 'student', group: 'Frontend Beginner', courseIds: ['c1'], coins: 390, xp: 230, level: 3, streak: 1, completedTopics: done(1) }),
  baseUser({ id: '1013', name: 'Gulnoza Ismoilova', role: 'student', group: 'UI/UX Design', courseIds: ['c3'], coins: 1150, xp: 760, level: 8, streak: 6, completedTopics: done(4), achievements: ['a1', 'a2', 'a4'] }),
  baseUser({ id: '1014', name: 'Ravshanbek To‘rayev', role: 'student', group: 'Python Basics', courseIds: ['c2'], coins: 280, xp: 160, level: 2, streak: 1 }),
  baseUser({ id: '1015', name: 'Dilshoda Mirzayeva', role: 'student', group: 'UI/UX Design', courseIds: ['c3'], coins: 760, xp: 490, level: 5, streak: 3, completedTopics: done(2) }),
  baseUser({ id: '9001', name: 'Ustoz Rustam', role: 'teacher', specialty: 'Frontend', group: 'Frontend Beginner', courseIds: ['c1', 'c2'], coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: '9002', name: 'Malika O‘tganova', role: 'teacher', specialty: 'Python', group: 'Python Basics', courseIds: ['c2'], coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: '9003', name: 'Dilnoza Karimova', role: 'teacher', specialty: 'UI/UX Design', group: 'UI/UX Design', courseIds: ['c3'], coins: 0, xp: 0, achievements: [] }),
  baseUser({ id: '9999', name: 'Administrator', role: 'admin', group: 'Boshqaruv', coins: 0, xp: 0, achievements: [] }),
]

export const seedCourses: Course[] = [
  { id: 'c1', title: 'Frontend dasturlash', description: 'HTML, CSS, JavaScript va zamonaviy frontend texnologiyalari bilan to‘liq tanishish.', category: 'Dasturlash', cover: '💻', teacherId: '9001', order: 1, active: true },
  { id: 'c2', title: 'Python dasturlash', description: 'Python tilidan boshlang‘ich darajadagi bilimlar va amaliy loyihalar.', category: 'Dasturlash', cover: '🐍', teacherId: '9002', order: 2, active: true },
  { id: 'c3', title: 'UI/UX Design', description: 'Interfeys dizayni, figma va foydalanuvchi tajribasini loyihalash.', category: 'Dizayn', cover: '🎨', teacherId: '9003', order: 3, active: true },
  { id: 'c4', title: 'Robototexnika', description: 'Robotlar, sensorlar va avtomatlashtirish asoslari.', category: 'Texnologiya', cover: '🤖', teacherId: '9001', order: 4, active: false },
]

export const seedLessons: Lesson[] = [
  { id: 'l1', title: 'HTML asoslari', description: 'Web sahifaning tuzilishi va asosiy teglar', courseId: 'c1', teacherId: '9001', order: 1, locked: false, active: true },
  { id: 'l2', title: 'CSS asoslari', description: 'Stillar, selektorlar va dizayn', courseId: 'c1', teacherId: '9001', order: 2, locked: false, active: true },
  { id: 'l3', title: 'Flexbox', description: 'Zamonaviy joylashuv tizimi', courseId: 'c1', teacherId: '9001', order: 3, locked: false, active: true },
  { id: 'l4', title: 'JavaScript', description: 'Dasturlash tili bilan tanishish', courseId: 'c1', teacherId: '9001', order: 4, locked: true, active: true },
  { id: 'l5', title: 'Python kirish', description: 'O‘zgaruvchilar va shart operatorlari', courseId: 'c2', teacherId: '9002', order: 1, locked: false, active: true },
  { id: 'l6', title: 'Figma asoslari', description: 'Dizayn vositalari va komponentlar', courseId: 'c3', teacherId: '9003', order: 1, locked: true, active: true },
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
    courseId: 'c1', lessonId: 'l1', teacherId: '9001', order: 1, updatedAt: iso(1),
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
    courseId: 'c1', lessonId: 'l1', teacherId: '9001', order: 2, updatedAt: iso(1),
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
    courseId: 'c1', lessonId: 'l2', teacherId: '9001', order: 3, updatedAt: iso(2),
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
    courseId: 'c1', lessonId: 'l3', teacherId: '9001', order: 4, updatedAt: iso(2),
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
    courseId: 'c1', lessonId: 'l4', teacherId: '9001', order: 5, updatedAt: iso(3),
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

export function createInitialState(): AppState {
  return {
    users: structuredClone(seedUsers),
    groups: structuredClone(seedGroups),
    courses: structuredClone(seedCourses),
    lessons: structuredClone(seedLessons),
    topics: structuredClone(seedTopics),
    games: structuredClone(seedGames),
    exercises: structuredClone(seedExercises),
    transactions: [
      { id: 'tr1', userId: '1001', userName: 'Aziz Ravshanov', type: 'daily', amount: 50, reason: 'Kunlik kirish bonusi', date: iso(0) },
      { id: 'tr2', userId: '1003', userName: 'Madina Sobirova', type: 'game', amount: 70, reason: 'Quiz Battle g‘alabasi', date: iso(1) },
      { id: 'tr3', userId: '1002', userName: 'Sardor Karimov', type: 'exercise', amount: 30, reason: 'Mashq bajarildi', date: iso(2) },
    ],
    notifications: [
      { id: 'n1', title: 'Yangi mavzu', body: 'Frontend kursida yangi mavzu qo‘shildi.', date: iso(0), read: false },
      { id: 'n2', title: 'Kunlik bonus', body: 'Kunlik 50 coin olishni unutmang.', date: iso(1), read: false },
      { id: 'n3', title: 'Tizim yangilandi', body: 'MARS SPACE yangi dizayn bilan yangilandi.', date: iso(2), read: true },
    ],
    attendance: {},
    settings: { ...defaultSettings },
    currentUserId: null,
    lastDailyClaim: {},
  }
}
