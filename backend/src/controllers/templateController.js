const mongoose = require('mongoose');
const Template = require('../models/Template');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { seedTemplates } = require('../utils/seedTemplates');

const getTemplates = asyncHandler(async (req, res) => {
  let templates = await Template.find({ isActive: true }).sort({ category: 1, name: 1 }).lean();
  if (templates.length === 0) {
    templates = await seedTemplates();
  }

  const { category } = req.query;
  let filtered = templates;
  if (category && category !== 'All') {
    filtered = templates.filter((t) => t.category === category || (t.supportedCategories || []).includes(category));
  }

  res.status(200).json({ success: true, count: filtered.length, templates: filtered });
});

const getTemplateById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let template = await Template.findOne({ templateKey: id }).lean();
  if (!template && mongoose.Types.ObjectId.isValid(id)) {
    template = await Template.findById(id).lean();
  }
  if (!template) {
    throw new ApiError(404, 'Template not found.');
  }
  res.status(200).json({ success: true, template });
});

module.exports = { getTemplates, getTemplateById };
