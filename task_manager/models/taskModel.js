const { v4: uuidv4 } = require('uuid');
const { readJson, writeJson } = require('../utils/fileDb');

const TASKS_FILE = 'tasks.json';

async function getAllTasks() {
  return readJson(TASKS_FILE);
}

async function findTaskById(id) {
  const tasks = await getAllTasks();
  return tasks.find((t) => t.id === id) || null;
}

async function createTask({ userId, title, description = '', status = 'pending' }) {
  const tasks = await getAllTasks();

  const now = new Date().toISOString();

  const newTask = {
    id: uuidv4(),
    userId,
    title,
    description,
    status,
    createdAt: now,
    updatedAt: now,
  };

  tasks.push(newTask);
  await writeJson(TASKS_FILE, tasks);

  return newTask;
}

async function updateTask(id, updates) {
  const tasks = await getAllTasks();
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return null;
  }

  const existing = tasks[index];
  const now = new Date().toISOString();

  const updatedTask = {
    ...existing,
    ...updates,
    id: existing.id,
    userId: existing.userId,
    updatedAt: now,
  };

  tasks[index] = updatedTask;
  await writeJson(TASKS_FILE, tasks);

  return updatedTask;
}

async function deleteTask(id) {
  const tasks = await getAllTasks();
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return false;
  }

  tasks.splice(index, 1);
  await writeJson(TASKS_FILE, tasks);

  return true;
}

module.exports = {
  getAllTasks,
  findTaskById,
  createTask,
  updateTask,
  deleteTask,
};

