const { cloudinary } = require('../config/cloudinary');

const uploadStream = (buffer, folder = 'attachments') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder }, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(buffer);
  });

const destroy = async (publicId) => {
  if (!publicId) return null;
  try {
    const res = await cloudinary.uploader.destroy(publicId);
    return res;
  } catch (err) {
    throw err;
  }
};

module.exports = { uploadStream, destroy };
