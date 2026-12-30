const slugify = require('slugify');
const { v4: uuidv4 } = require('uuid');

const makeSlug = (name) => {
  const base = slugify(name || 'portfolio', { lower: true, strict: true, trim: true }).slice(0, 50) || 'portfolio';
  const suffix = uuidv4().slice(0, 6);
  return `${base}-${suffix}`;
};

module.exports = { makeSlug };
