const express = require('express');
const validateTask = require('../middleware/validateTask');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');

const router = express.Router();

router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', validateTask({ partial: false }), createTask);
router.put('/:id', validateTask({ partial: false }), updateTask);
router.patch('/:id', validateTask({ partial: true }), updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
