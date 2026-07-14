const cloudinary = require('cloudinary').v2;

const initCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    // eslint-disable-next-line no-console
    console.warn('Cloudinary credentials are not fully set. Image uploads will fail.');
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  // eslint-disable-next-line no-console
  console.log('✓ Cloudinary Initialized');
  return cloudinary;
};

module.exports = { initCloudinary, cloudinary };
