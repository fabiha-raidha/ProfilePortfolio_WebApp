/**
 * manage.js - Admin CRUD Dashboard Controller
 * Handles client-side Create, Read, Update, Delete (CRUD) operations for
 * Projects and Blog Posts using Vanilla JS fetch() and instant DOM manipulation.
 * Features Admin PIN authentication, optimistic/instant UI updates, and toast alerts.
 */

document.addEventListener('DOMContentLoaded', () => {
  initPinAuthentication();
  initTabs();
  initProjectForm();
  initBlogForm();
  initSearchFilters();
  
  // Initial data fetches
  refreshDashboardData();
});

// State Store
let adminPin = sessionStorage.getItem('portfolio_admin_pin') || '';
let projectsCache = [];
let blogsCache = [];

/* -----------------------------------------------------------------------------
   Admin PIN Security & Modal
   ----------------------------------------------------------------------------- */
function initPinAuthentication() {
  const pinModal = document.getElementById('pinModal');
  const pinInput = document.getElementById('pinInput');
  const pinSubmitBtn = document.getElementById('pinSubmitBtn');
  const pinStatus = document.getElementById('pinStatus');
  const logoutBtn = document.getElementById('adminLogoutBtn');

  // If PIN is already stored, verify silently
  if (adminPin) {
    verifyPinWithBackend(adminPin, false);
  } else {
    showPinModal();
  }

  // Handle PIN submission
  pinSubmitBtn.addEventListener('click', async () => {
    const enteredPin = pinInput.value.trim();
    if (!enteredPin) {
      showPinStatus('Please enter an Admin PIN', 'danger');
      return;
    }

    pinSubmitBtn.disabled = true;
    pinSubmitBtn.textContent = 'Verifying...';

    const isValid = await verifyPinWithBackend(enteredPin, true);
    pinSubmitBtn.disabled = false;
    pinSubmitBtn.textContent = 'Unlock Dashboard';

    if (isValid) {
      adminPin = enteredPin;
      sessionStorage.setItem('portfolio_admin_pin', adminPin);
      hidePinModal();
      showToast('Admin session unlocked successfully!', 'success');
      refreshDashboardData();
    } else {
      showPinStatus('Invalid PIN. Access denied.', 'danger');
    }
  });

  // PIN Input Enter key submission
  pinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      pinSubmitBtn.click();
    }
  });

  // Logout / Lock Dashboard button
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      adminPin = '';
      sessionStorage.removeItem('portfolio_admin_pin');
      showToast('Dashboard locked.', 'info');
      showPinModal();
    });
  }
}

async function verifyPinWithBackend(pin, showFeedback) {
  try {
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin })
    });
    const data = await res.json();
    return data.success;
  } catch (err) {
    console.error('PIN verification network error:', err);
    if (showFeedback) {
      showPinStatus('Server connection failed. Ensure server is running.', 'danger');
    }
    return false;
  }
}

function showPinModal() {
  const modal = document.getElementById('pinModal');
  if (modal) modal.classList.add('active');
  const pinInput = document.getElementById('pinInput');
  if (pinInput) {
    pinInput.value = '';
    pinInput.focus();
  }
}

function hidePinModal() {
  const modal = document.getElementById('pinModal');
  if (modal) modal.classList.remove('active');
}

function showPinStatus(msg, type) {
  const pinStatus = document.getElementById('pinStatus');
  if (pinStatus) {
    pinStatus.textContent = msg;
    pinStatus.style.color = type === 'danger' ? 'var(--danger)' : 'var(--accent)';
  }
}

/* -----------------------------------------------------------------------------
   Tab Navigation (Projects vs Blogs)
   ----------------------------------------------------------------------------- */
function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add('active');
    });
  });
}

/* -----------------------------------------------------------------------------
   Refresh Dashboard Data & Counters
   ----------------------------------------------------------------------------- */
async function refreshDashboardData() {
  await Promise.all([
    fetchProjects(),
    fetchBlogs(),
    fetchServerStats()
  ]);
}

async function fetchServerStats() {
  try {
    const res = await fetch('/api/health');
    const data = await res.json();
    if (data.counts) {
      document.getElementById('statTotalProjects').textContent = data.counts.projects || '0';
      document.getElementById('statTotalBlogs').textContent = data.counts.blogs || '0';
    }
    const dbIndicator = document.getElementById('statDbStatus');
    if (dbIndicator) {
      if (data.database === 'connected') {
        dbIndicator.textContent = 'ONLINE';
        dbIndicator.style.color = 'var(--accent)';
      } else {
        dbIndicator.textContent = 'OFFLINE';
        dbIndicator.style.color = 'var(--danger)';
      }
    }
  } catch (err) {
    console.error('Health check failed:', err);
  }
}

/* -----------------------------------------------------------------------------
   PROJECTS: CRUD Operations & DOM Manipulation
   ----------------------------------------------------------------------------- */
async function fetchProjects() {
  const tableBody = document.getElementById('projectsTableBody');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/projects');
    const result = await res.json();

    if (result.success && Array.isArray(result.data)) {
      projectsCache = result.data;
      renderProjectsTable(projectsCache);
    } else {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem;">No projects found.</td></tr>`;
    }
  } catch (err) {
    console.error('Fetch projects error:', err);
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--danger); padding: 2rem;">Database offline or connection error.</td></tr>`;
  }
}

function renderProjectsTable(projects) {
  const tableBody = document.getElementById('projectsTableBody');
  if (!tableBody) return;

  if (projects.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-dim);">No projects match filter.</td></tr>`;
    return;
  }

  tableBody.innerHTML = projects.map(p => `
    <tr id="proj-row-${p.id}">
      <td><strong>#${p.id}</strong></td>
      <td>
        <div style="font-weight: 600; color: var(--text-white);">${escapeHtml(p.title)}</div>
        <div style="font-size: 0.75rem; color: var(--text-dim);">${escapeHtml(p.technologies)}</div>
      </td>
      <td><span class="badge badge-cyan">${escapeHtml(p.category)}</span></td>
      <td style="font-size: 0.8rem; color: var(--text-dim);">${new Date(p.created_at).toLocaleDateString()}</td>
      <td class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="startEditProject(${p.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProject(${p.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function initProjectForm() {
  const form = document.getElementById('projectForm');
  const cancelBtn = document.getElementById('cancelProjectEditBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('projectId').value;
    const liveUrlInput = document.getElementById('projectLiveUrl');
    const githubUrlInput = document.getElementById('projectGithubUrl');
    const payload = {
      title: document.getElementById('projectTitle').value.trim(),
      category: document.getElementById('projectCategory').value.trim(),
      description: document.getElementById('projectDescription').value.trim(),
      technologies: document.getElementById('projectTechnologies').value.trim(),
      live_url: liveUrlInput ? liveUrlInput.value.trim() : null,
      github_url: githubUrlInput ? githubUrlInput.value.trim() : null,
      image_url: document.getElementById('projectImageUrl').value.trim()
    };

    const isEdit = Boolean(id);
    const url = isEdit ? `/api/projects/${id}` : '/api/projects';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminPin
        },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          showToast('Authentication failed. Check Admin PIN.', 'error');
          showPinModal();
          return;
        }
        throw new Error(result.message || 'Operation failed');
      }

      // Success! Instant DOM update without full page reload
      showToast(isEdit ? 'Project updated successfully!' : 'Project created successfully!', 'success');
      resetProjectForm();
      fetchProjects();
      fetchServerStats();

    } catch (err) {
      console.error('Error saving project:', err);
      showToast(err.message, 'error');
    }
  });

  cancelBtn.addEventListener('click', () => {
    resetProjectForm();
  });
}

window.startEditProject = function(id) {
  const project = projectsCache.find(p => p.id === id);
  if (!project) return;

  document.getElementById('projectId').value = project.id;
  document.getElementById('projectTitle').value = project.title;
  document.getElementById('projectCategory').value = project.category;
  document.getElementById('projectDescription').value = project.description;
  document.getElementById('projectTechnologies').value = project.technologies;
  const liveUrlInput = document.getElementById('projectLiveUrl');
  if (liveUrlInput) liveUrlInput.value = project.live_url || '';
  const githubUrlInput = document.getElementById('projectGithubUrl');
  if (githubUrlInput) githubUrlInput.value = project.github_url || '';
  document.getElementById('projectImageUrl').value = project.image_url || '';

  document.getElementById('projectFormTitle').textContent = `Edit Project #${project.id}`;
  document.getElementById('projectSubmitBtn').textContent = 'Update Project';
  document.getElementById('cancelProjectEditBtn').style.display = 'inline-flex';

  // Smooth scroll to form
  document.getElementById('projectFormCard').scrollIntoView({ behavior: 'smooth' });
};

function resetProjectForm() {
  document.getElementById('projectId').value = '';
  document.getElementById('projectForm').reset();
  document.getElementById('projectFormTitle').textContent = 'Add New Project';
  document.getElementById('projectSubmitBtn').textContent = 'Save Project to Database';
  document.getElementById('cancelProjectEditBtn').style.display = 'none';
}

window.deleteProject = async function(id) {
  if (!confirm(`Are you sure you want to delete Project #${id}? This action cannot be undone in MySQL.`)) {
    return;
  }

  try {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: {
        'x-admin-pin': adminPin
      }
    });

    const result = await res.json();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        showToast('Admin PIN required to delete.', 'error');
        showPinModal();
        return;
      }
      throw new Error(result.message || 'Delete failed');
    }

    // Instant DOM removal
    const row = document.getElementById(`proj-row-${id}`);
    if (row) {
      row.style.transition = 'all 0.3s ease';
      row.style.opacity = '0';
      row.style.transform = 'scale(0.95)';
      setTimeout(() => row.remove(), 300);
    }

    projectsCache = projectsCache.filter(p => p.id !== id);
    showToast(`Project #${id} removed from database!`, 'success');
    fetchServerStats();

  } catch (err) {
    console.error('Delete project error:', err);
    showToast(err.message, 'error');
  }
};

/* -----------------------------------------------------------------------------
   BLOGS: CRUD Operations & DOM Manipulation
   ----------------------------------------------------------------------------- */
async function fetchBlogs() {
  const tableBody = document.getElementById('blogsTableBody');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/blogs');
    const result = await res.json();

    if (result.success && Array.isArray(result.data)) {
      blogsCache = result.data;
      renderBlogsTable(blogsCache);
    } else {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem;">No blog posts found.</td></tr>`;
    }
  } catch (err) {
    console.error('Fetch blogs error:', err);
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--danger); padding: 2rem;">Database offline or connection error.</td></tr>`;
  }
}

function renderBlogsTable(blogs) {
  const tableBody = document.getElementById('blogsTableBody');
  if (!tableBody) return;

  if (blogs.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-dim);">No blogs match filter.</td></tr>`;
    return;
  }

  tableBody.innerHTML = blogs.map(b => `
    <tr id="blog-row-${b.id}">
      <td><strong>#${b.id}</strong></td>
      <td>
        <div style="font-weight: 600; color: var(--text-white);">${escapeHtml(b.title)}</div>
        <div style="font-size: 0.75rem; color: var(--text-dim);">${escapeHtml(b.excerpt.substring(0, 75))}...</div>
      </td>
      <td><span class="badge badge-purple">${escapeHtml(b.category)}</span></td>
      <td style="font-size: 0.8rem; color: var(--text-dim);">${new Date(b.created_at).toLocaleDateString()}</td>
      <td class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="startEditBlog(${b.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteBlog(${b.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function initBlogForm() {
  const form = document.getElementById('blogForm');
  const cancelBtn = document.getElementById('cancelBlogEditBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('blogId').value;
    const payload = {
      title: document.getElementById('blogTitle').value.trim(),
      category: document.getElementById('blogCategory').value.trim(),
      excerpt: document.getElementById('blogExcerpt').value.trim(),
      content: document.getElementById('blogContent').value.trim(),
      author: document.getElementById('blogAuthor').value.trim() || 'Fabiha Raidha Khan',
      read_time: document.getElementById('blogReadTime').value.trim() || '5 min read'
    };

    const isEdit = Boolean(id);
    const url = isEdit ? `/api/blogs/${id}` : '/api/blogs';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminPin
        },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          showToast('Authentication failed. Check Admin PIN.', 'error');
          showPinModal();
          return;
        }
        throw new Error(result.message || 'Operation failed');
      }

      // Success! Instant DOM update
      showToast(isEdit ? 'Article updated successfully!' : 'Article published successfully!', 'success');
      resetBlogForm();
      fetchBlogs();
      fetchServerStats();

    } catch (err) {
      console.error('Error saving blog post:', err);
      showToast(err.message, 'error');
    }
  });

  cancelBtn.addEventListener('click', () => {
    resetBlogForm();
  });
}

window.startEditBlog = function(id) {
  const blog = blogsCache.find(b => b.id === id);
  if (!blog) return;

  document.getElementById('blogId').value = blog.id;
  document.getElementById('blogTitle').value = blog.title;
  document.getElementById('blogCategory').value = blog.category;
  document.getElementById('blogExcerpt').value = blog.excerpt;
  document.getElementById('blogContent').value = blog.content;
  document.getElementById('blogAuthor').value = blog.author || 'Fabiha Raidha Khan';
  document.getElementById('blogReadTime').value = blog.read_time || '5 min read';

  document.getElementById('blogFormTitle').textContent = `Edit Article #${blog.id}`;
  document.getElementById('blogSubmitBtn').textContent = 'Update Article';
  document.getElementById('cancelBlogEditBtn').style.display = 'inline-flex';

  document.getElementById('blogFormCard').scrollIntoView({ behavior: 'smooth' });
};

function resetBlogForm() {
  document.getElementById('blogId').value = '';
  document.getElementById('blogForm').reset();
  document.getElementById('blogAuthor').value = 'Fabiha Raidha Khan';
  document.getElementById('blogReadTime').value = '5 min read';
  document.getElementById('blogFormTitle').textContent = 'Write New Article';
  document.getElementById('blogSubmitBtn').textContent = 'Publish to MySQL Database';
  document.getElementById('cancelBlogEditBtn').style.display = 'none';
}

window.deleteBlog = async function(id) {
  if (!confirm(`Are you sure you want to delete Article #${id}? This will permanently remove it from MySQL.`)) {
    return;
  }

  try {
    const res = await fetch(`/api/blogs/${id}`, {
      method: 'DELETE',
      headers: {
        'x-admin-pin': adminPin
      }
    });

    const result = await res.json();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        showToast('Admin PIN required to delete.', 'error');
        showPinModal();
        return;
      }
      throw new Error(result.message || 'Delete failed');
    }

    // Instant DOM removal
    const row = document.getElementById(`blog-row-${id}`);
    if (row) {
      row.style.transition = 'all 0.3s ease';
      row.style.opacity = '0';
      row.style.transform = 'scale(0.95)';
      setTimeout(() => row.remove(), 300);
    }

    blogsCache = blogsCache.filter(b => b.id !== id);
    showToast(`Article #${id} deleted from database!`, 'success');
    fetchServerStats();

  } catch (err) {
    console.error('Delete blog error:', err);
    showToast(err.message, 'error');
  }
};

/* -----------------------------------------------------------------------------
   Search & Filter Inputs for Tables
   ----------------------------------------------------------------------------- */
function initSearchFilters() {
  const searchProjects = document.getElementById('searchProjectsInput');
  if (searchProjects) {
    searchProjects.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = projectsCache.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        p.technologies.toLowerCase().includes(q)
      );
      renderProjectsTable(filtered);
    });
  }

  const searchBlogs = document.getElementById('searchBlogsInput');
  if (searchBlogs) {
    searchBlogs.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = blogsCache.filter(b => 
        b.title.toLowerCase().includes(q) || 
        b.category.toLowerCase().includes(q) ||
        (b.author && b.author.toLowerCase().includes(q))
      );
      renderBlogsTable(filtered);
    });
  }
}

/* -----------------------------------------------------------------------------
   Toast Alerts
   ----------------------------------------------------------------------------- */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span style="font-size: 1.1rem;">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <div style="flex-grow: 1;">${escapeHtml(message)}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'all 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* -----------------------------------------------------------------------------
   HTML Security Escaper
   ----------------------------------------------------------------------------- */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
