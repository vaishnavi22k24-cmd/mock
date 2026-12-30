import { ImageSourcePropType } from 'react-native';

export const TEMPLATE_IMAGES: Record<string, ImageSourcePropType> = {
  'modern-developer': require('../assets/templates/modern-developer.png'),
  'minimal-developer': require('../assets/templates/minimal-developer.png'),
  'dark-code-portfolio': require('../assets/templates/dark-code-portfolio.png'),
  'professional-tech-portfolio': require('../assets/templates/professional-tech-portfolio.png'),
  'creative-designer': require('../assets/templates/creative-designer.png'),
  'minimal-uiux-designer': require('../assets/templates/minimal-uiux-designer.png'),
  'modern-creative-portfolio': require('../assets/templates/modern-creative-portfolio.png'),
  'visual-showcase-portfolio': require('../assets/templates/visual-showcase-portfolio.png'),
};

export const getTemplateImage = (templateKey: string, remoteUrl?: string): ImageSourcePropType => {
  if (TEMPLATE_IMAGES[templateKey]) return TEMPLATE_IMAGES[templateKey];
  if (remoteUrl) return { uri: remoteUrl };
  return TEMPLATE_IMAGES['modern-developer'];
};
