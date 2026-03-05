const express = require('express');
const { register, login, promoteUser } = require('../controllers/authController');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.put('/promote/:userId', authMiddleware, roleMiddleware('admin'), promoteUser);

module.exports = router;

