const crypto = require('crypto');
const Portfolio = require('../models/Portfolio');
const Analytics = require('../models/Analytics');
const Template = require('../models/Template');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { makeSlug } = require('../utils/slugify');
const { applyPortfolioPayload, normalizeProject, normalizeCustomization } = require('../utils/normalizePortfolio');

const getPublicBaseUrl = (req) => {
  if (process.env.PUBLIC_PORTFOLIO_BASE_URL && !process.env.PUBLIC_PORTFOLIO_BASE_URL.includes('localhost')) {
    return process.env.PUBLIC_PORTFOLIO_BASE_URL.replace(/\/$/, '');
  }
  return `${req.protocol}://${req.get('host')}/portfolio`;
};

const buildPublicUrl = (req, slug) => `${getPublicBaseUrl(req)}/${slug}`;

const cleanSlugText = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
    .replace(/-$/, '');

const isSlugTaken = async (slug, excludeId = null) => {
  const filter = { slug };
  if (excludeId) filter._id = { $ne: excludeId };
  const existing = await Portfolio.findOne(filter).select('_id').lean();
  return Boolean(existing);
};

const ensureUniqueSlug = async (name, excludeId = null) => {
  for (let i = 0; i < 10; i++) {
    const candidate = makeSlug(name);
    if (!(await isSlugTaken(candidate, excludeId))) return candidate;
  }
  return `portfolio-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
};

const validateForPublish = (portfolio, user) => {
  const missing = [];
  const fullName = portfolio.personalInformation?.fullName || user?.name;
  if (!fullName || !fullName.trim()) missing.push('Full name (Personal Information)');
  if (!portfolio.title || !portfolio.title.trim()) missing.push('Portfolio title');
  if (!portfolio.category) missing.push('Professional category');
  const hasSummary = Boolean(portfolio.summary || portfolio.personalInformation?.professionalSummary);
  if (
    !hasSummary &&
    !(portfolio.skills || []).length &&
    !(portfolio.projects || []).length &&
    !(portfolio.experience || []).length
  ) {
    missing.push('At least a summary, skills, experience, or one project');
  }
  const email = portfolio.contactInformation?.professionalEmail || portfolio.personalInformation?.email;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) missing.push('A valid contact email address (Contact Information)');

  return { valid: missing.length === 0, missing };
};

const createPortfolio = asyncHandler(async (req, res) => {
  const count = await Portfolio.countDocuments({ userId: req.user._id });
  const defaultTitle = req.body.title || `${req.user.name.split(' ')[0]}'s Portfolio${count ? ` ${count + 1}` : ''}`;
  const requestedSlug = cleanSlugText(req.body.slug);
  const slug =
    requestedSlug.length >= 3 && !(await isSlugTaken(requestedSlug))
      ? requestedSlug
      : await ensureUniqueSlug(defaultTitle);

  const portfolio = new Portfolio({
    userId: req.user._id,
    slug,
    title: defaultTitle,
    category: req.body.category || 'Software Developer',
  });

  applyPortfolioPayload(portfolio, { ...req.body, title: defaultTitle }, req.user);

  if (!portfolio.personalInformation?.fullName) {
    portfolio.personalInformation.fullName = req.user.name;
  }
  if (!portfolio.personalInformation?.email) {
    portfolio.personalInformation.email = req.user.email;
  }
  if (!portfolio.personalInformation?.profileImage && req.user.profileImage) {
    portfolio.personalInformation.profileImage = req.user.profileImage;
  }
  if (!portfolio.contactInformation?.professionalEmail) {
    portfolio.contactInformation.professionalEmail = portfolio.personalInformation.email;
  }
  if (req.body.selectedTemplate) portfolio.selectedTemplate = req.body.selectedTemplate;

  await portfolio.save();
  await Analytics.create({ portfolioId: portfolio._id, views: 0, uniqueVisitors: 0 });

  res.status(201).json({
    success: true,
    message: 'Portfolio created successfully.',
    portfolio,
    publicUrl: buildPublicUrl(req, portfolio.slug),
  });
});

const getPortfolios = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = { userId: req.user._id };

  if (req.query.status === 'draft' || req.query.status === 'published') filter.status = req.query.status;
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
  if (req.query.search) {
    const safeSearch = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { professionalTitle: { $regex: safeSearch, $options: 'i' } },
      { category: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const [portfolios, total, publishedCount, totalViewsAgg] = await Promise.all([
    Portfolio.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Portfolio.countDocuments(filter),
    Portfolio.countDocuments({ userId: req.user._id, status: 'published' }),
    Portfolio.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, totalViews: { $sum: '$views' } } },
    ]),
  ]);

  const draftCount = await Portfolio.countDocuments({ userId: req.user._id, status: 'draft' });
  const totalCount = await Portfolio.countDocuments({ userId: req.user._id });

  res.status(200).json({
    success: true,
    portfolios: portfolios.map((p) => ({
      ...p.toObject(),
      publicUrl: buildPublicUrl(req, p.slug),
    })),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
      hasMore: page * limit < total,
    },
    stats: {
      total: totalCount,
      published: publishedCount,
      drafts: draftCount,
      views: totalViewsAgg?.[0]?.totalViews || portfolios.reduce((s, p) => s + (p.views || 0), 0),
    },
  });
});

const getPortfolioStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [total, published, drafts, agg, recent] = await Promise.all([
    Portfolio.countDocuments({ userId }),
    Portfolio.countDocuments({ userId, status: 'published' }),
    Portfolio.countDocuments({ userId, status: 'draft' }),
    Portfolio.aggregate([
      { $match: { userId } },
      { $group: { _id: null, views: { $sum: '$views' } } },
    ]),
    Portfolio.find({ userId }).sort({ updatedAt: -1 }).limit(5),
  ]);

  res.status(200).json({
    success: true,
    stats: { total, published, drafts, views: agg?.[0]?.views || 0 },
    recentlyEdited: recent.map((p) => ({ ...p.toObject(), publicUrl: buildPublicUrl(req, p.slug) })),
  });
});

const getPortfolioById = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio || (await Portfolio.findById(req.params.id));
  if (!portfolio) throw new ApiError(404, 'Portfolio not found.');
  if (String(portfolio.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to access this portfolio.');
  }
  const analytics = await Analytics.findOne({ portfolioId: portfolio._id });
  res.status(200).json({
    success: true,
    portfolio: { ...portfolio.toObject(), publicUrl: buildPublicUrl(req, portfolio.slug) },
    analytics: analytics
      ? { views: analytics.views, uniqueVisitors: analytics.uniqueVisitors, lastViewedAt: analytics.lastViewedAt, dailyViews: analytics.dailyViews }
      : { views: portfolio.views || 0, uniqueVisitors: 0, lastViewedAt: null, dailyViews: [] },
  });
});

const updatePortfolio = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  applyPortfolioPayload(portfolio, req.body, req.user);

  if (req.body.slug !== undefined && String(req.body.slug).trim() !== '') {
    const cleanSlug = cleanSlugText(req.body.slug);
    if (cleanSlug.length < 3) {
      throw new ApiError(400, 'Slug must be at least 3 characters using lowercase letters, numbers or hyphens.');
    }
    if (cleanSlug !== portfolio.slug) {
      if (await isSlugTaken(cleanSlug, portfolio._id)) {
        throw new ApiError(409, 'This portfolio URL slug is already in use. Please choose another slug.');
      }
      portfolio.slug = cleanSlug;
    }
  }

  await portfolio.save();
  res.status(200).json({
    success: true,
    message: 'Portfolio saved.',
    portfolio: { ...portfolio.toObject(), publicUrl: buildPublicUrl(req, portfolio.slug) },
  });
});

const deletePortfolio = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  await Analytics.deleteOne({ portfolioId: portfolio._id });
  await portfolio.deleteOne();
  res.status(200).json({ success: true, message: 'Portfolio deleted permanently.' });
});

const publishPortfolio = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  // Optionally merge latest unsaved edits before publishing
  if (req.body && Object.keys(req.body).length > 0) {
    applyPortfolioPayload(portfolio, req.body, req.user);
  }

  const check = validateForPublish(portfolio, req.user);
  if (!check.valid) {
    return res.status(400).json({
      success: false,
      message: 'Please complete the required portfolio details before publishing.',
      details: { missing: check.missing },
    });
  }

  const cleanSlug = cleanSlugText(portfolio.slug);
  if (!cleanSlug || (await isSlugTaken(cleanSlug, portfolio._id))) {
    portfolio.slug = await ensureUniqueSlug(cleanSlug || portfolio.title, portfolio._id);
  } else {
    portfolio.slug = cleanSlug;
  }

  portfolio.status = 'published';
  portfolio.publishedAt = portfolio.publishedAt || new Date();
  portfolio.lastEditedAt = new Date();
  await portfolio.save();

  await Analytics.findOneAndUpdate(
    { portfolioId: portfolio._id },
    { $setOnInsert: { portfolioId: portfolio._id }, $inc: {} },
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    message: 'Portfolio published successfully!',
    portfolio: { ...portfolio.toObject(), publicUrl: buildPublicUrl(req, portfolio.slug) },
    slug: portfolio.slug,
    publicUrl: buildPublicUrl(req, portfolio.slug),
  });
});

const unpublishPortfolio = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  portfolio.status = 'draft';
  await portfolio.save();
  res.status(200).json({
    success: true,
    message: 'Portfolio unpublished. Public link is now private and inaccessible to visitors.',
    portfolio: { ...portfolio.toObject(), publicUrl: buildPublicUrl(req, portfolio.slug) },
  });
});

const addProject = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  const project = normalizeProject(req.body);
  if (!project.projectName) throw new ApiError(400, 'Project name is required.');
  portfolio.projects.push(project);
  portfolio.lastEditedAt = new Date();
  await portfolio.save();
  res.status(201).json({ success: true, message: 'Project added.', projects: portfolio.projects, portfolio });
});

const updateProject = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  const sub = portfolio.projects.id(req.params.projectId);
  if (!sub) throw new ApiError(404, 'Project not found in this portfolio.');
  const merged = normalizeProject({ ...sub.toObject(), ...req.body });
  sub.set(merged);
  portfolio.lastEditedAt = new Date();
  await portfolio.save();
  res.status(200).json({ success: true, message: 'Project updated.', projects: portfolio.projects, portfolio });
});

const deleteProject = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  const sub = portfolio.projects.id(req.params.projectId);
  if (!sub) throw new ApiError(404, 'Project not found in this portfolio.');
  sub.deleteOne();
  portfolio.lastEditedAt = new Date();
  await portfolio.save();
  res.status(200).json({ success: true, message: 'Project deleted.', projects: portfolio.projects, portfolio });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const portfolio = req.portfolio;
  let analytics = await Analytics.findOne({ portfolioId: portfolio._id });
  if (!analytics) {
    analytics = await Analytics.create({ portfolioId: portfolio._id, views: portfolio.views || 0 });
  }
  res.status(200).json({
    success: true,
    analytics: {
      views: analytics.views,
      uniqueVisitors: analytics.uniqueVisitors,
      lastViewedAt: analytics.lastViewedAt,
      dailyViews: (analytics.dailyViews || []).slice(-14),
      status: portfolio.status,
      slug: portfolio.slug,
      publicUrl: buildPublicUrl(req, portfolio.slug),
    },
  });
});

// Public endpoint - no auth required, only published portfolios
const getPublicPortfolio = asyncHandler(async (req, res) => {
  const portfolio = await Portfolio.findOne({ slug: req.params.slug.toLowerCase(), status: 'published' });
  if (!portfolio) {
    throw new ApiError(404, 'This portfolio is private, unpublished, or does not exist.');
  }

  // Track analytics non-blockingly in flow (await to ensure consistency in tests)
  try {
    const raw = `${req.ip}|${req.headers['user-agent'] || ''}`;
    const fingerprint = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 24);
    let analytics = await Analytics.findOne({ portfolioId: portfolio._id }).select('+visitorFingerprints');
    if (!analytics) {
      analytics = new Analytics({ portfolioId: portfolio._id });
    }
    analytics.views += 1;
    const fps = analytics.visitorFingerprints || [];
    const isNewVisitor = !fps.includes(fingerprint);
    if (isNewVisitor) {
      analytics.uniqueVisitors += 1;
      fps.push(fingerprint);
      analytics.visitorFingerprints = fps.slice(-10000);
    }
    analytics.lastViewedAt = new Date();
    const today = new Date().toISOString().slice(0, 10);
    const todayEntry = (analytics.dailyViews || []).find((d) => d.date === today);
    if (todayEntry) {
      todayEntry.views += 1;
    } else {
      analytics.dailyViews.push({ date: today, views: 1 });
      analytics.dailyViews = analytics.dailyViews.slice(-30);
    }
    await analytics.save();
    // Persist denormalized counter without bumping updatedAt (so public views don't reorder "recently edited")
    await Portfolio.updateOne(
      { _id: portfolio._id },
      { $set: { views: analytics.views } },
      { timestamps: false }
    );
    portfolio.views = analytics.views;
  } catch (err) {
    console.warn('[analytics] Failed to record view:', err.message);
  }

  const author = await Portfolio.db
    .model('User')
    .findById(portfolio.userId)
    .select('name profileImage')
    .lean();

  const obj = portfolio.toObject();
  // Never leak internal userId or edit metadata publicly beyond portfolio content
  const { userId, __v, lastStep, ...publicData } = obj;

  res.status(200).json({
    success: true,
    portfolio: { ...publicData, authorName: author?.name || publicData.personalInformation?.fullName || '' },
  });
});

module.exports = {
  createPortfolio,
  getPortfolios,
  getPortfolioStats,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio,
  publishPortfolio,
  unpublishPortfolio,
  addProject,
  updateProject,
  deleteProject,
  getAnalytics,
  getPublicPortfolio,
};
