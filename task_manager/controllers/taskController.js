const {
  getAllTasks,
  findTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../models/taskModel');

async function getTasks(req, res, next) {
  try {
    let { page = 1, limit = 10 } = req.query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);

    if (!Number.isFinite(page) || page <= 0) page = 1;
    if (!Number.isFinite(limit) || limit <= 0) limit = 10;

    const allTasks = await getAllTasks();

    const visibleTasks =
      req.user.role === 'admin'
        ? allTasks
        : allTasks.filter((t) => t.userId === req.user.id);

    const totalItems = visibleTasks.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));

    const offset = (page - 1) * limit;
    const pagedTasks = visibleTasks.slice(offset, offset + limit);

    return res.json({
      tasks: pagedTasks,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function createTaskHandler(req, res, next) {
  try {
    const { title, description, status } = req.body || {};

    if (!title) {
      return res.status(400).json({ message: 'title is required' });
    }

    const task = await createTask({
      userId: req.user.id,
      title,
      description,
      status,
    });

    return res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

async function updateTaskHandler(req, res, next) {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body || {};

    const existing = await findTaskById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && existing.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updates = {};
    if (typeof title === 'string') updates.title = title;
    if (typeof description === 'string') updates.description = description;
    if (typeof status === 'string') updates.status = status;

    const updated = await updateTask(id, updates);

    return res.json({ task: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteTaskHandler(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await findTaskById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && existing.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const success = await deleteTask(id);

    if (!success) {
      return res.status(500).json({ message: 'Failed to delete task' });
    }

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  createTaskHandler,
  updateTaskHandler,
  deleteTaskHandler,
};

