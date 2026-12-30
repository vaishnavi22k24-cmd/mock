const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    supportedCategories: [{ type: String }],
    description: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    templateKey: { type: String, required: true, unique: true, index: true },
    previewUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Template', templateSchema);
