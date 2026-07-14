/* eslint-disable no-console */
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }
  res.status(status).json({ success: false, message });
};

module.exports = { errorHandler };
