const STORE = 'ritm-zitraez-tasks-v1';
const starterTasks = [
  { id: 'one', title: 'Выбрать главное на сегодня', tag: 'ВАЖНО', done: false },
  { id: 'two', title: 'Продвинуться в личном проекте', tag: 'ПРОЕКТ', done: false },
  { id: 'three', title: 'Оставить время на отдых', tag: 'ЗАБОТА', done: false },
];
let tasks = loadTasks();
let secondsLeft = 25 * 60;
let timerId = null;

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORE);
    return saved ? JSON.parse(saved) : starterTasks.map(task => ({ ...task }));
  } catch {
    return starterTasks.map(task => ({ ...task }));
  }
}
function saveTasks() { localStorage.setItem(STORE, JSON.stringify(tasks)); }
function renderTasks() {
  const list = document.querySelector('#task-list');
  list.replaceChildren();
  if (!tasks.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Пока нет задач — можно спокойно начать с одной.';
    list.append(empty);
  }
  tasks.forEach(task => {
    const row = document.createElement('div');
    row.className = `task-row${task.done ? ' done' : ''}`;
    const check = document.createElement('button');
    check.className = 'task-check';
    check.type = 'button';
    check.setAttribute('aria-label', task.done ? `Вернуть задачу: ${task.title}` : `Отметить выполненной: ${task.title}`);
    check.setAttribute('aria-pressed', String(task.done));
    check.textContent = task.done ? '✓' : '';
    check.addEventListener('click', () => { task.done = !task.done; saveTasks(); renderTasks(); });
    const name = document.createElement('span');
    name.className = 'task-name';
    name.textContent = task.title;
    const tag = document.createElement('span');
    tag.className = 'task-tag';
    tag.textContent = task.tag;
    const remove = document.createElement('button');
    remove.className = 'task-delete';
    remove.type = 'button';
    remove.setAttribute('aria-label', `Удалить задачу: ${task.title}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => { tasks = tasks.filter(item => item.id !== task.id); saveTasks(); renderTasks(); });
    row.append(check, name, tag, remove);
    list.append(row);
  });
  const done = tasks.filter(task => task.done).length;
  const total = tasks.length;
  document.querySelector('#task-total').textContent = total;
  document.querySelector('#nav-count').textContent = total;
  document.querySelector('#heading-count').textContent = total;
  document.querySelector('#progress-count').textContent = `${done} / ${total}`;
  document.querySelector('#progress-copy').textContent = total && done === total ? 'Всё готово — молодец' : done ? 'Хороший темп' : 'Начни с одной';
  document.querySelector('#task-progress').style.width = `${total ? done / total * 100 : 0}%`;
}
function showTime() {
  const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');
  document.querySelector('#timer').textContent = `${minutes}:${seconds}`;
  const spent = (25 * 60 - secondsLeft) / (25 * 60) * 100;
  document.querySelector('.focus-ring').style.setProperty('--ring-progress', `${spent}%`);
}
document.querySelector('#add-task').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#task-input');
  const title = input.value.trim();
  if (!title) { input.focus(); return; }
  tasks.push({ id: crypto.randomUUID?.() ?? String(Date.now()), title, tag: 'МОЙ ПЛАН', done: false });
  input.value = '';
  saveTasks();
  renderTasks();
});
document.querySelector('#clear-done').addEventListener('click', () => { tasks = tasks.filter(task => !task.done); saveTasks(); renderTasks(); });
document.querySelector('#timer-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  if (timerId) {
    clearInterval(timerId); timerId = null;
    button.innerHTML = '▶ <span>Продолжить</span>';
    button.setAttribute('aria-label', 'Продолжить таймер');
    return;
  }
  if (secondsLeft === 0) secondsLeft = 25 * 60;
  button.innerHTML = 'Ⅱ <span>Пауза</span>';
  button.setAttribute('aria-label', 'Поставить таймер на паузу');
  timerId = setInterval(() => {
    secondsLeft -= 1;
    showTime();
    if (secondsLeft <= 0) {
      clearInterval(timerId); timerId = null;
      button.innerHTML = '✓ <span>Готово</span>';
      button.setAttribute('aria-label', 'Сессия завершена');
      document.title = 'Отличная работа! — Ритм';
    }
  }, 1000);
});
document.querySelector('#timer-reset').addEventListener('click', () => {
  if (timerId) clearInterval(timerId);
  timerId = null; secondsLeft = 25 * 60;
  const button = document.querySelector('#timer-toggle');
  button.innerHTML = '▶ <span>Начать</span>';
  button.setAttribute('aria-label', 'Запустить таймер');
  document.title = 'Ритм — спокойный план на день';
  showTime();
});
const now = new Date();
document.querySelector('#today-date').textContent = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' }).format(now).replace('.', '').toUpperCase();
renderTasks();
showTime();
