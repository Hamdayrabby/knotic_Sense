import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';

let app;
let mongoose;
let User;
let mongod;

const testUser = {
  name: 'Auth Tester',
  email: 'auth.test@example.com',
  password: 'supersecret1'
};

// Register helper — returns the session cookie value
const registerAndGetCookie = async (userData) => {
  const res = await request(app).post('/api/auth/register').send(userData);
  return res.headers['set-cookie']?.[0]?.split(';')[0] || null;
};

beforeAll(async () => {
  // Spin up an in-memory MongoDB, THEN import the app so connectDB()
  // picks up the memory-server URI
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = `${mongod.getUri()}knotic_test`;

  app = (await import('../app.js')).default;
  mongoose = (await import('mongoose')).default;
  // Get the compiled model from mongoose's registry (importing the module
  // file again would register a duplicate and throw OverwriteModelError)
  User = mongoose.model('User');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});

// ─── Registration ────────────────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  it('creates a user, sets an httpOnly cookie, never leaks the password', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.body.data.user.isVerified).toBe(false);
    expect(res.body.data.user.password).toBeUndefined();

    const setCookie = res.headers['set-cookie'].join(' ');
    expect(setCookie).toContain('knotic_token');
    expect(setCookie).toContain('HttpOnly');

    // Password must be stored hashed, never in plaintext
    const dbUser = await User.findOne({ email: testUser.email }).select('+password');
    expect(dbUser.password).not.toBe(testUser.password);
    expect(dbUser.password).toMatch(/^\$2[aby]\$/); // bcrypt format
  });

  it('rejects duplicate emails with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Copycat',
      email: testUser.email.toUpperCase(), // even case-insensitive
      password: 'whatever1'
    });

    expect(res.status).toBe(409);
  });

  it('rejects invalid email format with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad Email',
      email: 'not-an-email',
      password: 'whatever1'
    });

    expect(res.status).toBe(400);
  });

  it('rejects short passwords with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Shorty',
      email: 'shorty@example.com',
      password: '123'
    });

    expect(res.status).toBe(400);
  });
});

// ─── Login ───────────────────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
  it('logs in with valid credentials and sets cookie', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password
    });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.headers['set-cookie']).toBeTruthy();
  });

  it('rejects wrong password with 401 (generic message)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'wrongpassword'
    });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password'); // no account enumeration
  });

  it('rejects unknown email with the same generic 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'ghost@example.com',
      password: 'whatever1'
    });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});

// ─── Brute-force lockout ─────────────────────────────────────────────────────

describe('login lockout', () => {
  it('locks the account for 15 min after 5 failed attempts', async () => {
    // 5 failed attempts
    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/auth/login').send({
        email: testUser.email,
        password: `wrong-${i}`
      });
    }

    // 6th attempt — even with the CORRECT password — is locked out
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password
    });

    expect(res.status).toBe(423);
    expect(res.body.message).toMatch(/locked/i);

    // Lock state persisted
    const user = await User.findOne({ email: testUser.email });
    expect(user.lockUntil).toBeTruthy();
    expect(user.lockUntil.getTime()).toBeGreaterThan(Date.now());
  });
});

// ─── Session invalidation (tokenVersion) ─────────────────────────────────────

describe('session invalidation on password change', () => {
  it('invalidates the old cookie after a password change; new password works', async () => {
    // Fresh login (account was locked in the previous test — lock expires in
    // 15 min, so use a brand-new user instead)
    const userData = {
      name: 'Version Tester',
      email: `version.${Date.now()}@example.com`,
      password: 'firstpass1'
    };
    const oldCookie = await registerAndGetCookie(userData);

    // Old cookie works before the change
    const before = await request(app).get('/api/jobs').set('Cookie', oldCookie);
    expect(before.status).toBe(200);

    // Change password
    const change = await request(app)
      .put('/api/user/password')
      .set('Cookie', oldCookie)
      .send({ currentPassword: userData.password, newPassword: 'secondpass2' });
    expect(change.status).toBe(200);

    // OLD cookie is now rejected — the core tokenVersion guarantee
    const after = await request(app).get('/api/jobs').set('Cookie', oldCookie);
    expect(after.status).toBe(401);

    // Login with the NEW password works
    const relogin = await request(app).post('/api/auth/login').send({
      email: userData.email,
      password: 'secondpass2'
    });
    expect(relogin.status).toBe(200);

    // OLD password no longer works
    const oldPw = await request(app).post('/api/auth/login').send({
      email: userData.email,
      password: 'firstpass1'
    });
    expect(oldPw.status).toBe(401);
  });

  it('logout-all invalidates the current session too', async () => {
    const userData = {
      name: 'Logout All Tester',
      email: `logoutall.${Date.now()}@example.com`,
      password: 'logoutpass1'
    };
    const cookie = await registerAndGetCookie(userData);

    const res = await request(app).post('/api/user/logout-all').set('Cookie', cookie);
    expect(res.status).toBe(200);

    const after = await request(app).get('/api/jobs').set('Cookie', cookie);
    expect(after.status).toBe(401);
  });
});

// ─── Password reset flow ─────────────────────────────────────────────────────

describe('password reset flow', () => {
  it('responds identically for existing and non-existing emails', async () => {
    const real = await request(app).post('/api/auth/forgot-password').send({ email: testUser.email });
    const fake = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });

    expect(real.status).toBe(200);
    expect(fake.status).toBe(200);
    expect(real.body.message).toBe(fake.body.message); // no enumeration
  });

  it('resets the password with a valid token (single-use)', async () => {
    const userData = {
      name: 'Reset Tester',
      email: `reset.${Date.now()}@example.com`,
      password: 'beforepass1'
    };
    await request(app).post('/api/auth/register').send(userData);

    await request(app).post('/api/auth/forgot-password').send({ email: userData.email });

    // The raw token only exists in the (mocked) email — simulate by seeding
    // the same SHA-256 hash the controller would have stored
    const crypto = await import('node:crypto');
    const rawToken = 'e2e-test-raw-token';
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
    await User.updateOne(
      { email: userData.email },
      { $set: { resetPasswordToken: hashed, resetPasswordExpires: new Date(Date.now() + 15 * 60 * 1000) } }
    );

    // Reset works
    const reset = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      newPassword: 'afterpass2'
    });
    expect(reset.status).toBe(200);

    // New password logs in, old one doesn't
    const newLogin = await request(app).post('/api/auth/login').send({
      email: userData.email,
      password: 'afterpass2'
    });
    expect(newLogin.status).toBe(200);

    const oldLogin = await request(app).post('/api/auth/login').send({
      email: userData.email,
      password: 'beforepass1'
    });
    expect(oldLogin.status).toBe(401);

    // Token is single-use
    const reuse = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      newPassword: 'hackerpass'
    });
    expect(reuse.status).toBe(400);
  });

  it('rejects expired tokens', async () => {
    const crypto = await import('node:crypto');
    const rawToken = 'expired-raw-token';
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');

    await User.create({
      name: 'Expired',
      email: `expired.${Date.now()}@example.com`,
      password: 'whatever1',
      resetPasswordToken: hashed,
      resetPasswordExpires: new Date(Date.now() - 1000) // already expired
    });

    const res = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      newPassword: 'whatever2'
    });

    expect(res.status).toBe(400);
  });
});

// ─── Email verification ──────────────────────────────────────────────────────

describe('email verification', () => {
  it('registers unverified, verifies via token, persists the flag', async () => {
    const userData = {
      name: 'Verify Tester',
      email: `verify.${Date.now()}@example.com`,
      password: 'whatever1'
    };
    const reg = await request(app).post('/api/auth/register').send(userData);
    expect(reg.body.data.user.isVerified).toBe(false);

    const crypto = await import('node:crypto');
    const rawToken = 'verify-raw-token';
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
    await User.updateOne(
      { email: userData.email },
      { $set: { emailVerifyToken: hashed, emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) } }
    );

    const res = await request(app).post('/api/auth/verify-email').send({ token: rawToken });
    expect(res.status).toBe(200);

    // select:false fields need explicit selection to be visible
    const user = await User.findOne({ email: userData.email }).select('+emailVerifyToken');
    expect(user.isVerified).toBe(true);
    expect(user.emailVerifyToken).toBeNull();

    // Single-use
    const reuse = await request(app).post('/api/auth/verify-email').send({ token: rawToken });
    expect(reuse.status).toBe(400);
  });
});

// ─── Protected routes ────────────────────────────────────────────────────────

describe('protected routes', () => {
  it('rejects requests without a cookie', async () => {
    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(401);
  });

  it('rejects tampered cookies', async () => {
    const res = await request(app)
      .get('/api/jobs')
      .set('Cookie', 'knotic_token=not.a.valid.jwt');
    expect(res.status).toBe(401);
  });
});
