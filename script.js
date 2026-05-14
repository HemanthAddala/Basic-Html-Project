/* =====================================================
   PulseBoard — script.js
   Vanilla JS powering the productivity dashboard
   ===================================================== */

// ── 1. THEME TOGGLE ──────────────────────────────────
// We read the saved theme from localStorage so it persists
// across browser sessions.
const themeToggle   = document.getElementById('themeToggle');
const themeIcon     = document.getElementById('themeIcon');
const themeLabel    = document.getElementById('themeLabel');
const html          = document.documentElement;

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  if (theme === 'light') {
    themeIcon.textContent  = '☀️';
    themeLabel.textContent = 'Light Mode';
  } else {
    themeIcon.textContent  = '🌙';
    themeLabel.textContent = 'Dark Mode';
  }
  localStorage.setItem('pb-theme', theme);
}

// Load saved theme or default to dark
applyTheme(localStorage.getItem('pb-theme') || 'dark');

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});


// ── 2. SIDEBAR (mobile hamburger) ────────────────────
const hamburger       = document.getElementById('hamburger');
const sidebar         = document.getElementById('sidebar');
const sidebarOverlay  = document.getElementById('sidebarOverlay');

function toggleSidebar(open) {
  sidebar.classList.toggle('open', open);
  sidebarOverlay.classList.toggle('show', open);
  hamburger.classList.toggle('open', open);
}

hamburger.addEventListener('click',       () => toggleSidebar(!sidebar.classList.contains('open')));
sidebarOverlay.addEventListener('click',  () => toggleSidebar(false));

// Smooth scroll + active highlight for nav links
document.querySelectorAll('.nav-item').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    const target = document.getElementById(link.dataset.section);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.innerWidth < 860) toggleSidebar(false);
  });
});


// ── 3. RIPPLE EFFECT ─────────────────────────────────
// Every .btn gets a ripple circle on click.
document.addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const circle = document.createElement('span');
  circle.className = 'ripple';
  const d  = Math.max(btn.clientWidth, btn.clientHeight);
  const r  = btn.getBoundingClientRect();
  circle.style.cssText = `
    width:${d}px; height:${d}px;
    left:${e.clientX - r.left - d/2}px;
    top:${e.clientY - r.top - d/2}px;
  `;
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
});


// ── 4. CLOCK & DATE ──────────────────────────────────
// setInterval fires every second to keep the clock live.
const clockEl = document.getElementById('clockTime');
const dateEl  = document.getElementById('dateDisplay');

function updateClock() {
  const now  = new Date();
  const hh   = String(now.getHours()).padStart(2, '0');
  const mm   = String(now.getMinutes()).padStart(2, '0');
  const ss   = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${hh}:${mm}:${ss}`;

  const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  dateEl.textContent =
    `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}
updateClock();
setInterval(updateClock, 1000);


// ── 5. TYPING ANIMATION ──────────────────────────────
// We cycle through a list of phrases and type them out
// one character at a time, then erase them.
const typedEl   = document.getElementById('typedText');
const phrases   = ['Scholar! 🎓', 'Future Dev! 💻', 'Hard Worker! 🔥', 'Champion! 🏆'];
let   pIdx = 0, cIdx = 0, deleting = false;

function typeLoop() {
  const phrase = phrases[pIdx];
  typedEl.textContent = phrase.slice(0, cIdx);

  if (!deleting) {
    cIdx++;
    if (cIdx > phrase.length) {
      deleting = true;
      setTimeout(typeLoop, 1800);   // pause before deleting
      return;
    }
  } else {
    cIdx--;
    if (cIdx === 0) {
      deleting = false;
      pIdx = (pIdx + 1) % phrases.length;
    }
  }
  setTimeout(typeLoop, deleting ? 55 : 95);
}
typeLoop();


// ── 6. TO-DO TASKS ───────────────────────────────────
// Tasks are saved in localStorage as a JSON array.
// Each task = { id, text, done }
const taskInput   = document.getElementById('taskInput');
const addTaskBtn  = document.getElementById('addTaskBtn');
const taskListEl  = document.getElementById('taskList');
const taskStats   = document.getElementById('taskStats');

function loadTasks() {
  return JSON.parse(localStorage.getItem('pb-tasks') || '[]');
}
function saveTasks(tasks) {
  localStorage.setItem('pb-tasks', JSON.stringify(tasks));
}

function renderTasks() {
  const tasks = loadTasks();
  taskListEl.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item${task.done ? ' done' : ''}`;
    li.innerHTML = `
      <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.done ? 'checked' : ''} />
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="btn-danger" data-delete="${task.id}" title="Delete task">✕</button>
    `;
    taskListEl.appendChild(li);
  });

  // Update stats line
  const done  = tasks.filter(t => t.done).length;
  taskStats.textContent = `${done} of ${tasks.length} task${tasks.length !== 1 ? 's' : ''} completed`;
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) { taskInput.focus(); return; }
  const tasks = loadTasks();
  tasks.push({ id: Date.now(), text, done: false });
  saveTasks(tasks);
  taskInput.value = '';
  renderTasks();
}

taskListEl.addEventListener('change', e => {
  if (!e.target.classList.contains('task-checkbox')) return;
  const tasks = loadTasks();
  const t     = tasks.find(t => t.id === +e.target.dataset.id);
  if (t) { t.done = e.target.checked; saveTasks(tasks); renderTasks(); }
});

taskListEl.addEventListener('click', e => {
  const btn = e.target.closest('[data-delete]');
  if (!btn) return;
  const tasks = loadTasks().filter(t => t.id !== +btn.dataset.delete);
  saveTasks(tasks);
  renderTasks();
});

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

renderTasks();


// ── 7. PROGRESS TRACKER ──────────────────────────────
// 5 subjects with adjustable % stored in localStorage.
const SUBJECTS = [
  { key: 'math',     label: 'Mathematics',      color: 'linear-gradient(90deg, #7c6af5, #b4aaf9)' },
  { key: 'physics',  label: 'Physics',           color: 'linear-gradient(90deg, #56cfb2, #a8eddb)' },
  { key: 'cs',       label: 'Computer Science',  color: 'linear-gradient(90deg, #f5836a, #f5c86a)' },
  { key: 'english',  label: 'English',           color: 'linear-gradient(90deg, #f06292, #f8bbd9)' },
  { key: 'history',  label: 'History',           color: 'linear-gradient(90deg, #4fc3f7, #b3e5fc)' },
];

function loadProgress() {
  return JSON.parse(localStorage.getItem('pb-progress') || '{}');
}
function saveProgress(data) {
  localStorage.setItem('pb-progress', JSON.stringify(data));
}

function renderProgress() {
  const data = loadProgress();
  const container = document.getElementById('progressItems');
  container.innerHTML = '';

  SUBJECTS.forEach(sub => {
    const pct = data[sub.key] ?? 0;
    const div = document.createElement('div');
    div.className = 'progress-item';
    div.innerHTML = `
      <div class="progress-header">
        <span class="progress-subject">${sub.label}</span>
        <span class="progress-pct" id="pct-${sub.key}">${pct}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="bar-${sub.key}"
             style="background:${sub.color}; width:0%"></div>
      </div>
      <div class="progress-controls">
        <button data-sub="${sub.key}" data-delta="-10" title="Decrease">−</button>
        <button data-sub="${sub.key}" data-delta="10"  title="Increase">+</button>
      </div>
    `;
    container.appendChild(div);
    // Trigger animated bar after a tiny delay (so CSS transition fires)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(`bar-${sub.key}`).style.width = pct + '%';
      });
    });
  });
}

document.getElementById('progressItems').addEventListener('click', e => {
  const btn = e.target.closest('[data-delta]');
  if (!btn) return;
  const data  = loadProgress();
  const key   = btn.dataset.sub;
  const delta = parseInt(btn.dataset.delta);
  data[key]   = Math.min(100, Math.max(0, (data[key] ?? 0) + delta));
  saveProgress(data);
  // Update only the changed bar for smoothness
  const bar = document.getElementById(`bar-${key}`);
  const lbl = document.getElementById(`pct-${key}`);
  if (bar) bar.style.width   = data[key] + '%';
  if (lbl) lbl.textContent   = data[key] + '%';
  // Persist
  saveProgress(data);
});

document.getElementById('resetProgressBtn').addEventListener('click', () => {
  saveProgress({});
  renderProgress();
});

renderProgress();


// ── 8. POMODORO TIMER ────────────────────────────────
// setInterval counts down every second.
// SVG ring stroke-dashoffset animates the circle.
const CIRCUMFERENCE = 2 * Math.PI * 88;   // r = 88 (matches SVG)

const pomTime    = document.getElementById('pomodoroTime');
const pomLabel   = document.getElementById('pomodoroLabel');
const pomStart   = document.getElementById('pomStart');
const pomReset   = document.getElementById('pomReset');
const ringFg     = document.getElementById('ringFg');
const sessionCnt = document.getElementById('sessionCount');

// Inject SVG gradient for the ring
const svgEl = ringFg.closest('svg');
const defs  = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
defs.innerHTML = `
  <linearGradient id="pomGrad" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%"   stop-color="#7c6af5"/>
    <stop offset="100%" stop-color="#56cfb2"/>
  </linearGradient>`;
svgEl.prepend(defs);
ringFg.setAttribute('stroke', 'url(#pomGrad)');
ringFg.setAttribute('stroke-dasharray', CIRCUMFERENCE);
ringFg.setAttribute('stroke-dashoffset', 0);

let pomInterval  = null;
let pomRunning   = false;
let pomTotal     = 25 * 60;   // seconds
let pomRemaining = pomTotal;
let sessions     = parseInt(localStorage.getItem('pb-sessions') || '0');

const LABELS = { 25: 'Focus Session', 5: 'Short Break', 15: 'Long Break' };

sessionCnt.textContent = sessions;

function updateRing() {
  const elapsed = pomTotal - pomRemaining;
  const offset  = CIRCUMFERENCE * (1 - elapsed / pomTotal);
  ringFg.style.strokeDashoffset = offset;
}

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderPomodoro() {
  pomTime.textContent = formatTime(pomRemaining);
  updateRing();
}

function startTimer() {
  if (pomRunning) {
    // Pause
    clearInterval(pomInterval);
    pomRunning = false;
    pomStart.textContent = '▶ Resume';
    return;
  }
  pomRunning = true;
  pomStart.textContent = '⏸ Pause';

  pomInterval = setInterval(() => {
    pomRemaining--;
    renderPomodoro();

    if (pomRemaining <= 0) {
      clearInterval(pomInterval);
      pomRunning = false;
      pomStart.textContent = '▶ Start';
      sessions++;
      localStorage.setItem('pb-sessions', sessions);
      sessionCnt.textContent = sessions;
      // Flash the ring label
      pomLabel.textContent = '🎉 Done! Take a break!';
      setTimeout(() => { pomLabel.textContent = LABELS[pomTotal / 60] || 'Session'; }, 3000);
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(pomInterval);
  pomRunning = false;
  pomRemaining = pomTotal;
  pomStart.textContent = '▶ Start';
  renderPomodoro();
}

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const mins  = parseInt(btn.dataset.minutes);
    pomTotal    = mins * 60;
    pomLabel.textContent = LABELS[mins] || 'Session';
    resetTimer();
  });
});

pomStart.addEventListener('click', startTimer);
pomReset.addEventListener('click', resetTimer);

renderPomodoro();


// ── 9. MOTIVATIONAL QUOTES ───────────────────────────
const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Don't watch the clock; do what it does — keep going.", author: "Sam Levenson" },
  { text: "Education is the most powerful weapon you can use to change the world.", author: "Nelson Mandela" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Success is not the key to happiness. Happiness is the key to success.", author: "Albert Schweitzer" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
  { text: "Your limitation — it's only your imagination.", author: "Unknown" },
  { text: "Little things make big days.", author: "Unknown" },
  { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
  { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
  { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
];

const quoteText   = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');

let lastQuoteIdx = -1;

function showQuote() {
  // Fade out
  quoteText.style.opacity   = '0';
  quoteAuthor.style.opacity = '0';

  setTimeout(() => {
    let idx;
    do { idx = Math.floor(Math.random() * QUOTES.length); }
    while (idx === lastQuoteIdx && QUOTES.length > 1);
    lastQuoteIdx = idx;

    const q = QUOTES[idx];
    quoteText.textContent   = q.text;
    quoteAuthor.textContent = `— ${q.author}`;

    // Fade in
    quoteText.style.transition   = 'opacity 0.5s ease';
    quoteAuthor.style.transition = 'opacity 0.5s ease';
    quoteText.style.opacity      = '1';
    quoteAuthor.style.opacity    = '1';
  }, 350);
}

newQuoteBtn.addEventListener('click', showQuote);
showQuote(); // Show one on load


// ── 10. MISC ─────────────────────────────────────────
// Add hover-lift class reactivity for cards
document.querySelectorAll('.glass-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r    = card.getBoundingClientRect();
    const x    = ((e.clientX - r.left) / r.width  - 0.5) * 6;
    const y    = ((e.clientY - r.top)  / r.height - 0.5) * 6;
    card.style.transform = `perspective(800px) rotateY(${x}deg) rotateX(${-y}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});