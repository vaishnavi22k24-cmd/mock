const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { uploadBuffer } = require('../services/uploadService');

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }

  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Image storage is not configured yet. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend/.env.'
    );
  }

  const type = String(req.query.type || 'general').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const folder = `portfoliopilot/${type}`;

  const result = await uploadBuffer(req.file.buffer, folder);
  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully.',
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  });
});

module.exports = { uploadImage, isCloudinaryConfigured };
