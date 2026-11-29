/**
 * app.js - Vanilla JavaScript Frontend Controller for Public Profile & Portfolio
 * Handles DOM manipulation, asynchronous fetch() calls to MySQL REST API,
 * dynamic filtering, and interactive modal dialogs without page reloads.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize UI features
  initMobileNav();
  initModalListeners();
  
  // Load dynamic data from MySQL REST API
  loadProjects();
  loadBlogs();
});

// Global state cache
let allProjects = [];
let allBlogs = [];
let activeCategory = 'all';

/* -----------------------------------------------------------------------------
   Navigation & Mobile Toggle
   ----------------------------------------------------------------------------- */
function initMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking any nav item
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
      });
    });
  }

  // Smooth scroll active state highlighting
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.nav-menu a[href*="${sectionId}"]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLink.classList.add('active');
        } else {
          navLink.classList.remove('active');
        }
      }
    });
  });
}

/* -----------------------------------------------------------------------------
   Projects / Portfolio (MySQL REST API Integration)
   ----------------------------------------------------------------------------- */

/**
 * Fetch all projects from GET /api/projects and render into DOM
 */
async function loadProjects() {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  // Render initial loading skeleton
  container.innerHTML = `
    <div class="state-container">
      <div class="spinner"></div>
      <p>Fetching dynamic projects from MySQL REST API...</p>
    </div>
  `;

  try {
    const response = await fetch('/api/projects');
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    if (result.success && Array.isArray(result.data)) {
      allProjects = result.data;
      renderProjects(allProjects);
      buildCategoryFilters(allProjects);
    } else {
      showEmptyProjectsState(container, 'No projects found in the database.');
    }
  } catch (error) {
    console.error('Failed to load projects:', error);
    renderDatabaseErrorState(container, 'projects', error.message);
  }
}

/**
 * Render filtered projects into the DOM
 */
function renderProjects(projectsToRender) {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  if (projectsToRender.length === 0) {
    container.innerHTML = `
      <div class="state-container">
        <p style="font-size: 1.1rem; color: var(--text-white); margin-bottom: 0.5rem;">No projects match category: <strong>${escapeHtml(activeCategory)}</strong></p>
        <p>Switch categories above or add new projects from the Admin Dashboard.</p>
      </div>
    `;
    return;
  }

  // Generate DOM elements dynamically
  container.innerHTML = projectsToRender.map(project => {
    const defaultImg = 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80';
    const imgSrc = project.image_url ? project.image_url : defaultImg;

    // Parse technologies into individual badges
    const techArray = project.technologies 
      ? project.technologies.split(',').map(t => t.trim()).filter(Boolean)
      : [];
    const techTagsHtml = techArray.map(tech => `<span class="project-tech-pill">${escapeHtml(tech)}</span>`).join('');

    return `
      <article class="project-card" data-id="${project.id}">
        <div class="project-thumb">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(project.title)}" loading="lazy" onerror="this.src='${defaultImg}'" />
          <span class="project-category-badge">${escapeHtml(project.category)}</span>
        </div>
        <div class="project-body">
          <h3 class="project-title">${escapeHtml(project.title)}</h3>
          <p class="project-desc">${escapeHtml(project.description)}</p>
          <div class="project-tech-tags">${techTagsHtml}</div>
          <div class="project-footer">
            <button class="btn btn-outline btn-sm view-project-btn" onclick="openProjectModal(${project.id})">
              Details &rarr;
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * Generate category filter buttons dynamically based on database contents
 */
function buildCategoryFilters(projects) {
  const filterWrapper = document.getElementById('categoryFilters');
  if (!filterWrapper) return;

  const categories = ['all', ...new Set(projects.map(p => p.category.trim()).filter(Boolean))];

  filterWrapper.innerHTML = categories.map(cat => {
    const isAct = cat.toLowerCase() === activeCategory.toLowerCase();
    const label = cat === 'all' ? 'All Projects' : cat;
    return `
      <button class="filter-btn ${isAct ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
        ${escapeHtml(label)}
      </button>
    `;
  }).join('');

  // Add click events to filter buttons
  filterWrapper.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cat = e.currentTarget.getAttribute('data-cat');
      activeCategory = cat;

      // Update active button state
      filterWrapper.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      // Filter projects array
      if (cat.toLowerCase() === 'all') {
        renderProjects(allProjects);
      } else {
        const filtered = allProjects.filter(p => p.category.toLowerCase() === cat.toLowerCase());
        renderProjects(filtered);
      }
    });
  });
}

/**
 * Open Project Details Modal
 */
window.openProjectModal = function(projectId) {
  const project = allProjects.find(p => p.id === projectId);
  if (!project) return;

  const modal = document.getElementById('detailsModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');

  if (!modal || !modalTitle || !modalBody) return;

  modalTitle.textContent = project.title;

  const techBadges = project.technologies.split(',').map(t => `<span class="project-tech-pill">${escapeHtml(t.trim())}</span>`).join('');

  modalBody.innerHTML = `
    <div style="margin-bottom: 1rem;">
      <span class="badge badge-cyan">${escapeHtml(project.category)}</span>
      <span style="font-size: 0.8rem; color: var(--text-dim); margin-left: 0.5rem;">Added on ${new Date(project.created_at).toLocaleDateString()}</span>
    </div>
    ${project.image_url ? `
      <img src="${escapeHtml(project.image_url)}" alt="${escapeHtml(project.title)}" style="width: 100%; height: 220px; object-fit: cover; border-radius: 8px; margin-bottom: 1.25rem;" />
    ` : ''}
    <h4 style="font-size: 1rem; color: var(--text-white); margin-bottom: 0.5rem;">Project Overview</h4>
    <p style="font-size: 0.95rem; line-height: 1.7; margin-bottom: 1.25rem; white-space: pre-line;">${escapeHtml(project.description)}</p>
    
    <h4 style="font-size: 0.95rem; color: var(--text-white); margin-bottom: 0.5rem;">Technologies Used</h4>
    <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">${techBadges}</div>
  `;

  modal.classList.add('active');
};

/* -----------------------------------------------------------------------------
   Blog Section (MySQL REST API Integration)
   ----------------------------------------------------------------------------- */

/**
 * Fetch all blog posts from GET /api/blogs and render into DOM
 */
async function loadBlogs() {
  const container = document.getElementById('blogsContainer');
  if (!container) return;

  container.innerHTML = `
    <div class="state-container">
      <div class="spinner"></div>
      <p>Fetching latest articles from MySQL REST API...</p>
    </div>
  `;

  try {
    const response = await fetch('/api/blogs');
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    if (result.success && Array.isArray(result.data)) {
      allBlogs = result.data;
      renderBlogs(allBlogs);
    } else {
      showEmptyBlogsState(container);
    }
  } catch (error) {
    console.error('Failed to load blogs:', error);
    renderDatabaseErrorState(container, 'blogs', error.message);
  }
}

/**
 * Render blog post cards into the DOM
 */
function renderBlogs(blogsToRender) {
  const container = document.getElementById('blogsContainer');
  if (!container) return;

  if (blogsToRender.length === 0) {
    container.innerHTML = `
      <div class="state-container">
        <p style="font-size: 1.1rem; color: var(--text-white); margin-bottom: 0.5rem;">No blog posts available yet.</p>
        <p>Use the Admin Dashboard to write and publish your first article.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = blogsToRender.map(blog => {
    const formattedDate = new Date(blog.created_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

    return `
      <article class="blog-card" data-id="${blog.id}">
        <div class="blog-meta-header">
          <span class="blog-category">${escapeHtml(blog.category)}</span>
          <span class="blog-read-time">${escapeHtml(blog.read_time || '5 min read')}</span>
        </div>
        <h3 class="blog-title">${escapeHtml(blog.title)}</h3>
        <p class="blog-excerpt">${escapeHtml(blog.excerpt)}</p>
        <div class="blog-card-footer">
          <div>
            <span class="blog-author">${escapeHtml(blog.author || 'Fabiha Raidha Khan')}</span>
            <span style="color: var(--text-dim); margin-left: 0.35rem;">• ${formattedDate}</span>
          </div>
          <button class="btn btn-outline btn-sm" onclick="openBlogModal(${blog.id})">
            Read Article &rarr;
          </button>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * Open Full Blog Article Modal
 */
window.openBlogModal = function(blogId) {
  const blog = allBlogs.find(b => b.id === blogId);
  if (!blog) return;

  const modal = document.getElementById('detailsModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');

  if (!modal || !modalTitle || !modalBody) return;

  modalTitle.textContent = blog.title;

  const formattedDate = new Date(blog.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  modalBody.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-color);">
      <div>
        <span class="badge badge-purple">${escapeHtml(blog.category)}</span>
        <span style="font-size: 0.85rem; color: var(--text-dim); margin-left: 0.5rem;">${escapeHtml(blog.read_time || '5 min read')}</span>
      </div>
      <div style="font-size: 0.85rem; color: var(--text-muted);">
        By <strong>${escapeHtml(blog.author || 'Fabiha Raidha Khan')}</strong> on ${formattedDate}
      </div>
    </div>
    <div style="font-size: 1.05rem; line-height: 1.8; color: var(--text-main); white-space: pre-line;">
      ${escapeHtml(blog.content)}
    </div>
  `;

  modal.classList.add('active');
};

/* -----------------------------------------------------------------------------
   Modal Window Controls
   ----------------------------------------------------------------------------- */
function initModalListeners() {
  const modal = document.getElementById('detailsModal');
  const closeBtn = document.getElementById('modalCloseBtn');

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  // Click outside dialog to dismiss
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }

  // Escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      modal.classList.remove('active');
    }
  });
}

/* -----------------------------------------------------------------------------
   Helper: Database Offline Warning State
   ----------------------------------------------------------------------------- */
function renderDatabaseErrorState(container, type, message) {
  container.innerHTML = `
    <div class="state-container" style="border-color: rgba(239, 68, 68, 0.4);">
      <h4 style="color: var(--danger); font-size: 1.15rem; margin-bottom: 0.5rem;">MySQL Connection Required</h4>
      <p style="margin-bottom: 1rem;">Could not load live ${type} from MySQL REST API.</p>
      <div style="background: rgba(0,0,0,0.4); padding: 0.85rem; border-radius: 6px; font-family: var(--font-mono); font-size: 0.8rem; color: #fca5a5; max-width: 600px; margin: 0 auto 1.25rem; text-align: left; overflow-x: auto;">
        ${escapeHtml(message)}
      </div>
      <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
        Please make sure your MySQL server is running, the <code>portfolio_db</code> database is created via <code>schema.sql</code>, and your credentials match <code>.env</code>.
      </p>
      <button class="btn btn-secondary btn-sm" onclick="${type === 'projects' ? 'loadProjects()' : 'loadBlogs()'}">
        Retry Loading
      </button>
    </div>
  `;
}

/* -----------------------------------------------------------------------------
   Utility: HTML Escape for Security (XSS Prevention)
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
