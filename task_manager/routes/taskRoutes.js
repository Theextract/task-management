const express = require('express');
const {
  getTasks,
  createTaskHandler,
  updateTaskHandler,
  deleteTaskHandler,
} = require('../controllers/taskController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

// All task routes are protected
router.use(authMiddleware);

router.get('/', getTasks);
router.post('/', createTaskHandler);
router.put('/:id', updateTaskHandler);
router.delete('/:id', deleteTaskHandler);

module.exports = router;

