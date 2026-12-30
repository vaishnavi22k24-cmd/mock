// Shared template definitions used to seed MongoDB and serve template metadata + preview thumbnails.
const makeThumbnail = (key, bg, accent, text, label, dark = false) => {
  const surface = dark ? '#1E2235' : '#FFFFFF';
  const muted = dark ? '#3A4060' : '#E9E8F5';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="640" height="420" rx="28" fill="${bg}"/>
  <rect x="0" y="0" width="640" height="10" fill="${accent}"/>
  <rect x="40" y="38" width="86" height="16" rx="8" fill="${accent}"/>
  <rect x="430" y="38" width="50" height="14" rx="7" fill="${muted}"/>
  <rect x="490" y="38" width="50" height="14" rx="7" fill="${muted}"/>
  <rect x="550" y="34" width="50" height="22" rx="11" fill="${accent}"/>
  <rect x="40" y="86" width="330" height="30" rx="6" fill="${text}"/>
  <rect x="40" y="126" width="250" height="16" rx="5" fill="${accent}"/>
  <rect x="40" y="156" width="300" height="10" rx="5" fill="${text}" opacity="0.4"/>
  <rect x="40" y="174" width="270" height="10" rx="5" fill="${text}" opacity="0.4"/>
  <rect x="40" y="204" width="110" height="32" rx="16" fill="${accent}"/>
  <circle cx="510" cy="160" r="78" fill="url(#g)" opacity="0.85"/>
  <rect x="36" y="262" width="178" height="116" rx="14" fill="${surface}"/>
  <rect x="231" y="262" width="178" height="116" rx="14" fill="${surface}"/>
  <rect x="426" y="262" width="178" height="116" rx="14" fill="${surface}"/>
  <rect x="52" y="280" width="70" height="10" rx="5" fill="${accent}"/>
  <rect x="247" y="280" width="70" height="10" rx="5" fill="${accent}"/>
  <rect x="442" y="280" width="70" height="10" rx="5" fill="${accent}"/>
  <rect x="52" y="304" width="130" height="8" rx="4" fill="${text}" opacity="0.35"/>
  <rect x="247" y="304" width="130" height="8" rx="4" fill="${text}" opacity="0.35"/>
  <rect x="442" y="304" width="130" height="8" rx="4" fill="${text}" opacity="0.35"/>
  <text x="52" y="356" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="${text}" opacity="0.65">${label}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const TEMPLATE_SEED = [
  {
    name: 'Modern Developer',
    category: 'Developer',
    supportedCategories: ['Software Developer', 'Web Developer', 'Mobile App Developer', 'Freelancer', 'Other'],
    description: 'Clean hero, gradient accents, project cards and crisp code-inspired details for modern developers.',
    templateKey: 'modern-developer',
    thumbnail: makeThumbnail('modern-developer', '#F7F7FC', '#6558E8', '#202033', 'Modern Developer'),
  },
  {
    name: 'Minimal Developer',
    category: 'Developer',
    supportedCategories: ['Software Developer', 'Web Developer', 'Freelancer', 'Other'],
    description: 'Typography-first monochrome layout with generous whitespace and zero visual clutter.',
    templateKey: 'minimal-developer',
    thumbnail: makeThumbnail('minimal-developer', '#FFFFFF', '#111827', '#111827', 'Minimal Developer'),
  },
  {
    name: 'Dark Code Portfolio',
    category: 'Developer',
    supportedCategories: ['Software Developer', 'Web Developer', 'Mobile App Developer'],
    description: 'Terminal-inspired dark theme with neon accents, monospace labels and bold project grids.',
    templateKey: 'dark-code-portfolio',
    thumbnail: makeThumbnail('dark-code-portfolio', '#0F172A', '#22D3EE', '#F8FAFC', 'Dark Code', true),
  },
  {
    name: 'Professional Tech Portfolio',
    category: 'Developer',
    supportedCategories: ['Software Developer', 'Web Developer', 'Mobile App Developer', 'Other'],
    description: 'Executive-ready tech layout with structured sections, stats and corporate polish.',
    templateKey: 'professional-tech-portfolio',
    thumbnail: makeThumbnail('professional-tech-portfolio', '#F1F5F9', '#0F4C81', '#0F172A', 'Professional Tech'),
  },
  {
    name: 'Creative Designer',
    category: 'Designer',
    supportedCategories: ['Graphic Designer', 'UI/UX Designer', 'Product Designer', 'Freelancer'],
    description: 'Expressive typography, vibrant accent blocks and bold case-study cards for creative designers.',
    templateKey: 'creative-designer',
    thumbnail: makeThumbnail('creative-designer', '#FFF7ED', '#F97316', '#1C1917', 'Creative Designer'),
  },
  {
    name: 'Minimal UI/UX Designer',
    category: 'Designer',
    supportedCategories: ['UI/UX Designer', 'Product Designer'],
    description: 'Refined product-design portfolio with editorial grids, soft surfaces and refined spacing.',
    templateKey: 'minimal-uiux-designer',
    thumbnail: makeThumbnail('minimal-uiux-designer', '#FAF9F6', '#0D9488', '#1F2937', 'Minimal UI/UX'),
  },
  {
    name: 'Modern Creative Portfolio',
    category: 'Designer',
    supportedCategories: ['Graphic Designer', 'Product Designer', 'UI/UX Designer', 'Freelancer'],
    description: 'High-contrast split hero, oversized headings and showcase tiles that put work first.',
    templateKey: 'modern-creative-portfolio',
    thumbnail: makeThumbnail('modern-creative-portfolio', '#FAF5FF', '#9333EA', '#1E1B4B', 'Modern Creative'),
  },
  {
    name: 'Visual Showcase Portfolio',
    category: 'Designer',
    supportedCategories: ['Graphic Designer', 'UI/UX Designer', 'Product Designer', 'Freelancer'],
    description: 'Gallery-driven masonry showcase built for visual storytellers and brand designers.',
    templateKey: 'visual-showcase-portfolio',
    thumbnail: makeThumbnail('visual-showcase-portfolio', '#ECFEFF', '#E11D48', '#0F172A', 'Visual Showcase'),
  },
].map((t) => ({
  ...t,
  thumbnail: `/thumbnails/${t.templateKey}.png`,
  previewUrl: `/preview/${t.templateKey}`,
}));

module.exports = { TEMPLATE_SEED };
