const { v4: uuidv4 } = require('uuid');
const { readJson, writeJson } = require('../utils/fileDb');

const USERS_FILE = 'users.json';

async function getAllUsers() {
  return readJson(USERS_FILE);
}

async function findUserByUsername(username) {
  const users = await getAllUsers();
  return users.find((u) => u.username === username) || null;
}

async function findUserById(id) {
  const users = await getAllUsers();
  return users.find((u) => u.id === id) || null;
}

async function createUser({ username, password, role }) {
  const users = await getAllUsers();

  const newUser = {
    id: uuidv4(),
    username,
    password,
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  await writeJson(USERS_FILE, users);

  return newUser;
}

async function updateUserRole(userId, newRole) {
  const users = await getAllUsers();
  const index = users.findIndex((u) => u.id === userId);

  if (index === -1) {
    return null;
  }

  users[index].role = newRole;
  await writeJson(USERS_FILE, users);

  return users[index];
}

module.exports = {
  getAllUsers,
  findUserByUsername,
  findUserById,
  createUser,
  updateUserRole,
};

