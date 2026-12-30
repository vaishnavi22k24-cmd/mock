const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { generateContent, suggestSkillsForCategory } = require('../services/aiService');

const handleGenerate = (kind) =>
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    if (kind === 'improve' && !String(payload.text || '').trim()) {
      throw new ApiError(400, 'Please provide text to improve.');
    }
    const result = await generateContent(kind, payload);
    res.status(200).json({
      success: true,
      ...result,
      // keep `suggestion` alias for convenience
      suggestion: result.content,
    });
  });

const suggestSkills = asyncHandler(async (req, res) => {
  const { category } = req.body || {};
  const result = await generateContent('skills', { category });
  const skills = Array.isArray(result.content) ? result.content : suggestSkillsForCategory(category);
  res.status(200).json({
    success: true,
    skills,
    content: skills,
    fallback: result.fallback,
    source: result.source,
  });
});

module.exports = {
  generateSummary: handleGenerate('summary'),
  generateDescription: handleGenerate('description'),
  improveContent: handleGenerate('improve'),
  generateHeadline: handleGenerate('headline'),
  suggestSkills,
};
