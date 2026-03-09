const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const teacherPanel = document.getElementById('teacherPanel');
const actionHead = document.getElementById('actionHead');
const tableBody = document.getElementById('detentionTableBody');
const message = document.getElementById('message');
const welcome = document.getElementById('welcome');

const USERS_KEY = 'detention_users';
const DETENTIONS_KEY = 'detention_detentions';
const SESSION_KEY = 'detention_session';

let currentUser = null;

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? '#b91c1c' : '#047857';
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function getDetentions() {
  return JSON.parse(localStorage.getItem(DETENTIONS_KEY) || '[]');
}

function setDetentions(detentions) {
  localStorage.setItem(DETENTIONS_KEY, JSON.stringify(detentions));
}

function seedData() {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(
      USERS_KEY,
      JSON.stringify([
        { username: 'teacher1', password: 'TeacherPass123!', teacher: 'yes' },
        { username: 'student1', password: 'StudentPass123!', teacher: 'no' },
        { username: 'student2', password: 'StudentPass123!', teacher: 'no' }
      ])
    );
  }

  if (!localStorage.getItem(DETENTIONS_KEY)) {
    localStorage.setItem(DETENTIONS_KEY, JSON.stringify([]));
  }
}

function renderDetentions() {
  const allDetentions = getDetentions();
  const detentions =
    currentUser.teacher === 'yes'
      ? allDetentions
      : allDetentions.filter((d) => d.student_name === currentUser.username);

  tableBody.innerHTML = '';

  if (!detentions.length) {
    tableBody.innerHTML = '<tr><td colspan="6">No detentions found.</td></tr>';
    return;
  }

  detentions.forEach((d) => {
    const actionCell =
      currentUser.teacher === 'yes'
        ? `<button data-id="${d.id}" class="remove-btn secondary">Remove</button>`
        : '';

    tableBody.innerHTML += `
      <tr>
        <td>${d.id}</td>
        <td>${escapeHtml(d.student_name)}</td>
        <td>${escapeHtml(d.reason)}</td>
        <td>${escapeHtml(d.set_by)}</td>
        <td>${new Date(d.created_at).toLocaleString('en-GB')}</td>
        <td>${actionCell}</td>
      </tr>
    `;
  });

  document.querySelectorAll('.remove-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const detentionsNow = getDetentions().filter((d) => d.id !== Number(btn.dataset.id));
      setDetentions(detentionsNow);
      renderDetentions();
      showMessage('Detention removed.');
    });
  });
}

function switchToDashboard(user) {
  currentUser = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));

  loginSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  welcome.textContent = `Logged in as ${user.username} (${user.teacher === 'yes' ? 'Teacher' : 'Student'})`;

  const isTeacher = user.teacher === 'yes';
  teacherPanel.classList.toggle('hidden', !isTeacher);
  actionHead.classList.toggle('hidden', !isTeacher);

  renderDetentions();
}

function switchToLogin() {
  currentUser = null;
  localStorage.removeItem(SESSION_KEY);
  loginSection.classList.remove('hidden');
  dashboardSection.classList.add('hidden');
  showMessage('Logged out successfully.');
}

document.getElementById('loginForm').addEventListener('submit', (event) => {
  event.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  const user = getUsers().find((u) => u.username === username && u.password === password);
  if (!user) {
    showMessage('Invalid username or password.', true);
    return;
  }

  showMessage('Logged in successfully.');
  switchToDashboard(user);
});

document.getElementById('detentionForm').addEventListener('submit', (event) => {
  event.preventDefault();

  if (!currentUser || currentUser.teacher !== 'yes') {
    showMessage('Only teachers can set detentions.', true);
    return;
  }

  const studentName = document.getElementById('studentName').value.trim();
  const reason = document.getElementById('reason').value.trim();

  if (!studentName || !reason) {
    showMessage('Student username and reason are required.', true);
    return;
  }

  const detentions = getDetentions();
  const nextId = detentions.length ? Math.max(...detentions.map((d) => d.id)) + 1 : 1;

  detentions.push({
    id: nextId,
    student_name: studentName,
    reason,
    set_by: currentUser.username,
    created_at: new Date().toISOString()
  });

  setDetentions(detentions);
  document.getElementById('detentionForm').reset();
  renderDetentions();
  showMessage('Detention set successfully.');
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  switchToLogin();
});

seedData();
const existingSession = localStorage.getItem(SESSION_KEY);
if (existingSession) {
  switchToDashboard(JSON.parse(existingSession));
}
