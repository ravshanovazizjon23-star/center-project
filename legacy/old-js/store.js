/* ============================================================
   MARS SPACE · DATA LAYER
   Barcha ma'lumotlar bitta repo orqali o'qiladi/yoziladi.
   Hozir: localStorage. Keyinchalik backend ulash uchun:
     MarsStore.setAdapter({ load: () => fetch(...), save: snapshot => fetch(...) })
   UI kodi faqat MarsStore bilan ishlaydi, shuning uchun backend
   ulanganda hech narsani qayta yozish kerak bo'lmaydi.
   ============================================================ */
(function () {
  const PREFIX = 'mars_space_v1_';
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : clone(fallback);
    } catch (e) {
      return clone(fallback);
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      if (adapter && adapter.save) adapter.save(snapshot());
    } catch (e) {
      console.warn('MarsStore write error', key, e);
    }
    return value;
  }

  /* Existing teacher/student topic storage (mars_topics) bilan moslashtirish */
  function legacyTopics() {
    try {
      return window.getTopics ? window.getTopics() : [];
    } catch (e) {
      return [];
    }
  }

  function saveLegacyTopics(topics) {
    try {
      if (window.setTopics) {
        window.setTopics(topics.map((t) => ({
          id: t.id, title: t.title, category: t.category, text: t.text
        })));
      }
    } catch (e) {
      console.warn('Legacy topic sync error', e);
    }
  }

  const defaults = {
    users: [
      { id: '1001', password: 'mars123', role: 'student', name: 'Aziz', group: 'Frontend Beginner', courseIds: ['c1'], coins: 1250, xp: 840, level: 4, status: 'active', lastActive: now() },
      { id: '1002', password: 'mars123', role: 'student', name: 'Sardor Karimov', group: 'Frontend Beginner', courseIds: ['c1'], coins: 980, xp: 610, level: 3, status: 'active', lastActive: now() },
      { id: '1003', password: 'mars123', role: 'student', name: 'Jasur Aliyev', group: 'Python Basics', courseIds: ['c2'], coins: 745, xp: 490, level: 2, status: 'active', lastActive: now() },
      { id: '1004', password: 'mars123', role: 'student', name: 'Madina Sobirova', group: 'UI/UX Design', courseIds: ['c3'], coins: 1320, xp: 910, level: 4, status: 'active', lastActive: now() },
      { id: '1005', password: 'mars123', role: 'student', name: 'Shahzoda Akbarova', group: 'Frontend Beginner', courseIds: ['c1'], coins: 640, xp: 380, level: 2, status: 'active', lastActive: now() },
      { id: '1006', password: 'mars123', role: 'student', name: 'Diyorbek Hasanov', group: 'Robototexnika', courseIds: ['c4'], coins: 410, xp: 250, level: 1, status: 'blocked', lastActive: now() },
      { id: '1007', password: 'mars123', role: 'student', name: 'Nodira Yusupova', group: 'Python Basics', courseIds: ['c2'], coins: 880, xp: 560, level: 3, status: 'active', lastActive: now() },
      { id: '9001', password: 'teacher123', role: 'teacher', name: 'Ustoz', specialty: 'Frontend', group: 'Frontend', courseIds: ['c1', 'c2'], coins: 0, xp: 0, level: 0, status: 'active', lastActive: now() },
      { id: '9002', password: 'teacher123', role: 'teacher', name: 'Malika O‘tganova', specialty: 'Python', group: 'Python', courseIds: ['c2'], coins: 0, xp: 0, level: 0, status: 'active', lastActive: now() },
      { id: '9003', password: 'teacher123', role: 'teacher', name: 'Rustam Karimov', specialty: 'UI/UX Design', group: 'Design', courseIds: ['c3'], coins: 0, xp: 0, level: 0, status: 'blocked', lastActive: now() },
      { id: '9999', password: 'admin123', role: 'admin', name: 'Administrator', group: 'Boshqaruv', courseIds: [], coins: 0, xp: 0, level: 0, status: 'active', lastActive: now() }
    ],
    courses: [
      { id: 'c1', title: 'Frontend dasturlash', description: 'HTML, CSS, JavaScript va zamonaviy frontend texnologiyalari', category: 'Dasturlash', image: '💻', teacherId: '9001', active: true, order: 1 },
      { id: 'c2', title: 'Python dasturlash', description: 'Python tilidan boshlang‘ich darajadagi bilimlar', category: 'Dasturlash', image: '🐍', teacherId: '9002', active: true, order: 2 },
      { id: 'c3', title: 'UI/UX Design', description: 'Interfeys dizayni, figma va foydalanuvchi tajribasi', category: 'Dizayn', image: '🎨', teacherId: '9003', active: true, order: 3 },
      { id: 'c4', title: 'Robototexnika', description: 'Robotlar, sensorlar va avtomatlashtirish asoslari', category: 'Texnologiya', image: '🤖', teacherId: '9001', active: false, order: 4 }
    ],
    lessons: [
      { id: 'l1', title: 'HTML asoslari', description: 'HTML tuzilishi va teglar', courseId: 'c1', teacherId: '9001', order: 1, active: true },
      { id: 'l2', title: 'CSS asoslari', description: 'CSS selektorlari va stillar', courseId: 'c1', teacherId: '9001', order: 2, active: true },
      { id: 'l3', title: 'Flexbox', description: 'Flexbox yordamida joylashuv', courseId: 'c1', teacherId: '9001', order: 3, active: true },
      { id: 'l4', title: 'JavaScript', description: 'JavaScript boshlanishi', courseId: 'c1', teacherId: '9001', order: 4, active: true },
      { id: 'l5', title: 'Python kirish', description: 'Python o‘zgaruvchilar va shartlar', courseId: 'c2', teacherId: '9002', order: 1, active: true }
    ],
    topics: [
      { id: 1, title: 'HTML nima?', category: 'HTML asoslari', text: 'HTML — web sahifalarning tuzilishini yaratish uchun ishlatiladigan markup til.\n\nHTML yordamida sarlavha, matn, rasm, havola va boshqa elementlar joylashtiriladi.\n\nHTML hujjat odatda html, head va body qismlaridan tashkil topadi.' },
      { id: 2, title: 'HTML teglar', category: 'HTML asoslari', text: 'HTML teglar web sahifadagi elementlarni belgilaydi.\n\n<h1> — katta sarlavha.\n<p> — matn paragrafi.\n<a> — havola.\n<img> — rasm.\n<button> — tugma.\n\nTeglar yordamida web sahifaning tarkibi yaratiladi.' },
      { id: 3, title: 'CSS ranglar', category: 'CSS asoslari', text: 'CSS yordamida web sahifaga dizayn beriladi.\n\ncolor — matn rangi.\nbackground — fon.\nfont-size — matn o‘lchami.\nborder — chegara.\n\nCSS web sahifani chiroyli va tartibli qilish uchun ishlatiladi.' },
      { id: 4, title: 'CSS Flexbox', category: 'CSS asoslari', text: 'Flexbox elementlarni qator yoki ustun bo‘yicha joylashtirish uchun ishlatiladi.\n\n display:flex;\n justify-content:center;\n align-items:center;\n gap:20px;\n\nFlexbox yordamida elementlar orasidagi masofa va joylashuvni boshqarish mumkin.' },
      { id: 5, title: 'JavaScript variables', category: 'JavaScript', text: 'JavaScript o‘zgaruvchilar ma’lumot saqlaydi.\n\nlet — qiymati o‘zgarishi mumkin.\nconst — qayta qiymat berilmaydi.\n\nMasalan:\nlet name = "Aziz";\nconst age = 14;\n\nO‘zgaruvchilar dasturda ma’lumotlarni boshqarish uchun ishlatiladi.' }
    ],
    games: [
      { id: 'g1', title: 'Bilimlar jangi', icon: '🧠', description: 'Savollar bilan bilimingni sinab ko‘r', reward: 50, active: true },
      { id: 'g2', title: 'Tezkor matematika', icon: '⚡', description: 'Matematik misollarni yech', reward: 40, active: true },
      { id: 'g3', title: 'Code Quiz', icon: '🔤', description: 'Dasturlash savollari', reward: 60, active: true },
      { id: 'g4', title: 'Space Mission', icon: '🚀', description: 'Kosmik topshiriqlar', reward: 80, active: true },
      { id: 'g5', title: 'Logic Puzzle', icon: '🧩', description: 'Mantiqiy jumboqlar', reward: 45, active: true },
      { id: 'g6', title: 'Daily Challenge', icon: '🎯', description: 'Kunlik vazifalar', reward: 20, active: false }
    ],
    exercises: [
      { id: 'e1', title: 'HTML teglar', category: 'HTML', count: 12, reward: 100, active: true },
      { id: 'e2', title: 'CSS dizayn', category: 'CSS', count: 15, reward: 100, active: true },
      { id: 'e3', title: 'JS asoslari', category: 'JavaScript', count: 20, reward: 150, active: true },
      { id: 'e4', title: 'Python boshlang‘ich', category: 'Python', count: 10, reward: 90, active: true }
    ],
    coinHistory: [
      { id: 'h1', date: now(), studentId: '1001', studentName: 'Aziz', type: 'coin', amount: 100, reason: 'Mashq uchun bonus', adminId: '9999' },
      { id: 'h2', date: now(), studentId: '1004', studentName: 'Madina Sobirova', type: 'xp', amount: 50, reason: 'Faol ishtirok', adminId: '9999' },
      { id: 'h3', date: now(), studentId: '1003', studentName: 'Jasur Aliyev', type: 'coin', amount: -30, reason: 'Qoida buzish', adminId: '9999' }
    ],
    settings: {
      platformName: 'MARS SPACE',
      tagline: 'Kelajak sari bilim bilan',
      logo: 'M',
      logoUrl: '',
      accent: '#ff7028',
      accent2: '#ff9a3c',
      coinPerLesson: 10,
      xpPerLesson: 20,
      levelStep: 500,
      startingCoins: 100,
      notifications: true,
      autoBackup: true,
      maintenance: false
    }
  };

  let adapter = null;

  function collection(key) {
    return {
      all() { return read(key, defaults[key] || []); },
      save(items) { return write(key, items); },
      upsert(item) {
        const items = this.all();
        const i = items.findIndex((x) => String(x.id) === String(item.id));
        if (i >= 0) items[i] = { ...items[i], ...item };
        else items.push(item);
        this.save(items);
        return item;
      },
      remove(id) {
        this.save(this.all().filter((x) => String(x.id) !== String(id)));
      }
    };
  }

  const users = collection('users');
  const courses = collection('courses');
  const lessons = collection('lessons');
  const games = collection('games');
  const exercises = collection('exercises');
  const coinHistory = collection('coinHistory');

  function seedTopics() {
    const legacy = legacyTopics();
    const list = legacy.length ? legacy : defaults.topics;
    if (list.length) {
      return list.map((t, i) => ({
        ...t,
        lessonId: i < 2 ? 'l1' : i < 4 ? 'l2' : 'l4',
        courseId: 'c1',
        teacherId: '9001',
        order: i + 1,
        updatedAt: now()
      }));
    }
    return [];
  }

  function getTopics() {
    let own = read('topics', null);
    const legacy = legacyTopics();
    if (!Array.isArray(own) || !own.length) {
      own = seedTopics();
      write('topics', own);
    }
    let changed = false;
    /* O‘qituvchi yaratgan mavzular ham admin ro‘yxatida ko‘rinadi */
    legacy.forEach((t) => {
      const found = own.find((x) => String(x.id) === String(t.id));
      if (!found) {
        own.push({ ...t, lessonId: '', courseId: '', teacherId: '', order: own.length + 1, updatedAt: now() });
        changed = true;
      } else if (found.title !== t.title || found.text !== t.text || found.category !== t.category) {
        Object.assign(found, { title: t.title, text: t.text, category: t.category, updatedAt: now() });
        changed = true;
      }
    });
    if (changed) write('topics', own);
    return own;
  }

  function saveTopics(list) {
    write('topics', list);
    saveLegacyTopics(list);
    return list;
  }

  function nextUserId(role) {
    const prefix = role === 'teacher' ? '90' : '10';
    const nums = users.all()
      .filter((u) => u.role === role && /^\d+$/.test(u.id))
      .map((u) => Number(u.id));
    const max = nums.length ? Math.max(...nums) : (role === 'teacher' ? 9000 : 1000);
    return String(Math.max(max + 1, role === 'teacher' ? 9001 : 1001));
  }

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.floor(Math.random() * 100).toString(36);
  }

  function snapshot() {
    return {
      version: 1,
      exportedAt: now(),
      users: users.all(),
      courses: courses.all(),
      lessons: lessons.all(),
      topics: getTopics(),
      games: games.all(),
      exercises: exercises.all(),
      coinHistory: coinHistory.all(),
      settings: read('settings', defaults.settings)
    };
  }

  function applySnapshot(data) {
    if (!data || typeof data !== 'object') return false;
    if (Array.isArray(data.users)) users.save(data.users);
    if (Array.isArray(data.courses)) courses.save(data.courses);
    if (Array.isArray(data.lessons)) lessons.save(data.lessons);
    if (Array.isArray(data.topics)) saveTopics(data.topics);
    if (Array.isArray(data.games)) games.save(data.games);
    if (Array.isArray(data.exercises)) exercises.save(data.exercises);
    if (Array.isArray(data.coinHistory)) coinHistory.save(data.coinHistory);
    if (data.settings) write('settings', { ...defaults.settings, ...data.settings });
    return true;
  }

  window.MarsStore = {
    defaults: clone(defaults),
    users, courses, lessons, games, exercises, coinHistory,
    getTopics, saveTopics,
    getSettings() { return { ...defaults.settings, ...read('settings', defaults.settings) }; },
    saveSettings(s) { return write('settings', { ...this.getSettings(), ...s }); },
    resetAll() {
      Object.keys(defaults).forEach((key) => {
        if (key === 'topics') return;
        write(key, clone(defaults[key]));
      });
      saveLegacyTopics([]);
      const freshTopics = seedTopics();
      write('topics', freshTopics);
      saveLegacyTopics(freshTopics);
    },
    getUser(id) { return users.all().find((u) => String(u.id) === String(id)); },
    findLogin(id, pass) {
      return users.all().find((u) => String(u.id) === String(id) && u.password === pass) || null;
    },
    touchUser(id) {
      const u = this.getUser(id);
      if (u) users.upsert({ id, lastActive: now() });
    },
    nextUserId, uid,
    addCoinRecord(rec) { return coinHistory.upsert({ id: uid('h'), date: now(), adminId: '9999', ...rec }); },
    snapshot, applySnapshot,
    setAdapter(a) { adapter = a; return this; },
    pushToAdapter() { return adapter && adapter.save ? adapter.save(snapshot()) : Promise.resolve(false); }
  };
})();
