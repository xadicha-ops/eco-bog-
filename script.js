const defaultHabits = [
  { id: 1, title: 'Plastik paket o‘rniga eko-sumka ishlatdim', impact: '−1 paket · −0.1 kg CO₂', co2: 0.1, water: 0, plastic: 1, xp: 25, plant: '🌷', done: false },
  { id: 2, title: 'Taksi o‘rniga piyoda yoki velosipedda yurdim', impact: '−0.9 kg CO₂', co2: 0.9, water: 0, plastic: 0, xp: 40, plant: '🌳', done: false },
  { id: 3, title: 'Tish yuvayotganda jo‘mrakni yopiq tutdim', impact: '−15 L suv', co2: 0, water: 15, plastic: 0, xp: 20, plant: '💧', done: false },
  { id: 4, title: 'Ko‘p martalik suv idishidan foydalandim', impact: '−1 idish · −5 L suv', co2: 0.1, water: 5, plastic: 1, xp: 30, plant: '🌻', done: false },
  { id: 5, title: 'Chiqayotganda chiroq va zaryadlashni o‘chirdim', impact: '−0.4 kg CO₂', co2: 0.4, water: 0, plastic: 0, xp: 25, plant: '🌼', done: false },
  { id: 6, title: 'Chiqindini saralab tashladim', impact: '−2 plastik · −0.3 kg CO₂', co2: 0.3, water: 0, plastic: 2, xp: 35, plant: '♻️', done: false }
];

const challenges = [
  { title: 'Bir martalik stakandan voz keching', desc: 'Kofe yoki choy uchun o‘z termosingizni ishlating.', xp: 60, co2: 0.3, water: 10, plastic: 2, plant: '🌸' },
  { title: 'Raqamli tozalash kuni', desc: 'Keraksiz 50 ta rasm va eski xatlarni o‘chiring.', xp: 55, co2: 0.4, water: 0, plastic: 0, plant: '🌿' },
  { title: 'Plastmassasiz tushlik', desc: 'Ovqatni uy idishida olib boring.', xp: 70, co2: 0.4, water: 15, plastic: 3, plant: '🌺' }
];

const quizzes = [
  { q: 'Plastik shisha tabiatda o‘rtacha qancha vaqtda parchalanadi?', opts: ['5 yil', '450+ yil', '2 oy'], ans: 1 },
  { q: 'Qaysi transport eng kam CO₂ chiqaradi?', opts: ['Velosiped', 'Taksi', 'Avtobus'], ans: 0 },
  { q: 'Tish yuvishda jo‘mrakni yopish qancha suv tejaydi?', opts: ['1 L', '15 L gacha', '100 L'], ans: 1 }
];

const recyclePoints = [
  { name: 'EcoPark Batareya Qutisi', type: 'battery', area: 'Shayxontoxur' },
  { name: 'Yashil Nuqta Plastmassa', type: 'plastic', area: 'Chilonzor' },
  { name: 'Shisha Qayta Ishlash Punkti', type: 'glass', area: 'Yunusobod' }
];

const demoFriends = [
  { id: 'd1', name: 'Samarqand Bog‘i', icon: '🌸', xp: 260, co2: 4.2, isDemo: true },
  { id: 'd2', name: 'Chorsu Maysazori', icon: '🌷', xp: 170, co2: 2.8, isDemo: true },
  { id: 'd3', name: 'Orol Niholi', icon: '🌳', xp: 95, co2: 1.5, isDemo: true }
];

const weatherMeta = {
  sunny: { label: '☀️ Quyoshli', sky: '☀️', night: false },
  cloudy: { label: '⛅ Bulutli', sky: '⛅', night: false },
  rain: { label: '🌧️ Yomg‘ir', sky: '🌧️', night: false },
  night: { label: '🌙 Tungi bog‘', sky: '🌙', night: true }
};

function getLast7Days() {
  const days = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];
  const today = new Date().getDay();
  return Array.from({ length: 7 }, (_, i) => days[(today - 6 + i + 7) % 7]);
}

const defaultState = {
  setupDone: false,
  gardenName: 'EcoBog‘',
  starterType: 'tree',
  starterIcon: '🌳',
  starterLabel: 'Eman daraxti',
  weather: 'sunny',
  xp: 0,
  co2: 0,
  water: 0,
  plastic: 0,
  streak: 1,
  wateredToday: false,
  challengeIndex: 0,
  challengeDone: false,
  quizIndex: 0,
  quizAnswered: false,
  plantedLog: [],
  weeklyXp: [0, 0, 0, 0, 0, 0, 0],
  habits: defaultHabits,
  friends: demoFriends,
  diary: [],
  duel: { active: false, opponentId: 'd1', startXp: 0, goal: 200 }
};

let state = { ...defaultState, ...(JSON.parse(localStorage.getItem('ecobog_prez')) || {}) };
if (!Array.isArray(state.plantedLog)) state.plantedLog = [];
if (!Array.isArray(state.habits) || !state.habits.length) state.habits = defaultHabits;
if (!Array.isArray(state.friends) || !state.friends.length) state.friends = demoFriends;
let selectedStarter = { type: state.starterType, icon: state.starterIcon, label: state.starterLabel };

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 587.33;
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.22);
  } catch {}
}

function saveState() { localStorage.setItem('ecobog_prez', JSON.stringify(state)); }
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}
function addXp(amount) {
  state.xp = Math.max(0, state.xp + amount);
  state.weeklyXp[6] = Math.max(0, (state.weeklyXp[6] || 0) + amount);
}

function addPlant(source, plant) { state.plantedLog.push({ source, plant }); }
function removePlantBySource(source) {
  const idx = state.plantedLog.findIndex((item) => item.source === source);
  if (idx !== -1) state.plantedLog.splice(idx, 1);
}

function getLevelInfo(xp) {
  const perLevel = 120;
  const level = Math.floor(xp / perLevel) + 1;
  const ranks = ['Maysa', 'Yashil nihol', 'Gulzor bog‘boni', 'O‘rmon qo‘riqchisi', 'Tabiat ustasi'];
  return { level, currentXp: xp % perLevel, perLevel, rank: ranks[Math.min(level - 1, 4)] };
}

function buildExport() {
  return {
    gardenName: state.gardenName, starterType: state.starterType, starterIcon: state.starterIcon,
    starterLabel: state.starterLabel, xp: state.xp, co2: state.co2, water: state.water,
    plastic: state.plastic, streak: state.streak,
    unlockedPlants: state.plantedLog.map((x) => x.plant)
  };
}
function encodeCode(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = ''; bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return 'ECOBOG:' + btoa(bin);
}
function decodeCode(raw) {
  const t = raw.trim();
  let json = t;
  if (t.startsWith('ECOBOG:')) {
    const bin = atob(t.slice(7));
    json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  const d = JSON.parse(json);
  if (!d || typeof d.gardenName !== 'string' || typeof d.xp !== 'number') throw new Error();
  return d;
}

function render() {
  const meta = weatherMeta[state.weather] || weatherMeta.sunny;
  document.body.classList.toggle('night-theme', meta.night);
  document.getElementById('gardenCanvas').className = `garden-canvas weather-${state.weather}`;
  document.getElementById('gardenSky').textContent = meta.sky;
  document.getElementById('weatherPill').textContent = meta.label;
  document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.weather === state.weather));

  const lvl = getLevelInfo(state.xp);
  document.getElementById('brandIcon').textContent = state.starterIcon;
  document.getElementById('gardenTitle').textContent = state.gardenName;
  document.getElementById('gardenSubtitle').textContent = `${state.starterLabel} · Shaxsiy eko-bog‘`;
  document.getElementById('streakPill').textContent = `🔥 ${state.streak} kun`;
  document.getElementById('levelNum').textContent = lvl.level;
  document.getElementById('rankName').textContent = lvl.rank;
  document.getElementById('currentXp').textContent = lvl.currentXp;
  document.getElementById('nextLevelXp').textContent = lvl.perLevel;
  document.getElementById('progressFill').style.width = `${(lvl.currentXp / lvl.perLevel) * 100}%`;

  const starterIcon = lvl.level === 1 ? '🌱' : lvl.level === 2 ? '🌿' : state.starterIcon;
  document.getElementById('gardenPlants').innerHTML =
    `<div class="plant-item starter">${starterIcon}</div>` +
    state.plantedLog.map((x) => `<div class="plant-item">${x.plant}</div>`).join('');

  document.getElementById('statCo2').textContent = state.co2.toFixed(1);
  document.getElementById('statWater').textContent = Math.round(state.water);
  document.getElementById('statPlastic').textContent = state.plastic;
  document.getElementById('hintCo2').textContent = `≈ ${(state.co2 * 5).toFixed(1)} km yurish`;
  document.getElementById('hintWater').textContent = `${Math.floor(state.water / 50)} ta dushga teng`;
  document.getElementById('hintPlastic').textContent = state.plastic >= 6 ? 'Ajoyib natija!' : 'Bog‘ingiz tozalanmoqda';

  const ch = challenges[state.challengeIndex % challenges.length];
  document.getElementById('challengeTitle').textContent = ch.title;
  document.getElementById('challengeDesc').textContent = ch.desc;
  document.getElementById('challengeReward').textContent = `+${ch.xp} XP & ${ch.plant}`;
  const cBtn = document.getElementById('challengeBtn');
  cBtn.disabled = state.challengeDone;
  cBtn.textContent = state.challengeDone ? '✅ Bajarildi' : 'Bajardim';

  const q = quizzes[state.quizIndex % quizzes.length];
  document.getElementById('quizQuestion').textContent = q.q;
  document.getElementById('quizStatus').textContent = state.quizAnswered ? '✅ Bugun bajarildi' : '+25 XP';
  const qOpts = document.getElementById('quizOptions');
  qOpts.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'quiz-opt'; btn.textContent = opt;
    if (state.quizAnswered) { btn.disabled = true; if (i === q.ans) btn.classList.add('correct'); }
    btn.onclick = () => {
      if (state.quizAnswered) return;
      state.quizAnswered = true;
      if (i === q.ans) { addXp(25); addPlant('quiz', '🌻'); playChime(); showToast('To‘g‘ri! +25 XP'); }
      else showToast('Keyingi safar albatta topasiz!');
      saveState(); render();
    };
    qOpts.appendChild(btn);
  });

  const hList = document.getElementById('habitsList');
  hList.innerHTML = '';
  state.habits.forEach((h) => {
    const el = document.createElement('div');
    el.className = `habit-item ${h.done ? 'done' : ''}`;
    el.innerHTML = `<div class="habit-left"><div class="habit-check">✓</div><div><div class="habit-title">${h.title}</div><div class="habit-impact">${h.impact}</div></div></div><div><span>${h.plant}</span> <span class="habit-xp">+${h.xp} XP</span></div>`;
    el.onclick = () => {
      h.done = !h.done;
      const d = h.done ? 1 : -1;
      addXp(h.xp * d);
      state.co2 = Math.max(0, +(state.co2 + h.co2 * d).toFixed(2));
      state.water = Math.max(0, state.water + h.water * d);
      state.plastic = Math.max(0, state.plastic + h.plastic * d);
      if (h.done) { addPlant('habit-' + h.id, h.plant); playChime(); }
      else removePlantBySource('habit-' + h.id);
      saveState(); render();
    };
    hList.appendChild(el);
  });

  const totalXp = state.xp + state.friends.reduce((s, f) => s + (f.xp || 0), 0);
  document.getElementById('communityText').textContent = `${totalXp} / 1000 XP`;
  document.getElementById('communityFill').style.width = `${Math.min(100, (totalXp / 1000) * 100)}%`;

  const sel = document.getElementById('duelOpponentSelect');
  sel.innerHTML = state.friends.map((f) => `<option value="${f.id}">${f.name} (${f.xp} XP)</option>`).join('');
  sel.value = state.duel.opponentId;
  const opp = state.friends.find((f) => f.id === state.duel.opponentId) || state.friends[0];
  const myGain = Math.max(0, state.xp - state.duel.startXp);
  const myPct = Math.min(100, Math.round((myGain / state.duel.goal) * 100));
  const oppPct = Math.min(100, Math.round((opp.xp / (state.duel.startXp + state.duel.goal)) * 100));
  document.getElementById('duelStatus').textContent = state.duel.active
    ? (myPct >= 100 ? '🏆 Duelda g‘olib bo‘ldingiz!' : `${state.gardenName} vs ${opp.name}`)
    : 'Raqibni tanlang va duel boshlang';
  document.getElementById('duelBars').innerHTML = `
    <div class="duel-row"><span>${state.gardenName}</span><div class="progress-bar"><div class="progress-fill" style="width:${Math.max(5, myPct)}%"></div></div><span>${myGain} XP</span></div>
    <div class="duel-row"><span>${opp.name}</span><div class="progress-bar"><div class="progress-fill" style="width:${Math.max(5, oppPct)}%"></div></div><span>${opp.xp} XP</span></div>
  `;

  const rows = [{ id: 'me', name: state.gardenName, icon: state.starterIcon, xp: state.xp, co2: state.co2, isMe: true }, ...state.friends].sort((a, b) => b.xp - a.xp);
  document.getElementById('leaderboardList').innerHTML = rows.map((r, i) => `
    <div class="leader-row ${r.isMe ? 'is-me' : ''}">
      <div class="leader-left"><div class="leader-pos">${i + 1}</div><div><div class="leader-name">${r.icon} ${r.name} ${r.isMe ? '(Siz)' : ''}</div><div class="leader-sub">${getLevelInfo(r.xp).level}-bosqich · ${(r.co2 || 0).toFixed(1)} kg CO₂</div></div></div>
      <span class="leader-xp">${r.xp} XP</span>
    </div>`).join('');

  const days = getLast7Days();
  const maxXp = Math.max(50, ...state.weeklyXp);
  document.getElementById('weeklyChart').innerHTML = state.weeklyXp.map((v, i) => `
    <div class="bar-col"><div class="bar-val">${v}</div><div class="bar-track"><div class="bar-fill" style="height:${Math.max(8, Math.round((v / maxXp) * 100))}%"></div></div><div class="bar-label">${days[i]}</div></div>
  `).join('');

  document.getElementById('diaryList').innerHTML = state.diary.map((e) => `
    <div class="diary-entry">${e.photo ? `<img src="${e.photo}" alt="dalil" />` : ''}<div><strong>${e.note}</strong><div class="section-sub">${e.date}</div></div></div>
  `).join('');

  const filter = document.getElementById('recycleFilter').value;
  document.getElementById('recycleList').innerHTML = recyclePoints
    .filter((p) => filter === 'all' || p.type === filter)
    .map((p) => `<div class="recycle-item"><strong>${p.name}</strong><span>${p.area}</span></div>`).join('');
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  };
});

document.querySelectorAll('.chip').forEach((c) => (c.onclick = () => { state.weather = c.dataset.weather; saveState(); render(); }));
document.getElementById('waterBtn').onclick = () => {
  if (state.wateredToday) return;
  state.wateredToday = true; state.weather = 'rain'; addXp(10); playChime();
  showToast('Sug‘orildi! +10 XP'); saveState(); render();
};
document.getElementById('challengeBtn').onclick = () => {
  if (state.challengeDone) return;
  const ch = challenges[state.challengeIndex % challenges.length];
  state.challengeDone = true; addXp(ch.xp); state.co2 += ch.co2; state.water += ch.water; state.plastic += ch.plastic;
  addPlant('challenge', ch.plant); playChime(); saveState(); render();
};
document.getElementById('startDuelBtn').onclick = () => {
  state.duel = { active: true, opponentId: document.getElementById('duelOpponentSelect').value, startXp: state.xp, goal: 200 };
  showToast('Duel boshlandi!'); saveState(); render();
};
document.getElementById('addHabitForm').onsubmit = (e) => {
  e.preventDefault();
  const title = document.getElementById('habitNameInput').value.trim();
  if (!title) return;
  const cat = document.getElementById('habitCategoryInput').value;
  const plant = document.getElementById('habitPlantInput').value;
  state.habits.unshift({
    id: Date.now(), title, plant, xp: 30,
    co2: cat === 'co2' ? 0.6 : 0, water: cat === 'water' ? 25 : 0, plastic: cat === 'plastic' ? 2 : 0,
    impact: cat === 'co2' ? '−0.6 kg CO₂' : cat === 'water' ? '−25 L suv' : '−2 plastik', done: false
  });
  document.getElementById('habitNameInput').value = '';
  saveState(); render();
};
document.getElementById('diaryForm').onsubmit = (e) => {
  e.preventDefault();
  const note = document.getElementById('diaryNoteInput').value.trim();
  const file = document.getElementById('diaryPhotoInput').files[0];
  const saveEntry = (photo) => {
    state.diary.unshift({ note, photo, date: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }) });
    addXp(15); playChime();
    document.getElementById('diaryNoteInput').value = '';
    document.getElementById('diaryPhotoInput').value = '';
    saveState(); render();
  };
  if (file) { const r = new FileReader(); r.onload = () => saveEntry(r.result); r.readAsDataURL(file); }
  else saveEntry('');
};
document.getElementById('recycleFilter').onchange = render;
document.getElementById('resetDayBtn').onclick = () => {
  if (state.habits.some((h) => h.done) || state.challengeDone || state.wateredToday) state.streak += 1;
  state.habits.forEach((h) => (h.done = false));
  state.challengeDone = false; state.wateredToday = false; state.quizAnswered = false;
  state.challengeIndex += 1; state.quizIndex += 1;
  state.weeklyXp = [...state.weeklyXp.slice(1), 0];
  saveState(); render();
};

const openShare = () => {
  const code = encodeCode(buildExport());
  document.getElementById('shareUrlInput').value = `${location.href.split('#')[0]}#garden=${encodeURIComponent(code)}`;
  document.getElementById('exportCodeArea').value = code;
  document.getElementById('shareModal').classList.add('open');
};
document.getElementById('openShareBtn').onclick = openShare;
document.getElementById('addFriendQuickBtn').onclick = openShare;
document.getElementById('closeShareBtn').onclick = () => document.getElementById('shareModal').classList.remove('open');
document.getElementById('copyUrlBtn').onclick = () => { navigator.clipboard?.writeText(document.getElementById('shareUrlInput').value); showToast('Havola nusxalandi'); };
document.getElementById('copyCodeBtn').onclick = () => { navigator.clipboard?.writeText(document.getElementById('exportCodeArea').value); showToast('Kod nusxalandi'); };
document.getElementById('downloadJsonBtn').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(buildExport(), null, 2)], { type: 'application/json' }));
  a.download = 'ecobog.json'; a.click();
};
document.getElementById('downloadCertBtn').onclick = () => {
  const ctx = document.getElementById('certCanvas').getContext('2d');
  ctx.fillStyle = '#0c3b29'; ctx.fillRect(0, 0, 1080, 680);
  ctx.fillStyle = '#fff'; ctx.fillRect(48, 48, 984, 584);
  ctx.fillStyle = '#0c3b29'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('EcoBog‘ Sertifikati', 100, 160);
  ctx.font = 'bold 62px sans-serif'; ctx.fillText(`${state.starterIcon} ${state.gardenName}`, 100, 270);
  ctx.font = '32px sans-serif'; ctx.fillText(`XP: ${state.xp} · CO₂: ${state.co2.toFixed(1)} kg · Suv: ${Math.round(state.water)} L`, 100, 380);
  const a = document.createElement('a'); a.download = 'ecobog-sertifikat.png';
  a.href = document.getElementById('certCanvas').toDataURL(); a.click();
};
document.getElementById('importToLeaderboardBtn').onclick = () => {
  try {
    const d = decodeCode(document.getElementById('importCodeArea').value);
    state.friends.push({ id: 'f' + Date.now(), name: d.gardenName, icon: d.starterIcon || '🌳', xp: d.xp, co2: d.co2 || 0 });
    saveState(); render(); document.getElementById('shareModal').classList.remove('open'); showToast('Reytingga qo‘shildi');
  } catch { showToast('Kod xato'); }
};
document.getElementById('restoreGardenBtn').onclick = () => {
  try {
    const d = decodeCode(document.getElementById('importCodeArea').value);
    Object.assign(state, d, { setupDone: true });
    saveState(); render(); document.getElementById('shareModal').classList.remove('open'); showToast('Bog‘ tiklandi');
  } catch { showToast('Kod xato'); }
};

document.getElementById('starterGrid').onclick = (e) => {
  const b = e.target.closest('.starter-option'); if (!b) return;
  document.querySelectorAll('.starter-option').forEach((x) => x.classList.remove('active'));
  b.classList.add('active');
  selectedStarter = { type: b.dataset.starter, icon: b.dataset.icon, label: b.dataset.label };
};
document.getElementById('setupForm').onsubmit = (e) => {
  e.preventDefault();
  Object.assign(state, { gardenName: document.getElementById('gardenNameInput').value.trim(), ...selectedStarter, setupDone: true });
  document.getElementById('setupModal').classList.remove('open'); saveState(); render();
};
document.getElementById('editGardenBtn').onclick = () => {
  document.getElementById('gardenNameInput').value = state.gardenName;
  document.getElementById('setupModal').classList.add('open');
};

if (location.hash.startsWith('#garden=')) {
  try { Object.assign(state, decodeCode(decodeURIComponent(location.hash.slice(8))), { setupDone: true }); saveState(); } catch {}
}
if (!state.setupDone) document.getElementById('setupModal').classList.add('open');
render();