const axios = require('axios');

const callExternalAI = async (systemPrompt, userPrompt) => {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return null;

  const url = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  try {
    const response = await axios.post(
      url,
      {
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 700,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );
    const content = response.data?.choices?.[0]?.message?.content?.trim();
    return content || null;
  } catch (err) {
    const detail = err.response?.data?.error?.message || err.message;
    console.warn(`[ai] External AI call failed (${detail}). Using local fallback.`);
    return { __error: detail };
  }
};

const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

const suggestSkillsForCategory = (category = '') => {
  const map = {
    'Software Developer': [
      ['Java', 'Intermediate'], ['Python', 'Advanced'], ['Data Structures & Algorithms', 'Advanced'],
      ['SQL', 'Intermediate'], ['Git', 'Advanced'], ['REST APIs', 'Intermediate'], ['Docker', 'Beginner'],
      ['System Design', 'Intermediate'],
    ],
    'Web Developer': [
      ['JavaScript', 'Advanced'], ['React', 'Intermediate'], ['TypeScript', 'Intermediate'],
      ['HTML5 & CSS3', 'Advanced'], ['Node.js', 'Intermediate'], ['Express', 'Intermediate'],
      ['MongoDB', 'Intermediate'], ['Tailwind CSS', 'Intermediate'],
    ],
    'Mobile App Developer': [
      ['React Native', 'Intermediate'], ['Kotlin', 'Intermediate'], ['Swift', 'Beginner'],
      ['Flutter', 'Intermediate'], ['Firebase', 'Intermediate'], ['TypeScript', 'Advanced'],
      ['REST APIs', 'Intermediate'], ['Android SDK', 'Intermediate'],
    ],
    'UI/UX Designer': [
      ['Figma', 'Advanced'], ['Wireframing', 'Advanced'], ['Prototyping', 'Advanced'],
      ['User Research', 'Intermediate'], ['Information Architecture', 'Intermediate'], ['Design Systems', 'Intermediate'],
      ['Usability Testing', 'Intermediate'], ['Adobe XD', 'Intermediate'],
    ],
    'Graphic Designer': [
      ['Adobe Photoshop', 'Advanced'], ['Adobe Illustrator', 'Advanced'], ['InDesign', 'Intermediate'],
      ['Brand Identity', 'Advanced'], ['Typography', 'Advanced'], ['Color Theory', 'Advanced'], ['Figma', 'Intermediate'],
    ],
    'Product Designer': [
      ['Figma', 'Advanced'], ['Product Strategy', 'Intermediate'], ['Interaction Design', 'Advanced'],
      ['Design Thinking', 'Advanced'], ['User Journeys', 'Advanced'], ['Prototyping', 'Advanced'], ['A/B Testing', 'Intermediate'],
    ],
    Freelancer: [
      ['Client Communication', 'Advanced'], ['Project Management', 'Advanced'], ['Proposal Writing', 'Advanced'],
      ['UI/UX Design', 'Intermediate'], ['Web Development', 'Intermediate'], ['Time Management', 'Advanced'], ['Branding', 'Intermediate'],
    ],
    Other: [
      ['Communication', 'Advanced'], ['Problem Solving', 'Advanced'], ['Project Management', 'Intermediate'],
      ['Microsoft Office', 'Advanced'], ['Time Management', 'Advanced'], ['Team Collaboration', 'Advanced'],
    ],
  };
  const cat = typeof category === 'string' ? category : '';
  return (map[cat] || map.Other).map(([name, proficiency]) => ({
    name,
    proficiency,
    category: cat === 'UI/UX Designer' || cat.includes('Designer') ? 'Design' : 'Technical',
  }));
};

const buildFallback = (kind, payload = {}) => {
  const {
    name = '',
    category = 'Software Developer',
    role = '',
    skills = [],
    text = '',
    projectName = '',
    technologies = '',
    experience = [],
    headline = '',
  } = payload;

  const skillNames = (Array.isArray(skills) ? skills : String(skills).split(','))
    .map((s) => (typeof s === 'string' ? s : s?.name || ''))
    .filter(Boolean)
    .slice(0, 8);

  if (kind === 'summary') {
    const profTitle = role || category;
    const skillPhrase = skillNames.length
      ? ` with hands-on expertise in ${skillNames.slice(0, 4).join(', ')}`
      : '';
    const variants = [
      `I am a dedicated ${profTitle}${skillPhrase}, focused on crafting thoughtful, scalable and user-centered digital solutions. I enjoy turning complex problems into clean, reliable products and collaborating closely with teams to deliver measurable impact.`,
      `Results-driven ${profTitle} passionate about building high-quality digital experiences${skillPhrase}. Known for strong problem-solving skills, attention to detail, and a commitment to delivering work that exceeds expectations.`,
      `Creative and analytical ${profTitle} who bridges design and engineering to ship meaningful products${skillPhrase}. Always eager to learn new technologies and take ownership of end-to-end delivery.`,
    ];
    const seed = text.length % 3;
    return variants[seed];
  }

  if (kind === 'description') {
    const pname = projectName || payload.name || 'Project';
    const tech = technologies || (Array.isArray(payload.technologiesUsed) ? payload.technologiesUsed.join(', ') : '') || 'modern web technologies';
    if (text) {
      return `${text.replace(/[.!]+$/, '')} — designed with clean architecture, intuitive workflows and reliable performance to streamline core workflows and deliver a smooth user experience. Built using ${tech}.`;
    }
    return `${pname} is a well-structured solution built with ${tech}. It streamlines core workflows, emphasizes intuitive user experience and performance, and applies clean, maintainable engineering practices from design to deployment.`;
  }

  if (kind === 'improve') {
    const base = (text || '').trim();
    if (!base) return buildFallback('summary', payload);
    const cleaned = base.replace(/\s+/g, ' ');
    const stripped = cleaned.replace(/\bi\b/g, 'I');
    const polished = stripped.match(/^(i |we )/i)
      ? `As a ${role || category}, ${stripped.charAt(0).toLowerCase() + stripped.slice(1).replace(/\./g, '').replace(/\bi\b/g, 'I')}`
      : stripped;
    return `${polished.replace(/[.]+$/, '')}. Delivered with strong attention to quality, scalability, and user experience.`.replace(/^([a-z])/, (m) => m.toUpperCase());
  }

  if (kind === 'headline') {
    const r = role || category;
    const s = skillNames.length ? skillNames[0] : '';
    return s ? `${r} | Crafting Digital Experiences with ${s}` : `${r} | Building Ideas into Impactful Digital Products`;
  }

  if (kind === 'skills') {
    return suggestSkillsForCategory(category);
  }

  return '';
};

const generateContent = async (kind, payload = {}) => {
  const systemPrompt =
    'You are an expert career coach and professional portfolio writer. Return concise, polished, professional content without markdown formatting, quotes or introductory phrases.';

  const skillList = Array.isArray(payload.skills)
    ? payload.skills.map((s) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean)
    : payload.skills
      ? String(payload.skills).split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  let userPrompt = '';
  if (kind === 'summary') {
    userPrompt = `Write a compelling 2-3 sentence professional summary for a ${payload.category || 'professional'} (${
      payload.role || payload.name || 'developer/designer'
    }). Skills: ${skillList.join(', ')}. Context: ${
      payload.text || ''
    }.`;
  } else if (kind === 'description') {
    userPrompt = `Write a polished 2-3 sentence portfolio project description for "${payload.projectName || payload.name || 'a project'}" using technologies: ${
      payload.technologies || ''
    }. Raw notes: ${payload.text || ''}.`;
  } else if (kind === 'improve') {
    userPrompt = `Improve and professionally rewrite the following text for a career portfolio. Keep its meaning. Text: "${payload.text || ''}"`;
  } else if (kind === 'headline') {
    userPrompt = `Generate a punchy, 6-12 word professional portfolio headline for a ${payload.category || 'professional'} (${
      payload.role || ''
    }) with skills ${skillList.join(', ')}. Return only the headline.`;
  } else if (kind === 'skills') {
    userPrompt = `Suggest 8 relevant professional skills for a "${payload.category || 'Software Developer'}" role. Return ONLY a JSON array of objects like [{"name":"React","proficiency":"Intermediate"}] where proficiency is Beginner, Intermediate or Advanced.`;
  }

  const aiResult = await callExternalAI(systemPrompt, userPrompt);
  let aiUnavailableReason = null;
  let textResult = null;

  if (aiResult && typeof aiResult === 'string') {
    if (kind === 'skills') {
      try {
        const match = aiResult.match(/\[[\s\S]*\]/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (Array.isArray(parsed) && parsed.length) {
            textResult = parsed.map((item) =>
              typeof item === 'string'
                ? { name: item, proficiency: 'Intermediate' }
                : { name: String(item.name || ''), proficiency: item.proficiency || 'Intermediate', category: item.category || 'General' }
            );
          }
        }
      } catch {
        // fall through to fallback
      }
    } else {
      textResult = aiResult.replace(/^["']|["']$/g, '').trim();
    }
  } else if (aiResult && aiResult.__error) {
    aiUnavailableReason = aiResult.__error;
  } else if (!process.env.AI_API_KEY) {
    aiUnavailableReason = 'AI_API_KEY not configured on server';
  }

  if (textResult !== null) {
    return { content: textResult, source: 'ai', fallback: false };
  }

  return {
    content: buildFallback(kind, payload),
    source: 'fallback',
    fallback: true,
    notice: aiUnavailableReason
      ? `Using built-in smart writing assistant (${aiUnavailableReason}).`
      : 'Using built-in smart writing assistant.',
  };
};

module.exports = { generateContent, suggestSkillsForCategory };
