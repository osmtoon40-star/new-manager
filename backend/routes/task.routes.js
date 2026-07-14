const express = require('express');
const router = express.Router();
const { createTask, listTasks, getTask, updateTask, deleteTask } = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

router.use(protect);

router.post('/', upload.single('attachment'), createTask);
router.get('/', listTasks);
router.get('/:id', getTask);
router.put('/:id', upload.single('attachment'), updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
