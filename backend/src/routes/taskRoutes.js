const express = require('express');
const validateTask = require('../middleware/validateTask');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');

const router = express.Router();

// Firestore ids have 20 letters and digits, so any other id cannot exist
router.param('id', (req, res, next, id) => {
  if (!/^[A-Za-z0-9]{20}$/.test(id)) return res.status(404).json({ message: 'Task not found' });
  next();
});

router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', validateTask({ partial: false }), createTask);
router.put('/:id', validateTask({ partial: false }), updateTask);
router.patch('/:id', validateTask({ partial: true }), updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
