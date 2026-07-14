const success = (res, message = 'OK', data = {}, status = 200) =>
  res.status(status).json({ success: true, message, data });

const error = (res, message = 'Error', status = 400) => res.status(status).json({ success: false, message });

module.exports = { success, error };
