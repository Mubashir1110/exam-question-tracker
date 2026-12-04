const STORAGE_KEY = "exam_tracker_questions_v1";
let questions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || starterQuestions;
let currentFilter = "all";
let timerInterval = null;
let secondsLeft = 0;

const listEl = document.getElementById("question-list");
const formEl = document.getElementById("question-form");
const statsEl = document.getElementById("stats-badge");
const timerBar = document.getElementById("timer-bar");
const timerDisplay = document.getElementById("timer-display");
const timerTopic = document.getElementById("timer-topic");

function saveQuestions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
}

function updateStats() {
  const done = questions.filter(q => q.revised).length;
  statsEl.textContent = `Revised: ${done} / ${questions.length}`;
}

function renderQuestions() {
  const filtered = questions.filter(q => {
    if (currentFilter === "10") return q.marks === 10;
    if (currentFilter === "15") return q.marks === 15;
    if (currentFilter === "pending") return !q.revised;
    return true;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="text-sm text-slate-500 bg-white p-6 rounded-xl border border-slate-200 text-center">No questions match this filter.</p>`;
    updateStats();
    return;
  }

  listEl.innerHTML = filtered.map(q => `
    <div class="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${q.revised ? "card-revised" : ""}">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-700">${q.subject}</span>
          <span class="text-xs font-semibold px-2 py-0.5 rounded ${q.marks === 15 ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-sky-800"}">${q.marks} Marks</span>
        </div>
        <p class="text-sm font-medium text-slate-900 ${q.revised ? "line-through text-slate-500" : ""}">${q.text}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button onclick="startTimer(${q.id})" class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 hover:bg-slate-100">
          Practice (${q.marks === 15 ? "25m" : "15m"})
        </button>
        <button onclick="toggleRevised(${q.id})" class="px-3 py-1.5 text-xs font-medium rounded-lg ${q.revised ? "bg-emerald-600 text-white" : "bg-slate-900 text-white"}">
          ${q.revised ? "Revised" : "Mark Done"}
        </button>
        <button onclick="deleteQuestion(${q.id})" class="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg">
          Delete
        </button>
      </div>
    </div>
  `).join("");

  updateStats();
}

function toggleRevised(id) {
  questions = questions.map(q => q.id === id ? { ...q, revised: !q.revised } : q);
  saveQuestions();
  renderQuestions();
}

function deleteQuestion(id) {
  questions = questions.filter(q => q.id !== id);
  saveQuestions();
  renderQuestions();
}

function startTimer(id) {
  const item = questions.find(q => q.id === id);
  if (!item) return;

  clearInterval(timerInterval);
  secondsLeft = (item.marks === 15 ? 25 : 15) * 60;
  timerTopic.textContent = item.text;
  timerBar.classList.remove("hidden");
  updateTimerText();

  timerInterval = setInterval(() => {
    secondsLeft--;
    updateTimerText();
    if (secondsLeft <= 0) {
      clearInterval(timerInterval);
      alert("Time is up for this question!");
    }
  }, 1000);
}

function updateTimerText() {
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  timerDisplay.textContent = `${mins}:${secs}`;
}

document.getElementById("stop-timer-btn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerBar.classList.add("hidden");
});

formEl.addEventListener("submit", e => {
  e.preventDefault();
  const textInput = document.getElementById("q-text");
  const subjectInput = document.getElementById("q-subject");
  const marksInput = document.getElementById("q-marks");

  questions.unshift({
    id: Date.now(),
    text: textInput.value.trim(),
    subject: subjectInput.value.trim(),
    marks: Number(marksInput.value),
    revised: false
  });

  textInput.value = "";
  saveQuestions();
  renderQuestions();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderQuestions();
  });
});

document.addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "n" && document.activeElement.tagName !== "INPUT") {
    e.preventDefault();
    document.getElementById("q-text").focus();
  }
  if (e.key === "Escape" && !timerBar.classList.contains("hidden")) {
    clearInterval(timerInterval);
    timerBar.classList.add("hidden");
  }
});

renderQuestions();