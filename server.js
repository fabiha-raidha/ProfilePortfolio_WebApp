/**
 * server.js - Node.js Express REST API & Static Asset Server
 * Project: Fabiha Raidha Khan's Portfolio & Personal Blog
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { pool, testConnection } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PIN = process.env.ADMIN_PIN || '1234';

// -----------------------------------------------------------------------------
// Middleware Configuration
// -----------------------------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// -----------------------------------------------------------------------------
// Admin PIN Security Middleware
// -----------------------------------------------------------------------------
// Protects state-changing endpoints (POST, PUT, DELETE) from unauthorized modifications
function requireAdminPin(req, res, next) {
  const pinHeader = req.headers['x-admin-pin'];
  const pinQuery = req.query.pin;
  const pinBody = req.body && req.body.pin;

  const providedPin = pinHeader || pinQuery || pinBody;

  if (!providedPin) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Missing "x-admin-pin" header or PIN parameter.'
    });
  }

  if (String(providedPin).trim() !== String(ADMIN_PIN).trim()) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. The provided Admin PIN is incorrect.'
    });
  }

  next();
}

// -----------------------------------------------------------------------------
// API Routes: System & Admin Verification
// -----------------------------------------------------------------------------

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const [dbResult] = await pool.query('SELECT 1 as is_alive');
    const [projectCount] = await pool.query('SELECT COUNT(*) as count FROM projects');
    const [blogCount] = await pool.query('SELECT COUNT(*) as count FROM blogs');

    res.json({
      status: 'healthy',
      database: 'connected',
      uptime: process.uptime(),
      counts: {
        projects: projectCount[0].count,
        blogs: blogCount[0].count
      }
    });
  } catch (err) {
    res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      error: err.message,
      message: 'Database connection failed. Please ensure MySQL is running and schema.sql is executed.'
    });
  }
});

// Admin PIN validation endpoint
app.post('/api/admin/verify', (req, res) => {
  const { pin } = req.body;
  if (!pin) {
    return res.status(400).json({ success: false, message: 'PIN is required' });
  }

  if (String(pin).trim() === String(ADMIN_PIN).trim()) {
    return res.json({ success: true, message: 'Admin authentication verified successfully.' });
  } else {
    return res.status(401).json({ success: false, message: 'Invalid Admin PIN.' });
  }
});

// -----------------------------------------------------------------------------
// API Routes: PROJECTS (CRUD Operations)
// -----------------------------------------------------------------------------

// [READ ALL] GET /api/projects
app.get('/api/projects', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM projects ORDER BY created_at DESC');
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve projects.', error: error.message });
  }
});

// [READ ONE] GET /api/projects/:id
app.get('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: `Project with ID ${id} not found.` });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve project.', error: error.message });
  }
});

// [CREATE] POST /api/projects (Protected)
app.post('/api/projects', requireAdminPin, async (req, res) => {
  try {
    const { title, category, description, technologies, live_url, github_url, image_url } = req.body;

    if (!title || !category || !description || !technologies) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: title, category, description, and technologies are mandatory.'
      });
    }

    const query = `
      INSERT INTO projects (title, category, description, technologies, live_url, github_url, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.query(query, [
      title.trim(),
      category.trim(),
      description.trim(),
      technologies.trim(),
      live_url ? live_url.trim() : null,
      github_url ? github_url.trim() : null,
      image_url ? image_url.trim() : null
    ]);

    const [createdRows] = await pool.query('SELECT * FROM projects WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Project created successfully!',
      data: createdRows[0]
    });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ success: false, message: 'Failed to create project.', error: error.message });
  }
});

// [UPDATE] PUT /api/projects/:id (Protected)
app.put('/api/projects/:id', requireAdminPin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, description, technologies, live_url, github_url, image_url } = req.body;

    if (!title || !category || !description || !technologies) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: title, category, description, and technologies are mandatory.'
      });
    }

    const query = `
      UPDATE projects 
      SET title = ?, category = ?, description = ?, technologies = ?, live_url = ?, github_url = ?, image_url = ?
      WHERE id = ?
    `;

    const [result] = await pool.query(query, [
      title.trim(),
      category.trim(),
      description.trim(),
      technologies.trim(),
      live_url ? live_url.trim() : null,
      github_url ? github_url.trim() : null,
      image_url ? image_url.trim() : null,
      id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: `Project with ID ${id} not found.` });
    }

    const [updatedRows] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Project updated successfully!',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ success: false, message: 'Failed to update project.', error: error.message });
  }
});

// [DELETE] DELETE /api/projects/:id (Protected)
app.delete('/api/projects/:id', requireAdminPin, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: `Project with ID ${id} not found.` });
    }

    res.json({
      success: true,
      message: `Project #${id} deleted successfully!`,
      deletedId: parseInt(id, 10)
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ success: false, message: 'Failed to delete project.', error: error.message });
  }
});

// -----------------------------------------------------------------------------
// API Routes: BLOGS (CRUD Operations)
// -----------------------------------------------------------------------------

// [READ ALL] GET /api/blogs
app.get('/api/blogs', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM blogs ORDER BY created_at DESC');
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve blog posts.', error: error.message });
  }
});

// [READ ONE] GET /api/blogs/:id
app.get('/api/blogs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: `Blog post with ID ${id} not found.` });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve blog post.', error: error.message });
  }
});

// [CREATE] POST /api/blogs (Protected)
app.post('/api/blogs', requireAdminPin, async (req, res) => {
  try {
    const { title, category, excerpt, content, author, read_time } = req.body;

    if (!title || !category || !excerpt || !content) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: title, category, excerpt, and content are mandatory.'
      });
    }

    const query = `
      INSERT INTO blogs (title, category, excerpt, content, author, read_time)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.query(query, [
      title.trim(),
      category.trim(),
      excerpt.trim(),
      content.trim(),
      author ? author.trim() : 'Fabiha Raidha Khan',
      read_time ? read_time.trim() : '5 min read'
    ]);

    const [createdRows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Blog post created successfully!',
      data: createdRows[0]
    });
  } catch (error) {
    console.error('Error creating blog post:', error);
    res.status(500).json({ success: false, message: 'Failed to create blog post.', error: error.message });
  }
});

// [UPDATE] PUT /api/blogs/:id (Protected)
app.put('/api/blogs/:id', requireAdminPin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, excerpt, content, author, read_time } = req.body;

    if (!title || !category || !excerpt || !content) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: title, category, excerpt, and content are mandatory.'
      });
    }

    const query = `
      UPDATE blogs 
      SET title = ?, category = ?, excerpt = ?, content = ?, author = ?, read_time = ?
      WHERE id = ?
    `;

    const [result] = await pool.query(query, [
      title.trim(),
      category.trim(),
      excerpt.trim(),
      content.trim(),
      author ? author.trim() : 'Fabiha Raidha Khan',
      read_time ? read_time.trim() : '5 min read',
      id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: `Blog post with ID ${id} not found.` });
    }

    const [updatedRows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Blog post updated successfully!',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating blog post:', error);
    res.status(500).json({ success: false, message: 'Failed to update blog post.', error: error.message });
  }
});

// [DELETE] DELETE /api/blogs/:id (Protected)
app.delete('/api/blogs/:id', requireAdminPin, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM blogs WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: `Blog post with ID ${id} not found.` });
    }

    res.json({
      success: true,
      message: `Blog post #${id} deleted successfully!`,
      deletedId: parseInt(id, 10)
    });
  } catch (error) {
    console.error('Error deleting blog post:', error);
    res.status(500).json({ success: false, message: 'Failed to delete blog post.', error: error.message });
  }
});

// -----------------------------------------------------------------------------
// HTML Page Routes
// -----------------------------------------------------------------------------
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/manage', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'manage.html'));
});

// 404 Handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
});

// -----------------------------------------------------------------------------
// Start Server
// -----------------------------------------------------------------------------
app.listen(PORT, async () => {
  console.log(`====================================================`);
  console.log(`🚀 Fabiha Raidha Khan - Portfolio & Blog Server`);
  console.log(`🌐 Server running at: http://localhost:${PORT}`);
  console.log(`📑 Public Portfolio:   http://localhost:${PORT}/`);
  console.log(`⚙️  Admin Dashboard:   http://localhost:${PORT}/manage.html`);
  console.log(`🔒 Admin PIN:          ${ADMIN_PIN}`);
  console.log(`====================================================`);
  await testConnection();
});
