const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().max(200).required(),
  description: Joi.string().allow('', null),
  dueDate: Joi.date().optional().allow(null),
  dueTime: Joi.string().optional().allow('', null),
  status: Joi.string().valid('todo', 'in-progress', 'done').optional(),
  priority: Joi.string().valid('low', 'medium', 'high').optional(),
});

module.exports = { createTaskSchema };
