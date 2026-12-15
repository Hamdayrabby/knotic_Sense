import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import crypto from 'node:crypto';
import request from 'supertest';

const makeFixture = () => crypto.randomBytes(8).toString('hex');

let app;
let mongoose;
let mongod;

const userData = {
  name: 'Jobs Tester',
  email: `jobs.${Date.now()}@example.com`,
  password: makeFixture()
};

let cookie;
let createdJobId;

beforeAll(async () => {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = `${mongod.getUri()}knotic_test`;

  app = (await import('../app.js')).default;
  mongoose = (await import('mongoose')).default;

  await request(app).post('/api/auth/register').send(userData);
  const login = await request(app).post('/api/auth/login').send({
    email: userData.email,
    password: userData.password
  });
  cookie = login.headers['set-cookie'][0].split(';')[0];
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});

const validJob = {
  company: 'Acme Corp',
  position: 'Frontend Developer',
  description: 'Building web apps',
  location: 'Remote',
  jobDescription: 'We are looking for a developer with React and TypeScript experience.'
};

describe('POST /api/jobs', () => {
  it('creates a job for the authenticated user', async () => {
    const res = await request(app).post('/api/jobs').set('Cookie', cookie).send(validJob);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.company).toBe('Acme Corp');
    expect(res.body.data.user).toBeDefined();

    createdJobId = res.body.data._id;
  });

  it('rejects missing required fields with 400', async () => {
    const res = await request(app)
      .post('/api/jobs')
      .set('Cookie', cookie)
      .send({ company: 'Ghost Corp' });

    expect(res.status).toBe(400);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/jobs').send(validJob);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/jobs', () => {
  it('lists only the owning user\'s jobs', async () => {
    const res = await request(app).get('/api/jobs').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]._id).toBe(createdJobId);
  });

  it('returns the legacy full-array shape without ?page', async () => {
    const res = await request(app).get('/api/jobs').set('Cookie', cookie);

    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.pagination).toBeUndefined();
  });

  it('paginates when ?page is provided (backward-compatible)', async () => {
    // Seed 7 more jobs (8 total)
    for (let i = 0; i < 7; i++) {
      await request(app).post('/api/jobs').set('Cookie', cookie).send({
        ...validJob,
        company: `Company ${i}`
      });
    }

    const page1 = await request(app).get('/api/jobs?page=1&limit=3').set('Cookie', cookie);
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(3);
    expect(page1.body.pagination).toEqual({
      page: 1,
      limit: 3,
      total: 8,
      pages: 3
    });

    const page3 = await request(app).get('/api/jobs?page=3&limit=3').set('Cookie', cookie);
    expect(page3.body.data).toHaveLength(2); // 8 - 2 full pages

    // Sorted newest first
    const companies = page1.body.data.map(j => j.company);
    expect(companies[0]).toBe('Company 6');
  });
});

describe('GET /api/jobs/:id', () => {
  it('returns the job by id', async () => {
    const res = await request(app).get(`/api/jobs/${createdJobId}`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.company).toBe('Acme Corp');
  });

  it('returns 404 for another user\'s job (ownership check)', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: `other.${Date.now()}@example.com`,
      password: makeFixture()
    });
    const otherCookie = reg.headers['set-cookie'][0].split(';')[0];

    const res = await request(app).get(`/api/jobs/${createdJobId}`).set('Cookie', otherCookie);
    expect(res.status).toBe(404);
  });

  it('returns 404 for invalid object ids', async () => {
    const res = await request(app).get('/api/jobs/not-a-valid-id').set('Cookie', cookie);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/jobs/:id', () => {
  it('deletes the job', async () => {
    const res = await request(app).delete(`/api/jobs/${createdJobId}`).set('Cookie', cookie);
    expect(res.status).toBe(200);

    const confirm = await request(app).get(`/api/jobs/${createdJobId}`).set('Cookie', cookie);
    expect(confirm.status).toBe(404);
  });
});

describe('PATCH /api/jobs/:id/status', () => {
  it('updates the job status and appends to the timeline', async () => {
    const created = await request(app).post('/api/jobs').set('Cookie', cookie).send(validJob);
    const id = created.body.data._id;

    const res = await request(app)
      .patch(`/api/jobs/${id}/status`)
      .set('Cookie', cookie)
      .send({ status: 'Applied' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Applied');
    expect(res.body.data.statusHistory.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.statusHistory.some(h => h.status === 'Applied')).toBe(true);
  });
});
