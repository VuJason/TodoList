/* =============================================
   API CONFIG — Chỉnh sửa BASE_URL cho phù hợp
   ============================================= */
const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/api',   // ← Thay đổi nếu backend chạy port khác
  ENDPOINTS: {
    TODOS: '/tasks',
    TODO_BY_ID: (id) => `/tasks/${id}`,
    TOGGLE: (id) => `/tasks/${id}/toggle`,
    SEARCH: '/tasks/search',
  },
  TIMEOUT: 10000,
};

/* =============================================
   API SERVICE — Giao tiếp với Spring Boot BE
   =============================================
   Spring Boot API expected format:
   GET    /api/tasks              → List<TaskDTO>
   POST   /api/tasks              → TaskDTO (body: { title, description })
   PUT    /api/tasks/{id}         → TaskDTO (body: { title, description })
   DELETE /api/tasks/{id}         → 204 No Content
   PATCH  /api/tasks/{id}/toggle  → TaskDTO

   TaskDTO expected fields (khớp với entity Task):
   { id, title, description, isCompleted, createdAt, updatedAt, deletedAt }
*/

class ApiService {
  constructor(config) {
    this.baseUrl = config.BASE_URL;
    this.endpoints = config.ENDPOINTS;
    this.timeout = config.TIMEOUT;
  }

  async _request(method, url, body = null) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    const options = {
      method,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      signal: controller.signal,
    };
    if (body) options.body = JSON.stringify(body);

    try {
      const res = await fetch(this.baseUrl + url, options);
      clearTimeout(timer);

      if (res.status === 204) return null;  // No Content
      if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try { const err = await res.json(); errMsg = err.message || errMsg; } catch {}
        throw new Error(errMsg);
      }
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') throw new Error('Request timeout — Backend không phản hồi');
      throw err;
    }
  }

  // GET all todos with pagination
  getAll(page = 0, size = 5) { return this._request('GET', `${this.endpoints.TODOS}?page=${page}&size=${size}`); }
  // GET by id
  getById(id)         { return this._request('GET',    this.endpoints.TODO_BY_ID(id)); }
  // POST create
  create(data)        { return this._request('POST',   this.endpoints.TODOS, data); }
  // PUT update
  update(id, data)    { return this._request('PUT',    this.endpoints.TODO_BY_ID(id), data); }
  // DELETE
  remove(id)          { return this._request('DELETE', this.endpoints.TODO_BY_ID(id)); }
  // PATCH toggle completed
  toggle(id)          { return this._request('PATCH',  this.endpoints.TOGGLE(id)); }
  // GET search
  search(query)       { return this._request('GET',    `${this.endpoints.SEARCH}?q=${encodeURIComponent(query)}`); }
}

const api = new ApiService(API_CONFIG);

/* =============================================
   STATE MANAGEMENT
   ============================================= */
const state = {
  todos: [],
  filter: 'ALL',       // ALL | ACTIVE | COMPLETED
  sort: 'createdAt_desc',
  searchQuery: '',
  editingId: null,
  deletingId: null,
  isLoading: false,
  isConnected: false,
  // pagination
  currentPage: 0,
  pageSize: 5,
  totalPages: 1,
  totalElements: 0,
};

/* =============================================
   DOM HELPERS
   ============================================= */
const $ = (id) => document.getElementById(id);
const el = (tag, attrs = {}, ...children) => {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'className') e.className = v;
    else if (k === 'innerHTML') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v);
  });
  children.forEach(c => e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  return e;
};

/* =============================================
   TOAST NOTIFICATIONS
   ============================================= */
function showToast(message, type = 'info', duration = 3000) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const container = $('toast-container');

  const toast = el('div', { className: `toast ${type}` });
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-msg">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

/* =============================================
   UTILITY FUNCTIONS
   ============================================= */
function setCurrentDate() {
  const now = new Date();
  $('current-date').textContent = now.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/* =============================================
   CONNECTION STATUS
   ============================================= */
function setConnectionStatus(online, msg = '') {
  state.isConnected = online;
  const dot  = document.querySelector('.status-dot');
  const text = document.querySelector('.status-text');
  if (online) {
    dot.className = 'status-dot online';
    text.textContent = 'Đã kết nối';
  } else {
    dot.className = 'status-dot offline';
    text.textContent = msg || 'Mất kết nối';
  }
}

/* =============================================
   STATS & PROGRESS
   ============================================= */
function updateStats() {
  const all = state.todos;
  const done   = all.filter(t => t.isCompleted).length;
  const active = all.length - done;
  const pct = all.length > 0 ? Math.round((done / all.length) * 100) : 0;

  $('stat-total').textContent  = all.length;
  $('stat-active').textContent = active;
  $('stat-done').textContent   = done;
  $('progress-percent').textContent = pct + '%';
  const fill = $('progress-fill');
  fill.style.width = pct + '%';
  fill.parentElement.setAttribute('aria-valuenow', pct);
}

/* =============================================
   FILTERING & SORTING
   ============================================= */
function getFilteredSortedTodos() {
  let list = [...state.todos];

  // Status filter
  if (state.filter === 'ACTIVE')    list = list.filter(t => !t.isCompleted);
  if (state.filter === 'COMPLETED') list = list.filter(t =>  t.isCompleted);

  // Search (client-side for instant feedback)
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q)
    );
  }

  // Sort
  const [sortField, sortDir] = state.sort.split('_');
  list.sort((a, b) => {
    let valA, valB;
    if (sortField === 'title') {
      valA = (a.title || '').toLowerCase();
      valB = (b.title || '').toLowerCase();
    } else {
      // createdAt / updatedAt
      valA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      valB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    }
    if (valA < valB) return sortDir === 'asc' ? -1 : 1;
    if (valA > valB) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  return list;
}

/* =============================================
   RENDER TASK LIST
   ============================================= */
function renderTasks() {
  const listEl = $('task-list');
  const loading = $('loading-state');
  const empty   = $('empty-state');
  const error   = $('error-state');

  loading.classList.add('hidden');
  error.classList.add('hidden');
  listEl.innerHTML = '';

  const todos = getFilteredSortedTodos();

  if (todos.length === 0) {
    empty.classList.remove('hidden');
    if (state.searchQuery) {
      $('empty-title').textContent = 'Không tìm thấy kết quả';
      $('empty-subtitle').textContent = `Không có công việc nào khớp với "${state.searchQuery}"`;
    } else if (state.filter !== 'ALL') {
      $('empty-title').textContent = 'Không có công việc nào';
      $('empty-subtitle').textContent = 'Thay đổi bộ lọc để xem các công việc khác.';
    } else {
      $('empty-title').textContent = 'Chưa có công việc nào';
      $('empty-subtitle').textContent = 'Nhấn "Thêm mới" để bắt đầu quản lý công việc!';
    }
    return;
  }

  empty.classList.add('hidden');

  todos.forEach(todo => {
    const item = document.createElement('div');
    item.className = `task-item ${todo.isCompleted ? 'completed' : ''}`;
    item.setAttribute('role', 'listitem');
    item.setAttribute('data-id', todo.id);

    const createdFormatted = todo.createdAt
      ? new Date(todo.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
      : null;

    item.innerHTML = `
      <button
        class="task-checkbox ${todo.isCompleted ? 'checked' : ''}"
        aria-label="${todo.isCompleted ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'}"
        data-action="toggle" data-id="${todo.id}"
        title="${todo.isCompleted ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'}"
      ></button>
      <div class="task-content">
        <div class="task-title">${escapeHtml(todo.title)}</div>
        ${todo.description ? `<div class="task-desc">${escapeHtml(todo.description)}</div>` : ''}
        ${createdFormatted ? `
        <div class="task-meta">
          <span class="task-created">
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Tạo: ${createdFormatted}
          </span>
          ${todo.isCompleted ? '<span class="task-badge badge-done">✓ Hoàn thành</span>' : '<span class="task-badge badge-active">● Đang làm</span>'}
        </div>` : ''}
      </div>
      <div class="task-actions">
        <button class="task-action-btn edit-btn" data-action="edit" data-id="${todo.id}" title="Chỉnh sửa" aria-label="Chỉnh sửa công việc">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="task-action-btn delete-btn" data-action="delete" data-id="${todo.id}" title="Xoá" aria-label="Xoá công việc">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
        </button>
      </div>
    `;
    listEl.appendChild(item);
  });

  updateStats();
}

/* Escape HTML to prevent XSS */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* =============================================
   LOAD TODOS FROM API
   ============================================= */
async function loadTodos() {
  $('loading-state').classList.remove('hidden');
  $('empty-state').classList.add('hidden');
  $('error-state').classList.add('hidden');
  $('task-list').innerHTML = '';
  state.isLoading = true;

  try {
    const data = await api.getAll(state.currentPage, state.pageSize);

    // Normalize response that may be wrapped { code, message, data } or page object
    let payload = data;
    if (payload && typeof payload === 'object' && payload.code && payload.data) payload = payload.data;

    if (payload && payload.content && Array.isArray(payload.content)) {
      // Spring Page-like response
      const page = payload;
      state.todos = page.content || [];
      state.currentPage = typeof page.number === 'number' ? page.number : state.currentPage;
      state.pageSize = typeof page.size === 'number' ? page.size : state.pageSize;
      state.totalPages = typeof page.totalPages === 'number' ? page.totalPages : state.totalPages;
      state.totalElements = typeof page.totalElements === 'number' ? page.totalElements : state.totalElements;
    } else if (Array.isArray(payload)) {
      state.todos = payload;
      state.totalPages = 1;
      state.totalElements = payload.length;
    } else {
      // fallback
      state.todos = payload.content || payload.data || [];
    }

    setConnectionStatus(true);
    renderTasks();
    renderPagination();
  } catch (err) {
    setConnectionStatus(false, 'Mất kết nối');
    $('loading-state').classList.add('hidden');
    $('error-state').classList.remove('hidden');
    $('error-message').textContent = err.message || 'Không thể kết nối tới backend.';
    console.error('[TaskFlow] Load error:', err);
  } finally {
    state.isLoading = false;
  }
}

/* =============================================
   PAGINATION RENDER & CONTROLS
   ============================================= */
function renderPagination() {
  const pagEl = $('pagination');
  if (!pagEl) return;
  if (state.totalPages <= 1) {
    pagEl.classList.add('hidden');
    return;
  }
  pagEl.classList.remove('hidden');
  const info = $('page-info');
  info.textContent = `Trang ${state.currentPage + 1} / ${state.totalPages}`;

  const prev = $('page-prev');
  const next = $('page-next');
  prev.disabled = state.currentPage <= 0;
  next.disabled = state.currentPage >= (state.totalPages - 1);
}

/* =============================================
   MODAL — Add / Edit
   ============================================= */
function openModal(todo = null) {
  state.editingId = todo ? todo.id : null;
  $('modal-title').textContent = todo ? 'Chỉnh sửa công việc' : 'Thêm công việc mới';
  $('task-title-input').value = todo ? (todo.title || '') : '';
  $('task-desc-input').value  = todo ? (todo.description || '') : '';
  $('task-title-input').classList.remove('error');
  updateCharCount($('task-title-input'), $('title-char-count'), 255);
  updateCharCount($('task-desc-input'),  $('desc-char-count'),  500);
  $('modal-overlay').classList.remove('hidden');
  setTimeout(() => $('task-title-input').focus(), 100);
}

function closeModal() {
  $('modal-overlay').classList.add('hidden');
  state.editingId = null;
}

function updateCharCount(input, counter, max) {
  counter.textContent = `${input.value.length}/${max}`;
}

async function saveTask() {
  const title = $('task-title-input').value.trim();
  if (!title) {
    $('task-title-input').classList.add('error');
    $('task-title-input').focus();
    showToast('Tiêu đề không được để trống!', 'warning');
    return;
  }
  $('task-title-input').classList.remove('error');

  const payload = {
    title,
    description: $('task-desc-input').value.trim() || null,
  };

  const saveBtn = $('modal-save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Đang lưu...';

  try {
    if (state.editingId) {
      await api.update(state.editingId, payload);
      showToast('Đã cập nhật công việc!', 'success');
    } else {
      await api.create(payload);
      showToast('Đã thêm công việc mới!', 'success');
    }
    closeModal();
    await loadTodos();
  } catch (err) {
    showToast('Lỗi: ' + err.message, 'error');
    console.error('[TaskFlow] Save error:', err);
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Lưu công việc`;
  }
}

/* =============================================
   MODAL — Delete Confirm
   ============================================= */
function openDeleteModal(id) {
  const todo = state.todos.find(t => t.id === id);
  if (!todo) return;
  state.deletingId = id;
  $('delete-task-name').textContent = todo.title;
  $('delete-modal-overlay').classList.remove('hidden');
}

function closeDeleteModal() {
  $('delete-modal-overlay').classList.add('hidden');
  state.deletingId = null;
}

async function confirmDelete() {
  if (!state.deletingId) return;
  const btn = $('delete-confirm-btn');
  btn.disabled = true;
  btn.textContent = 'Đang xoá...';

  try {
    await api.remove(state.deletingId);
    closeDeleteModal();
    await loadTodos();
    showToast('Đã xoá công việc.', 'success');
  } catch (err) {
    showToast('Không thể xoá: ' + err.message, 'error');
    console.error('[TaskFlow] Delete error:', err);
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg> Xoá`;
  }
}

/* =============================================
   TOGGLE COMPLETED
   ============================================= */
async function toggleTodo(id) {
  const todo = state.todos.find(t => t.id === id);
  if (!todo) return;

  // Optimistic update
  todo.isCompleted = !todo.isCompleted;
  renderTasks();

  try {
    const updated = await api.toggle(id);
    // refresh page to reflect server state and pagination
    await loadTodos();
    showToast(updated.isCompleted ? '✓ Hoàn thành công việc!' : 'Đã bỏ đánh dấu.', 'info');
  } catch (err) {
    // Revert on error
    todo.isCompleted = !todo.isCompleted;
    renderTasks();
    showToast('Lỗi khi cập nhật: ' + err.message, 'error');
  }
}

/* =============================================
   SEARCH — Debounced
   ============================================= */
let searchTimeout = null;
function handleSearch(query) {
  state.searchQuery = query;
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    $('clear-search-btn').classList.toggle('hidden', !query);
    renderTasks();
  }, 300);
}

/* =============================================
   EVENT LISTENERS SETUP
   ============================================= */
function setupEventListeners() {
  /* ------ Header add button ------ */
  $('add-task-btn').addEventListener('click', () => openModal());

  /* ------ Modal controls ------ */
  $('modal-close-btn').addEventListener('click', closeModal);
  $('modal-cancel-btn').addEventListener('click', closeModal);
  $('modal-save-btn').addEventListener('click', saveTask);
  $('modal-overlay').addEventListener('click', (e) => { if (e.target === $('modal-overlay')) closeModal(); });

  /* ------ Delete modal ------ */
  $('delete-cancel-btn').addEventListener('click',  closeDeleteModal);
  $('delete-confirm-btn').addEventListener('click', confirmDelete);
  $('delete-modal-overlay').addEventListener('click', (e) => { if (e.target === $('delete-modal-overlay')) closeDeleteModal(); });

  /* ------ Keyboard shortcuts ------ */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeDeleteModal(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      if (!$('modal-overlay').classList.contains('hidden')) saveTask();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      openModal();
    }
  });

  /* ------ Task list delegation ------ */
  $('task-list').addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const { action, id } = actionEl.dataset;
    const numId = isNaN(id) ? id : Number(id);
    if (action === 'toggle') toggleTodo(numId);
    if (action === 'edit')   { const todo = state.todos.find(t => t.id === numId); openModal(todo); }
    if (action === 'delete') openDeleteModal(numId);
  });

  /* ------ Filter tabs ------ */
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      state.filter = tab.dataset.filter;
      renderTasks();
    });
  });

  /* ------ Priority filter — đã xóa ------ */

  /* ------ Sort ------ */
  $('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderTasks();
  });

  /* ------ Search ------ */
  $('search-input').addEventListener('input', (e) => handleSearch(e.target.value));
  $('clear-search-btn').addEventListener('click', () => {
    $('search-input').value = '';
    handleSearch('');
    $('search-input').focus();
  });

  /* ------ Retry ------ */
  $('retry-btn').addEventListener('click', loadTodos);

  /* ------ Pagination ------ */
  const prevBtn = $('page-prev');
  const nextBtn = $('page-next');
  if (prevBtn) prevBtn.addEventListener('click', () => {
    if (state.currentPage > 0) { state.currentPage -= 1; loadTodos(); }
  });
  if (nextBtn) nextBtn.addEventListener('click', () => {
    if (state.currentPage < (state.totalPages - 1)) { state.currentPage += 1; loadTodos(); }
  });

  /* ------ Char counters in modal ------ */
  $('task-title-input').addEventListener('input', () => updateCharCount($('task-title-input'), $('title-char-count'), 200));
  $('task-desc-input').addEventListener('input',  () => updateCharCount($('task-desc-input'),  $('desc-char-count'),  500));

  /* ------ Remove error class on focus ------ */
  $('task-title-input').addEventListener('focus', () => $('task-title-input').classList.remove('error'));

  /* ------ Bulk actions ------ */
  $('bulk-complete-btn').addEventListener('click', bulkComplete);
  $('bulk-delete-btn').addEventListener('click', bulkDelete);
}

/* =============================================
   BULK ACTIONS (optional UX enhancement)
   ============================================= */
async function bulkComplete() {
  const activeTodos = state.todos.filter(t => !t.isCompleted);
  if (activeTodos.length === 0) return;

  try {
    await Promise.all(activeTodos.map(t => api.toggle(t.id)));
    await loadTodos();
    showToast(`Đã hoàn thành ${activeTodos.length} công việc!`, 'success');
  } catch (err) {
    showToast('Lỗi khi cập nhật hàng loạt: ' + err.message, 'error');
  }
}

async function bulkDelete() {
  const completedTodos = state.todos.filter(t => t.isCompleted);
  if (completedTodos.length === 0) {
    showToast('Không có công việc đã hoàn thành để xoá.', 'warning');
    return;
  }
  if (!confirm(`Bạn có chắc muốn xoá ${completedTodos.length} công việc đã hoàn thành không?`)) return;

  try {
    await Promise.all(completedTodos.map(t => api.remove(t.id)));
    state.todos = state.todos.filter(t => !t.isCompleted);
    renderTasks();
    showToast(`Đã xoá ${completedTodos.length} công việc hoàn thành.`, 'success');
  } catch (err) {
    showToast('Lỗi khi xoá hàng loạt: ' + err.message, 'error');
  }
}

/* =============================================
   INIT
   ============================================= */
function init() {
  setCurrentDate();
  setupEventListeners();

  // Set default min date for due date picker — đã xóa (không dùng dueDate)

  // Load data
  loadTodos();

  // Show keyboard shortcut hint
  setTimeout(() => {
    showToast('💡 Dùng Ctrl+N để thêm nhanh công việc', 'info', 4000);
  }, 1500);
}

document.addEventListener('DOMContentLoaded', init);
