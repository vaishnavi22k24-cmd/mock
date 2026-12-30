const { cleanText, cleanUrl } = require('./sanitize');

const CATEGORIES = [
  'Software Developer',
  'Web Developer',
  'Mobile App Developer',
  'UI/UX Designer',
  'Graphic Designer',
  'Product Designer',
  'Freelancer',
  'Other',
];

const SECTION_KEYS = ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'contact'];

const cleanObjectId = (value, usedIds) => {
  if (typeof value !== 'string' && typeof value?.toString === 'function') value = value.toString();
  if (typeof value !== 'string' || !/^[0-9a-fA-F]{24}$/.test(value)) return null;
  if (usedIds && usedIds.has(value)) return null;
  if (usedIds) usedIds.add(value);
  return { _id: value };
};

const normalizePersonalInfo = (pi = {}, fallbackUser = null) => ({
  fullName: cleanText(pi.fullName, 150) || (fallbackUser ? cleanText(fallbackUser.name, 150) : ''),
  professionalTitle: cleanText(pi.professionalTitle, 150),
  profileImage: cleanUrl(pi.profileImage),
  shortIntroduction: cleanText(pi.shortIntroduction, 500),
  professionalSummary: cleanText(pi.professionalSummary, 3000),
  location: cleanText(pi.location, 150),
  email: cleanText(pi.email, 200).toLowerCase(),
  phone: cleanText(pi.phone, 40),
  linkedin: cleanUrl(pi.linkedin),
  github: cleanUrl(pi.github),
  website: cleanUrl(pi.website),
});

const normalizeSkills = (skills) => {
  if (!Array.isArray(skills)) return [];
  return skills
    .map((s) => {
      if (typeof s === 'string') return { name: cleanText(s, 80), category: 'General', proficiency: 'Intermediate' };
      const proficiency = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(s.proficiency)
        ? s.proficiency
        : 'Intermediate';
      return {
        name: cleanText(s.name, 80),
        category: cleanText(s.category || 'General', 60),
        proficiency,
      };
    })
    .filter((s) => s.name);
};

const normalizeEducation = (list) => {
  if (!Array.isArray(list)) return [];
  const usedIds = new Set();
  return list
    .map((e) => ({
      ...cleanObjectId(e._id, usedIds),
      institution: cleanText(e.institution || e.school, 200),
      degree: cleanText(e.degree, 200),
      department: cleanText(e.department || e.fieldOfStudy, 200),
      startYear: cleanText(String(e.startYear || ''), 20),
      graduationYear: cleanText(String(e.graduationYear || e.endYear || ''), 20),
      description: cleanText(e.description, 2000),
    }))
    .filter((e) => e.institution || e.degree);
};

const normalizeExperience = (list) => {
  if (!Array.isArray(list)) return [];
  const usedIds = new Set();
  return list
    .map((e) => {
      const company = cleanText(e.companyName || e.company, 200);
      const role = cleanText(e.jobRole || e.role || e.position, 200);
      return {
        ...cleanObjectId(e._id, usedIds),
        company,
        companyName: company,
        role,
        jobRole: role,
        employmentType: cleanText(e.employmentType || 'Full-time', 60),
        startDate: cleanText(e.startDate, 40),
        endDate: cleanText(e.endDate, 40),
        responsibilities: cleanText(e.responsibilities, 3000),
        description: cleanText(e.description, 3000),
      };
    })
    .filter((e) => e.company || e.role);
};

const toTechArray = (tech) => {
  if (Array.isArray(tech)) return tech.map((t) => cleanText(String(t), 60)).filter(Boolean).slice(0, 20);
  if (typeof tech === 'string') return tech.split(',').map((t) => cleanText(t, 60)).filter(Boolean).slice(0, 20);
  return [];
};

const normalizeProject = (p = {}, usedIds = null) => {
  const projectName = cleanText(p.projectName || p.name || p.title, 200);
  const projectDescription = cleanText(p.projectDescription || p.description, 5000);
  return {
    ...(usedIds ? cleanObjectId(p._id, usedIds) : {}),
    projectName,
    name: projectName,
    projectDescription,
    description: projectDescription,
    technologiesUsed: toTechArray(p.technologiesUsed || p.technologies),
    projectImage: cleanUrl(p.projectImage || p.image),
    githubUrl: cleanUrl(p.githubUrl || p.repositoryUrl || p.githubRepositoryUrl),
    liveDemoUrl: cleanUrl(p.liveDemoUrl || p.liveUrl || p.demoUrl),
    projectCategory: cleanText(p.projectCategory || p.category, 100),
  };
};

const normalizeProjects = (list) => {
  if (!Array.isArray(list)) return [];
  const usedIds = new Set();
  return list.map((p) => normalizeProject(p, usedIds)).filter((p) => p.projectName);
};

const normalizeCertifications = (list) => {
  if (!Array.isArray(list)) return [];
  const usedIds = new Set();
  return list
    .map((c) => ({
      ...cleanObjectId(c._id, usedIds),
      certificateName: cleanText(c.certificateName || c.name || c.title, 200),
      issuingOrganization: cleanText(c.issuingOrganization || c.organization, 200),
      issueDate: cleanText(c.issueDate || c.date, 40),
      credentialUrl: cleanUrl(c.credentialUrl),
      achievementDescription: cleanText(c.achievementDescription || c.description, 2000),
      image: cleanUrl(c.image),
    }))
    .filter((c) => c.certificateName);
};

const normalizeAchievements = (list) => {
  if (!Array.isArray(list)) return [];
  const usedIds = new Set();
  return list
    .map((a) => ({
      ...cleanObjectId(a._id, usedIds),
      title: cleanText(a.title || a.name, 200),
      description: cleanText(a.description || a.achievementDescription, 2000),
      date: cleanText(a.date || a.issueDate, 40),
    }))
    .filter((a) => a.title);
};

const normalizeContact = (ci = {}) => ({
  professionalEmail: cleanText(ci.professionalEmail || ci.email, 200).toLowerCase(),
  linkedin: cleanUrl(ci.linkedin),
  github: cleanUrl(ci.github),
  contactMessage: cleanText(ci.contactMessage, 2000),
  socialLinks: {
    twitter: cleanUrl(ci.socialLinks?.twitter),
    instagram: cleanUrl(ci.socialLinks?.instagram),
    dribbble: cleanUrl(ci.socialLinks?.dribbble),
    behance: cleanUrl(ci.socialLinks?.behance),
    medium: cleanUrl(ci.socialLinks?.medium),
    youtube: cleanUrl(ci.socialLinks?.youtube),
  },
});

const normalizeCustomization = (c = {}) => {
  const visibility = {};
  for (const key of SECTION_KEYS) {
    visibility[key] = c.sectionVisibility && typeof c.sectionVisibility[key] === 'boolean' ? c.sectionVisibility[key] : true;
  }
  let order = SECTION_KEYS.slice();
  if (Array.isArray(c.sectionOrder) && c.sectionOrder.length) {
    const cleanOrder = c.sectionOrder.filter((k) => SECTION_KEYS.includes(k));
    const missing = SECTION_KEYS.filter((k) => !cleanOrder.includes(k));
    order = [...cleanOrder, ...missing];
  }
  const hex = (val, fallback) => (typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val) ? val : fallback);
  const fontFamily = ['Inter', 'Poppins', 'Merriweather', 'Playfair Display', 'JetBrains Mono', 'Roboto'].includes(c.fontFamily)
    ? c.fontFamily
    : 'Inter';
  const fontSize = ['small', 'medium', 'large'].includes(c.fontSize) ? c.fontSize : 'medium';
  const layoutStyle = ['classic', 'cards', 'minimal', 'split'].includes(c.layoutStyle) ? c.layoutStyle : 'classic';
  const heroStyle = ['centered', 'left', 'banner'].includes(c.heroStyle) ? c.heroStyle : 'left';
  return {
    themeColor: hex(c.themeColor, '#6558E8'),
    secondaryColor: hex(c.secondaryColor, '#8B7CF6'),
    backgroundColor: hex(c.backgroundColor, '#F7F7FC'),
    cardColor: hex(c.cardColor, '#FFFFFF'),
    textColor: hex(c.textColor, '#202033'),
    mutedTextColor: hex(c.mutedTextColor, '#77778A'),
    fontFamily,
    fontSize,
    typography: {
      headingWeight: [400, 500, 600, 700, 800].includes(Number(c.typography?.headingWeight))
        ? Number(c.typography.headingWeight)
        : 700,
      lineHeight: Math.min(2.2, Math.max(1.2, Number(c.typography?.lineHeight) || 1.6)),
      letterSpacing: Math.min(2, Math.max(-1, Number(c.typography?.letterSpacing ?? 0) || 0)),
    },
    sectionVisibility: visibility,
    sectionOrder: order,
    profileImage: cleanUrl(c.profileImage),
    layoutStyle,
    heroStyle,
    socialLinks: {
      twitter: cleanUrl(c.socialLinks?.twitter),
      instagram: cleanUrl(c.socialLinks?.instagram),
      dribbble: cleanUrl(c.socialLinks?.dribbble),
      behance: cleanUrl(c.socialLinks?.behance),
      medium: cleanUrl(c.socialLinks?.medium),
      youtube: cleanUrl(c.socialLinks?.youtube),
    },
  };
};

const applyPortfolioPayload = (portfolio, body, user) => {
  if (body.title !== undefined) portfolio.title = cleanText(body.title, 150) || 'My Portfolio';
  if (body.category !== undefined && CATEGORIES.includes(body.category)) portfolio.category = body.category;

  if (body.personalInformation !== undefined || body.professionalTitle !== undefined) {
    const pi = normalizePersonalInfo(
      { ...(portfolio.personalInformation?.toObject ? portfolio.personalInformation.toObject() : portfolio.personalInformation || {}), ...(body.personalInformation || {}) },
      user
    );
    if (body.professionalTitle !== undefined) pi.professionalTitle = cleanText(body.professionalTitle, 150);
    portfolio.personalInformation = pi;
    portfolio.professionalTitle = pi.professionalTitle;
  }

  if (body.summary !== undefined || body.professionalSummary !== undefined || (body.personalInformation && body.personalInformation.professionalSummary !== undefined)) {
    const newSummary = cleanText(body.summary !== undefined ? body.summary : body.professionalSummary || body.personalInformation.professionalSummary, 3000);
    portfolio.summary = newSummary;
    portfolio.personalInformation = {
      ...(portfolio.personalInformation?.toObject ? portfolio.personalInformation.toObject() : portfolio.personalInformation || {}),
      professionalSummary: newSummary,
    };
  }

  if (body.skills !== undefined) portfolio.skills = normalizeSkills(body.skills);
  if (body.education !== undefined) portfolio.education = normalizeEducation(body.education);
  if (body.experience !== undefined) portfolio.experience = normalizeExperience(body.experience);
  if (body.projects !== undefined) portfolio.projects = normalizeProjects(body.projects);
  if (body.certifications !== undefined) portfolio.certifications = normalizeCertifications(body.certifications);
  if (body.achievements !== undefined) portfolio.achievements = normalizeAchievements(body.achievements);
  if (body.contactInformation !== undefined) portfolio.contactInformation = normalizeContact(body.contactInformation);
  if (body.selectedTemplate !== undefined) portfolio.selectedTemplate = cleanText(body.selectedTemplate, 60) || 'modern-developer';
  if (body.customization !== undefined) {
    const existing = portfolio.customization?.toObject ? portfolio.customization.toObject() : portfolio.customization || {};
    portfolio.customization = normalizeCustomization({
      ...existing,
      ...body.customization,
      typography: { ...(existing.typography || {}), ...(body.customization?.typography || {}) },
      sectionVisibility: { ...(existing.sectionVisibility || {}), ...(body.customization?.sectionVisibility || {}) },
      socialLinks: { ...(existing.socialLinks || {}), ...(body.customization?.socialLinks || {}) },
    });
  }
  if (body.lastStep !== undefined) portfolio.lastStep = Math.max(0, Math.min(8, Number(body.lastStep) || 0));

  // Keep top-level fields mirrored from personalInformation for consistency
  if (portfolio.personalInformation?.professionalTitle && body.professionalTitle === undefined) {
    portfolio.professionalTitle = portfolio.personalInformation.professionalTitle;
  }

  portfolio.lastEditedAt = new Date();
  return portfolio;
};

module.exports = {
  CATEGORIES,
  SECTION_KEYS,
  normalizeProject,
  normalizeCustomization,
  normalizeContact,
  normalizePersonalInfo,
  applyPortfolioPayload,
};
