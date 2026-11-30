/* ============================================================
   MARS SPACE · ADMIN KABINETI
   Barcha CRUD amallari MarsStore ustida ishlaydi.
   ============================================================ */
(function () {
  'use strict';

  const S = () => window.MarsStore;
  const $ = (id) => document.getElementById(id);
  const esc = (value) => window.escapeHTML ? window.escapeHTML(value) : String(value == null ? '' : value).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const nowISO = () => new Date().toISOString();
  const fmtDate = (d) => { try { return new Date(d).toLocaleDateString('uz-UZ'); } catch (e) { return '—'; } };
  const num = (v) => Number(v) || 0;

  document.head.insertAdjacentHTML('beforeend', `
<style>
:root{--accent:#ff7028;--accent2:#ff9a3c}
.orange,.text-orange-400,.text-orange-300{color:var(--accent)!important}
.bg-orange-500,.bg-orange-600,.bg-orange-400{background:var(--accent)!important}
.nav:hover,.nav.active{background:var(--accent)!important}
.admin-card{transition:transform .2s,border-color .2s,box-shadow .2s}
.admin-card:hover{transform:translateY(-3px);border-color:var(--accent);box-shadow:0 12px 30px rgba(255,112,40,.12)}
.admin-table-wrap{overflow-x:auto}
.admin-table th{position:sticky;top:0;background:#111722;color:#8b95a5;text-align:left;font-weight:600;font-size:11px;letter-spacing:.05em;text-transform:uppercase;padding:14px 16px;white-space:nowrap}
.admin-table td{padding:14px 16px;border-top:1px solid #222b39;vertical-align:middle}
.admin-table tbody tr{transition:background .15s}
.admin-table tbody tr:hover{background:#161e2b}
.admin-btn{border:1px solid #2b3646;padding:7px 11px;border-radius:9px;font-size:12px;color:#cbd5e1;white-space:nowrap}
.admin-btn:hover{border-color:var(--accent);color:#fff;background:rgba(255,112,40,.12)}
.admin-btn-primary{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:700}
.admin-btn-primary:hover{background:var(--accent);color:#fff;filter:brightness(1.08)}
.admin-btn-danger{color:#f87171;border-color:rgba(248,113,113,.3)}
.admin-btn-danger:hover{background:rgba(248,113,113,.12);border-color:#f87171;color:#fca5a5}
.admin-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(3,6,12,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px}
.admin-modal{width:100%;max-width:580px;max-height:90vh;overflow:auto;background:#111722;border:1px solid #2a3444;border-radius:22px;box-shadow:0 30px 90px rgba(0,0,0,.6)}
.admin-modal-head{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1px solid #222b39}
.admin-modal-body{padding:24px}
.admin-modal-foot{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:18px 24px;border-top:1px solid #222b39}
.admin-label{display:block;color:#9aa5b5;font-size:12px;font-weight:600;margin-bottom:8px}
.admin-input{width:100%;background:#080b12;border:1px solid #2b3646;border-radius:11px;padding:12px 14px;color:#fff;font-size:14px}
.admin-input:focus{outline:none;border-color:var(--accent)}
.admin-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.admin-form .full{grid-column:1/-1}
.admin-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;font-size:11px;background:rgba(255,112,40,.12);color:var(--accent);border:1px solid rgba(255,112,40,.25)}
.admin-chart-grid line{stroke:#222b39;stroke-width:1}
.admin-scroll::-webkit-scrollbar{height:7px;width:7px}
.admin-scroll::-webkit-scrollbar-thumb{background:#2b3646;border-radius:10px}
.admin-editor-input{width:100%;background:transparent;border:1px solid transparent;border-radius:14px;color:#fff;padding:10px 12px}
.admin-editor-input:hover{border-color:#2b3646}
.admin-editor-input:focus{outline:none;border-color:var(--accent);background:#0d121b}
.admin-mobile-nav{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.admin-mobile-nav button{white-space:nowrap;background:#111722;border:1px solid #222b39;border-radius:10px;padding:8px 12px;font-size:12px;color:#9aa5b5}
.admin-mobile-nav button.active{border-color:var(--accent);color:#fff;background:rgba(255,112,40,.15)}
@media(max-width:640px){.admin-form{grid-template-columns:1fr}}
</style>`);

  const adminMenu = [
    ['admin-dashboard', '🏠', 'Dashboard'],
    ['admin-students', '👨‍🎓', 'O‘quvchilar'],
    ['admin-teachers', '👨‍🏫', 'O‘qituvchilar'],
    ['admin-courses', '📚', 'Kurslarni boshqarish'],
    ['admin-lessons', '📝', 'Darslarni boshqarish'],
    ['admin-topics', '📖', 'Mavzularni boshqarish'],
    ['admin-games', '🎮', 'O‘yinlarni boshqarish'],
    ['admin-exercises', '🧩', 'Mashqlarni boshqarish'],
    ['admin-coins', '🪙', 'Coinlarni boshqarish'],
    ['admin-stats', '📊', 'Statistika'],
    ['admin-settings', '⚙️', 'Sozlamalar'],
    ['logout', '🚪', 'Chiqish']
  ];

  const pageNames = {
    'admin-dashboard': 'Dashboard', 'admin-students': 'O‘quvchilar', 'admin-teachers': 'O‘qituvchilar',
    'admin-courses': 'Kurslarni boshqarish', 'admin-lessons': 'Darslarni boshqarish',
    'admin-topics': 'Mavzularni boshqarish', 'admin-games': 'O‘yinlarni boshqarish',
    'admin-exercises': 'Mashqlarni boshqarish', 'admin-coins': 'Coinlarni boshqarish',
    'admin-stats': 'Statistika', 'admin-settings': 'Sozlamalar'
  };

  /* ---------------- MODAL / TOAST ---------------- */
  window.openAdminModal = function (title, body, footer) {
    window.adminCloseModal();
    const wrap = document.createElement('div');
    wrap.id = 'adminModal';
    wrap.className = 'admin-modal-backdrop';
    wrap.innerHTML = `<div class="admin-modal">
      <div class="admin-modal-head"><h3 class="text-xl font-bold">${esc(title)}</h3>
      <button onclick="adminCloseModal()" class="text-gray-500 hover:text-white text-xl leading-none">✕</button></div>
      <div class="admin-modal-body">${body}</div>
      <div class="admin-modal-foot">${footer || ''}</div></div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) window.adminCloseModal(); });
    return wrap;
  };

  window.adminCloseModal = function () {
    const el = $('adminModal');
    if (el) el.remove();
    window.__adminFormFields = null;
    window.__adminFormSubmit = null;
  };

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.adminCloseModal(); });

  window.adminToast = function (message, type) {
    document.querySelectorAll('.admin-toast').forEach((t) => t.remove());
    const el = document.createElement('div');
    el.className = 'admin-toast fixed bottom-6 right-6 z-[300] px-5 py-3 rounded-xl text-sm font-semibold shadow-2xl';
    el.style.background = type === 'err' ? '#7f1d1d' : '#166534';
    el.style.color = '#fff';
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  };

  window.adminConfirm = function (message, callback) {
    window.openAdminModal('Tasdiqlash',
      `<p class="text-gray-300 leading-7">${esc(message)}</p>`,
      `<button onclick="adminCloseModal()" class="admin-btn px-5 py-3">Bekor qilish</button>
       <button id="adminConfirmYes" class="admin-btn admin-btn-danger px-5 py-3 font-bold">Ha, davom etish</button>`);
    $('adminConfirmYes').onclick = () => { window.adminCloseModal(); callback(); };
  };

  function fieldHTML(f) {
    const v = f.value;
    if (f.type === 'hidden') return `<input type="hidden" name="${f.name}" value="${esc(v == null ? '' : v)}">`;
    const label = `<label class="admin-label">${esc(f.label)}${f.required ? ' *' : ''}</label>`;
    let input = '';
    if (f.type === 'textarea') {
      input = `<textarea name="${f.name}" rows="${f.rows || 4}" class="admin-input" placeholder="${esc(f.placeholder || '')}">${esc(v || '')}</textarea>`;
    } else if (f.type === 'select') {
      const opts = (f.options || []).map((o) => {
        const val = typeof o === 'object' ? o.value : o;
        const lab = typeof o === 'object' ? o.label : o;
        return `<option value="${esc(val)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(lab)}</option>`;
      }).join('');
      input = `<select name="${f.name}" class="admin-input">${opts}</select>`;
    } else if (f.type === 'multi') {
      input = `<div class="flex flex-wrap gap-2">${(f.options || []).map((o) => {
        const val = typeof o === 'object' ? o.value : o;
        const lab = typeof o === 'object' ? o.label : o;
        const checked = Array.isArray(v) && v.some((x) => String(x) === String(val));
        return `<label class="admin-chip cursor-pointer"><input type="checkbox" name="${f.name}" value="${esc(val)}" ${checked ? 'checked' : ''}> ${esc(lab)}</label>`;
      }).join('')}</div>`;
    } else if (f.type === 'checkbox') {
      input = `<label class="admin-chip cursor-pointer"><input type="checkbox" name="${f.name}" ${v ? 'checked' : ''}> ${esc(f.hint || 'Ha')}</label>`;
    } else {
      input = `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(v == null ? '' : v)}" class="admin-input" placeholder="${esc(f.placeholder || '')}" ${f.required ? 'required' : ''} ${f.type === 'number' ? 'min="' + (f.min == null ? '' : f.min) + '"' : ''}>`;
    }
    return `<div class="${f.full || f.type === 'textarea' || f.type === 'multi' ? 'full' : ''}">${label}${input}${f.help ? `<p class="text-gray-600 text-xs mt-2">${esc(f.help)}</p>` : ''}</div>`;
  }

  window.adminForm = function (config) {
    const fields = config.fields || [];
    const body = `<form id="adminForm" class="admin-form" onsubmit="return false">${fields.map(fieldHTML).join('')}</form>
      ${config.note ? `<p class="text-gray-500 text-xs mt-5">${esc(config.note)}</p>` : ''}`;
    const extra = config.extra ? `<button type="button" onclick="${config.extra.handler}" class="admin-btn px-4 py-3 mr-auto">${esc(config.extra.label)}</button>` : '';
    window.openAdminModal(config.title, body,
      `${extra}<button onclick="adminCloseModal()" class="admin-btn px-5 py-3">Bekor qilish</button>
       <button onclick="adminSubmitForm()" class="admin-btn admin-btn-primary px-6 py-3">${esc(config.submitLabel || 'Saqlash')}</button>`);
    window.__adminFormFields = fields;
    window.__adminFormSubmit = config.onSubmit;
  };

  window.adminSubmitForm = function () {
    const form = $('adminForm');
    const fields = window.__adminFormFields || [];
    if (!form || !window.__adminFormSubmit) return;
    const data = {};
    fields.forEach((f) => {
      if (f.type === 'hidden' || f.type === 'info') return;
      if (f.type === 'checkbox') data[f.name] = form.querySelector(`[name="${f.name}"]`).checked;
      else if (f.type === 'multi') data[f.name] = Array.from(form.querySelectorAll(`[name="${f.name}"]:checked`)).map((el) => el.value);
      else if (f.type === 'number') data[f.name] = num(form.querySelector(`[name="${f.name}"]`).value);
      else data[f.name] = form.querySelector(`[name="${f.name}"]`).value.trim();
    });
    const missing = fields.find((f) => f.required && (data[f.name] === '' || data[f.name] == null));
    if (missing) { window.adminToast(`${missing.label} majburiy`, 'err'); return; }
    const result = window.__adminFormSubmit(data);
    if (result !== false) window.adminCloseModal();
  };

  window.adminGenerateCredentials = function () {
    const idInput = document.querySelector('#adminForm [name="id"]');
    const passInput = document.querySelector('#adminForm [name="password"]');
    if (idInput) idInput.value = String(Math.floor(100000 + Math.random() * 899999));
    if (passInput) passInput.value = Math.random().toString(36).slice(2, 10);
    window.adminToast('Yangi ID va parol yaratildi');
  };

  /* ---------------- UI HELPERS ---------------- */
  function statCard(title, value, icon, desc, trend) {
    return `<div class="panel rounded-2xl p-5 admin-card">
      <div class="flex items-start justify-between"><div class="w-11 h-11 rounded-xl bg-orange-500/10 flex items-center justify-center text-xl">${icon}</div>
      ${trend ? `<span class="text-green-400 text-xs font-bold">${esc(trend)}</span>` : ''}</div>
      <p class="text-gray-400 text-sm mt-4">${esc(title)}</p>
      <h3 class="text-3xl font-black mt-1">${esc(value)}</h3>
      <p class="text-gray-600 text-xs mt-2">${esc(desc || '')}</p></div>`;
  }

  function statusBadge(status) {
    return status === 'active'
      ? '<span class="admin-chip !text-green-400 !border-green-500/30 !bg-green-500/10">● Faol</span>'
      : '<span class="admin-chip !text-red-400 !border-red-500/30 !bg-red-500/10">● Bloklangan</span>';
  }

  function avatar(name) {
    return `<div class="w-9 h-9 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center font-bold">${esc(String(name || '?')[0])}</div>`;
  }

  function table(headers, rows, tableId) {
    return `<div class="panel rounded-2xl admin-table-wrap admin-scroll">
      <table class="w-full admin-table" ${tableId ? `id="${tableId}"` : ''}>
      <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody></table></div>`;
  }

  function pageHead(title, subtitle, action) {
    return `<div class="flex flex-wrap items-center justify-between gap-4">
      <div><h3 class="text-xl font-bold">${esc(title)}</h3><p class="text-gray-500 text-sm mt-1">${esc(subtitle)}</p></div>
      <div class="flex flex-wrap gap-2">${action || ''}</div></div>`;
  }

  function searchInput(id, placeholder, handler) {
    return `<input id="${id}" oninput="${handler}" placeholder="${esc(placeholder)}" class="panel rounded-xl px-4 py-3 text-sm w-full md:w-72">`;
  }

  function teacherName(id) {
    const t = S().users.all().find((u) => String(u.id) === String(id));
    return t ? t.name : 'Biriktirilmagan';
  }

  function courseName(id) {
    const c = S().courses.all().find((x) => String(x.id) === String(id));
    return c ? c.title : '—';
  }

  function setContent(html) { $('content').innerHTML = html; }

  /* ---------------- CHARTS ---------------- */
  function lineChart(values, labels, color, chartId) {
    const w = 640, h = 230, pl = 40, pr = 18, pt = 18, pb = 34;
    const max = Math.max(...values, 1) * 1.2;
    const x = (i) => pl + (i * (w - pl - pr)) / Math.max(values.length - 1, 1);
    const y = (v) => pt + (1 - v / max) * (h - pt - pb);
    const points = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const area = `M${x(0)},${h - pb} L${values.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' L')} L${x(values.length - 1)},${h - pb} Z`;
    const grids = [0, 1, 2, 3].map((i) => {
      const gy = pt + (i * (h - pt - pb)) / 3;
      return `<line x1="${pl}" y1="${gy}" x2="${w - pr}" y2="${gy}"/>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" class="w-full" style="height:210px">
      <defs><linearGradient id="grad_${chartId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity=".35"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <g class="admin-chart-grid">${grids}</g>
      <path d="${area}" fill="url(#grad_${chartId})"/>
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#111722" stroke="${color}" stroke-width="2.5"><title>${esc(labels[i])}: ${v}</title></circle>`).join('')}
      ${labels.map((l, i) => `<text x="${x(i)}" y="${h - 8}" fill="#6b7280" font-size="11" text-anchor="middle">${esc(l)}</text>`).join('')}
    </svg>`;
  }

  function barChart(values, labels, color, chartId) {
    const w = 640, h = 230, pl = 40, pr = 18, pt = 18, pb = 34;
    const max = Math.max(...values, 1) * 1.2;
    const bw = (w - pl - pr) / values.length;
    const grids = [0, 1, 2, 3].map((i) => {
      const gy = pt + (i * (h - pt - pb)) / 3;
      return `<line x1="${pl}" y1="${gy}" x2="${w - pr}" y2="${gy}"/>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" class="w-full" style="height:210px">
      <defs><linearGradient id="bargrad_${chartId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="${color}" stop-opacity=".15"/>
      </linearGradient></defs>
      <g class="admin-chart-grid">${grids}</g>
      ${values.map((v, i) => {
        const bh = (v / max) * (h - pt - pb);
        const bx = pl + i * bw + bw * 0.2;
        return `<rect x="${bx}" y="${h - pb - bh}" width="${bw * 0.6}" height="${Math.max(bh, 2)}" rx="6" fill="url(#bargrad_${chartId})"><title>${esc(labels[i])}: ${v}</title></rect>
          <text x="${bx + bw * 0.3}" y="${h - pb - bh - 7}" fill="#9aa5b5" font-size="11" text-anchor="middle">${v}</text>
          <text x="${bx + bw * 0.3}" y="${h - 8}" fill="#6b7280" font-size="11" text-anchor="middle">${esc(labels[i])}</text>`;
      }).join('')}
    </svg>`;
  }

  function chartPanel(title, subtitle, chart) {
    return `<div class="panel rounded-2xl p-5 admin-card"><div class="flex justify-between items-start">
      <div><h3 class="font-bold">${esc(title)}</h3><p class="text-gray-500 text-xs mt-1">${esc(subtitle)}</p></div>
      <span class="text-gray-600 text-lg">⋯</span></div><div class="mt-4">${chart}</div></div>`;
  }

  /* ---------------- DASHBOARD ---------------- */
  function renderDashboard() {
    const users = S().users.all();
    const students = users.filter((u) => u.role === 'student');
    const teachers = users.filter((u) => u.role === 'teacher');
    const courses = S().courses.all();
    const lessons = S().lessons.all();
    const topics = S().getTopics();
    const active = users.filter((u) => u.status === 'active').length;
    const accent = S().getSettings().accent;

    const studentVals = [Math.max(1, students.length - 5), Math.max(1, students.length - 4), Math.max(1, students.length - 3), Math.max(1, students.length - 1), students.length, students.length + 2];
    const courseVals = courses.map((c) => lessons.filter((l) => l.courseId === c.id).length);
    const activityVals = [42, 58, 49, 76, 65, 88, active];

    setContent(`
      <div class="rounded-3xl p-7 md:p-9" style="background:linear-gradient(120deg,var(--accent),var(--accent2))">
        <p class="text-white/80 text-sm">Admin boshqaruv markazi</p>
        <h1 class="text-3xl md:text-4xl font-black mt-3">Platforma to‘liq nazorat ostida</h1>
        <p class="mt-3 text-white/80">Bugun ${active} nafar foydalanuvchi faol. Barcha bo‘limlar ishga tayyor.</p>
        <div class="flex flex-wrap gap-3 mt-6">
          <button onclick="adminNavigate('admin-students')" class="bg-black/25 rounded-xl px-5 py-3 font-bold">👨‍🎓 O‘quvchilar</button>
          <button onclick="adminNavigate('admin-courses')" class="bg-black/25 rounded-xl px-5 py-3 font-bold">📚 Kurslar</button>
          <button onclick="adminNavigate('admin-stats')" class="bg-white/20 rounded-xl px-5 py-3 font-bold">📊 Batafsil statistika</button>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        ${statCard('Jami o‘quvchilar', students.length, '👨‍🎓', 'Ro‘yxatdan o‘tgan', '+2 yangi')}
        ${statCard('Jami o‘qituvchilar', teachers.length, '👨‍🏫', 'O‘qituvchi akkauntlari')}
        ${statCard('Jami kurslar', courses.length, '📚', `${courses.filter((c) => c.active).length} ta faol`)}
        ${statCard('Jami darslar', lessons.length, '📝', 'Barcha kurslar bo‘yicha')}
        ${statCard('Jami mavzular', topics.length, '📖', 'Dars mavzulari')}
        ${statCard('Faol foydalanuvchilar', active, '⚡', 'Hozir platformada', `${Math.round(active / users.length * 100)}%`)}
      </div>

      <div class="grid lg:grid-cols-2 gap-5">
        ${chartPanel('O‘quvchilar soni statistikasi', 'Oxirgi 6 oy', lineChart(studentVals, ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun'], accent, 'students'))}
        ${chartPanel('Kurslar statistikasi', 'Kurslar bo‘yicha darslar soni', barChart(courseVals, courses.map((c) => c.title.split(' ')[0]), accent, 'courses'))}
      </div>
      ${chartPanel('Platforma faolligi', 'Oxirgi 7 kunlik faollik ko‘rsatkichi', lineChart(activityVals, ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], accent, 'activity'))}

      <div class="grid md:grid-cols-2 gap-5">
        <div class="panel rounded-2xl p-6"><h3 class="font-bold text-lg">So‘nggi faoliyat</h3>
          <div class="mt-5 space-y-4">${S().coinHistory.all().slice(-4).reverse().map((h) => `
            <div class="flex items-center justify-between border-b border-gray-800 pb-3 text-sm">
              <div><p class="font-semibold">${esc(h.studentName)}</p><p class="text-gray-500 text-xs mt-1">${esc(h.reason)}</p></div>
              <span class="${h.amount >= 0 ? 'text-green-400' : 'text-red-400'} font-bold">${h.amount >= 0 ? '+' : ''}${h.amount} ${h.type === 'xp' ? 'XP' : '🪙'}</span>
            </div>`).join('') || '<p class="text-gray-500 text-sm">Hozircha yo‘q</p>'}</div></div>
        <div class="panel rounded-2xl p-6"><h3 class="font-bold text-lg">Tezkor boshqaruv</h3>
          <div class="grid grid-cols-2 gap-3 mt-5">
            ${[['👨‍🎓', 'O‘quvchi qo‘shish', 'adminAddStudent'], ['📚', 'Kurs yaratish', 'adminAddCourse'], ['📖', 'Mavzu yaratish', 'adminOpenTopicEditor'], ['⚙️', 'Sozlamalar', 'adminNavigate']].map(([icon, label, fn]) => `
              <button onclick="${fn === 'adminNavigate' ? "adminNavigate('admin-settings')" : fn + '()'}" class="panel p-4 rounded-xl text-left hover:border-orange-500">
                <div class="text-2xl">${icon}</div><p class="font-bold text-sm mt-2">${label}</p></button>`).join('')}
          </div></div>
      </div>`);
  }

  /* ---------------- STUDENTS ---------------- */
  function renderStudents() {
    const students = S().users.all().filter((u) => u.role === 'student');
    const rows = students.map((u) => `<tr>
      <td><div class="flex items-center gap-3">${avatar(u.name)}<div><p class="font-semibold">${esc(u.name)}</p><p class="text-gray-500 text-xs">ID: ${esc(u.id)}</p></div></div></td>
      <td>${esc(u.group || '—')}</td>
      <td><span class="text-orange-400 font-bold">${u.xp} XP</span><br><span class="text-gray-500 text-xs">Level ${u.level}</span></td>
      <td class="font-bold">🪙 ${u.coins}</td>
      <td>${statusBadge(u.status)}</td>
      <td><div class="flex gap-1 flex-wrap">
        <button onclick="adminViewUser('${u.id}')" class="admin-btn">Ko‘rish</button>
        <button onclick="adminEditUser('${u.id}')" class="admin-btn">Tahrir</button>
        <button onclick="adminOpenReward('${u.id}','coin')" class="admin-btn">Coin</button>
        <button onclick="adminToggleUser('${u.id}')" class="admin-btn">${u.status === 'active' ? 'Blokla' : 'Faollashtir'}</button>
        <button onclick="adminDeleteUser('${u.id}')" class="admin-btn admin-btn-danger">🗑</button>
      </div></td></tr>`);
    setContent(`
      ${pageHead('O‘quvchilar', 'Ro‘yxat, qidiruv, tahrir va holat boshqaruvi',
        `<button onclick="adminAddStudent()" class="bg-orange-500 px-5 py-3 rounded-xl font-bold">＋ Yangi o‘quvchi</button>`)}
      <div class="grid sm:grid-cols-4 gap-4">
        ${statCard('Jami', students.length, '👥', 'o‘quvchi')}
        ${statCard('Faol', students.filter((u) => u.status === 'active').length, '✅', 'faol')}
        ${statCard('Bloklangan', students.filter((u) => u.status !== 'active').length, '⛔', 'bloklangan')}
        ${statCard('Umumiy coin', students.reduce((a, u) => a + u.coins, 0), '🪙', 'taqsimlangan')}
      </div>
      <div class="flex flex-wrap gap-3 items-center">${searchInput('adminStudentSearch', 'ID, ism yoki guruh bo‘yicha qidirish...', "adminFilterTable('adminStudentSearch','adminStudentTable')")}</div>
      ${table(['O‘quvchi', 'Guruh', 'XP / Level', 'Coinlar', 'Holat', 'Amallar'], rows, 'adminStudentTable')}`);
  }

  window.adminFilterTable = function (inputId, tableId) {
    const v = ($(inputId) ? $(inputId).value : '').toLowerCase();
    const rows = document.querySelectorAll(`#${tableId} tbody tr`);
    rows.forEach((r) => { r.style.display = r.textContent.toLowerCase().includes(v) ? '' : 'none'; });
  };

  function userFields(user, role) {
    return [
      { name: 'name', label: 'To‘liq ism', value: user ? user.name : '', required: true, placeholder: 'Masalan: Aziz Ravshanov' },
      { name: 'id', label: 'ID (login uchun)', value: user ? user.id : S().nextUserId(role), required: true },
      { name: 'password', label: 'Parol', value: user ? user.password : 'mars123', required: true },
      { name: 'group', label: role === 'teacher' ? 'Mutaxassislik / guruh' : 'Guruh', value: user ? (user.group || user.specialty || '') : '', placeholder: 'Frontend Beginner' },
      { name: 'coins', label: 'Coinlar', type: 'number', min: 0, value: user ? user.coins : (role === 'teacher' ? 0 : S().getSettings().startingCoins) },
      { name: 'xp', label: 'XP', type: 'number', min: 0, value: user ? user.xp : 0 },
      { name: 'level', label: 'Level', type: 'number', min: 0, value: user ? user.level : 1 },
      { name: 'courseIds', label: 'Biriktirilgan kurslar', type: 'multi', full: true, value: user ? (user.courseIds || []) : [], options: S().courses.all().map((c) => ({ value: c.id, label: c.title })) },
      { name: 'status', label: 'Holat', type: 'select', value: user ? user.status : 'active', options: [{ value: 'active', label: 'Faol' }, { value: 'blocked', label: 'Bloklangan' }] }
    ];
  }

  function saveUser(data, role, editingId) {
    if (!data.name || !data.id || !data.password) { window.adminToast('Ism, ID va parol majburiy', 'err'); return false; }
    const existingById = S().getUser(data.id);
    if ((!editingId || editingId !== data.id) && existingById) { window.adminToast('Bu ID band', 'err'); return false; }
    const old = editingId ? S().getUser(editingId) : {};
    S().users.upsert({
      ...old, ...data, role, id: data.id,
      specialty: role === 'teacher' ? data.group : old.specialty,
      group: data.group,
      courseIds: data.courseIds || []
    });
    if (editingId && editingId !== data.id) S().users.remove(editingId);
    window.adminToast(editingId ? 'Ma’lumotlar yangilandi' : 'Foydalanuvchi qo‘shildi');
    renderPage(role === 'teacher' ? 'admin-teachers' : 'admin-students');
  }

  window.adminAddStudent = function () {
    window.adminForm({
      title: 'Yangi o‘quvchi qo‘shish', fields: userFields(null, 'student'),
      extra: { label: '🔄 ID / parol yaratish', handler: 'adminGenerateCredentials' },
      note: 'Yaratilgan ID va parol bilan o‘quvchi platformaga kirishi mumkin.',
      onSubmit: (d) => saveUser(d, 'student', null)
    });
  };
  window.adminEditUser = function (id) {
    const u = S().getUser(id);
    if (!u) return;
    window.adminForm({
      title: `${u.name} · tahrirlash`, fields: userFields(u, u.role),
      extra: { label: '🔄 Yangi ID / parol', handler: 'adminGenerateCredentials' },
      onSubmit: (d) => saveUser(d, u.role, id)
    });
  };
  window.adminToggleUser = function (id) {
    const u = S().getUser(id);
    if (!u) return;
    window.adminConfirm(`${u.name} ni ${u.status === 'active' ? 'bloklamoqchimisiz' : 'faollashtirmoqchimisiz'}?`, () => {
      S().users.upsert({ id, status: u.status === 'active' ? 'blocked' : 'active' });
      window.adminToast('Holat o‘zgartirildi');
      renderPage(u.role === 'teacher' ? 'admin-teachers' : 'admin-students');
    });
  };
  window.adminDeleteUser = function (id) {
    const u = S().getUser(id);
    if (!u) return;
    window.adminConfirm(`${u.name} ni butunlay o‘chirishni tasdiqlang?`, () => {
      S().users.remove(id);
      S().coinHistory.save(S().coinHistory.all().filter((h) => String(h.studentId) !== String(id)));
      window.adminToast('O‘chirildi');
      renderPage(u.role === 'teacher' ? 'admin-teachers' : 'admin-students');
    });
  };

  window.adminViewUser = function (id) {
    const u = S().getUser(id);
    if (!u) return;
    const courses = (u.courseIds || []).map((cid) => courseName(cid));
    const history = S().coinHistory.all().filter((h) => String(h.studentId) === String(id)).slice(-6).reverse();
    window.openAdminModal(`${u.name} · profil`, `
      <div class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-2xl bg-orange-500/15 text-orange-400 flex items-center justify-center text-3xl font-black">${esc(u.name[0])}</div>
        <div><h4 class="text-2xl font-black">${esc(u.name)}</h4><p class="text-gray-500 text-sm">ID: ${esc(u.id)} · ${u.role === 'teacher' ? 'O‘qituvchi' : 'O‘quvchi'}</p></div>
        <div class="ml-auto">${statusBadge(u.status)}</div>
      </div>
      <div class="grid grid-cols-3 gap-3 mt-6">
        ${statCard('Coin', u.coins, '🪙', '')}${statCard('XP', u.xp, '⚡', '')}${statCard('Level', u.level, '🏆', '')}
      </div>
      <div class="mt-6"><p class="admin-label">Kurslar</p><div class="flex flex-wrap gap-2">${courses.length ? courses.map((c) => `<span class="admin-chip">${esc(c)}</span>`).join('') : '<span class="text-gray-500 text-sm">Biriktirilmagan</span>'}</div></div>
      <div class="mt-6"><p class="admin-label">Coin / XP tarixi</p>${history.length ? history.map((h) => `<div class="flex justify-between border-b border-gray-800 py-2 text-sm"><span>${esc(h.reason)} <span class="text-gray-600 text-xs">${fmtDate(h.date)}</span></span><span class="${h.amount >= 0 ? 'text-green-400' : 'text-red-400'}">${h.amount >= 0 ? '+' : ''}${h.amount} ${h.type === 'xp' ? 'XP' : '🪙'}</span></div>`).join('') : '<p class="text-gray-500 text-sm">Hozircha yo‘q</p>'}</div>`,
      `<button onclick="adminCloseModal()" class="admin-btn px-5 py-3">Yopish</button>
       <button onclick="adminOpenReward('${u.id}','coin')" class="admin-btn admin-btn-primary px-5 py-3">🪙 Coin berish</button>`);
  };

  /* ---------------- TEACHERS ---------------- */
  function renderTeachers() {
    const teachers = S().users.all().filter((u) => u.role === 'teacher');
    const rows = teachers.map((u) => `<tr>
      <td><div class="flex items-center gap-3">${avatar(u.name)}<div><p class="font-semibold">${esc(u.name)}</p><p class="text-gray-500 text-xs">ID: ${esc(u.id)}</p></div></div></td>
      <td>${esc(u.specialty || u.group || '—')}</td>
      <td><div class="flex flex-wrap gap-1">${(u.courseIds || []).map((c) => `<span class="admin-chip">${esc(courseName(c))}</span>`).join('') || '—'}</div></td>
      <td>${statusBadge(u.status)}</td>
      <td><div class="flex gap-1 flex-wrap">
        <button onclick="adminViewUser('${u.id}')" class="admin-btn">Ko‘rish</button>
        <button onclick="adminEditUser('${u.id}')" class="admin-btn">Tahrir</button>
        <button onclick="adminToggleUser('${u.id}')" class="admin-btn">${u.status === 'active' ? 'Blokla' : 'Faollashtir'}</button>
        <button onclick="adminDeleteUser('${u.id}')" class="admin-btn admin-btn-danger">🗑</button>
      </div></td></tr>`);
    setContent(`${pageHead('O‘qituvchilar', 'Kurs va guruh biriktirish, bloklash va tahrirlash',
      `<button onclick="adminAddTeacher()" class="bg-orange-500 px-5 py-3 rounded-xl font-bold">＋ Yangi o‘qituvchi</button>`)}
      <div class="grid sm:grid-cols-3 gap-4">
        ${statCard('Jami o‘qituvchilar', teachers.length, '👨‍🏫', '')}
        ${statCard('Faol', teachers.filter((u) => u.status === 'active').length, '✅', '')}
        ${statCard('Kurs biriktirilgan', teachers.filter((u) => (u.courseIds || []).length).length, '📚', '')}
      </div>
      ${table(['O‘qituvchi', 'Mutaxassislik', 'Kurslar', 'Holat', 'Amallar'], rows, 'adminTeacherTable')}`);
  }

  window.adminAddTeacher = function () {
    window.adminForm({
      title: 'Yangi o‘qituvchi qo‘shish', fields: userFields(null, 'teacher'),
      extra: { label: '🔄 ID / parol yaratish', handler: 'adminGenerateCredentials' },
      onSubmit: (d) => saveUser(d, 'teacher', null)
    });
  };

  /* ---------------- COURSES ---------------- */
  function courseFields(course) {
    const teachers = S().users.all().filter((u) => u.role === 'teacher');
    return [
      { name: 'title', label: 'Kurs nomi', value: course ? course.title : '', required: true, placeholder: 'Masalan: Frontend dasturlash' },
      { name: 'category', label: 'Kategoriya', type: 'select', value: course ? course.category : 'Dasturlash', options: ['Dasturlash', 'Dizayn', 'Texnologiya', 'Til', 'Boshqa'] },
      { name: 'image', label: 'Rasm (emoji yoki URL)', value: course ? course.image : '💻', full: true, placeholder: '💻 yoki https://...' },
      { name: 'description', label: 'Tavsif', type: 'textarea', value: course ? course.description : '', placeholder: 'Kurs haqida qisqacha' },
      { name: 'teacherId', label: 'O‘qituvchi', type: 'select', value: course ? course.teacherId : '', options: [{ value: '', label: 'Tanlanmagan' }, ...teachers.map((t) => ({ value: t.id, label: `${t.name} (${t.id})` }))] },
      { name: 'order', label: 'Tartib', type: 'number', min: 1, value: course ? course.order : S().courses.all().length + 1 },
      { name: 'active', label: 'Kurs holati', type: 'checkbox', value: course ? course.active : true, hint: 'Faol kurs', full: true }
    ];
  }

  function renderCourses() {
    const courses = S().courses.all();
    const cards = courses.map((c) => {
      const img = /^https?:\/\//i.test(c.image || '')
        ? `<img src="${esc(c.image)}" class="w-full h-full object-cover" alt="">`
        : `<span class="text-5xl">${esc(c.image || '📚')}</span>`;
      const lessonCount = S().lessons.all().filter((l) => l.courseId === c.id).length;
      const studentCount = S().users.all().filter((u) => (u.courseIds || []).includes(c.id)).length;
      return `<div class="panel rounded-2xl overflow-hidden admin-card">
        <div class="h-36 bg-gradient-to-br from-orange-500/20 to-transparent flex items-center justify-center border-b border-gray-800">${img}</div>
        <div class="p-5">
          <div class="flex justify-between items-start gap-2"><h3 class="font-bold text-lg">${esc(c.title)}</h3>${c.active ? '<span class="admin-chip !text-green-400 !border-green-500/30 !bg-green-500/10">Faol</span>' : '<span class="admin-chip !text-red-400">Noaktiv</span>'}</div>
          <p class="text-gray-500 text-sm mt-2 line-clamp-2">${esc(c.description)}</p>
          <p class="text-xs text-gray-500 mt-3">${esc(c.category)} · 👨‍🏫 ${esc(teacherName(c.teacherId))}</p>
          <div class="flex gap-3 text-xs text-gray-400 mt-4 border-t border-gray-800 pt-4">
            <span>📝 ${lessonCount} dars</span><span>👨‍🎓 ${studentCount} o‘quvchi</span></div>
          <div class="flex gap-2 mt-5 flex-wrap">
            <button onclick="adminEditCourse('${c.id}')" class="admin-btn">✏️ Tahrir</button>
            <button onclick="adminToggleCourse('${c.id}')" class="admin-btn">${c.active ? 'Noaktiv qilish' : 'Faollashtirish'}</button>
            <button onclick="adminDeleteCourse('${c.id}')" class="admin-btn admin-btn-danger">🗑</button>
          </div></div></div>`;
    }).join('');
    setContent(`${pageHead('Kurslarni boshqarish', 'Yaratish, tahrirlash, o‘chirish va o‘qituvchi biriktirish',
      `<button onclick="adminAddCourse()" class="bg-orange-500 px-5 py-3 rounded-xl font-bold">＋ Yangi kurs</button>`)}
      ${searchInput('adminCourseSearch', 'Kurs qidirish...', "adminFilterCards('adminCourseSearch','adminCourseGrid')")}
      <div id="adminCourseGrid" class="grid md:grid-cols-2 xl:grid-cols-3 gap-5">${cards || '<p class="text-gray-500">Kurslar yo‘q</p>'}</div>`);
  }

  window.adminFilterCards = function (inputId, gridId) {
    const v = ($(inputId) ? $(inputId).value : '').toLowerCase();
    document.querySelectorAll(`#${gridId} > *`).forEach((el) => {
      el.style.display = el.textContent.toLowerCase().includes(v) ? '' : 'none';
    });
  };

  function saveCourse(data, id) {
    if (!data.title) { window.adminToast('Kurs nomi majburiy', 'err'); return false; }
    const c = id ? S().courses.all().find((x) => x.id === id) : {};
    S().courses.upsert({ ...c, ...data, id: id || S().uid('c') });
    window.adminToast(id ? 'Kurs yangilandi' : 'Kurs yaratildi');
    renderPage('admin-courses');
  }
  window.adminAddCourse = function () { window.adminForm({ title: 'Yangi kurs', fields: courseFields(null), onSubmit: (d) => saveCourse(d, null) }); };
  window.adminEditCourse = function (id) {
    const c = S().courses.all().find((x) => x.id === id);
    if (c) window.adminForm({ title: 'Kursni tahrirlash', fields: courseFields(c), onSubmit: (d) => saveCourse(d, id) });
  };
  window.adminToggleCourse = function (id) {
    const c = S().courses.all().find((x) => x.id === id);
    if (!c) return;
    S().courses.upsert({ id, active: !c.active });
    window.adminToast('Holat o‘zgartirildi');
    renderPage('admin-courses');
  };
  window.adminDeleteCourse = function (id) {
    const c = S().courses.all().find((x) => x.id === id);
    if (!c) return;
    window.adminConfirm(`«${c.title}» kursini o‘chirishni tasdiqlang?`, () => {
      S().courses.remove(id);
      window.adminToast('Kurs o‘chirildi');
      renderPage('admin-courses');
    });
  };

  /* ---------------- LESSONS ---------------- */
  function lessonFields(lesson) {
    const teachers = S().users.all().filter((u) => u.role === 'teacher');
    return [
      { name: 'title', label: 'Dars nomi', value: lesson ? lesson.title : '', required: true, full: true, placeholder: 'Masalan: HTML asoslari' },
      { name: 'description', label: 'Tavsif', value: lesson ? lesson.description : '', full: true, placeholder: 'Dars haqida qisqacha' },
      { name: 'courseId', label: 'Kurs', type: 'select', value: lesson ? lesson.courseId : '', options: [{ value: '', label: 'Tanlanmagan' }, ...S().courses.all().map((c) => ({ value: c.id, label: c.title }))] },
      { name: 'teacherId', label: 'O‘qituvchi', type: 'select', value: lesson ? lesson.teacherId : '', options: [{ value: '', label: 'Tanlanmagan' }, ...teachers.map((t) => ({ value: t.id, label: t.name }))] },
      { name: 'order', label: 'Tartib raqami', type: 'number', min: 1, value: lesson ? lesson.order : S().lessons.all().length + 1 },
      { name: 'active', label: 'Faol dars', type: 'checkbox', value: lesson ? lesson.active : true, hint: 'Faol' }
    ];
  }

  function renderLessons() {
    const lessons = S().lessons.all().slice().sort((a, b) => a.order - b.order);
    const rows = lessons.map((l) => `<tr>
      <td class="text-gray-500 font-bold">${String(l.order).padStart(2, '0')}</td>
      <td><p class="font-semibold">${esc(l.title)}</p><p class="text-gray-500 text-xs mt-1">${esc(l.description || '')}</p></td>
      <td>${esc(courseName(l.courseId))}</td>
      <td>${esc(teacherName(l.teacherId))}</td>
      <td class="text-orange-400 font-bold">${S().getTopics().filter((t) => String(t.lessonId) === String(l.id)).length}</td>
      <td>${l.active ? '<span class="admin-chip !text-green-400">Faol</span>' : '<span class="admin-chip !text-red-400">Noaktiv</span>'}</td>
      <td><div class="flex gap-1 flex-wrap">
        <button onclick="adminLessonTopics('${l.id}')" class="admin-btn">Mavzular</button>
        <button onclick="adminEditLesson('${l.id}')" class="admin-btn">Tahrir</button>
        <button onclick="adminDeleteLesson('${l.id}')" class="admin-btn admin-btn-danger">🗑</button>
      </div></td></tr>`);
    setContent(`${pageHead('Darslarni boshqarish', 'Dars yaratish, kursga va o‘qituvchiga biriktirish',
      `<button onclick="adminAddLesson()" class="bg-orange-500 px-5 py-3 rounded-xl font-bold">＋ Yangi dars</button>`)}
      ${searchInput('adminLessonSearch', 'Dars qidirish...', "adminFilterTable('adminLessonSearch','adminLessonTable')")}
      ${table(['#', 'Dars', 'Kurs', 'O‘qituvchi', 'Mavzular', 'Holat', 'Amallar'], rows, 'adminLessonTable')}`);
  }

  function saveLesson(data, id) {
    if (!data.title) { window.adminToast('Dars nomi majburiy', 'err'); return false; }
    const l = id ? S().lessons.all().find((x) => x.id === id) : {};
    S().lessons.upsert({ ...l, ...data, id: id || S().uid('l') });
    window.adminToast(id ? 'Dars yangilandi' : 'Dars yaratildi');
    renderPage('admin-lessons');
  }
  window.adminAddLesson = function () { window.adminForm({ title: 'Yangi dars', fields: lessonFields(null), onSubmit: (d) => saveLesson(d, null) }); };
  window.adminEditLesson = function (id) {
    const l = S().lessons.all().find((x) => x.id === id);
    if (l) window.adminForm({ title: 'Darsni tahrirlash', fields: lessonFields(l), onSubmit: (d) => saveLesson(d, id) });
  };
  window.adminDeleteLesson = function (id) {
    const l = S().lessons.all().find((x) => x.id === id);
    if (!l) return;
    window.adminConfirm(`«${l.title}» darsini o‘chirishni tasdiqlang?`, () => {
      S().lessons.remove(id);
      window.adminToast('Dars o‘chirildi');
      renderPage('admin-lessons');
    });
  };
  window.adminLessonTopics = function (id) {
    const lesson = S().lessons.all().find((x) => x.id === id);
    if (!lesson) return;
    adminNavigate('admin-topics');
    setTimeout(() => { const el = $('adminTopicSearch'); if (el) { el.value = lesson.title; window.adminFilterTable('adminTopicSearch', 'adminTopicTable'); } }, 40);
  };

  /* ---------------- TOPICS + FULL SCREEN EDITOR ---------------- */
  function renderTopics() {
    const topics = S().getTopics().slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const rows = topics.map((t) => `<tr>
      <td class="text-gray-500 font-bold">${t.order || '—'}</td>
      <td><p class="font-semibold">${esc(t.title)}</p><p class="text-gray-500 text-xs mt-1 line-clamp-1">${esc((t.text || '').slice(0, 70))}...</p></td>
      <td>${esc(lessonName(t.lessonId))}</td>
      <td>${esc(courseName(t.courseId))}</td>
      <td class="text-gray-500 text-xs">${fmtDate(t.updatedAt || nowISO())}</td>
      <td><div class="flex gap-1 flex-wrap">
        <button onclick="viewTopic(${JSON.stringify(t.id)})" class="admin-btn">Ko‘rish</button>
        <button onclick="adminOpenTopicEditor(${JSON.stringify(t.id)})" class="admin-btn">Tahrir</button>
        <button onclick="adminMoveTopic(${JSON.stringify(t.id)},-1)" class="admin-btn">↑</button>
        <button onclick="adminMoveTopic(${JSON.stringify(t.id)},1)" class="admin-btn">↓</button>
        <button onclick="adminDeleteTopic(${JSON.stringify(t.id)})" class="admin-btn admin-btn-danger">🗑</button>
      </div></td></tr>`);
    setContent(`${pageHead('Mavzularni boshqarish', 'To‘liq ekranli muharrir, tartiblash va darsga biriktirish',
      `<button onclick="adminOpenTopicEditor()" class="bg-orange-500 px-5 py-3 rounded-xl font-bold">＋ Yangi mavzu</button>`)}
      ${searchInput('adminTopicSearch', 'Mavzu qidirish...', "adminFilterTable('adminTopicSearch','adminTopicTable')")}
      ${table(['#', 'Mavzu', 'Dars', 'Kurs', 'Yangilangan', 'Amallar'], rows, 'adminTopicTable')}`);
  }

  function lessonName(id) {
    const l = S().lessons.all().find((x) => String(x.id) === String(id));
    return l ? l.title : '—';
  }

  function editorSelect(id, label, options, selected) {
    return `<div><label class="admin-label">${esc(label)}</label><select id="${id}" class="admin-input">
      ${options.map((o) => `<option value="${esc(o.value)}" ${String(selected || '') === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
      </select></div>`;
  }

  window.adminOpenTopicEditor = function (id) {
    if (!window.MarsStore) return;
    const topic = id ? S().getTopics().find((t) => String(t.id) === String(id)) : null;
    const teachers = S().users.all().filter((u) => u.role === 'teacher');
    let screen = $('adminTopicScreen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'adminTopicScreen';
      screen.className = 'hidden fixed inset-0 z-[130] bg-[#080b12] overflow-y-auto';
      document.body.appendChild(screen);
    }
    screen.innerHTML = `
      <header class="sticky top-0 z-10 bg-[#0d121b]/95 backdrop-blur border-b border-gray-800 px-5 md:px-10 py-4 flex items-center justify-between gap-3">
        <button onclick="adminCloseTopicEditor()" class="text-gray-400 hover:text-white">← Mavzularga qaytish</button>
        <div data-brand-name class="font-black hidden sm:block">MARS SPACE</div>
        <span class="admin-chip">FULL-SCREEN MUHARRIR</span>
      </header>
      <div class="max-w-6xl mx-auto px-5 md:px-10 py-8 md:py-12">
        <p class="orange text-xs font-bold tracking-widest">MARS SPACE · MAVZU MUHARRIRI</p>
        <input id="adminTopicTitle" class="admin-editor-input text-3xl md:text-5xl font-black mt-3 w-full" placeholder="Mavzu nomini yozing...">
        <div class="w-20 h-1 bg-orange-500 rounded-full mt-4"></div>

        <div class="grid lg:grid-cols-[1fr_320px] gap-6 mt-10">
          <div class="panel rounded-2xl p-5 md:p-7">
            <div class="flex justify-between items-center mb-4">
              <p class="font-bold">Dars matni</p>
              <span class="text-gray-600 text-xs">MARKDOWN / oddiy matn</span>
            </div>
            <textarea id="adminTopicText" rows="22" class="admin-input leading-8" placeholder="Dars matnini shu yerga yozing...">${esc(topic ? topic.text : '')}</textarea>
          </div>
          <aside class="space-y-4">
            <div class="panel rounded-2xl p-5">
              <p class="font-bold mb-4">Biriktirish</p>
              <div class="space-y-4">
                ${editorSelect('adminTopicLesson', 'Dars', [{ value: '', label: 'Tanlanmagan' }, ...S().lessons.all().map((l) => ({ value: l.id, label: l.title }))], topic ? topic.lessonId : '')}
                ${editorSelect('adminTopicCourse', 'Kurs', [{ value: '', label: 'Tanlanmagan' }, ...S().courses.all().map((c) => ({ value: c.id, label: c.title }))], topic ? topic.courseId : '')}
                ${editorSelect('adminTopicTeacher', 'O‘qituvchi', [{ value: '', label: 'Tanlanmagan' }, ...teachers.map((t) => ({ value: t.id, label: t.name }))], topic ? topic.teacherId : '')}
                <div><label class="admin-label">Kategoriya</label><input id="adminTopicCategory" class="admin-input" value="${esc(topic ? topic.category : '')}" placeholder="Masalan: Frontend"></div>
                <div><label class="admin-label">Tartib raqami</label><input id="adminTopicOrder" type="number" min="1" class="admin-input" value="${topic ? (topic.order || 1) : S().getTopics().length + 1}"></div>
              </div>
            </div>
            <div class="panel rounded-2xl p-5">
              <p class="text-gray-400 text-sm leading-6">Mavzu saqlanganda o‘qituvchi va o‘quvchi kabinetlarida ham ko‘rinadi.</p>
              <div class="flex gap-2 mt-5">
                <button onclick="adminSaveTopicEditor()" class="bg-orange-500 px-5 py-3 rounded-xl font-bold flex-1">💾 Saqlash</button>
                <button onclick="adminCloseTopicEditor()" class="admin-btn px-4 py-3">Bekor</button>
              </div>
              <p id="adminTopicMsg" class="text-green-400 text-sm mt-3"></p>
            </div>
          </aside>
        </div>
      </div>`;
    $('adminTopicTitle').value = topic ? topic.title : '';
    screen.classList.remove('hidden');
    window.scrollTo(0, 0);
    $('adminTopicTitle').focus();
    window.__adminEditingTopicId = topic ? topic.id : null;
  };

  window.adminCloseTopicEditor = function () {
    const screen = $('adminTopicScreen');
    if (screen) screen.classList.add('hidden');
    renderPage('admin-topics');
  };

  window.adminSaveTopicEditor = function () {
    const title = $('adminTopicTitle').value.trim();
    const text = $('adminTopicText').value.trim();
    if (!title || !text) { $('adminTopicMsg').textContent = 'Nomi va matni majburiy!'; $('adminTopicMsg').className = 'text-red-400 text-sm mt-3'; return; }
    const lessonId = $('adminTopicLesson').value;
    const lesson = S().lessons.all().find((l) => String(l.id) === String(lessonId));
    const topics = S().getTopics();
    const id = window.__adminEditingTopicId || S().uid('t');
    const existing = topics.find((t) => String(t.id) === String(id));
    const rec = {
      ...(existing || {}), id, title, text,
      category: $('adminTopicCategory').value.trim() || (lesson ? lesson.title : 'Umumiy'),
      lessonId,
      courseId: $('adminTopicCourse').value || (lesson ? lesson.courseId : ''),
      teacherId: $('adminTopicTeacher').value || (lesson ? lesson.teacherId : ''),
      order: num($('adminTopicOrder').value) || topics.length + 1,
      updatedAt: nowISO()
    };
    if (existing) Object.assign(existing, rec); else topics.push(rec);
    S().saveTopics(topics);
    window.adminToast(existing ? 'Mavzu yangilandi' : 'Mavzu yaratildi');
    window.adminCloseTopicEditor();
  };

  window.adminMoveTopic = function (id, dir) {
    const topics = S().getTopics().slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const i = topics.findIndex((t) => String(t.id) === String(id));
    const j = i + dir;
    if (i < 0 || j < 0 || j >= topics.length) return;
    const tmp = topics[i].order; topics[i].order = topics[j].order; topics[j].order = tmp;
    S().saveTopics(topics);
    renderPage('admin-topics');
  };

  window.adminDeleteTopic = function (id) {
    const t = S().getTopics().find((x) => String(x.id) === String(id));
    if (!t) return;
    window.adminConfirm(`«${t.title}» mavzusini o‘chirishni tasdiqlang?`, () => {
      S().saveTopics(S().getTopics().filter((x) => String(x.id) !== String(id)));
      window.adminToast('Mavzu o‘chirildi');
      renderPage('admin-topics');
    });
  };

  /* ---------------- GAMES / EXERCISES ---------------- */
  function itemFields(item, kind) {
    if (kind === 'games') return [
      { name: 'title', label: 'O‘yin nomi', value: item ? item.title : '', required: true },
      { name: 'icon', label: 'Icon (emoji)', value: item ? item.icon : '🎮', placeholder: '🎮' },
      { name: 'description', label: 'Tavsif', value: item ? item.description : '', full: true },
      { name: 'reward', label: 'Coin mukofoti', type: 'number', min: 0, value: item ? item.reward : 50 },
      { name: 'active', label: 'Faol', type: 'checkbox', value: item ? item.active : true, hint: 'O‘yin faol' }
    ];
    return [
      { name: 'title', label: 'Mashq nomi', value: item ? item.title : '', required: true },
      { name: 'category', label: 'Kategoriya', value: item ? item.category : '', placeholder: 'HTML' },
      { name: 'count', label: 'Mashqlar soni', type: 'number', min: 0, value: item ? item.count : 10 },
      { name: 'reward', label: 'Coin mukofoti', type: 'number', min: 0, value: item ? item.reward : 100 },
      { name: 'active', label: 'Faol', type: 'checkbox', value: item ? item.active : true, hint: 'Mashq faol' }
    ];
  }

  function renderItems(kind) {
    const isGames = kind === 'games';
    const coll = isGames ? S().games : S().exercises;
    const items = coll.all();
    const cards = items.map((it) => `<div class="panel rounded-2xl p-5 admin-card">
      <div class="flex items-start justify-between">
        <div class="text-4xl">${esc(isGames ? it.icon : '🧩')}</div>
        ${it.active ? '<span class="admin-chip !text-green-400 !border-green-500/30 !bg-green-500/10">Faol</span>' : '<span class="admin-chip !text-red-400">Noaktiv</span>'}
      </div>
      <h3 class="font-bold text-lg mt-4">${esc(it.title)}</h3>
      <p class="text-gray-500 text-sm mt-2">${esc(isGames ? it.description : `${it.category} · ${it.count} ta mashq`)}</p>
      <div class="flex gap-3 text-xs mt-4 border-t border-gray-800 pt-4"><span class="orange font-bold">🪙 ${it.reward}</span><span class="text-gray-500">mukofot</span></div>
      <div class="flex gap-2 mt-5 flex-wrap">
        <button onclick="adminEditItem('${kind}','${it.id}')" class="admin-btn">✏️ Tahrir</button>
        <button onclick="adminToggleItem('${kind}','${it.id}')" class="admin-btn">${it.active ? 'Noaktiv' : 'Faol'}</button>
        <button onclick="adminDeleteItem('${kind}','${it.id}')" class="admin-btn admin-btn-danger">🗑</button>
      </div></div>`).join('');
    setContent(`${pageHead(isGames ? 'O‘yinlarni boshqarish' : 'Mashqlarni boshqarish',
      isGames ? 'O‘yin qo‘shish, tahrirlash va mukofot belgilash' : 'Mashq to‘plamlarini boshqarish',
      `<button onclick="adminAddItem('${kind}')" class="bg-orange-500 px-5 py-3 rounded-xl font-bold">＋ Yangi ${isGames ? 'o‘yin' : 'mashq'}</button>`)}
      <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-5" id="adminItemsGrid">${cards}</div>`);
  }
  window.adminAddItem = function (kind) {
    window.adminForm({ title: kind === 'games' ? 'Yangi o‘yin' : 'Yangi mashq', fields: itemFields(null, kind), onSubmit: (d) => {
      const coll = kind === 'games' ? S().games : S().exercises;
      coll.upsert({ ...d, id: S().uid(kind === 'games' ? 'g' : 'e') });
      window.adminToast('Qo‘shildi'); renderPage(kind === 'games' ? 'admin-games' : 'admin-exercises');
    } });
  };
  window.adminEditItem = function (kind, id) {
    const coll = kind === 'games' ? S().games : S().exercises;
    const it = coll.all().find((x) => x.id === id);
    if (!it) return;
    window.adminForm({ title: 'Tahrirlash', fields: itemFields(it, kind), onSubmit: (d) => {
      coll.upsert({ ...it, ...d, id }); window.adminToast('Yangilandi'); renderPage(kind === 'games' ? 'admin-games' : 'admin-exercises');
    } });
  };
  window.adminToggleItem = function (kind, id) {
    const coll = kind === 'games' ? S().games : S().exercises;
    const it = coll.all().find((x) => x.id === id);
    if (it) { coll.upsert({ id, active: !it.active }); renderPage(kind === 'games' ? 'admin-games' : 'admin-exercises'); }
  };
  window.adminDeleteItem = function (kind, id) {
    const coll = kind === 'games' ? S().games : S().exercises;
    window.adminConfirm('Ushbu elementni o‘chirishni tasdiqlang?', () => {
      coll.remove(id); window.adminToast('O‘chirildi'); renderPage(kind === 'games' ? 'admin-games' : 'admin-exercises');
    });
  };

  /* ---------------- COINS ---------------- */
  function renderCoins() {
    const students = S().users.all().filter((u) => u.role === 'student');
    const history = S().coinHistory.all().slice().reverse();
    const rows = students.map((u) => `<tr>
      <td><div class="flex items-center gap-3">${avatar(u.name)}<div><p class="font-semibold">${esc(u.name)}</p><p class="text-gray-500 text-xs">ID: ${esc(u.id)}</p></div></div></td>
      <td class="font-bold text-yellow-400">🪙 ${u.coins}</td>
      <td class="text-orange-400 font-bold">${u.xp} XP</td>
      <td>Level ${u.level}</td>
      <td><div class="flex gap-2 flex-wrap">
        <button onclick="adminOpenReward('${u.id}','coin')" class="admin-btn">+ Coin</button>
        <button onclick="adminOpenReward('${u.id}','coin_minus')" class="admin-btn">− Coin</button>
        <button onclick="adminOpenReward('${u.id}','xp')" class="admin-btn">+ XP</button>
      </div></td></tr>`);
    const histRows = history.map((h) => `<tr>
      <td class="text-gray-500 text-xs">${fmtDate(h.date)}</td>
      <td>${esc(h.studentName)} <span class="text-gray-600 text-xs">(${esc(h.studentId)})</span></td>
      <td>${h.type === 'xp' ? '⚡ XP' : '🪙 Coin'}</td>
      <td class="${h.amount >= 0 ? 'text-green-400' : 'text-red-400'} font-bold">${h.amount >= 0 ? '+' : ''}${h.amount}</td>
      <td class="text-gray-400">${esc(h.reason)}</td>
      <td class="text-gray-600 text-xs">${esc(h.adminId || '9999')}</td></tr>`);
    setContent(`
      <div class="rounded-3xl p-7 md:p-9" style="background:linear-gradient(120deg,#ca8a04,var(--accent))">
        <p class="text-white/80 text-sm">Coin va XP boshqaruvi</p>
        <h1 class="text-3xl md:text-4xl font-black mt-3">${students.reduce((a, u) => a + u.coins, 0)} 🪙</h1>
        <p class="mt-3 text-white/80">Jami taqsimlangan coinlar · ${history.length} ta operatsiya</p>
      </div>
      ${pageHead('O‘quvchilarga mukofot', 'Coin berish, ayirish va XP qo‘shish')}
      ${table(['O‘quvchi', 'Coin', 'XP', 'Level', 'Amallar'], rows, 'adminCoinTable')}
      <div class="pt-2">${pageHead('Coin berish tarixi', 'Barcha operatsiyalar')}</div>
      ${table(['Sana', 'O‘quvchi', 'Turi', 'Miqdor', 'Sabab', 'Admin'], histRows, 'adminHistoryTable')}`);
  }

  window.adminOpenReward = function (id, type) {
    const u = S().getUser(id);
    if (!u) return;
    const title = type === 'xp' ? 'XP berish' : type === 'coin_minus' ? 'Coin ayirish' : 'Coin berish';
    window.adminForm({
      title: `${title} · ${u.name}`,
      fields: [
        { name: 'amount', label: 'Miqdor', type: 'number', min: 1, value: 50, required: true },
        { name: 'reason', label: 'Sabab', value: type === 'xp' ? 'Faol ishtirok' : type === 'coin_minus' ? 'Qoida buzish' : 'Mukofot', full: true }
      ],
      submitLabel: 'Tasdiqlash',
      onSubmit: (d) => {
        const amount = Math.abs(num(d.amount));
        if (!amount) { window.adminToast('Miqdor noto‘g‘ri', 'err'); return false; }
        const signed = type === 'coin_minus' ? -amount : amount;
        const field = type === 'xp' ? 'xp' : 'coins';
        const updated = Math.max(0, num(u[field]) + signed);
        S().users.upsert({ id, [field]: updated });
        if (type === 'xp') {
          const step = S().getSettings().levelStep;
          S().users.upsert({ id, level: Math.floor(updated / step) + 1 });
        }
        S().addCoinRecord({ studentId: id, studentName: u.name, type: type === 'xp' ? 'xp' : 'coin', amount: signed, reason: d.reason || 'Admin tomonidan' });
        window.adminToast(`${signed > 0 ? '+' : ''}${signed} ${type === 'xp' ? 'XP' : 'coin'} yozildi`);
        renderPage('admin-coins');
      }
    });
  };

  /* ---------------- STATS ---------------- */
  function renderStats() {
    const users = S().users.all();
    const students = users.filter((u) => u.role === 'student');
    const courses = S().courses.all();
    const accent = S().getSettings().accent;
    const levels = [1, 2, 3, 4, 5].map((l) => students.filter((u) => u.level === l).length);
    const top = students.slice().sort((a, b) => b.xp - a.xp).slice(0, 6);
    setContent(`
      ${pageHead('Platforma statistikasi', 'Foydalanuvchilar, kurslar va faollik tahlili')}
      <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        ${statCard('Umumiy foydalanuvchi', users.length, '👥', '')}
        ${statCard('Umumiy XP', students.reduce((a, u) => a + u.xp, 0), '⚡', '')}
        ${statCard('Umumiy coin', students.reduce((a, u) => a + u.coins, 0), '🪙', '')}
        ${statCard('O‘rtacha level', (students.reduce((a, u) => a + u.level, 0) / Math.max(students.length, 1)).toFixed(1), '🏆', '')}
      </div>
      <div class="grid lg:grid-cols-2 gap-5">
        ${chartPanel('O‘quvchilar o‘sishi', 'Oylar bo‘yicha', lineChart([2, 3, 4, 5, 6, students.length], ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun'], accent, 's2'))}
        ${chartPanel('Level taqsimoti', 'O‘quvchilar soni', barChart(levels, ['L1', 'L2', 'L3', 'L4', 'L5'], accent, 'lvl'))}
      </div>
      <div class="grid lg:grid-cols-2 gap-5">
        <div class="panel rounded-2xl p-6"><h3 class="font-bold text-lg">Top o‘quvchilar</h3>
          <div class="mt-5 space-y-3">${top.map((u, i) => `<div class="flex items-center justify-between border-b border-gray-800 pb-3">
            <div class="flex items-center gap-3"><span class="text-gray-600 font-bold w-5">${i + 1}</span>${avatar(u.name)}<span class="font-semibold">${esc(u.name)}</span></div>
            <span class="orange font-bold">${u.xp} XP</span></div>`).join('')}</div></div>
        <div class="panel rounded-2xl p-6"><h3 class="font-bold text-lg">Kurslar bo‘yicha o‘quvchilar</h3>
          <div class="mt-5 space-y-4">${courses.map((c) => {
            const n = students.filter((u) => (u.courseIds || []).includes(c.id)).length;
            const pct = Math.round((n / Math.max(students.length, 1)) * 100);
            return `<div><div class="flex justify-between text-sm"><span>${esc(c.title)}</span><span class="text-gray-500">${n} o‘quvchi</span></div>
              <div class="h-2 rounded-full bg-gray-800 mt-2"><div class="h-2 rounded-full" style="width:${pct}%;background:var(--accent)"></div></div></div>`;
          }).join('')}</div></div>
      </div>`);
  }

  /* ---------------- SETTINGS ---------------- */
  function settingsFields() {
    const s = S().getSettings();
    return [
      { name: 'platformName', label: 'Platforma nomi', value: s.platformName, required: true },
      { name: 'tagline', label: 'Shior', value: s.tagline },
      { name: 'logo', label: 'Logo (matn / emoji)', value: s.logo },
      { name: 'logoUrl', label: 'Logo rasmi URL', value: s.logoUrl, placeholder: 'https://...' },
      { name: 'accent', label: 'Asosiy rang', type: 'color', value: s.accent },
      { name: 'accent2', label: 'Ikkinchi rang', type: 'color', value: s.accent2 },
      { name: 'startingCoins', label: 'Boshlang‘ich coin', type: 'number', min: 0, value: s.startingCoins },
      { name: 'coinPerLesson', label: 'Dars uchun coin', type: 'number', min: 0, value: s.coinPerLesson },
      { name: 'xpPerLesson', label: 'Dars uchun XP', type: 'number', min: 0, value: s.xpPerLesson },
      { name: 'levelStep', label: 'Level uchun XP', type: 'number', min: 1, value: s.levelStep, full: true, help: 'Har bir keyingi level uchun kerakli XP miqdori' },
      { name: 'notifications', label: 'Bildirishnomalar', type: 'checkbox', value: s.notifications, hint: 'Yoqilgan' },
      { name: 'autoBackup', label: 'Avtomatik zaxira', type: 'checkbox', value: s.autoBackup, hint: 'Yoqilgan' },
      { name: 'maintenance', label: 'Texnik xizmat rejimi', type: 'checkbox', value: s.maintenance, hint: 'Yoqilgan' }
    ];
  }

  window.applyBranding = function () {
    const s = S().getSettings();
    document.documentElement.style.setProperty('--accent', s.accent || '#ff7028');
    document.documentElement.style.setProperty('--accent2', s.accent2 || '#ff9a3c');
    document.title = s.platformName || 'MARS SPACE';
    const brand = s.platformName || 'MARS SPACE';
    const parts = brand.split(' ');
    const brandHTML = parts.length > 1
      ? `<span>${esc(parts.shift())}</span> <span class="orange">${esc(parts.join(' '))}</span>`
      : esc(brand);
    document.querySelectorAll('[data-brand-name]').forEach((el) => { el.innerHTML = brandHTML; });
    document.querySelectorAll('[data-brand-tagline]').forEach((el) => { el.textContent = s.tagline || ''; });
    document.querySelectorAll('[data-brand-logo]').forEach((el) => {
      if (s.logoUrl) el.innerHTML = `<img src="${esc(s.logoUrl)}" class="w-full h-full object-cover rounded-xl" alt="logo">`;
      else el.textContent = s.logo || 'M';
    });
  };

  function renderSettings() {
    const s = S().getSettings();
    setContent(`
      ${pageHead('Platforma sozlamalari', 'Nomi, logosi, ranglar va o‘yin iqtisodiyoti')}
      <div class="grid lg:grid-cols-[1fr_340px] gap-5">
        <div class="panel rounded-2xl p-6">
          <form id="adminSettingsForm" class="admin-form">${settingsFields().map(fieldHTML).join('')}</form>
          <div class="flex flex-wrap gap-3 mt-7 border-t border-gray-800 pt-6">
            <button onclick="adminSaveSettings()" class="bg-orange-500 px-6 py-3 rounded-xl font-bold">💾 Saqlash</button>
            <button onclick="adminResetSettings()" class="admin-btn px-5 py-3">Standartga qaytarish</button>
          </div>
        </div>
        <div class="space-y-5">
          <div class="panel rounded-2xl p-6">
            <p class="admin-label">Jonli ko‘rinish</p>
            <div class="rounded-2xl p-6 mt-3" style="background:linear-gradient(120deg,var(--accent),var(--accent2))">
              <div class="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center text-2xl font-black" data-brand-logo>${esc(s.logo || 'M')}</div>
              <h3 class="text-xl font-black mt-4" data-brand-name>${esc(s.platformName)}</h3>
              <p class="text-white/80 text-sm" data-brand-tagline>${esc(s.tagline)}</p>
            </div>
          </div>
          <div class="panel rounded-2xl p-6">
            <h3 class="font-bold">Ma’lumotlar haqida</h3>
            <p class="text-gray-500 text-sm mt-3 leading-6">Ma’lumotlar hozircha localStorage’da saqlanadi. <code>MarsStore.setAdapter()</code> orqali backend ulash uchun tayyor.</p>
            <div class="flex gap-2 mt-5 flex-wrap">
              <button onclick="adminExportData()" class="admin-btn">⬇ Eksport</button>
              <button onclick="adminImportData()" class="admin-btn">⬆ Import</button>
              <button onclick="adminResetAll()" class="admin-btn admin-btn-danger">Qayta tiklash</button>
            </div>
          </div>
        </div>
      </div>`);
  }

  window.adminSaveSettings = function () {
    const form = $('adminSettingsForm');
    const data = {};
    settingsFields().forEach((f) => {
      if (f.type === 'checkbox') data[f.name] = form.querySelector(`[name="${f.name}"]`).checked;
      else if (f.type === 'number') data[f.name] = num(form.querySelector(`[name="${f.name}"]`).value);
      else data[f.name] = form.querySelector(`[name="${f.name}"]`).value.trim();
    });
    if (!data.platformName) { window.adminToast('Platforma nomi majburiy', 'err'); return; }
    S().saveSettings(data);
    window.applyBranding();
    window.adminToast('Sozlamalar saqlandi');
    renderPage('admin-settings');
  };
  window.adminResetSettings = function () {
    window.adminConfirm('Barcha sozlamalarni standart holatga qaytarishni tasdiqlang?', () => {
      S().saveSettings(S().defaults.settings);
      window.applyBranding();
      window.adminToast('Sozlamalar tiklandi');
      renderPage('admin-settings');
    });
  };
  window.adminExportData = function () {
    const blob = new Blob([JSON.stringify(S().snapshot(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mars-space-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    window.adminToast('Ma’lumotlar eksport qilindi');
  };
  window.adminImportData = function () {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'application/json';
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          if (S().applySnapshot(JSON.parse(reader.result))) {
            window.applyBranding(); window.adminToast('Ma’lumotlar import qilindi'); renderPage('admin-settings');
          }
        } catch (e) { window.adminToast('Fayl noto‘g‘ri', 'err'); }
      };
      reader.readAsText(file);
    };
    input.click();
  };
  window.adminResetAll = function () {
    window.adminConfirm('BARCHA ma’lumotlar standart holatga qaytariladi. Davom etish?', () => {
      S().resetAll(); window.applyBranding(); window.adminToast('Ma’lumotlar tiklandi'); renderPage('admin-settings');
    });
  };

  /* ---------------- ROUTER ---------------- */
  window.Admin = {
    menu: adminMenu,
    pageNames,
    renderMobileMenu() {
      const el = $('mobileMenu');
      if (!el || !window.user || window.user.role !== 'admin') return;
      el.innerHTML = `<div class="admin-mobile-nav admin-scroll">${adminMenu.map((i) => `
        <button onclick="${i[0] === 'logout' ? 'logout()' : `renderPage('${i[0]}')`}" class="${window.page === i[0] ? 'active' : ''}">
          ${i[1]} ${i[2]}</button>`).join('')}</div>`;
    },
    render(p) {
      switch (p) {
        case 'admin-dashboard': renderDashboard(); break;
        case 'admin-students': renderStudents(); break;
        case 'admin-teachers': renderTeachers(); break;
        case 'admin-courses': renderCourses(); break;
        case 'admin-lessons': renderLessons(); break;
        case 'admin-topics': renderTopics(); break;
        case 'admin-games': renderItems('games'); break;
        case 'admin-exercises': renderItems('exercises'); break;
        case 'admin-coins': renderCoins(); break;
        case 'admin-stats': renderStats(); break;
        case 'admin-settings': renderSettings(); break;
        default: renderDashboard();
      }
    }
  };

  window.adminNavigate = function (p) { window.renderPage(p); };

  window.applyBranding();
})();
