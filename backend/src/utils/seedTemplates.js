const Template = require('../models/Template');
const { TEMPLATE_SEED } = require('./templatesData');

const seedTemplates = async () => {
  for (const item of TEMPLATE_SEED) {
    await Template.findOneAndUpdate(
      { templateKey: item.templateKey },
      { $set: item },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`[templates] Seeded ${TEMPLATE_SEED.length} portfolio templates`);
  return Template.find({ isActive: true }).sort({ category: 1, name: 1 }).lean();
};

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  connectDB()
    .then(() => seedTemplates())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedTemplates };
