const Task = require('../models/Task');
const { createTaskSchema } = require('../validations/task.validation');
const { uploadStream, destroy } = require('../services/cloudinary.service');
const { isValidObjectId } = require('../utils/validateObjectId');
const { success } = require('../utils/response.util');

const createTask = async (req, res) => {
  const { error: valErr } = createTaskSchema.validate(req.body);
  if (valErr) return res.status(400).json({ success: false, message: valErr.message });
  const payload = { ...req.body, createdBy: req.user._id };
  if (req.file && req.file.buffer) {
    const result = await uploadStream(req.file.buffer, 'tasks');
    payload.attachmentUrl = result.secure_url;
    payload.attachmentPublicId = result.public_id;
  }
  const task = await Task.create(payload);
  return success(res, 'Task created', { task }, 201);
};

const listTasks = async (req, res) => {
  const tasks = await Task.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
  return success(res, 'Tasks fetched', { tasks });
};

const getTask = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid task id' });
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  if (task.createdBy.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Forbidden' });
  return success(res, 'Task fetched', { task });
};

const updateTask = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid task id' });
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  if (task.createdBy.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Forbidden' });
  if (req.file && req.file.buffer) {
    if (task.attachmentPublicId) await destroy(task.attachmentPublicId);
    const result = await uploadStream(req.file.buffer, 'tasks');
    req.body.attachmentUrl = result.secure_url;
    req.body.attachmentPublicId = result.public_id;
  }
  Object.assign(task, req.body);
  await task.save();
  return success(res, 'Task updated', { task });
};

const deleteTask = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid task id' });
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  if (task.createdBy.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Forbidden' });
  if (task.attachmentPublicId) await destroy(task.attachmentPublicId);
  await Task.findByIdAndDelete(id);
  return success(res, 'Task deleted');
};

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
