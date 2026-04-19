let settings = JSON.parse(localStorage.getItem('pomodoroSettings')) || {
  work: 25,
  rest: 5
};
localStorage.clear()
let WORK_TIME = settings.work * 60;
let REST_TIME = settings.rest * 60;

let time = WORK_TIME;
let timer = null;
let isRunning = false;
let isWork = true;

let stats = JSON.parse(localStorage.getItem('pomodoroStats')) || {
  count: 0,
  totalTime: 0,
  history: []
};
const audio = new Audio('12.mp3');

const timeEl = document.getElementById('time');
const modeEl = document.getElementById('mode');
const startBtn = document.getElementById('startPause');
const resetBtn = document.getElementById('reset');
const countEl = document.getElementById('count');
const totalEl = document.getElementById('total');
const historyEl = document.getElementById('history');
const beep = document.getElementById('beep');

const workInput = document.getElementById('workInput');
const restInput = document.getElementById('restInput');

workInput.value = settings.work;
restInput.value = settings.rest;

function saveSettings() {
  const workValue = workInput.value.trim();
  const restValue = restInput.value.trim();

  // Проверка: число и больше 0
  if (!/^\d+$/.test(workValue) || Number(workValue) <= 0) {
    alert('Введите корректное время работы (целое число > 0)');
    workInput.value = settings.work;
    return;
  }

  if (!/^\d+$/.test(restValue) || Number(restValue) <= 0) {
    alert('Введите корректное время отдыха (целое число > 0)');
    restInput.value = settings.rest;
    return;
  }

  settings.work = Number(workValue);
  settings.rest = Number(restValue);

  localStorage.setItem('pomodoroSettings', JSON.stringify(settings));

  WORK_TIME = settings.work * 60;
  REST_TIME = settings.rest * 60;

  resetTimer();
}

workInput.onchange = saveSettings;
restInput.onchange = saveSettings;

function updateDisplay() {
  const min = String(Math.floor(time / 60)).padStart(2, '0');
  const sec = String(time % 60).padStart(2, '0');
  timeEl.textContent = `${min}:${sec}`;
}

function updateStats() {
  countEl.textContent = stats.count;
  totalEl.textContent = stats.totalTime;

  historyEl.innerHTML = '';
  stats.history.slice(-5).forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.date}: ${item.count} помидоров`;
    historyEl.appendChild(li);
  });

  localStorage.setItem('pomodoroStats', JSON.stringify(stats));
}

function switchMode() {
    audio.play();
    audio.volume = 1;

  if (isWork) {
    stats.count++;
    stats.totalTime += settings.work;

    stats.history.push({
      date: new Date().toLocaleDateString(),
      count: stats.count
    });

    time = REST_TIME;
    modeEl.textContent = 'Отдых';
    document.body.className = 'rest';
  } else {
    time = WORK_TIME;
    modeEl.textContent = 'Работа';
    document.body.className = 'work';
  }

  isWork = !isWork;
  updateStats();
}

function tick() {
if (time > 0) {
    time--;
  }
else {
    switchMode();
  }
  updateDisplay();
}

function resetTimer() {
  clearInterval(timer);
  isRunning = false;
  isWork = true;
  time = WORK_TIME;
  modeEl.textContent = 'Работа';
  document.body.className = 'work';
  startBtn.textContent = 'Старт';
  updateDisplay();
}

startBtn.onclick = () => {
  if (isRunning) {
    clearInterval(timer);
    startBtn.textContent = 'Старт';
  } else {
    timer = setInterval(tick, 1000);
    startBtn.textContent = 'Пауза';
  }
  isRunning = !isRunning;
};

resetBtn.onclick = resetTimer;

updateDisplay();
updateStats();