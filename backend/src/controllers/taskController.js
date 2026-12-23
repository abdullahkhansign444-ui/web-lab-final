// Each function handles one endpoint and talks to Firestore.
const { tasks } = require('../config/firebase');

const NOT_FOUND = { message: 'Task not found' };
const toTask = (doc) => ({ id: doc.id, ...doc.data() });

// GET /api/tasks
async function getTasks(req, res, next) {
  try {
    const snapshot = await tasks.orderBy('createdAt', 'desc').get();
    res.status(200).json(snapshot.docs.map(toTask));
  } catch (error) {
    next(error);
  }
}

// GET /api/tasks/:id
async function getTask(req, res, next) {
  try {
    const doc = await tasks.doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json(NOT_FOUND);
    res.status(200).json(toTask(doc));
  } catch (error) {
    next(error);
  }
}

// POST /api/tasks
async function createTask(req, res, next) {
  try {
    const task = { ...req.task, createdAt: new Date().toISOString() };
    const ref = await tasks.add(task);
    res.status(201).json({ id: ref.id, ...task });
  } catch (error) {
    next(error);
  }
}

// PUT and PATCH /api/tasks/:id
async function updateTask(req, res, next) {
  try {
    const ref = tasks.doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json(NOT_FOUND);
    await ref.update(req.task);
    res.status(200).json(toTask(await ref.get()));
  } catch (error) {
    next(error);
  }
}

// DELETE /api/tasks/:id
async function deleteTask(req, res, next) {
  try {
    const ref = tasks.doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json(NOT_FOUND);
    await ref.delete();
    res.status(200).json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
