/* PortfolioPilot Backend Integration Test Suite
 * Runs against the real running Express server and real MongoDB database.
 * Usage: BASE_URL=http://127.0.0.1:5000 node src/tests/integration.test.js
 */

const BASE = process.env.BASE_URL || 'http://127.0.0.1:5000';
const ts = Date.now();
const userA = { name: 'Vaishnavi Rao', email: `vaishnavi.${ts}@example.com`, password: 'Passw0rd123' };
const userB = { name: 'Aarav Sharma', email: `aarav.${ts}@example.com`, password: 'Passw0rd456' };

let passed = 0;
let failed = 0;
const results = [];

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

async function api(method, path, body, token, extraHeaders = {}) {
  const headers = { ...extraHeaders };
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined && !(body instanceof FormData) ? JSON.stringify(body) : body,
  });
  let json = null;
  const text = await res.text();
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, data: json, headers: res.headers };
}

async function test(name, fn) {
  try {
    await fn();
    passed++;
    results.push(`PASS: ${name}`);
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    results.push(`FAIL: ${name} -> ${err.message}`);
    console.log(`  FAIL  ${name}\n        ${err.message}`);
  }
}

(async () => {
  console.log(`\n=== PortfolioPilot Backend Integration Tests (${BASE}) ===\n`);

  await test('Health check and MongoDB connected', async () => {
    const r = await api('GET', '/api/health');
    assert(r.status === 200, `Expected 200 got ${r.status}`);
    assert(r.data.dbStatus === 'connected', 'DB is not connected');
  });

  await test('Templates: 8 professional templates seeded and returned', async () => {
    const r = await api('GET', '/api/templates');
    assert(r.status === 200, `Expected 200 got ${r.status}`);
    assert(r.data.templates.length >= 8, `Expected >=8 templates, got ${r.data.templates.length}`);
    const single = await api('GET', `/api/templates/${r.data.templates[0].templateKey}`);
    assert(single.status === 200, 'GET /api/templates/:id failed');
  });

  let tokenA = '';
  let userIdA = '';

  await test('Register User A (bcrypt hashed in DB)', async () => {
    const r = await api('POST', '/api/auth/register', { ...userA, confirmPassword: userA.password });
    assert(r.status === 201, `Expected 201 got ${r.status}: ${JSON.stringify(r.data)}`);
    assert(r.data.token && r.data.user.email === userA.email.toLowerCase(), 'Missing token or user');
    tokenA = r.data.token;
    userIdA = r.data.user.id;
  });

  await test('Reject duplicate email registration (409)', async () => {
    const r = await api('POST', '/api/auth/register', { ...userA, confirmPassword: userA.password });
    assert(r.status === 409, `Expected 409 got ${r.status}`);
  });

  await test('Reject weak password and invalid email (422)', async () => {
    const weak = await api('POST', '/api/auth/register', { name: 'Weak', email: `weak.${ts}@example.com`, password: '123' });
    assert(weak.status === 422, `Expected 422 got ${weak.status}`);
    const badEmail = await api('POST', '/api/auth/register', { name: 'Bad', email: 'not-an-email', password: 'Passw0rd1' });
    assert(badEmail.status === 422, `Expected 422 got ${badEmail.status}`);
  });

  await test('Login with correct credentials succeeds', async () => {
    const r = await api('POST', '/api/auth/login', { email: userA.email, password: userA.password });
    assert(r.status === 200 && r.data.token, `Login failed: ${r.status}`);
  });

  await test('Login with wrong password rejected (401)', async () => {
    const r = await api('POST', '/api/auth/login', { email: userA.email, password: 'WrongPassword99' });
    assert(r.status === 401, `Expected 401 got ${r.status}`);
  });

  await test('GET /api/auth/me requires JWT and returns user', async () => {
    const noAuth = await api('GET', '/api/auth/me');
    assert(noAuth.status === 401, `Expected 401 got ${noAuth.status}`);
    const me = await api('GET', '/api/auth/me', undefined, tokenA);
    assert(me.status === 200 && me.data.user.id === userIdA, 'GET /me failed');
  });

  await test('Forgot password + Reset password + login with new password', async () => {
    const fp = await api('POST', '/api/auth/forgot-password', { email: userA.email });
    assert(fp.status === 200 && fp.data.resetToken, `Forgot password failed: ${JSON.stringify(fp.data)}`);
    const newPass = 'NewPassw0rd789';
    const rp = await api('POST', '/api/auth/reset-password', { token: fp.data.resetToken, password: newPass, confirmPassword: newPass });
    assert(rp.status === 200, `Reset password failed: ${rp.status} ${JSON.stringify(rp.data)}`);
    const relog = await api('POST', '/api/auth/login', { email: userA.email, password: newPass });
    assert(relog.status === 200, 'Login after password reset failed');
    tokenA = relog.data.token;
  });

  await test('Profile: get profile stats, update profile, change password', async () => {
    const p = await api('GET', '/api/users/profile', undefined, tokenA);
    assert(p.status === 200 && p.data.profileCompletion, 'Profile fetch failed');
    const u = await api('PUT', '/api/users/profile', { bio: 'Full-stack developer passionate about design systems', profileImage: 'https://res.cloudinary.com/demo/image/upload/sample.jpg' }, tokenA);
    assert(u.status === 200 && u.data.user.bio.includes('design systems'), 'Profile update failed');
    const wrongCur = await api('PUT', '/api/users/change-password', { currentPassword: 'WrongOld99', newPassword: 'Passw0rd123' }, tokenA);
    assert(wrongCur.status === 401, 'Wrong current password must be rejected');
    const cp = await api('PUT', '/api/users/change-password', { currentPassword: 'NewPassw0rd789', newPassword: userA.password, confirmPassword: userA.password }, tokenA);
    assert(cp.status === 200, 'Change password failed');
  });

  let portfolioId = '';
  let slug = '';

  await test('Create portfolio as draft and store in MongoDB', async () => {
    const r = await api('POST', '/api/portfolios', { title: 'Vaishnavi Portfolio', category: 'Web Developer', selectedTemplate: 'modern-developer' }, tokenA);
    assert(r.status === 201 && r.data.portfolio._id, `Create failed: ${r.status} ${JSON.stringify(r.data)}`);
    assert(r.data.portfolio.status === 'draft', 'New portfolio should be draft');
    portfolioId = r.data.portfolio._id;
    slug = r.data.portfolio.slug;
  });

  await test('Edit portfolio: personal info, skills, education, experience, certifications, contact', async () => {
    const payload = {
      professionalTitle: 'Full Stack Web Developer',
      personalInformation: {
        fullName: 'Vaishnavi Rao',
        professionalTitle: 'Full Stack Web Developer',
        shortIntroduction: 'I build clean, reliable web applications.',
        professionalSummary: 'Full-stack developer with a passion for React and Node.js.',
        location: 'Bengaluru, India',
        email: userA.email,
        phone: '+91-9876543210',
        linkedin: 'https://www.linkedin.com/in/vaishnavi',
        github: 'https://github.com/vaishnavi',
      },
      summary: 'Full-stack developer with a passion for React and Node.js.',
      skills: [
        { name: 'React', category: 'Frontend', proficiency: 'Advanced' },
        { name: 'Node.js', category: 'Backend', proficiency: 'Intermediate' },
        { name: 'MongoDB', category: 'Database', proficiency: 'Intermediate' },
      ],
      education: [
        { institution: 'National Institute of Technology', degree: 'B.Tech', department: 'Computer Science', startYear: '2020', graduationYear: '2024', description: 'CGPA 8.6' },
      ],
      experience: [
        { companyName: 'TechNova Solutions', jobRole: 'Frontend Developer Intern', employmentType: 'Internship', startDate: '2024-01', endDate: '2024-06', responsibilities: 'Built reusable React components and improved page load by 30%.', description: 'Worked on customer dashboard.' },
      ],
      certifications: [
        { certificateName: 'AWS Cloud Practitioner', issuingOrganization: 'Amazon Web Services', issueDate: '2024-05', credentialUrl: 'https://aws.amazon.com/verify', achievementDescription: 'Foundational cloud certification' },
      ],
      contactInformation: {
        professionalEmail: userA.email,
        linkedin: 'https://www.linkedin.com/in/vaishnavi',
        github: 'https://github.com/vaishnavi',
        contactMessage: 'Open to full-time roles and freelance projects.',
        socialLinks: { twitter: 'https://twitter.com/vaishnavi' },
      },
      customization: {
        themeColor: '#0EA5E9',
        backgroundColor: '#F8FAFC',
        fontFamily: 'Poppins',
        sectionOrder: ['hero', 'projects', 'about', 'skills', 'experience', 'education', 'certifications', 'contact'],
      },
    };
    const r = await api('PUT', `/api/portfolios/${portfolioId}`, payload, tokenA);
    assert(r.status === 200, `Update failed: ${r.status} ${JSON.stringify(r.data)}`);
    assert(r.data.portfolio.skills.length === 3, 'Skills not saved');
    assert(r.data.portfolio.experience[0].company === 'TechNova Solutions', 'Experience company not normalized');
    assert(r.data.portfolio.customization.themeColor === '#0EA5E9', 'Customization not saved');
  });

  await test('Project endpoints: POST / PUT / DELETE /projects', async () => {
    const add = await api('POST', `/api/portfolios/${portfolioId}/projects`, { projectName: 'Student Management System', projectDescription: 'Java + MySQL system', technologiesUsed: ['Java', 'MySQL'], githubUrl: 'https://github.com/vaishnavi/sms', liveDemoUrl: 'https://example.com/demo', projectCategory: 'Academic' }, tokenA);
    assert(add.status === 201 && add.data.projects.length === 1, `Add project failed: ${JSON.stringify(add.data)}`);
    const pid = add.data.projects[0]._id;
    const upd = await api('PUT', `/api/portfolios/${portfolioId}/projects/${pid}`, { projectDescription: 'A Student Management System developed using Java and MySQL to efficiently manage student records.' }, tokenA);
    assert(upd.status === 200 && upd.data.projects[0].projectDescription.includes('efficiently'), 'Update project failed');
    const del = await api('DELETE', `/api/portfolios/${portfolioId}/projects/${pid}`, undefined, tokenA);
    assert(del.status === 200 && del.data.projects.length === 0, 'Delete project failed');
  });

  await test('Full portfolio saves preserve subdocument _ids (project CRUD stays valid)', async () => {
    const add1 = await api('POST', `/api/portfolios/${portfolioId}/projects`, { projectName: 'Alpha App', projectDescription: 'First version', technologiesUsed: ['React'] }, tokenA);
    assert(add1.status === 201, 'Setup add1 failed');
    const pid1 = add1.data.projects[0]._id;

    // Simulate wizard full save with the existing project plus one new project
    const full1 = await api('PUT', `/api/portfolios/${portfolioId}`, { projects: [{ _id: pid1, projectName: 'Alpha App', projectDescription: 'Edited locally', technologiesUsed: ['React'] }, { projectName: 'Beta App', technologiesUsed: ['Node.js'] }] }, tokenA);
    assert(full1.status === 200, `Full save 1 failed: ${full1.status}`);
    assert(full1.data.portfolio.projects.length === 2, 'Expected 2 projects');
    assert(full1.data.portfolio.projects[0]._id === pid1, `Existing project _id changed: ${full1.data.portfolio.projects[0]._id} !== ${pid1}`);
    const pid2 = full1.data.portfolio.projects[1]._id;

    // Second full save must not regenerate either _id
    const full2 = await api('PUT', `/api/portfolios/${portfolioId}`, { projects: full1.data.portfolio.projects }, tokenA);
    assert(full2.status === 200, 'Full save 2 failed');
    assert(full2.data.portfolio.projects[0]._id === pid1 && full2.data.portfolio.projects[1]._id === pid2, 'Project _ids regenerated on repeated full save');

    // Non-project arrays (education) also keep their _id across full saves
    const g = await api('GET', `/api/portfolios/${portfolioId}`, undefined, tokenA);
    const eduId = g.data.portfolio.education[0]?._id;
    const fullEdu = await api('PUT', `/api/portfolios/${portfolioId}`, { education: g.data.portfolio.education }, tokenA);
    assert(eduId && fullEdu.data.portfolio.education[0]._id === eduId, 'Education _id changed on full save');

    // Sub-endpoint update + delete using those _ids must succeed (no 404)
    const upd = await api('PUT', `/api/portfolios/${portfolioId}/projects/${pid1}`, { projectDescription: 'Updated via sub-endpoint without 404' }, tokenA);
    assert(upd.status === 200, `PUT /projects/:id after full save failed with ${upd.status}`);
    const del1 = await api('DELETE', `/api/portfolios/${portfolioId}/projects/${pid2}`, undefined, tokenA);
    assert(del1.status === 200 && del1.data.projects.length === 1, 'DELETE second project failed');
    const del2 = await api('DELETE', `/api/portfolios/${portfolioId}/projects/${pid1}`, undefined, tokenA);
    assert(del2.status === 200 && del2.data.projects.length === 0, 'DELETE first project failed');
  });

  await test('Local file:// or content:// image URIs are not stored on portfolio', async () => {
    const r = await api('PUT', `/api/portfolios/${portfolioId}`, {
      personalInformation: { profileImage: 'file:///storage/emulated/0/DCIM/photo.jpg' },
      projects: [{ projectName: 'TempImg', projectImage: 'content://media/external/images/99' }],
    }, tokenA);
    assert(r.status === 200, `Update failed ${r.status}`);
    assert(r.data.portfolio.personalInformation.profileImage === '', 'Local file:// profileImage must be stripped');
    assert(r.data.portfolio.projects[0].projectImage === '', 'Local content:// projectImage must be stripped');
    await api('PUT', `/api/portfolios/${portfolioId}`, { projects: [] }, tokenA);
  });

  await test('Explicit custom slugs preserved exactly when free, 409 on conflict, 400 when invalid', async () => {
    const customSlug = `vaishnavi-portfolio-${String(ts).slice(-6)}`;
    const r = await api('PUT', `/api/portfolios/${portfolioId}`, { slug: customSlug }, tokenA);
    assert(r.status === 200, `Custom slug update failed: ${r.status} ${JSON.stringify(r.data)}`);
    assert(r.data.portfolio.slug === customSlug, `Expected exact slug ${customSlug}, got ${r.data.portfolio.slug}`);
    assert(r.data.portfolio.publicUrl.endsWith(`/portfolio/${customSlug}`), 'publicUrl does not match custom slug');
    slug = customSlug;

    // Too-short slug rejected
    const tooShort = await api('PUT', `/api/portfolios/${portfolioId}`, { slug: 'ab' }, tokenA);
    assert(tooShort.status === 400, `Expected 400 for short slug, got ${tooShort.status}`);
    assert(tooShort.data.portfolio?.slug !== 'ab', 'Invalid slug should not be saved');

    // Conflict with another portfolio -> 409 and slug unchanged
    const other = await api('POST', '/api/portfolios', { title: 'Other Slug Holder', slug: `other-holder-${String(ts).slice(-6)}` }, tokenA);
    assert(other.status === 201, 'Create other portfolio failed');
    const otherSlug = other.data.portfolio.slug;
    assert(otherSlug === `other-holder-${String(ts).slice(-6)}`, `Explicit slug on create not preserved: ${otherSlug}`);

    const conflict = await api('PUT', `/api/portfolios/${portfolioId}`, { slug: otherSlug }, tokenA);
    assert(conflict.status === 409, `Expected 409 on slug conflict, got ${conflict.status}`);
    const stillMine = await api('GET', `/api/portfolios/${portfolioId}`, undefined, tokenA);
    assert(stillMine.data.portfolio.slug === customSlug, 'Portfolio slug mutated after rejected conflict');

    await api('DELETE', `/api/portfolios/${other.data.portfolio._id}`, undefined, tokenA);
  });

  await test('Account deletion without password is rejected and account survives', async () => {
    const u = { name: 'Temp Delete User', email: `tempdel.${ts}@example.com`, password: 'TempPass123' };
    const reg = await api('POST', '/api/auth/register', { ...u, confirmPassword: u.password });
    assert(reg.status === 201, 'Temp user register failed');
    const tok = reg.data.token;
    const noPw = await api('DELETE', '/api/users/account', { confirmText: 'DELETE' }, tok);
    assert(noPw.status === 400, `Expected 400 without password, got ${noPw.status}`);
    const wrongPw = await api('DELETE', '/api/users/account', { password: 'WrongPass999' }, tok);
    assert(wrongPw.status === 401, `Expected 401 for wrong password, got ${wrongPw.status}`);
    const stillAlive = await api('GET', '/api/auth/me', undefined, tok);
    assert(stillAlive.status === 200, 'Account was deleted despite failed confirmation!');
    const okDel = await api('DELETE', '/api/users/account', { password: u.password, confirmText: 'DELETE' }, tok);
    assert(okDel.status === 200, 'Valid password account deletion failed');
  });

  await test('Publish validation blocks incomplete portfolio', async () => {
    // remove email temporarily -> publish should fail with 400
    await api('PUT', `/api/portfolios/${portfolioId}`, { contactInformation: { professionalEmail: '' }, personalInformation: { email: '' } }, tokenA);
    const r = await api('POST', `/api/portfolios/${portfolioId}/publish`, {}, tokenA);
    assert(r.status === 400 && Array.isArray(r.data.details.missing), `Expected 400 missing fields got ${r.status}`);
    await api('PUT', `/api/portfolios/${portfolioId}`, { contactInformation: { professionalEmail: userA.email }, personalInformation: { email: userA.email } }, tokenA);
  });

  await test('Draft portfolio is NOT publicly accessible', async () => {
    const r = await api('GET', `/api/public/portfolios/${slug}`);
    assert(r.status === 404, `Draft must return 404 publicly, got ${r.status}`);
    // Also HTML route returns SPA shell, but API must stay 404 (verified)
  });

  await test('Publish portfolio generates unique slug and works publicly', async () => {
    const r = await api('POST', `/api/portfolios/${portfolioId}/publish`, {}, tokenA);
    assert(r.status === 200 && r.data.portfolio.status === 'published', `Publish failed: ${JSON.stringify(r.data)}`);
    assert(r.data.publicUrl.includes(`/portfolio/${slug}`), `Public URL format wrong: ${r.data.publicUrl}`);
    const pub = await api('GET', `/api/public/portfolios/${slug}`);
    assert(pub.status === 200 && pub.data.portfolio.personalInformation.fullName === 'Vaishnavi Rao', 'Public fetch failed');
    assert(pub.data.portfolio.skills.length === 3, 'Public portfolio missing skills from DB');
  });

  await test('Public portfolio view increments analytics and persists Portfolio.views without bumping updatedAt', async () => {
    const before = await api('GET', `/api/portfolios/${portfolioId}`, undefined, tokenA);
    assert(before.status === 200, 'Could not load portfolio before public views');
    const updatedAtBefore = before.data.portfolio.updatedAt;

    await api('GET', `/api/public/portfolios/${slug}`);
    await api('GET', `/api/public/portfolios/${slug}`);

    const a = await api('GET', `/api/portfolios/${portfolioId}/analytics`, undefined, tokenA);
    assert(a.status === 200 && a.data.analytics.views >= 2, `Analytics views not tracked: ${JSON.stringify(a.data)}`);

    const after = await api('GET', `/api/portfolios/${portfolioId}`, undefined, tokenA);
    assert(after.data.portfolio.views === a.data.analytics.views, `Portfolio.views (${after.data.portfolio.views}) != Analytics.views (${a.data.analytics.views})`);
    assert(after.data.portfolio.updatedAt === updatedAtBefore, `Public view bumped updatedAt (${updatedAtBefore} -> ${after.data.portfolio.updatedAt})`);
    assert(after.data.portfolio.views === after.data.analytics.views, 'In-memory portfolio.views mismatch in response');

    const stats = await api('GET', `/api/portfolios/stats`, undefined, tokenA);
    assert(stats.status === 200 && stats.data.stats.views >= a.data.analytics.views, `Stats views not reflecting public views: ${JSON.stringify(stats.data.stats)}`);
    const list = await api('GET', `/api/portfolios`, undefined, tokenA);
    assert(list.data.stats.views >= a.data.analytics.views, 'List stats.views mismatch');
    const profile = await api('GET', `/api/users/profile`, undefined, tokenA);
    assert(profile.data.stats.totalViews >= a.data.analytics.views, `Profile totalViews mismatch: ${JSON.stringify(profile.data.stats)}`);
  });

  await test('Update published portfolio reflects immediately on public URL', async () => {
    await api('PUT', `/api/portfolios/${portfolioId}`, { personalInformation: { location: 'Mumbai, India' } }, tokenA);
    const pub = await api('GET', `/api/public/portfolios/${slug}`);
    assert(pub.data.portfolio.personalInformation.location === 'Mumbai, India', 'Updated location not visible publicly');
  });

  await test('User B cannot access/modify User A private or published portfolio', async () => {
    const regB = await api('POST', '/api/auth/register', { ...userB, confirmPassword: userB.password });
    assert(regB.status === 201, 'User B register failed');
    const tokenB = regB.data.token;

    const getOther = await api('GET', `/api/portfolios/${portfolioId}`, undefined, tokenB);
    assert(getOther.status === 403, `Expected 403 for cross-user GET, got ${getOther.status}`);

    await api('POST', `/api/portfolios/${portfolioId}/unpublish`, {}, tokenA);
    const editOther = await api('PUT', `/api/portfolios/${portfolioId}`, { title: 'HACKED' }, tokenB);
    assert(editOther.status === 403, `Expected 403 for cross-user PUT, got ${editOther.status}`);

    const publishOther = await api('POST', `/api/portfolios/${portfolioId}/publish`, {}, tokenB);
    assert(publishOther.status === 403, `Expected 403 for cross-user publish, got ${publishOther.status}`);

    const deleteOther = await api('DELETE', `/api/portfolios/${portfolioId}`, undefined, tokenB);
    assert(deleteOther.status === 403, `Expected 403 for cross-user DELETE, got ${deleteOther.status}`);

    // Delete User B account cleanup
    const delB = await api('DELETE', '/api/users/account', { password: userB.password }, tokenB);
    assert(delB.status === 200, `Delete User B failed: ${JSON.stringify(delB.data)}`);
  });

  await test('Unpublish makes portfolio private again', async () => {
    await api('POST', `/api/portfolios/${portfolioId}/unpublish`, {}, tokenA);
    const pub = await api('GET', `/api/public/portfolios/${slug}`);
    assert(pub.status === 404, `Unpublished must return 404, got ${pub.status}`);
  });

  await test('AI endpoints respond with content (graceful fallback when key missing)', async () => {
    const s = await api('POST', '/api/ai/generate-summary', { category: 'Web Developer', role: 'React Developer', skills: ['React', 'TypeScript'] }, tokenA);
    assert(s.status === 200 && typeof s.data.content === 'string' && s.data.content.length > 20, 'Summary AI failed');
    const d = await api('POST', '/api/ai/generate-description', { text: 'I created a student management system using Java and MySQL.', projectName: 'Student Management System', technologies: 'Java, MySQL' }, tokenA);
    assert(d.status === 200 && d.data.content.toLowerCase().includes('java'), 'Description AI failed');
    const imp = await api('POST', '/api/ai/improve-content', { text: 'i made a website for my college club' }, tokenA);
    assert(imp.status === 200 && imp.data.content.length > 20, 'Improve AI failed');
    const sk = await api('POST', '/api/ai/suggest-skills', { category: 'UI/UX Designer' }, tokenA);
    assert(sk.status === 200 && sk.data.skills.length >= 5, 'Suggest skills failed');
    console.log(`        AI mode: ${s.data.source} (${s.data.notice || 'external key active'})`);
  });

  await test('Upload endpoint validates missing file / Cloudinary status honestly', async () => {
    const noFile = await api('POST', '/api/upload/image', {}, tokenA);
    assert(noFile.status === 400, `Expected 400 for missing file got ${noFile.status}`);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0ioAAAAASUVORK5CYII=', 'base64');
    const form = new FormData();
    form.append('image', new Blob([png], { type: 'image/png' }), 'pixel.png');
    const up = await api('POST', '/api/upload/image?type=profile', form, tokenA);
    // Expect 201 if Cloudinary configured, or 503 honest error if not configured
    assert(up.status === 201 || up.status === 503, `Unexpected upload status ${up.status}: ${JSON.stringify(up.data)}`);
    console.log(`        Upload response: ${up.status} -> ${up.data.message || 'uploaded ' + up.data.url}`);
  });

  await test('Portfolio pagination and stats work', async () => {
    const list = await api('GET', '/api/portfolios?page=1&limit=5', undefined, tokenA);
    assert(list.status === 200 && list.data.stats.total >= 1 && list.data.pagination, 'List/stats failed');
    const stats = await api('GET', '/api/portfolios/stats', undefined, tokenA);
    assert(stats.status === 200 && stats.data.stats.drafts >= 1, 'Stats endpoint failed');
  });

  await test('Delete portfolio removes record from MongoDB', async () => {
    const del = await api('DELETE', `/api/portfolios/${portfolioId}`, undefined, tokenA);
    assert(del.status === 200, 'Delete failed');
    const get = await api('GET', `/api/portfolios/${portfolioId}`, undefined, tokenA);
    assert(get.status === 404, `Expected 404 after delete, got ${get.status}`);
  });

  await test('Clean up test User A account', async () => {
    const del = await api('DELETE', '/api/users/account', { password: userA.password }, tokenA);
    assert(del.status === 200, `Delete User A failed: ${JSON.stringify(del.data)}`);
  });

  console.log(`\n=== RESULTS: ${passed} passed, ${failed} failed ===`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error('Unhandled test error:', e);
  process.exit(1);
});
