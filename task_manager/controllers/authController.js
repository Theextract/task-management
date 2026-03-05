const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  findUserByUsername,
  findUserById,
  createUser,
  updateUserRole,
} = require('../models/userModel');

const VALID_ROLES = ['admin', 'user'];

async function register(req, res, next) {
  try {
    const { username, password, role } = req.body || {};

    if (!username || !password || !role) {
      return res.status(400).json({ message: 'username, password and role are required' });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'role must be either admin or user' });
    }

    const existing = await findUserByUsername(username);
    if (existing) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser({
      username,
      password: hashedPassword,
      role,
    });

    const { password: _, ...safeUser } = user;

    return res.status(201).json({ user: safeUser });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ message: 'username and password are required' });
    }

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      }
    );

    const { password: _, ...safeUser } = user;

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: safeUser,
    });
  } catch (err) {
    next(err);
  }
}

async function promoteUser(req, res, next) {
  try {
    const { userId } = req.params;

    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Target user not found' });
    }

    const updated = await updateUserRole(userId, 'admin');

    const { password: _, ...safeUser } = updated;

    return res.status(200).json({ user: safeUser });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  promoteUser,
};

