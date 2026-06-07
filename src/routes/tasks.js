const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const db = require('../db/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks
router.get('/', (req, res) => {
  const { status, priority, search, sortBy = 'created_at', order = 'desc' } = req.query;
  const userId = req.user.id;

  try {
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }

    if (priority && priority !== 'all') {
      query += ' AND priority = ?';
      params.push(priority);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const validSortFields = ['created_at', 'updated_at', 'due_date', 'priority', 'title'];
    const safeSort = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const safeOrder = order === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${safeSort} ${safeOrder}`;

    const tasks = db.prepare(query).all(...params);

    // Parse tags from JSON string
    const parsedTasks = tasks.map(t => ({
      ...t,
      tags: JSON.parse(t.tags || '[]')
    }));

    res.json({ tasks: parsedTasks });
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tasks/stats
router.get('/stats', (req, res) => {
  const userId = req.user.id;

  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?').get(userId).count;
    const todo = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'todo'").get(userId).count;
    const inProgress = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'in_progress'").get(userId).count;
    const done = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'done'").get(userId).count;
    const overdue = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND due_date < date('now') AND status != 'done'").get(userId).count;
    const critical = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND priority = 'critical' AND status != 'done'").get(userId).count;

    res.json({ stats: { total, todo, inProgress, done, overdue, critical } });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/tasks
router.post('/', [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description = '', status = 'todo', priority = 'medium', due_date = null, tags = [] } = req.body;
  const userId = req.user.id;

  try {
    const taskId = uuidv4();

    db.prepare(`
      INSERT INTO tasks (id, user_id, title, description, status, priority, due_date, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(taskId, userId, title, description, status, priority, due_date, JSON.stringify(tags));

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    const parsedTask = { ...task, tags: JSON.parse(task.tags || '[]') };

    // Emit socket event
    req.io && req.io.emit('task:created', { task: parsedTask, userId });

    res.status(201).json({ task: parsedTask });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/tasks/:id
router.put('/:id', [
  body('title').optional().trim().isLength({ min: 1, max: 200 }),
  body('status').optional().isIn(['todo', 'in_progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const userId = req.user.id;

  try {
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const { title, description, status, priority, due_date, tags } = req.body;

    const updated = {
      title: title ?? existing.title,
      description: description ?? existing.description,
      status: status ?? existing.status,
      priority: priority ?? existing.priority,
      due_date: due_date !== undefined ? due_date : existing.due_date,
      tags: JSON.stringify(tags ?? JSON.parse(existing.tags || '[]')),
    };

    db.prepare(`
      UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, tags = ?
      WHERE id = ? AND user_id = ?
    `).run(updated.title, updated.description, updated.status, updated.priority, updated.due_date, updated.tags, id, userId);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    const parsedTask = { ...task, tags: JSON.parse(task.tags || '[]') };

    req.io && req.io.emit('task:updated', { task: parsedTask, userId });

    res.json({ task: parsedTask });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/tasks/:id/status
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user.id;

  if (!['todo', 'in_progress', 'done'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const result = db.prepare('UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?').run(status, id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    const parsedTask = { ...task, tags: JSON.parse(task.tags || '[]') };

    req.io && req.io.emit('task:updated', { task: parsedTask, userId });

    res.json({ task: parsedTask });
  } catch (err) {
    console.error('Status update error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const result = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    req.io && req.io.emit('task:deleted', { taskId: id, userId });

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
