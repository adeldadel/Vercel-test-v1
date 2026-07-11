const START_DATE = new Date('2026-03-16');
const TOTAL_DAYS = 30;
const STORAGE_KEY = 'detox_tracker';

const CHECK_IN_QUESTIONS = [
    "How is your energy level today?",
    "Any cravings today? How did you handle them?",
    "How did you sleep last night?",
    "What detox-friendly meal did you enjoy most today?",
    "How is your digestion feeling today?",
    "Rate your mood from 1–10. What shaped it?",
    "Did you drink enough water today?",
    "Any physical symptoms (headache, fatigue)? How are you managing?",
    "What motivated you to stay on track today?",
    "How does your body feel compared to day one?",
    "What's the hardest part of today?",
    "Did you move your body today? How did it feel?",
    "Is there anything you'd do differently tomorrow?",
    "What's one thing you're proud of today?",
    "How are your stress levels? Did the detox affect your mood?",
    "Did you notice any changes in your skin, hair, or nails?",
    "What meal or snack felt most nourishing today?",
    "How is your mental clarity today?",
    "Did you face any social situations around food? How did it go?",
    "What does your body need most right now?",
    "How does it feel to be this far into the detox?",
    "What's one habit you'd like to keep after the detox ends?",
    "Are you feeling lighter, physically or mentally?",
    "What surprised you about yourself today?",
    "How is your relationship with food changing?",
    "What does 'feeling healthy' mean to you today?",
    "What are you looking forward to tomorrow?",
    "Is there anything your body is telling you?",
    "How has this detox impacted your daily routine?",
    "You made it! How do you feel looking back on this month?",
];

function loadData() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
        return {};
    }
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
}

function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
}

function buildGrid(data) {
    const grid = document.getElementById('daysGrid');
    grid.innerHTML = '';
    const today = new Date();

    for (let i = 0; i < TOTAL_DAYS; i++) {
        const dayDate = addDays(START_DATE, i);
        const dayKey = `day_${i + 1}`;
        const entry = data[dayKey] || { checked: false, answer: '' };
        const isToday = isSameDay(dayDate, today);
        const isFuture = dayDate > today && !isToday;
        const question = CHECK_IN_QUESTIONS[i];

        const card = document.createElement('div');
        card.className = 'day-card' +
            (entry.checked ? ' completed' : '') +
            (isToday ? ' today' : '') +
            (isFuture ? ' future' : '');

        card.innerHTML = `
            <div class="day-header">
                <span class="day-number">Day ${i + 1}</span>
                <span class="day-date">${formatDate(dayDate)}</span>
                ${isToday ? '<span class="today-badge">TODAY</span>' : ''}
            </div>
            <div class="check-row">
                <input
                    type="checkbox"
                    class="day-checkbox"
                    id="chk_${i}"
                    data-day="${i + 1}"
                    ${entry.checked ? 'checked' : ''}
                    ${isFuture ? 'disabled' : ''}
                >
                <label for="chk_${i}">Completed</label>
            </div>
            <button
                class="checkin-btn ${entry.answer ? 'has-answer' : ''}"
                data-day="${i + 1}"
                data-question="${escapeAttr(question)}"
                ${isFuture ? 'disabled' : ''}
            >
                ${entry.answer ? truncate(entry.answer, 38) : '&#x270F; ' + truncate(question, 38)}
            </button>
        `;

        grid.appendChild(card);
    }

    attachListeners(data);
    updateProgress(data);
}

function escapeAttr(str) {
    return str.replace(/"/g, '&quot;');
}

function truncate(str, len) {
    return str.length > len ? str.slice(0, len) + '…' : str;
}

function updateProgress(data) {
    const checked = Object.values(data).filter(e => e.checked).length;
    const pct = Math.round((checked / TOTAL_DAYS) * 100);
    document.getElementById('progressBar').style.width = pct + '%';
    document.getElementById('progressLabel').textContent =
        `${checked} of ${TOTAL_DAYS} days completed`;
}

// ── Modal ──
let activeDay = null;

function openModal(dayIndex, question, currentAnswer) {
    activeDay = dayIndex;
    document.getElementById('modalDayLabel').textContent = `Day ${dayIndex} · ${formatDate(addDays(START_DATE, dayIndex - 1))}`;
    document.getElementById('modalQuestion').textContent = question;
    document.getElementById('modalAnswer').value = currentAnswer || '';
    document.getElementById('modalOverlay').classList.add('open');
    setTimeout(() => document.getElementById('modalAnswer').focus(), 50);
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('open');
    activeDay = null;
}

function attachListeners(data) {
    // Checkboxes
    document.querySelectorAll('.day-checkbox').forEach(chk => {
        chk.addEventListener('change', () => {
            const day = chk.dataset.day;
            const key = `day_${day}`;
            if (!data[key]) data[key] = { checked: false, answer: '' };
            data[key].checked = chk.checked;
            saveData(data);
            buildGrid(data);
        });
    });

    // Check-in buttons
    document.querySelectorAll('.checkin-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const day = parseInt(btn.dataset.day);
            const question = btn.dataset.question;
            const key = `day_${day}`;
            const answer = data[key]?.answer || '';
            openModal(day, question, answer);
        });
    });
}

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
});

document.getElementById('modalSave').addEventListener('click', () => {
    if (!activeDay) return;
    const data = loadData();
    const key = `day_${activeDay}`;
    if (!data[key]) data[key] = { checked: false, answer: '' };
    data[key].answer = document.getElementById('modalAnswer').value.trim();
    saveData(data);
    closeModal();
    buildGrid(data);
});

// ── Init ──
buildGrid(loadData());
