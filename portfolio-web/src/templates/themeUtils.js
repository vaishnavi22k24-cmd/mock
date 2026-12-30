export const DB_DEFAULTS = {
  themeColor: '#6558E8',
  secondaryColor: '#8B7CF6',
  backgroundColor: '#F7F7FC',
  cardColor: '#FFFFFF',
  textColor: '#202033',
  mutedTextColor: '#77778A',
  fontFamily: 'Inter',
  fontSize: 'medium',
  layoutStyle: 'classic',
  heroStyle: 'left',
};

export const TEMPLATE_DEFAULTS = {
  'modern-developer': {
    themeColor: '#6558E8',
    secondaryColor: '#8B7CF6',
    backgroundColor: '#F7F7FC',
    cardColor: '#FFFFFF',
    textColor: '#202033',
    mutedTextColor: '#5B5B73',
    fontFamily: 'Inter',
    heroStyle: 'left',
    layoutStyle: 'cards',
  },
  'minimal-developer': {
    themeColor: '#18181B',
    secondaryColor: '#52525B',
    backgroundColor: '#FFFFFF',
    cardColor: '#FFFFFF',
    textColor: '#18181B',
    mutedTextColor: '#71717A',
    fontFamily: 'Inter',
    heroStyle: 'left',
    layoutStyle: 'minimal',
  },
  'dark-code-portfolio': {
    themeColor: '#22D3EE',
    secondaryColor: '#A78BFA',
    backgroundColor: '#0B1120',
    cardColor: '#111A2E',
    textColor: '#E2E8F0',
    mutedTextColor: '#94A3B8',
    fontFamily: 'JetBrains Mono',
    heroStyle: 'banner',
    layoutStyle: 'cards',
  },
  'professional-tech-portfolio': {
    themeColor: '#0F4C81',
    secondaryColor: '#0284C7',
    backgroundColor: '#F1F5F9',
    cardColor: '#FFFFFF',
    textColor: '#0F172A',
    mutedTextColor: '#475569',
    fontFamily: 'Roboto',
    heroStyle: 'banner',
    layoutStyle: 'split',
  },
  'creative-designer': {
    themeColor: '#F97316',
    secondaryColor: '#EC4899',
    backgroundColor: '#FFF7ED',
    cardColor: '#FFFFFF',
    textColor: '#1C1917',
    mutedTextColor: '#57534E',
    fontFamily: 'Playfair Display',
    heroStyle: 'centered',
    layoutStyle: 'cards',
  },
  'minimal-uiux-designer': {
    themeColor: '#0D9488',
    secondaryColor: '#115E59',
    backgroundColor: '#FAF9F6',
    cardColor: '#FFFFFF',
    textColor: '#1F2937',
    mutedTextColor: '#6B7280',
    fontFamily: 'Merriweather',
    heroStyle: 'centered',
    layoutStyle: 'classic',
  },
  'modern-creative-portfolio': {
    themeColor: '#9333EA',
    secondaryColor: '#DB2777',
    backgroundColor: '#FAF5FF',
    cardColor: '#FFFFFF',
    textColor: '#1E1B4B',
    mutedTextColor: '#4B5563',
    fontFamily: 'Poppins',
    heroStyle: 'banner',
    layoutStyle: 'split',
  },
  'visual-showcase-portfolio': {
    themeColor: '#E11D48',
    secondaryColor: '#F43F5E',
    backgroundColor: '#F8FAFC',
    cardColor: '#FFFFFF',
    textColor: '#0F172A',
    mutedTextColor: '#64748B',
    fontFamily: 'Poppins',
    heroStyle: 'left',
    layoutStyle: 'cards',
  },
};

export const SECTION_KEYS = ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'contact'];

export const SECTION_LABELS = {
  hero: 'Hero',
  about: 'About',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certifications & Achievements',
  contact: 'Contact',
};

export function getOrderedSections(customization = {}) {
  const visibility = customization.sectionVisibility || {};
  const baseOrder = Array.isArray(customization.sectionOrder) && customization.sectionOrder.length
    ? customization.sectionOrder.filter((k) => SECTION_KEYS.includes(k))
    : SECTION_KEYS.slice();
  for (const k of SECTION_KEYS) if (!baseOrder.includes(k)) baseOrder.push(k);
  return baseOrder.filter((k) => visibility[k] !== false);
}

export function computeCustomization(portfolio = {}) {
  const key = portfolio.selectedTemplate || 'modern-developer';
  const tpl = TEMPLATE_DEFAULTS[key] || TEMPLATE_DEFAULTS['modern-developer'];
  const c = portfolio.customization || {};

  const COLOR_FIELDS = ['themeColor', 'secondaryColor', 'backgroundColor', 'cardColor', 'textColor', 'mutedTextColor'];

  // Only fall back to template defaults when the customization block is completely untouched
  // (i.e. still the schema's DB defaults). Once any property is customized or preset by the wizard,
  // respect every explicit user choice — including values like "Inter" or "#F7F7FC".
  const hasCustomColors = COLOR_FIELDS.some(
    (field) => typeof c[field] === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c[field]) && c[field].toUpperCase() !== DB_DEFAULTS[field].toUpperCase()
  );
  const hasCustomFont = Boolean(c.fontFamily && c.fontFamily !== DB_DEFAULTS.fontFamily);
  const hasCustomLayout = Boolean(
    (c.layoutStyle && c.layoutStyle !== DB_DEFAULTS.layoutStyle) ||
    (c.heroStyle && c.heroStyle !== DB_DEFAULTS.heroStyle)
  );
  const isUntouchedDefaults = !hasCustomColors && !hasCustomFont && !hasCustomLayout;

  const pickColor = (field) => {
    const val = c[field];
    const valid = typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val);
    if (!isUntouchedDefaults && valid) return val;
    if (valid && val.toUpperCase() !== DB_DEFAULTS[field].toUpperCase()) return val;
    return tpl[field] || DB_DEFAULTS[field];
  };

  const themeColor = pickColor('themeColor');
  const secondaryColor = pickColor('secondaryColor');
  const backgroundColor = pickColor('backgroundColor');
  const cardColor = pickColor('cardColor');
  const textColor = pickColor('textColor');
  const mutedTextColor = pickColor('mutedTextColor');

  const fontFamily = !isUntouchedDefaults
    ? (c.fontFamily || tpl.fontFamily)
    : (c.fontFamily && c.fontFamily !== DB_DEFAULTS.fontFamily ? c.fontFamily : tpl.fontFamily);
  const fontSizeMap = { small: '14px', medium: '16px', large: '18px' };
  const baseFontSize = fontSizeMap[c.fontSize] || '16px';
  const layoutStyle = !isUntouchedDefaults ? (c.layoutStyle || tpl.layoutStyle) : (c.layoutStyle && c.layoutStyle !== DB_DEFAULTS.layoutStyle ? c.layoutStyle : tpl.layoutStyle);
  const heroStyle = !isUntouchedDefaults ? (c.heroStyle || tpl.heroStyle) : (c.heroStyle && c.heroStyle !== DB_DEFAULTS.heroStyle ? c.heroStyle : tpl.heroStyle);

  const cssVars = {
    '--t-primary': themeColor,
    '--t-secondary': secondaryColor,
    '--t-bg': backgroundColor,
    '--t-card': cardColor,
    '--t-text': textColor,
    '--t-muted': mutedTextColor,
    '--t-font': `'${fontFamily}', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
    '--t-base-size': baseFontSize,
    '--t-heading-weight': c.typography?.headingWeight || 700,
    '--t-line-height': c.typography?.lineHeight || 1.6,
    '--t-letter-spacing': `${c.typography?.letterSpacing ?? 0}px`,
  };

  return {
    cssVars,
    themeColor,
    secondaryColor,
    backgroundColor,
    cardColor,
    textColor,
    mutedTextColor,
    fontFamily,
    baseFontSize,
    layoutStyle,
    heroStyle,
    sectionOrder: getOrderedSections(c),
  };
}
