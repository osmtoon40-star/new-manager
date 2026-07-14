const Joi = require('joi');

const registerSchema = Joi.object({
  firstName: Joi.string().max(50).required(),
  middleName: Joi.string().allow('', null),
  lastName: Joi.string().max(50).required(),
  dateOfBirth: Joi.date().optional().allow(null),
  gender: Joi.string().valid('Male', 'Female', 'Other', 'Prefer Not to Say').optional(),
  nationality: Joi.string().optional().allow('', null),
  personalEmail: Joi.string().email().optional().allow('', null),
  workEmail: Joi.string().email().required(),
  phoneNumber: Joi.string().optional().allow('', null),
  address: Joi.string().optional().allow('', null),
  country: Joi.string().optional().allow('', null),
  state: Joi.string().optional().allow('', null),
  postalCode: Joi.string().optional().allow('', null),
  password: Joi.string().min(8).required(),
}).unknown(true);

const loginSchema = Joi.object({
  workEmail: Joi.string().email().required(),
  password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };
