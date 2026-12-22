import request from 'supertest';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import Admin from '../src/models/Admin.js';
import Project from '../src/models/Project.js';
import ProjectCategory from '../src/models/ProjectCategory.js';
import Technology from '../src/models/Technology.js';
import ContactMessage from '../src/models/ContactMessage.js';
import Media from '../src/models/Media.js';

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/developer_portfolio_test_suite';

describe('Full-Stack Backend API Integration Suite', () => {
  const app = createApp();
  let agent;
  let adminPassword = 'StrongTestPassword123!';
  let adminEmail = 'test-admin@example.com';

  beforeAll(async () => {
    await connectDatabase(TEST_DB_URI);
    await mongoose.connection.dropDatabase();

    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await Admin.create({
      name: 'Test Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin',
    });

    agent = request.agent(app);
  }, 20000);

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it('rejects unauthenticated access to protected admin routes', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid login credentials and authenticates valid admin with HTTP-only cookies', async () => {
    const badRes = await agent
      .post('/api/auth/login')
      .send({ email: adminEmail, password: 'WrongPassword999' });
    expect(badRes.status).toBe(401);

    const okRes = await agent
      .post('/api/auth/login')
      .send({ email: adminEmail, password: adminPassword });
    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.data.admin.email).toBe(adminEmail);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.admin.email).toBe(adminEmail);
  });

  it('supports profile update in admin and reflects immediately on public API', async () => {
    const updateRes = await agent.put('/api/admin/profile').send({
      fullName: 'Jane Doe',
      professionalTitle: 'Senior Full-Stack Architect',
      shortIntroduction: 'Building scalable systems.',
      fullBiography: 'Detailed engineering biography.',
      availabilityStatus: 'available',
      availabilityLabel: 'Open for opportunities',
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.fullName).toBe('Jane Doe');

    const publicRes = await request(app).get('/api/profile');
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.fullName).toBe('Jane Doe');
    expect(publicRes.body.data.professionalTitle).toBe('Senior Full-Stack Architect');
  });

  it('enforces draft vs published workflow, search, filters, and referential integrity', async () => {
    const catRes = await agent.post('/api/admin/categories').send({ name: 'Web Apps' });
    expect(catRes.status).toBe(201);
    const categoryId = catRes.body.data._id;

    const techRes = await agent
      .post('/api/admin/technologies')
      .send({ name: 'React', category: 'frontend' });
    expect(techRes.status).toBe(201);
    const techId = techRes.body.data._id;

    // Create as draft
    const draftRes = await agent.post('/api/admin/projects').send({
      title: 'Portfolio CMS Engine',
      shortDescription: 'A complete database-driven portfolio management platform.',
      category: categoryId,
      technologies: [techId],
      publicationStatus: 'draft',
      isFeatured: true,
    });
    expect(draftRes.status).toBe(201);
    const projectId = draftRes.body.data._id;
    const slug = draftRes.body.data.slug;

    // Draft must NOT appear on public API
    const publicBefore = await request(app).get('/api/projects');
    expect(publicBefore.status).toBe(200);
    expect(publicBefore.body.data).toHaveLength(0);

    // Referenced category & technology cannot be deleted while project exists
    const delCatBlocked = await agent.delete(`/api/admin/categories/${categoryId}`);
    expect(delCatBlocked.status).toBe(409);

    const delTechBlocked = await agent.delete(`/api/admin/technologies/${techId}`);
    expect(delTechBlocked.status).toBe(409);

    // Publish project
    const pubRes = await agent
      .patch(`/api/admin/projects/${projectId}/status`)
      .send({ publicationStatus: 'published' });
    expect(pubRes.status).toBe(200);

    // Published project appears on public API + search + slug route
    const publicAfter = await request(app).get('/api/projects?search=CMS&category=web-apps');
    expect(publicAfter.status).toBe(200);
    expect(publicAfter.body.data).toHaveLength(1);
    expect(publicAfter.body.data[0].slug).toBe(slug);

    const detailRes = await request(app).get(`/api/projects/${slug}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.project.title).toBe('Portfolio CMS Engine');

    // Clean up project, then category & technology
    const delProj = await agent.delete(`/api/admin/projects/${projectId}`);
    expect(delProj.status).toBe(200);
    expect((await agent.delete(`/api/admin/categories/${categoryId}`)).status).toBe(200);
    expect((await agent.delete(`/api/admin/technologies/${techId}`)).status).toBe(200);
  });

  it('validates contact form submissions and allows admin inbox management', async () => {
    const invalidRes = await request(app).post('/api/contact').send({
      fullName: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Short',
    });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);

    const validRes = await request(app).post('/api/contact').send({
      fullName: 'Recruiter One',
      email: 'recruiter@company.com',
      subject: 'Senior Engineer Opportunity',
      message: 'We would love to schedule an architecture interview next week.',
    });
    expect(validRes.status).toBe(201);

    const inboxRes = await agent.get('/api/admin/messages');
    expect(inboxRes.status).toBe(200);
    expect(inboxRes.body.data).toHaveLength(1);
    const msgId = inboxRes.body.data[0]._id;

    const readRes = await agent.get(`/api/admin/messages/${msgId}`);
    expect(readRes.status).toBe(200);
    expect(readRes.body.data.status).toBe('read');

    const delMsg = await agent.delete(`/api/admin/messages/${msgId}`);
    expect(delMsg.status).toBe(200);
  });

  it('validates file upload magic bytes and manages media lifecycle', async () => {
    // Spoofed executable disguised as .png
    const fakePng = Buffer.from('MZfake_executable_payload');
    const badUpload = await agent
      .post('/api/admin/media')
      .attach('files', fakePng, { filename: 'evil.png', contentType: 'image/png' });
    expect(badUpload.status).toBe(400);

    // Valid PNG magic-byte header
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const okUpload = await agent
      .post('/api/admin/media')
      .attach('files', validPng, { filename: 'sample.png', contentType: 'image/png' });
    expect(okUpload.status).toBe(201);
    const mediaId = okUpload.body.data._id;

    const delMedia = await agent.delete(`/api/admin/media/${mediaId}`);
    expect(delMedia.status).toBe(200);
  });

  it('revokes session on logout so subsequent admin calls return 401', async () => {
    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterRes = await agent.get('/api/admin/dashboard');
    expect(afterRes.status).toBe(401);
  });
});
